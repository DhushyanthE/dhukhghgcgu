#!/usr/bin/env node

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🚀 KONTOUR COIN GITHUB PAGES DEPLOYMENT');
console.log('=======================================\n');

// Check if git is initialized
function initializeGit() {
    try {
        execSync('git status', { stdio: 'pipe' });
        console.log('✅ Git repository already initialized');
        return true;
    } catch (error) {
        console.log('📦 Initializing Git repository...');
        try {
            execSync('git init', { stdio: 'inherit' });
            console.log('✅ Git repository initialized');
            return true;
        } catch (initError) {
            console.error('❌ Failed to initialize Git:', initError.message);
            return false;
        }
    }
}

// Create GitHub Pages configuration
function createGitHubPagesConfig() {
    console.log('⚙️ Creating GitHub Pages configuration...');
    
    // Create .github/workflows directory
    const workflowDir = '.github/workflows';
    if (!fs.existsSync(workflowDir)) {
        fs.mkdirSync(workflowDir, { recursive: true });
    }
    
    // Create GitHub Actions workflow for deployment
    const workflowContent = `name: Deploy Kontour Coin to GitHub Pages

on:
  push:
    branches: [ main ]
  pull_request:
    branches: [ main ]

permissions:
  contents: read
  pages: write
  id-token: write

concurrency:
  group: "pages"
  cancel-in-progress: false

jobs:
  deploy:
    environment:
      name: github-pages
      url: \${{ steps.deployment.outputs.page_url }}
    runs-on: ubuntu-latest
    steps:
      - name: Checkout
        uses: actions/checkout@v4
        
      - name: Setup Pages
        uses: actions/configure-pages@v4
        
      - name: Upload artifact
        uses: actions/upload-pages-artifact@v3
        with:
          path: './website'
          
      - name: Deploy to GitHub Pages
        id: deployment
        uses: actions/deploy-pages@v4
`;
    
    fs.writeFileSync(path.join(workflowDir, 'deploy.yml'), workflowContent);
    console.log('✅ Created GitHub Actions workflow');
    
    // Create CNAME file for custom domain
    const cnameContent = 'www.kontourcoin.com';
    fs.writeFileSync('website/CNAME', cnameContent);
    console.log('✅ Created CNAME file for custom domain');
    
    // Create .nojekyll file to bypass Jekyll processing
    fs.writeFileSync('website/.nojekyll', '');
    console.log('✅ Created .nojekyll file');
}

// Prepare files for deployment
function prepareDeployment() {
    console.log('📦 Preparing files for deployment...');
    
    // Update API endpoints to use relative paths for GitHub Pages
    const jsFiles = [
        'website/scripts/wallet.js',
        'website/scripts/realtime.js',
        'website/scripts/workflow.js'
    ];
    
    jsFiles.forEach(file => {
        if (fs.existsSync(file)) {
            let content = fs.readFileSync(file, 'utf8');
            
            // Replace localhost URLs with demo/mock endpoints
            content = content
                .replace(/http:\/\/localhost:3001/g, 'https://api.kontourcoin.com')
                .replace(/http:\/\/localhost:8035/g, 'https://realtime.kontourcoin.com')
                .replace(/http:\/\/localhost:8000/g, 'https://workflows.kontourcoin.com')
                .replace(/ws:\/\/localhost:8035/g, 'wss://realtime.kontourcoin.com');
            
            fs.writeFileSync(file, content);
            console.log(`✅ Updated ${file}`);
        }
    });
    
    // Create a simple README for the repository
    const readmeContent = `# 💎 Kontour Coin - AI-Powered Cryptocurrency Platform

## 🌐 Live Demo
Visit: [www.kontourcoin.com](https://www.kontourcoin.com)

## 🚀 Features
- 💰 Multi-chain Wallet (8 cryptocurrencies)
- 🔄 Real-time Token Swapping
- 🤖 AI-Powered Workflow Automation
- 🗺️ Interactive Development Roadmap
- 💎 Purple Gem Branding
- 📱 Responsive Design

## 🛠️ Technology Stack
- Frontend: HTML5, CSS3, JavaScript
- Backend: Node.js, Express
- Real-time: WebSocket, Socket.io
- Deployment: GitHub Pages
- Domain: www.kontourcoin.com

## 📊 Platform Stats
- 5 Development Phases
- 35+ Milestones
- 100K TPS Target
- 50+ Countries Expansion

Built with ❤️ by the Kontour Coin Team
`;
    
    fs.writeFileSync('README.md', readmeContent);
    console.log('✅ Created README.md');
}

// Commit and push to GitHub
function deployToGitHub() {
    console.log('🚀 Deploying to GitHub...');
    
    try {
        // Add all files
        execSync('git add .', { stdio: 'inherit' });
        console.log('✅ Files staged');
        
        // Commit changes
        const commitMessage = `Deploy Kontour Coin Platform v1.0.0

🎯 Features:
- 💎 Purple Gem Branding
- 💰 Multi-chain Wallet
- 🔄 AI Workflows
- 🗺️ Interactive Roadmap
- 📱 Responsive Design

🌐 Live at: www.kontourcoin.com`;
        
        execSync(`git commit -m "${commitMessage}"`, { stdio: 'inherit' });
        console.log('✅ Changes committed');
        
        // Check if remote exists
        try {
            execSync('git remote get-url origin', { stdio: 'pipe' });
            console.log('✅ Remote origin already configured');
        } catch (error) {
            console.log('⚠️ No remote origin found');
            console.log('📝 Please add your GitHub repository as origin:');
            console.log('   git remote add origin https://github.com/yourusername/kontour-coin.git');
            return false;
        }
        
        // Push to GitHub
        execSync('git push -u origin main', { stdio: 'inherit' });
        console.log('✅ Pushed to GitHub');
        
        return true;
        
    } catch (error) {
        console.error('❌ Deployment failed:', error.message);
        return false;
    }
}

// Main deployment function
async function main() {
    try {
        console.log('Starting GitHub Pages deployment...\n');
        
        // Step 1: Initialize Git
        if (!initializeGit()) {
            process.exit(1);
        }
        
        // Step 2: Create GitHub Pages configuration
        createGitHubPagesConfig();
        
        // Step 3: Prepare deployment files
        prepareDeployment();
        
        // Step 4: Deploy to GitHub
        const deployed = deployToGitHub();
        
        if (deployed) {
            console.log('\n🎉 DEPLOYMENT INITIATED!');
            console.log('========================');
            console.log('🌐 Your Kontour Coin platform is being deployed!');
            console.log('');
            console.log('📋 Next Steps:');
            console.log('1. Go to your GitHub repository settings');
            console.log('2. Navigate to Pages section');
            console.log('3. Enable GitHub Pages from Actions');
            console.log('4. Configure custom domain: www.kontourcoin.com');
            console.log('5. Wait for DNS propagation (24-48 hours)');
            console.log('');
            console.log('🔗 GitHub Repository: https://github.com/yourusername/kontour-coin');
            console.log('🌐 Live URL (after setup): https://www.kontourcoin.com');
            console.log('');
            console.log('💎 Platform Features Ready:');
            console.log('   ✅ Purple Gem Branding');
            console.log('   ✅ Multi-chain Wallet');
            console.log('   ✅ AI Workflows');
            console.log('   ✅ Interactive Roadmap');
            console.log('   ✅ Responsive Design');
        } else {
            console.log('\n⚠️ DEPLOYMENT SETUP COMPLETE');
            console.log('============================');
            console.log('Files are ready for GitHub deployment.');
            console.log('Please add your GitHub repository as remote origin and push manually.');
        }
        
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
