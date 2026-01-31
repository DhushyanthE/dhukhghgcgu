#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

console.log('⚡ PRODUCTION OPTIMIZATION');
console.log('=========================\n');

// Minify CSS files
function minifyCSS() {
    console.log('🎨 Optimizing CSS files...');
    
    const cssFiles = [
        'website/styles/main.css',
        'website/styles/wallet.css',
        'website/styles/workflow.css',
        'website/styles/roadmap.css',
        'website/styles/realtime.css',
        'website/styles/logo.css'
    ];
    
    cssFiles.forEach(file => {
        if (fs.existsSync(file)) {
            let content = fs.readFileSync(file, 'utf8');
            
            // Basic CSS minification
            content = content
                .replace(/\/\*[\s\S]*?\*\//g, '') // Remove comments
                .replace(/\s+/g, ' ') // Collapse whitespace
                .replace(/;\s*}/g, '}') // Remove unnecessary semicolons
                .replace(/\s*{\s*/g, '{') // Clean braces
                .replace(/;\s*/g, ';') // Clean semicolons
                .replace(/,\s*/g, ',') // Clean commas
                .trim();
            
            // Create minified version
            const minFile = file.replace('.css', '.min.css');
            fs.writeFileSync(minFile, content);
            console.log(`✅ Minified: ${file} → ${minFile}`);
        }
    });
}

// Optimize JavaScript files
function optimizeJS() {
    console.log('\n📜 Optimizing JavaScript files...');
    
    const jsFiles = [
        'website/scripts/main.js',
        'website/scripts/wallet.js',
        'website/scripts/workflow.js',
        'website/scripts/roadmap.js',
        'website/scripts/realtime.js'
    ];
    
    jsFiles.forEach(file => {
        if (fs.existsSync(file)) {
            let content = fs.readFileSync(file, 'utf8');
            
            // Basic JS optimization
            content = content
                .replace(/\/\/.*$/gm, '') // Remove single-line comments
                .replace(/\/\*[\s\S]*?\*\//g, '') // Remove multi-line comments
                .replace(/console\.log\([^)]*\);?/g, '') // Remove console.logs
                .replace(/console\.warn\([^)]*\);?/g, '') // Remove console.warns
                .replace(/\s+/g, ' ') // Collapse whitespace
                .trim();
            
            // Update file with optimized content
            fs.writeFileSync(file, content);
            console.log(`✅ Optimized: ${file}`);
        }
    });
}

// Update HTML to use minified CSS
function updateHTMLReferences() {
    console.log('\n📄 Updating HTML references...');
    
    const htmlFile = 'website/index.html';
    if (fs.existsSync(htmlFile)) {
        let content = fs.readFileSync(htmlFile, 'utf8');
        
        // Replace CSS references with minified versions
        content = content
            .replace(/styles\/main\.css/g, 'styles/main.min.css')
            .replace(/styles\/wallet\.css/g, 'styles/wallet.min.css')
            .replace(/styles\/workflow\.css/g, 'styles/workflow.min.css')
            .replace(/styles\/roadmap\.css/g, 'styles/roadmap.min.css')
            .replace(/styles\/realtime\.css/g, 'styles/realtime.min.css')
            .replace(/styles\/logo\.css/g, 'styles/logo.min.css');
        
        fs.writeFileSync(htmlFile, content);
        console.log('✅ Updated HTML references to minified CSS');
    }
}

// Add performance optimizations
function addPerformanceOptimizations() {
    console.log('\n🚀 Adding performance optimizations...');
    
    const htmlFile = 'website/index.html';
    if (fs.existsSync(htmlFile)) {
        let content = fs.readFileSync(htmlFile, 'utf8');
        
        // Add preload hints for critical resources
        const preloadHints = `
    <!-- Preload critical resources -->
    <link rel="preload" href="styles/main.min.css" as="style">
    <link rel="preload" href="scripts/main.js" as="script">
    <link rel="preload" href="assets/kontour-logo.svg" as="image">
    
    <!-- DNS prefetch for external resources -->
    <link rel="dns-prefetch" href="//cdn.jsdelivr.net">
    <link rel="dns-prefetch" href="//cdnjs.cloudflare.com">
    <link rel="dns-prefetch" href="//fonts.googleapis.com">
    
    <!-- Preconnect to critical third-party origins -->
    <link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin>
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>`;
        
        if (!content.includes('rel="preload"')) {
            content = content.replace('<title>', preloadHints + '\n    <title>');
        }
        
        // Add async/defer to non-critical scripts
        content = content
            .replace(/<script src="https:\/\/cdn\.jsdelivr\.net\/npm\/socket\.io/g, 
                '<script async src="https://cdn.jsdelivr.net/npm/socket.io')
            .replace(/<script src="https:\/\/cdn\.jsdelivr\.net\/npm\/chart\.js/g, 
                '<script async src="https://cdn.jsdelivr.net/npm/chart.js');
        
        fs.writeFileSync(htmlFile, content);
        console.log('✅ Added performance optimizations');
    }
}

