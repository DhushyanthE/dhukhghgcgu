#!/usr/bin/env node

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🌐 KONTOUR COIN DOMAIN DEPLOYMENT');
console.log('=================================');
console.log('🎯 Target: www.kontourcoin.com');
console.log('💎 Platform: Kontour Coin AI-Powered Cryptocurrency\n');

// Configuration
const DOMAIN = 'kontourcoin.com';
const WWW_DOMAIN = 'www.kontourcoin.com';
const PROJECT_NAME = 'kontour-coin-platform';

// Check prerequisites
function checkPrerequisites() {
    console.log('🔍 Checking prerequisites...');
    
    // Check Vercel CLI
    try {
        execSync('vercel --version', { stdio: 'pipe' });
        console.log('✅ Vercel CLI installed');
    } catch (error) {
        console.log('❌ Vercel CLI not found. Installing...');
        try {
            execSync('npm install -g vercel@latest', { stdio: 'inherit' });
            console.log('✅ Vercel CLI installed');
        } catch (installError) {
            console.error('❌ Failed to install Vercel CLI');
            return false;
        }
    }
    
    // Check required files
    const requiredFiles = [
        'vercel.json',
        'package.json',
        'website/index.html',
        'website/styles/main.css',
        'website/scripts/main.js'
    ];
    
    for (const file of requiredFiles) {
        if (fs.existsSync(file)) {
            console.log(`✅ ${file}`);
        } else {
            console.error(`❌ Missing: ${file}`);
            return false;
        }
    }
    
    return true;
}

// Update API endpoints for production
function updateProductionConfig() {
    console.log('\n🔧 Updating configuration for production...');
    
    const configUpdates = [
        {
            file: 'website/scripts/wallet.js',
            replacements: [
                { from: /http:\/\/localhost:3001/g, to: 'https://www.kontourcoin.com/api/wallet' },
                { from: /localhost:3001/g, to: 'www.kontourcoin.com' }
            ]
        },
        {
            file: 'website/scripts/realtime.js',
            replacements: [
                { from: /http:\/\/localhost:8035/g, to: 'https://www.kontourcoin.com/api/realtime' },
                { from: /ws:\/\/localhost:8035/g, to: 'wss://www.kontourcoin.com/api/realtime' },
                { from: /localhost:8035/g, to: 'www.kontourcoin.com' }
            ]
        },
        {
            file: 'website/scripts/workflow.js',
            replacements: [
                { from: /http:\/\/localhost:8000/g, to: 'https://www.kontourcoin.com/api/workflows' },
                { from: /localhost:8000/g, to: 'www.kontourcoin.com' }
            ]
        }
    ];
    
    configUpdates.forEach(({ file, replacements }) => {
        if (fs.existsSync(file)) {
            let content = fs.readFileSync(file, 'utf8');
            let updated = false;
            
            replacements.forEach(({ from, to }) => {
                if (content.match(from)) {
                    content = content.replace(from, to);
                    updated = true;
                }
            });
            
            if (updated) {
                fs.writeFileSync(file, content);
                console.log(`✅ Updated ${file}`);
            }
        }
    });
    
    // Update meta tags for SEO
    updateMetaTags();
}

// Update meta tags and SEO
function updateMetaTags() {
    const indexPath = 'website/index.html';
    if (fs.existsSync(indexPath)) {
        let content = fs.readFileSync(indexPath, 'utf8');
        
        // Update canonical URL
        content = content.replace(
            /<link rel="canonical"[^>]*>/g,
            '<link rel="canonical" href="https://www.kontourcoin.com">'
        );
        
        // Add/update Open Graph URLs
        content = content.replace(
            /<meta property="og:url"[^>]*>/g,
            '<meta property="og:url" content="https://www.kontourcoin.com">'
        );
        
        // Add structured data
        const structuredData = `
    <script type="application/ld+json">
    {
        "@context": "https://schema.org",
        "@type": "Organization",
        "name": "Kontour Coin",
        "url": "https://www.kontourcoin.com",
        "logo": "https://www.kontourcoin.com/assets/kontour-logo.svg",
        "description": "AI-Powered Cryptocurrency Platform with Workflow Automation",
        "sameAs": [
            "https://twitter.com/kontourcoin",
            "https://github.com/kontour-coin"
        ]
    }
    </script>`;
        
        if (!content.includes('application/ld+json')) {
            content = content.replace('</head>', structuredData + '\n</head>');
        }
        
        fs.writeFileSync(indexPath, content);
        console.log('✅ Updated SEO meta tags');
    }
}

// Deploy to Vercel with custom domain
function deployToVercel() {
    console.log('\n🚀 Deploying to Vercel...');
    
    try {
        // Check authentication
        try {
            const whoami = execSync('vercel whoami', { encoding: 'utf8', stdio: 'pipe' });
            console.log(`✅ Authenticated as: ${whoami.trim()}`);
        } catch (error) {
            console.log('🔐 Please authenticate with Vercel...');
            execSync('vercel login', { stdio: 'inherit' });
        }
        
        // Deploy to production
        console.log('📦 Deploying to production...');
        const deployCommand = `vercel --prod --yes --name ${PROJECT_NAME}`;
        const deployOutput = execSync(deployCommand, { 
            encoding: 'utf8',
            stdio: 'pipe'
        });
        
        console.log('✅ Deployment successful!');
        
        // Extract deployment URL
        const urlMatch = deployOutput.match(/https:\/\/[^\s]+/);
        const deploymentUrl = urlMatch ? urlMatch[0] : null;
        
        if (deploymentUrl) {
            console.log(`📍 Deployment URL: ${deploymentUrl}`);
            return deploymentUrl;
        }
        
        return null;
        
    } catch (error) {
        console.error('❌ Deployment failed:', error.message);
        return null;
    }
}

