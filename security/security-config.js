// Kontour Coin Advanced Security Configuration
const crypto = require('crypto');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const rateLimit = require('express-rate-limit');
const helmet = require('helmet');
const validator = require('validator');

class SecurityManager {
    constructor() {
        this.encryptionKey = process.env.ENCRYPTION_KEY || this.generateEncryptionKey();
        this.jwtSecret = process.env.JWT_SECRET || this.generateJWTSecret();
        this.saltRounds = 12;
        this.algorithm = 'aes-256-gcm';
    }

    // Generate secure encryption key
    generateEncryptionKey() {
        return crypto.randomBytes(32).toString('hex');
    }

    // Generate secure JWT secret
    generateJWTSecret() {
        return crypto.randomBytes(64).toString('hex');
    }

    // Advanced password hashing with bcrypt
    async hashPassword(password) {
        if (!this.validatePassword(password)) {
            throw new Error('Password does not meet security requirements');
        }
        return await bcrypt.hash(password, this.saltRounds);
    }

    // Verify password
    async verifyPassword(password, hash) {
        return await bcrypt.compare(password, hash);
    }

    // Password validation
    validatePassword(password) {
        const minLength = 12;
        const hasUpperCase = /[A-Z]/.test(password);
        const hasLowerCase = /[a-z]/.test(password);
        const hasNumbers = /\d/.test(password);
        const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);
        
