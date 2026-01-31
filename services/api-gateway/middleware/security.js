const SecurityManager = require('../../../security/security-config');
const redis = require('redis');
const geoip = require('geoip-lite');

class SecurityMiddleware {
    constructor() {
        this.security = new SecurityManager();
        this.redisClient = redis.createClient({
            url: process.env.REDIS_URL || 'redis://localhost:6379'
        });
        this.redisClient.connect();
        
        // Suspicious patterns
        this.suspiciousPatterns = [
            /(\bselect\b|\bunion\b|\binsert\b|\bupdate\b|\bdelete\b|\bdrop\b)/i,
            /<script[^>]*>.*?<\/script>/gi,
            /javascript:/gi,
            /on\w+\s*=/gi,
            /\beval\s*\(/gi,
            /\balert\s*\(/gi
        ];

        // Known malicious IPs (in production, this would be from a threat intelligence feed)
        this.maliciousIPs = new Set([
            // Add known malicious IPs here
        ]);
    }

    // Main security middleware
    securityCheck() {
        return async (req, res, next) => {
            try {
                const clientIP = this.getClientIP(req);
                const userAgent = req.get('User-Agent') || '';
                
                // Check if IP is blacklisted
                if (await this.isBlacklisted(clientIP)) {
                    return this.blockRequest(res, 'IP_BLACKLISTED', clientIP);
                }

                // Check for suspicious patterns in request
                if (this.containsSuspiciousPatterns(req)) {
                    await this.logSuspiciousActivity(clientIP, userAgent, req);
                    return this.blockRequest(res, 'SUSPICIOUS_PATTERN', clientIP);
                }

                // Check for bot/crawler patterns
                if (this.isSuspiciousBot(userAgent)) {
                    await this.logSuspiciousActivity(clientIP, userAgent, req);
                    return this.blockRequest(res, 'SUSPICIOUS_BOT', clientIP);
                }

                // Geolocation check
                const geoInfo = this.getGeolocation(clientIP);
                if (geoInfo && this.isHighRiskCountry(geoInfo.country)) {
                    await this.logSecurityEvent('high_risk_country_access', null, clientIP, userAgent, geoInfo);
                }

                // Add security headers
                this.addSecurityHeaders(res);

                // Track request for rate limiting
                await this.trackRequest(clientIP, req.path);

                // Add security context to request
                req.security = {
                    clientIP,
                    geoInfo,
                    userAgent,
                    timestamp: Date.now()
                };

                next();
            } catch (error) {
                console.error('Security middleware error:', error);
                return res.status(500).json({ error: 'Security check failed' });
            }
        };
    }

    // Authentication middleware
    authenticate() {
        return async (req, res, next) => {
            try {
                const token = this.extractToken(req);
                
                if (!token) {
                    return res.status(401).json({ error: 'Authentication required' });
                }

                // Check if token is blacklisted
                if (await this.isTokenBlacklisted(token)) {
                    return res.status(401).json({ error: 'Token has been revoked' });
                }

                const decoded = this.security.verifyJWT(token);
                
                // Check if user session is valid
                const sessionValid = await this.validateSession(decoded.userId, decoded.jti);
                if (!sessionValid) {
                    return res.status(401).json({ error: 'Session expired or invalid' });
                }

                // Add user context to request
                req.user = decoded;
                req.sessionId = decoded.jti;

                // Log successful authentication
                await this.logSecurityEvent('authentication_success', decoded.userId, req.security.clientIP, req.security.userAgent);

                next();
            } catch (error) {
                await this.logSecurityEvent('authentication_failure', null, req.security?.clientIP, req.security?.userAgent, { error: error.message });
                return res.status(401).json({ error: 'Invalid or expired token' });
            }
        };
    }

    // Authorization middleware
    authorize(requiredPermissions = []) {
        return async (req, res, next) => {
            try {
                if (!req.user) {
                    return res.status(401).json({ error: 'Authentication required' });
                }

                // Check user permissions
                const userPermissions = await this.getUserPermissions(req.user.userId);
                
                const hasPermission = requiredPermissions.every(permission => 
                    userPermissions.includes(permission) || userPermissions.includes('admin')
                );

                if (!hasPermission) {
                    await this.logSecurityEvent('authorization_failure', req.user.userId, req.security.clientIP, req.security.userAgent, {
                        requiredPermissions,
                        userPermissions
                    });
                    return res.status(403).json({ error: 'Insufficient permissions' });
                }

                next();
            } catch (error) {
                console.error('Authorization error:', error);
                return res.status(500).json({ error: 'Authorization check failed' });
            }
        };
    }

    // Two-factor authentication middleware
    require2FA() {
        return async (req, res, next) => {
            try {
                if (!req.user) {
                    return res.status(401).json({ error: 'Authentication required' });
                }

                const user2FAStatus = await this.getUser2FAStatus(req.user.userId);
                
                if (!user2FAStatus.enabled) {
                    return res.status(403).json({ error: '2FA required for this operation' });
                }

                const totpToken = req.headers['x-totp-token'];
                if (!totpToken) {
                    return res.status(403).json({ error: '2FA token required' });
                }

                const isValid = this.security.verifyTOTP(totpToken, user2FAStatus.secret);
                if (!isValid) {
                    await this.logSecurityEvent('2fa_failure', req.user.userId, req.security.clientIP, req.security.userAgent);
                    return res.status(403).json({ error: 'Invalid 2FA token' });
                }

                await this.logSecurityEvent('2fa_success', req.user.userId, req.security.clientIP, req.security.userAgent);
                next();
            } catch (error) {
                console.error('2FA middleware error:', error);
                return res.status(500).json({ error: '2FA check failed' });
            }
        };
    }

    // Extract client IP
    getClientIP(req) {
        return req.headers['x-forwarded-for']?.split(',')[0] ||
               req.headers['x-real-ip'] ||
               req.connection.remoteAddress ||
               req.socket.remoteAddress ||
               req.ip;
    }

    // Extract JWT token from request
    extractToken(req) {
        const authHeader = req.headers.authorization;
        if (authHeader && authHeader.startsWith('Bearer ')) {
            return authHeader.substring(7);
        }
        return req.headers['x-api-key'] || req.query.token;
    }

    // Check if IP is blacklisted
    async isBlacklisted(ip) {
        if (this.maliciousIPs.has(ip)) return true;
        
        const blacklisted = await this.redisClient.get(`blacklist:${ip}`);
        return blacklisted === 'true';
    }

    // Check if token is blacklisted
    async isTokenBlacklisted(token) {
        const blacklisted = await this.redisClient.get(`token_blacklist:${token}`);
        return blacklisted === 'true';
    }

    // Validate user session
    async validateSession(userId, sessionId) {
        const sessionKey = `session:${userId}:${sessionId}`;
        const session = await this.redisClient.get(sessionKey);
        return session !== null;
    }

    // Get user permissions
    async getUserPermissions(userId) {
        // In production, this would query the database
        const permissionsKey = `permissions:${userId}`;
        const permissions = await this.redisClient.get(permissionsKey);
        return permissions ? JSON.parse(permissions) : ['user'];
    }

    // Get user 2FA status
    async getUser2FAStatus(userId) {
        // In production, this would query the database
        const twoFAKey = `2fa:${userId}`;
        const status = await this.redisClient.get(twoFAKey);
        return status ? JSON.parse(status) : { enabled: false };
    }

    // Check for suspicious patterns
    containsSuspiciousPatterns(req) {
        const checkString = JSON.stringify({
            url: req.url,
            query: req.query,
            body: req.body,
            headers: req.headers
        });

        return this.suspiciousPatterns.some(pattern => pattern.test(checkString));
    }

    // Check for suspicious bot patterns
    isSuspiciousBot(userAgent) {
        const suspiciousBotPatterns = [
            /sqlmap/i,
            /nikto/i,
            /nessus/i,
            /burp/i,
            /nmap/i,
            /masscan/i,
            /zap/i,
            /acunetix/i
        ];

        return suspiciousBotPatterns.some(pattern => pattern.test(userAgent));
    }

    // Get geolocation info
    getGeolocation(ip) {
        return geoip.lookup(ip);
    }

    // Check if country is high risk
    isHighRiskCountry(countryCode) {
        const highRiskCountries = ['CN', 'RU', 'KP', 'IR']; // Example list
        return highRiskCountries.includes(countryCode);
    }

    // Add security headers
    addSecurityHeaders(res) {
        res.set({
            'X-Content-Type-Options': 'nosniff',
            'X-Frame-Options': 'DENY',
            'X-XSS-Protection': '1; mode=block',
            'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
            'Referrer-Policy': 'strict-origin-when-cross-origin',
            'Permissions-Policy': 'geolocation=(), microphone=(), camera=()',
            'X-Powered-By': 'Kontour-Security-Engine'
        });
    }

    // Track request for rate limiting
    async trackRequest(ip, path) {
        const key = `requests:${ip}:${path}`;
        const current = await this.redisClient.incr(key);
        if (current === 1) {
            await this.redisClient.expire(key, 60); // 1 minute window
        }
    }

    // Block request
    blockRequest(res, reason, ip) {
        res.status(403).json({
            error: 'Request blocked by security system',
            reason,
            timestamp: new Date().toISOString(),
            requestId: this.security.generateSecureRandom(16)
        });
    }

    // Log suspicious activity
    async logSuspiciousActivity(ip, userAgent, req) {
        const activity = {
            ip,
            userAgent,
            url: req.url,
            method: req.method,
            headers: req.headers,
            body: req.body,
            timestamp: new Date().toISOString()
        };

        // Store in Redis for analysis
        await this.redisClient.lpush('suspicious_activity', JSON.stringify(activity));
        await this.redisClient.ltrim('suspicious_activity', 0, 999); // Keep last 1000 entries

        // Log security event
        await this.logSecurityEvent('suspicious_activity', null, ip, userAgent, activity);
    }

    // Log security event
    async logSecurityEvent(event, userId, ip, userAgent, details = {}) {
        const logEntry = this.security.logSecurityEvent(event, userId, ip, userAgent, details);
        
        // Store in Redis for real-time monitoring
        await this.redisClient.lpush('security_events', JSON.stringify(logEntry));
        await this.redisClient.ltrim('security_events', 0, 9999); // Keep last 10000 entries
        
        // If high severity, trigger alert
        if (logEntry.severity === 'high' || logEntry.severity === 'critical') {
            await this.triggerSecurityAlert(logEntry);
        }
    }

    // Trigger security alert
    async triggerSecurityAlert(logEntry) {
        // In production, this would send alerts to security team
        console.error('SECURITY ALERT:', JSON.stringify(logEntry, null, 2));
        
        // Store alert for dashboard
        await this.redisClient.lpush('security_alerts', JSON.stringify(logEntry));
        await this.redisClient.ltrim('security_alerts', 0, 99); // Keep last 100 alerts
    }

    // Blacklist IP
    async blacklistIP(ip, duration = 3600) {
        await this.redisClient.setex(`blacklist:${ip}`, duration, 'true');
        await this.logSecurityEvent('ip_blacklisted', null, ip, null, { duration });
    }

    // Blacklist token
    async blacklistToken(token, duration = 3600) {
        await this.redisClient.setex(`token_blacklist:${token}`, duration, 'true');
    }
}

module.exports = SecurityMiddleware;