// Create service worker for caching
function createServiceWorker() {
    console.log('\n🔧 Creating service worker...');
    
    const swContent = `
// Kontour Coin Service Worker
const CACHE_NAME = 'kontour-coin-v1.0.0';
const urlsToCache = [
    '/',
    '/styles/main.min.css',
    '/styles/wallet.min.css',
    '/styles/workflow.min.css',
    '/styles/roadmap.min.css',
    '/styles/realtime.min.css',
    '/styles/logo.min.css',
    '/scripts/main.js',
    '/scripts/wallet.js',
    '/scripts/workflow.js',
    '/scripts/roadmap.js',
    '/scripts/realtime.js',
    '/assets/kontour-logo.svg'
];

self.addEventListener('install', event => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => cache.addAll(urlsToCache))
    );
});

self.addEventListener('fetch', event => {
    event.respondWith(
        caches.match(event.request)
            .then(response => {
                if (response) {
                    return response;
                }
                return fetch(event.request);
            })
    );
});`;
    
    fs.writeFileSync('website/sw.js', swContent);
    console.log('✅ Created service worker');
    
    // Register service worker in HTML
    const htmlFile = 'website/index.html';
    if (fs.existsSync(htmlFile)) {
        let content = fs.readFileSync(htmlFile, 'utf8');
        
        const swRegistration = `
    <script>
        if ('serviceWorker' in navigator) {
            window.addEventListener('load', () => {
                navigator.serviceWorker.register('/sw.js')
                    .then(registration => console.log('SW registered'))
                    .catch(error => console.log('SW registration failed'));
            });
        }
    </script>`;
        
        if (!content.includes('serviceWorker')) {
            content = content.replace('</body>', swRegistration + '\n</body>');
            fs.writeFileSync(htmlFile, content);
            console.log('✅ Registered service worker');
        }
    }
}

// Create robots.txt and sitemap.xml
function createSEOFiles() {
    console.log('\n🔍 Creating SEO files...');
    
    // Create robots.txt
    const robotsContent = `User-agent: *
Allow: /

Sitemap: https://www.kontourcoin.com/sitemap.xml

# Kontour Coin - AI-Powered Cryptocurrency Platform`;
    
    fs.writeFileSync('website/robots.txt', robotsContent);
    console.log('✅ Created robots.txt');
    
    // Create sitemap.xml
    const sitemapContent = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
    <url>
        <loc>https://www.kontourcoin.com/</loc>
        <lastmod>${new Date().toISOString().split('T')[0]}</lastmod>
        <changefreq>daily</changefreq>
        <priority>1.0</priority>
    </url>
    <url>
        <loc>https://www.kontourcoin.com/#wallet</loc>
        <lastmod>${new Date().toISOString().split('T')[0]}</lastmod>
        <changefreq>weekly</changefreq>
        <priority>0.8</priority>
    </url>
    <url>
        <loc>https://www.kontourcoin.com/#workflow-dashboard</loc>
        <lastmod>${new Date().toISOString().split('T')[0]}</lastmod>
        <changefreq>weekly</changefreq>
        <priority>0.8</priority>
    </url>
    <url>
        <loc>https://www.kontourcoin.com/#roadmap</loc>
        <lastmod>${new Date().toISOString().split('T')[0]}</lastmod>
        <changefreq>monthly</changefreq>
        <priority>0.7</priority>
    </url>
</urlset>`;
    
    fs.writeFileSync('website/sitemap.xml', sitemapContent);
    console.log('✅ Created sitemap.xml');
}

// Main optimization function
function main() {
    console.log('Starting production optimization...\n');
    
    try {
        minifyCSS();
        optimizeJS();
        updateHTMLReferences();
        addPerformanceOptimizations();
        createServiceWorker();
        createSEOFiles();
        
        console.log('\n🎉 OPTIMIZATION COMPLETE!');
        console.log('=========================');
        console.log('✅ CSS files minified');
        console.log('✅ JavaScript optimized');
        console.log('✅ HTML references updated');
        console.log('✅ Performance optimizations added');
        console.log('✅ Service worker created');
        console.log('✅ SEO files generated');
        console.log('\n🚀 Your Kontour Coin platform is now production-ready!');
        
    } catch (error) {
        console.error('❌ Optimization failed:', error.message);
        process.exit(1);
    }
}

// Run optimization
if (require.main === module) {
    main();
}

module.exports = { main };