        return password.length >= minLength && 
               hasUpperCase && 
               hasLowerCase && 
               hasNumbers && 
               hasSpecialChar;
    }

    // AES-256-GCM encryption
    encrypt(text) {
        const iv = crypto.randomBytes(16);
        const cipher = crypto.createCipher(this.algorithm, this.encryptionKey);
        cipher.setAAD(Buffer.from('kontour-coin-aad'));
        
        let encrypted = cipher.update(text, 'utf8', 'hex');
        encrypted += cipher.final('hex');
        
        const authTag = cipher.getAuthTag();
        
        return {
            encrypted,
            iv: iv.toString('hex'),
            authTag: authTag.toString('hex')
        };
    }

    // AES-256-GCM decryption
    decrypt(encryptedData) {
        const { encrypted, iv, authTag } = encryptedData;
        const decipher = crypto.createDecipher(this.algorithm, this.encryptionKey);
        
        decipher.setAAD(Buffer.from('kontour-coin-aad'));
        decipher.setAuthTag(Buffer.from(authTag, 'hex'));
        
        let decrypted = decipher.update(encrypted, 'hex', 'utf8');
        decrypted += decipher.final('utf8');
        
        return decrypted;
    }

    // JWT token generation with enhanced claims
    generateJWT(payload, expiresIn = '1h') {
        const enhancedPayload = {
            ...payload,
            iat: Math.floor(Date.now() / 1000),
            jti: crypto.randomUUID(),
            iss: 'kontour-coin',
            aud: 'kontour-coin-users'
        };

        return jwt.sign(enhancedPayload, this.jwtSecret, {
            expiresIn,
            algorithm: 'HS256'
        });
    }

    // JWT token verification
    verifyJWT(token) {
        try {
            return jwt.verify(token, this.jwtSecret, {
                issuer: 'kontour-coin',
                audience: 'kontour-coin-users'
            });
        } catch (error) {
            throw new Error('Invalid or expired token');
        }
    }

    // Generate secure API key
    generateAPIKey() {
        const timestamp = Date.now().toString();
        const randomBytes = crypto.randomBytes(32).toString('hex');
        const hash = crypto.createHash('sha256').update(timestamp + randomBytes).digest('hex');
        return `kc_${hash.substring(0, 32)}`;
    }

    // Input sanitization
    sanitizeInput(input) {
        if (typeof input !== 'string') return input;
        
        // Remove potential XSS vectors
        let sanitized = validator.escape(input);
        
        // Remove SQL injection patterns
        sanitized = sanitized.replace(/('|(\\')|(;)|(\\)|(--)|(\s*(union|select|insert|update|delete|drop|create|alter|exec|execute)\s*)/gi, '');
        
        return sanitized.trim();
    }

    // Rate limiting configurations
    getRateLimiters() {
        return {
            // General API rate limiting
            general: rateLimit({
                windowMs: 15 * 60 * 1000, // 15 minutes
                max: 1000, // limit each IP to 1000 requests per windowMs
                message: 'Too many requests from this IP, please try again later.',
                standardHeaders: true,
                legacyHeaders: false,
            }),

            // Authentication rate limiting
            auth: rateLimit({
                windowMs: 15 * 60 * 1000, // 15 minutes
                max: 5, // limit each IP to 5 login attempts per windowMs
                message: 'Too many login attempts, please try again later.',
                skipSuccessfulRequests: true,
            }),

            // Trading rate limiting
            trading: rateLimit({
                windowMs: 1 * 60 * 1000, // 1 minute
                max: 100, // limit each IP to 100 trading requests per minute
                message: 'Trading rate limit exceeded, please slow down.',
            }),

            // AI requests rate limiting
            ai: rateLimit({
                windowMs: 5 * 60 * 1000, // 5 minutes
                max: 20, // limit each IP to 20 AI requests per 5 minutes
                message: 'AI service rate limit exceeded, please wait.',
            }),

            // Quantum computing rate limiting
            quantum: rateLimit({
                windowMs: 10 * 60 * 1000, // 10 minutes
                max: 5, // limit each IP to 5 quantum requests per 10 minutes
                message: 'Quantum service rate limit exceeded, please wait.',
            })
        };
    }

    // Security headers configuration
    getSecurityHeaders() {
        return helmet({
            contentSecurityPolicy: {
                directives: {
                    defaultSrc: ["'self'"],
                    styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
                    scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'"],
                    imgSrc: ["'self'", "data:", "https:"],
                    fontSrc: ["'self'", "https://fonts.gstatic.com"],
                    connectSrc: ["'self'", "ws:", "wss:", "https://api.kontourcoin.com"],
                    frameSrc: ["'none'"],
                    objectSrc: ["'none'"],
                    mediaSrc: ["'self'"],
                    manifestSrc: ["'self'"],
                    workerSrc: ["'self'"]
                }
            },
            crossOriginEmbedderPolicy: false,
            hsts: {
                maxAge: 31536000,
                includeSubDomains: true,
                preload: true
            },
            noSniff: true,
            frameguard: { action: 'deny' },
            xssFilter: true,
            referrerPolicy: { policy: 'strict-origin-when-cross-origin' }
        });
    }

    // CORS configuration
    getCORSConfig() {
        return {
            origin: function (origin, callback) {
                const allowedOrigins = [
                    'https://kontourcoin.com',
                    'https://www.kontourcoin.com',
                    'https://app.kontourcoin.com',
                    'http://localhost:3000', // Development only
                ];
                
                if (!origin || allowedOrigins.includes(origin)) {
                    callback(null, true);
                } else {
                    callback(new Error('Not allowed by CORS'));
                }
            },
            credentials: true,
            methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
            allowedHeaders: ['Content-Type', 'Authorization', 'X-API-Key', 'X-Requested-With'],
            exposedHeaders: ['X-Total-Count', 'X-Rate-Limit-Remaining'],
            maxAge: 86400 // 24 hours
        };
    }

    // Two-Factor Authentication
    generate2FASecret() {
        return crypto.randomBytes(20).toString('hex');
    }

    // Generate TOTP token
    generateTOTP(secret, window = 0) {
        const epoch = Math.round(Date.now() / 1000.0);
        const time = Math.floor((epoch + window * 30) / 30);
        
        const hmac = crypto.createHmac('sha1', Buffer.from(secret, 'hex'));
        hmac.update(Buffer.from(time.toString(16).padStart(16, '0'), 'hex'));
        const hash = hmac.digest();
        
        const offset = hash[hash.length - 1] & 0xf;
        const code = ((hash[offset] & 0x7f) << 24) |
                    ((hash[offset + 1] & 0xff) << 16) |
                    ((hash[offset + 2] & 0xff) << 8) |
                    (hash[offset + 3] & 0xff);
        
        return (code % 1000000).toString().padStart(6, '0');
    }

    // Verify TOTP token
    verifyTOTP(token, secret, window = 1) {
        for (let i = -window; i <= window; i++) {
            if (this.generateTOTP(secret, i) === token) {
                return true;
            }
        }
        return false;
    }

    // Session management
    generateSessionId() {
        return crypto.randomBytes(32).toString('hex');
    }

    // Audit logging
    logSecurityEvent(event, userId, ip, userAgent, details = {}) {
        const logEntry = {
            timestamp: new Date().toISOString(),
            event,
            userId,
            ip,
            userAgent,
            details,
            severity: this.getEventSeverity(event)
        };

        // In production, send to centralized logging system
        console.log('SECURITY_EVENT:', JSON.stringify(logEntry));
        
        return logEntry;
    }

    // Get event severity level
    getEventSeverity(event) {
        const severityMap = {
            'login_success': 'info',
            'login_failure': 'warning',
            'password_change': 'info',
            'api_key_generated': 'info',
            'suspicious_activity': 'high',
            'rate_limit_exceeded': 'medium',
            'unauthorized_access': 'high',
            'data_breach_attempt': 'critical'
        };
        
        return severityMap[event] || 'medium';
    }

    // IP whitelist/blacklist management
    isIPAllowed(ip, whitelist = [], blacklist = []) {
        if (blacklist.includes(ip)) return false;
        if (whitelist.length === 0) return true;
        return whitelist.includes(ip);
    }

    // Generate secure random string
    generateSecureRandom(length = 32) {
        return crypto.randomBytes(length).toString('hex');
    }

    // Hash sensitive data for storage
    hashSensitiveData(data) {
        return crypto.createHash('sha256').update(data).digest('hex');
    }
}

module.exports = SecurityManager;