// Configure custom domain
function configureDomain(deploymentUrl) {
    console.log('\n🌐 Configuring custom domain...');
    
    try {
        // Add domains to Vercel project
        console.log(`🔗 Adding ${DOMAIN} to project...`);
        try {
            execSync(`vercel domains add ${DOMAIN} --yes`, { stdio: 'pipe' });
            console.log(`✅ Added ${DOMAIN}`);
        } catch (error) {
            console.log(`⚠️ ${DOMAIN} may already be configured`);
        }
        
        console.log(`🔗 Adding ${WWW_DOMAIN} to project...`);
        try {
            execSync(`vercel domains add ${WWW_DOMAIN} --yes`, { stdio: 'pipe' });
            console.log(`✅ Added ${WWW_DOMAIN}`);
        } catch (error) {
            console.log(`⚠️ ${WWW_DOMAIN} may already be configured`);
        }
        
        // Set up domain aliases
        console.log('🔄 Setting up domain aliases...');
        try {
            execSync(`vercel alias ${deploymentUrl} ${WWW_DOMAIN}`, { stdio: 'pipe' });
            console.log(`✅ Aliased to ${WWW_DOMAIN}`);
        } catch (error) {
            console.log('⚠️ Alias may already exist');
        }
        
        return true;
        
    } catch (error) {
        console.error('❌ Domain configuration failed:', error.message);
        return false;
    }
}

// Display DNS configuration instructions
function showDNSInstructions() {
    console.log('\n📋 DNS CONFIGURATION REQUIRED');
    console.log('=============================');
    console.log('Please configure the following DNS records with your domain registrar:\n');
    
    console.log('🔹 For the root domain (kontourcoin.com):');
    console.log('   Type: A');
    console.log('   Name: @');
    console.log('   Value: 76.76.19.61');
    console.log('   TTL: 3600\n');
    
    console.log('🔹 For the www subdomain (www.kontourcoin.com):');
    console.log('   Type: CNAME');
    console.log('   Name: www');
    console.log('   Value: cname.vercel-dns.com');
    console.log('   TTL: 3600\n');
    
    console.log('📝 Additional DNS Records (Optional):');
    console.log('   Type: TXT');
    console.log('   Name: @');
    console.log('   Value: "v=spf1 include:_spf.vercel.com ~all"');
    console.log('   Purpose: Email security\n');
    
    console.log('⏱️ DNS propagation may take 24-48 hours to complete worldwide.');
    console.log('🔍 You can check DNS propagation at: https://dnschecker.org/\n');
}

// Test deployment
function testDeployment() {
    console.log('🧪 TESTING DEPLOYMENT');
    console.log('=====================');
    
    const testUrls = [
        `https://${WWW_DOMAIN}`,
        `https://${WWW_DOMAIN}/api/wallet/health`,
        `https://${WWW_DOMAIN}/api/realtime/health`,
        `https://${WWW_DOMAIN}/api/workflows/health`
    ];
    
    console.log('📍 Test these URLs once DNS propagates:');
    testUrls.forEach(url => {
        console.log(`   🔗 ${url}`);
    });
}

// Main deployment function
async function main() {
    try {
        console.log('Starting deployment process...\n');
        
        // Step 1: Check prerequisites
        if (!checkPrerequisites()) {
            console.error('❌ Prerequisites check failed');
            process.exit(1);
        }
        
        // Step 2: Update configuration
        updateProductionConfig();
        
        // Step 3: Deploy to Vercel
        const deploymentUrl = deployToVercel();
        if (!deploymentUrl) {
            console.error('❌ Deployment failed');
            process.exit(1);
        }
        
        // Step 4: Configure custom domain
        const domainConfigured = configureDomain(deploymentUrl);
        
        // Step 5: Show DNS instructions
        showDNSInstructions();
        
        // Step 6: Show test URLs
        testDeployment();
        
        // Success message
        console.log('\n🎉 DEPLOYMENT COMPLETE!');
        console.log('=======================');
        console.log('🌐 Your Kontour Coin platform is being deployed to:');
        console.log(`   📍 Primary: https://${WWW_DOMAIN}`);
        console.log(`   📍 Alternate: https://${DOMAIN}`);
        console.log('\n💎 Platform Features:');
        console.log('   ✅ Purple Gem Branding');
        console.log('   ✅ Multi-chain Wallet (8 cryptocurrencies)');
        console.log('   ✅ Real-time Token Swapping');
        console.log('   ✅ AI-Powered Workflow Automation');
        console.log('   ✅ Interactive Roadmap');
        console.log('   ✅ Real-time Analytics');
        console.log('   ✅ Responsive Design');
        console.log('\n⚠️ IMPORTANT: Configure DNS records as shown above!');
        console.log('🕐 Allow 24-48 hours for full DNS propagation.');
        
    } catch (error) {
        console.error('❌ Deployment failed:', error.message);
        process.exit(1);
    }
}

// Run deployment
if (require.main === module) {
    main();
}

module.exports = { main };
