// Advanced Kontour Coin Website Animations and Interactions
class KontourAdvancedAnimations {
    constructor() {
        this.init();
    }

    init() {
        this.setupScrollAnimations();
        this.setupParallaxEffects();
        this.setupMouseTracker();
        this.setupAdvancedChart();
        this.setupGemEffects();
        this.setupTypewriterEffect();
        this.setupIntersectionObserver();
        this.setupAdvancedParticles();
    }

    // Advanced scroll-triggered animations
    setupScrollAnimations() {
        const animatedElements = document.querySelectorAll('.feature-card, .stat-card, .roadmap-card');
        
        const observerOptions = {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.style.animation = 'slideInUp 0.8s ease-out forwards';
                    entry.target.style.opacity = '1';
                }
            });
        }, observerOptions);

        animatedElements.forEach(el => {
            el.style.opacity = '0';
            observer.observe(el);
        });
    }

    // Parallax scrolling effects
    setupParallaxEffects() {
        window.addEventListener('scroll', () => {
            const scrolled = window.pageYOffset;
            const parallaxElements = document.querySelectorAll('.particle, .shape');
            
            parallaxElements.forEach((element, index) => {
                const speed = 0.5 + (index * 0.1);
                const yPos = -(scrolled * speed);
                element.style.transform = `translateY(${yPos}px)`;
            });
        });
    }

    // Mouse tracking for interactive effects
    setupMouseTracker() {
        let mouseX = 0, mouseY = 0;
        
        document.addEventListener('mousemove', (e) => {
            mouseX = e.clientX;
            mouseY = e.clientY;
            
            // Update gem positions based on mouse
            const gems = document.querySelectorAll('.gem-icon, .widget-gem, .badge-icon');
            gems.forEach((gem, index) => {
                const rect = gem.getBoundingClientRect();
                const centerX = rect.left + rect.width / 2;
                const centerY = rect.top + rect.height / 2;
                
                const deltaX = (mouseX - centerX) * 0.02;
                const deltaY = (mouseY - centerY) * 0.02;
                
                gem.style.transform = `translate(${deltaX}px, ${deltaY}px) scale(1.1)`;
            });
        });

        // Reset gem positions when mouse leaves
        document.addEventListener('mouseleave', () => {
            const gems = document.querySelectorAll('.gem-icon, .widget-gem, .badge-icon');
            gems.forEach(gem => {
                gem.style.transform = 'translate(0px, 0px) scale(1)';
            });
        });
    }

    // Advanced chart with real-time updates
    setupAdvancedChart() {
        const canvas = document.getElementById('heroChart');
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        const width = canvas.width;
        const height = canvas.height;

        // Generate realistic price data
        let priceData = [];
        let basePrice = 1.25;
        
        for (let i = 0; i < 50; i++) {
            basePrice += (Math.random() - 0.5) * 0.1;
            priceData.push(Math.max(0.5, basePrice));
        }

        const drawChart = () => {
            ctx.clearRect(0, 0, width, height);
            
            // Create gradient
            const gradient = ctx.createLinearGradient(0, 0, 0, height);
            gradient.addColorStop(0, 'rgba(139, 92, 246, 0.3)');
            gradient.addColorStop(1, 'rgba(139, 92, 246, 0.05)');
            
            // Draw area
            ctx.beginPath();
            ctx.moveTo(0, height);
            
            priceData.forEach((price, index) => {
                const x = (index / (priceData.length - 1)) * width;
                const y = height - ((price - 0.5) / 2) * height;
                
                if (index === 0) {
                    ctx.lineTo(x, y);
                } else {
                    ctx.lineTo(x, y);
                }
            });
            
            ctx.lineTo(width, height);
            ctx.closePath();
            ctx.fillStyle = gradient;
            ctx.fill();
            
            // Draw line
            ctx.beginPath();
            priceData.forEach((price, index) => {
                const x = (index / (priceData.length - 1)) * width;
                const y = height - ((price - 0.5) / 2) * height;
                
                if (index === 0) {
                    ctx.moveTo(x, y);
                } else {
                    ctx.lineTo(x, y);
                }
            });
            ctx.strokeStyle = '#8b5cf6';
            ctx.lineWidth = 2;
            ctx.stroke();
        };

        // Update chart every 2 seconds
        setInterval(() => {
            priceData.shift();
            basePrice += (Math.random() - 0.5) * 0.05;
            priceData.push(Math.max(0.5, basePrice));
            
            // Update price display
            const priceElement = document.getElementById('heroPrice');
            if (priceElement) {
                priceElement.textContent = `$${basePrice.toFixed(4)}`;
            }
            
            drawChart();
        }, 2000);

        drawChart();
    }

    // Enhanced gem effects
    setupGemEffects() {
        const gems = document.querySelectorAll('.gem-icon, .widget-gem, .badge-icon');
        
        gems.forEach(gem => {
            gem.addEventListener('click', () => {
                // Create sparkle effect
                this.createSparkleEffect(gem);
                
                // Gem explosion animation
                gem.style.animation = 'gemExplode 0.6s ease-out';
                
                setTimeout(() => {
                    gem.style.animation = '';
                }, 600);
            });
        });
    }

    // Create sparkle effect around gems
    createSparkleEffect(element) {
        const rect = element.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        
        for (let i = 0; i < 8; i++) {
            const sparkle = document.createElement('div');
            sparkle.className = 'sparkle-effect';
            sparkle.style.cssText = `
                position: fixed;
                width: 4px;
                height: 4px;
                background: linear-gradient(45deg, #8b5cf6, #a855f7);
                border-radius: 50%;
                pointer-events: none;
                z-index: 9999;
                left: ${centerX}px;
                top: ${centerY}px;
            `;
            
            document.body.appendChild(sparkle);
            
            const angle = (i / 8) * Math.PI * 2;
            const distance = 50 + Math.random() * 30;
            const endX = centerX + Math.cos(angle) * distance;
            const endY = centerY + Math.sin(angle) * distance;
            
            sparkle.animate([
                { transform: 'translate(0, 0) scale(1)', opacity: 1 },
                { transform: `translate(${endX - centerX}px, ${endY - centerY}px) scale(0)`, opacity: 0 }
            ], {
                duration: 800,
                easing: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)'
            }).onfinish = () => sparkle.remove();
        }
    }

    // Typewriter effect for hero text
    setupTypewriterEffect() {
        const titleElement = document.querySelector('.title-line');
        if (!titleElement) return;

        const text = titleElement.textContent;
        titleElement.textContent = '';
        titleElement.style.opacity = '1';
        
        let index = 0;
        const typeWriter = () => {
            if (index < text.length) {
                titleElement.textContent += text.charAt(index);
                index++;
                setTimeout(typeWriter, 100);
            }
        };
        
        setTimeout(typeWriter, 1000);
    }

    // Advanced intersection observer for complex animations
    setupIntersectionObserver() {
        const observerOptions = {
            threshold: [0.1, 0.5, 0.9],
            rootMargin: '0px'
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                const ratio = entry.intersectionRatio;
                const element = entry.target;
                
                if (element.classList.contains('hero-stats')) {
                    element.style.transform = `scale(${0.8 + ratio * 0.2})`;
                    element.style.opacity = ratio;
                }
                
                if (element.classList.contains('trading-widget')) {
                    element.style.transform = `translateY(${(1 - ratio) * 50}px)`;
                }
            });
        }, observerOptions);

        document.querySelectorAll('.hero-stats, .trading-widget').forEach(el => {
            observer.observe(el);
        });
    }

    // Advanced particle system
    setupAdvancedParticles() {
        const particleContainer = document.querySelector('.particle-container');
        if (!particleContainer) return;

        // Create additional dynamic particles
        for (let i = 0; i < 20; i++) {
            const particle = document.createElement('div');
            particle.className = 'dynamic-particle';
            particle.style.cssText = `
                position: absolute;
                width: ${2 + Math.random() * 4}px;
                height: ${2 + Math.random() * 4}px;
                background: linear-gradient(135deg, #8b5cf6, #a855f7);
                border-radius: 50%;
                opacity: ${0.3 + Math.random() * 0.4};
                left: ${Math.random() * 100}%;
                top: ${Math.random() * 100}%;
                animation: dynamicFloat ${5 + Math.random() * 10}s ease-in-out infinite;
                animation-delay: ${Math.random() * 5}s;
            `;
            
            particleContainer.appendChild(particle);
        }
    }
}

// CSS animations for advanced effects
const advancedStyles = `
    @keyframes slideInUp {
        from {
            opacity: 0;
            transform: translateY(30px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }

    @keyframes gemExplode {
        0% { transform: scale(1); }
        50% { transform: scale(1.5) rotate(180deg); }
        100% { transform: scale(1) rotate(360deg); }
    }

    @keyframes dynamicFloat {
        0%, 100% {
            transform: translateY(0px) translateX(0px);
        }
        25% {
            transform: translateY(-20px) translateX(10px);
        }
        50% {
            transform: translateY(-10px) translateX(-10px);
        }
        75% {
            transform: translateY(-30px) translateX(5px);
        }
    }

    .sparkle-effect {
        box-shadow: 0 0 10px rgba(139, 92, 246, 0.8);
    }

    .dynamic-particle {
        filter: blur(0.5px);
        box-shadow: 0 0 6px rgba(139, 92, 246, 0.4);
    }
`;

// Inject advanced styles
const styleSheet = document.createElement('style');
styleSheet.textContent = advancedStyles;
document.head.appendChild(styleSheet);

// Initialize advanced animations when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new KontourAdvancedAnimations();
    console.log('💎 Kontour Coin Advanced Animations Initialized!');
});
