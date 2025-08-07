class PresentationApp {
    constructor() {
        this.currentSlide = 1;
        this.totalSlides = 15;
        this.slides = document.querySelectorAll('.slide');
        this.prevBtn = document.getElementById('prevBtn');
        this.nextBtn = document.getElementById('nextBtn');
        this.progressFill = document.getElementById('progressFill');
        this.currentSlideElement = document.getElementById('currentSlide');
        this.totalSlidesElement = document.getElementById('totalSlides');
        this.chart = null;
        
        this.init();
    }
    
    init() {
        this.setupEventListeners();
        this.updateSlide();
        this.createChart();
        this.updateTotalSlides();
    }
    
    setupEventListeners() {
        // Button navigation
        this.prevBtn.addEventListener('click', () => this.previousSlide());
        this.nextBtn.addEventListener('click', () => this.nextSlide());
        
        // Keyboard navigation
        document.addEventListener('keydown', (e) => {
            switch(e.key) {
                case 'ArrowLeft':
                case 'ArrowUp':
                    e.preventDefault();
                    this.previousSlide();
                    break;
                case 'ArrowRight':
                case 'ArrowDown':
                case ' ':
                    e.preventDefault();
                    this.nextSlide();
                    break;
                case 'Home':
                    e.preventDefault();
                    this.goToSlide(1);
                    break;
                case 'End':
                    e.preventDefault();
                    this.goToSlide(this.totalSlides);
                    break;
            }
        });
        
        // Touch/swipe support
        let startX = 0;
        let startY = 0;
        
        document.addEventListener('touchstart', (e) => {
            startX = e.touches[0].clientX;
            startY = e.touches[0].clientY;
        });
        
        document.addEventListener('touchend', (e) => {
            if (!startX || !startY) return;
            
            let endX = e.changedTouches[0].clientX;
            let endY = e.changedTouches[0].clientY;
            
            let deltaX = startX - endX;
            let deltaY = startY - endY;
            
            // Only trigger if horizontal swipe is dominant
            if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > 50) {
                if (deltaX > 0) {
                    this.nextSlide();
                } else {
                    this.previousSlide();
                }
            }
            
            startX = 0;
            startY = 0;
        });
        
        // Prevent context menu on long press
        document.addEventListener('contextmenu', (e) => {
            e.preventDefault();
        });
    }
    
    nextSlide() {
        if (this.currentSlide < this.totalSlides) {
            this.currentSlide++;
            this.updateSlide();
        }
    }
    
    previousSlide() {
        if (this.currentSlide > 1) {
            this.currentSlide--;
            this.updateSlide();
        }
    }
    
    goToSlide(slideNumber) {
        if (slideNumber >= 1 && slideNumber <= this.totalSlides) {
            this.currentSlide = slideNumber;
            this.updateSlide();
        }
    }
    
    updateSlide() {
        // Update slide visibility
        this.slides.forEach((slide, index) => {
            if (index === this.currentSlide - 1) {
                slide.classList.add('active');
            } else {
                slide.classList.remove('active');
            }
        });
        
        // Update progress bar
        const progress = (this.currentSlide / this.totalSlides) * 100;
        this.progressFill.style.width = `${progress}%`;
        
        // Update slide counter
        this.currentSlideElement.textContent = this.currentSlide;
        
        // Update navigation buttons
        this.prevBtn.disabled = this.currentSlide === 1;
        this.nextBtn.disabled = this.currentSlide === this.totalSlides;
        
        // Load chart when reaching financial slide
        if (this.currentSlide === 13 && !this.chart) {
            setTimeout(() => {
                this.createChart();
            }, 300);
        }
        
        // Add animation effects
        this.addSlideAnimations();
    }
    
    updateTotalSlides() {
        this.totalSlidesElement.textContent = this.totalSlides;
    }
    
    addSlideAnimations() {
        const activeSlide = document.querySelector('.slide.active');
        if (!activeSlide) return;
        
        // Animate elements within the slide
        const animatedElements = activeSlide.querySelectorAll(
            '.problem-item, .feature-card, .component, .stat-card, .impact-card, .team-member, .advantage-item, .phase-card'
        );
        
        animatedElements.forEach((element, index) => {
            element.style.opacity = '0';
            element.style.transform = 'translateY(20px)';
            
            setTimeout(() => {
                element.style.transition = 'all 0.6s cubic-bezier(0.16, 1, 0.3, 1)';
                element.style.opacity = '1';
                element.style.transform = 'translateY(0)';
            }, index * 100 + 200);
        });
        
        // Animate numbers/stats with counting effect
        const statNumbers = activeSlide.querySelectorAll('.stat-number, .impact-number');
        statNumbers.forEach(numberElement => {
            this.animateNumber(numberElement);
        });
    }
    
    animateNumber(element) {
        const text = element.textContent;
        const hasRupee = text.includes('₹');
        const hasPlus = text.includes('+');
        const hasPercent = text.includes('%');
        const hasX = text.includes('x');
        const hasCr = text.includes('Cr');
        const hasComma = text.includes(',');
        
        // Extract number from text
        let numberText = text.replace(/[₹,+%xCr\s]/g, '');
        const number = parseFloat(numberText);
        
        if (isNaN(number)) return;
        
        let current = 0;
        const increment = number / 30;
        const timer = setInterval(() => {
            current += increment;
            if (current >= number) {
                current = number;
                clearInterval(timer);
            }
            
            let displayNumber = Math.floor(current);
            let displayText = displayNumber.toString();
            
            // Add formatting back
            if (hasComma && displayNumber >= 1000) {
                displayText = displayNumber.toLocaleString('en-IN');
            }
            if (hasRupee) displayText = '₹' + displayText;
            if (hasCr) displayText = displayText + ' Cr';
            if (hasPlus) displayText = displayText + '+';
            if (hasPercent) displayText = displayText + '%';
            if (hasX) displayText = displayText + 'x';
            
            element.textContent = displayText;
        }, 50);
    }
    
    createChart() {
        const canvas = document.getElementById('revenueChart');
        if (!canvas) return;
        
        const ctx = canvas.getContext('2d');
        
        // Destroy existing chart if it exists
        if (this.chart) {
            this.chart.destroy();
        }
        
        // Chart data
        const data = {
            labels: ['Year 1', 'Year 2', 'Year 3'],
            datasets: [
                {
                    label: 'Revenue (₹ Crores)',
                    data: [2, 15, 45],
                    backgroundColor: '#1FB8CD',
                    borderColor: '#1FB8CD',
                    borderWidth: 2,
                    fill: false,
                    tension: 0.4
                },
                {
                    label: 'Users (Thousands)',
                    data: [10, 50, 150],
                    backgroundColor: '#FFC185',
                    borderColor: '#FFC185',
                    borderWidth: 2,
                    fill: false,
                    tension: 0.4,
                    yAxisID: 'y1'
                }
            ]
        };
        
        const config = {
            type: 'line',
            data: data,
            options: {
                responsive: true,
                maintainAspectRatio: false,
                interaction: {
                    mode: 'index',
                    intersect: false,
                },
                plugins: {
                    title: {
                        display: true,
                        text: 'Financial Growth Projections',
                        font: {
                            size: 16,
                            weight: 'bold'
                        },
                        color: getComputedStyle(document.documentElement)
                            .getPropertyValue('--color-text').trim()
                    },
                    legend: {
                        position: 'bottom',
                        labels: {
                            color: getComputedStyle(document.documentElement)
                                .getPropertyValue('--color-text').trim(),
                            padding: 20,
                            font: {
                                size: 12
                            }
                        }
                    }
                },
                scales: {
                    x: {
                        display: true,
                        title: {
                            display: true,
                            text: 'Timeline',
                            color: getComputedStyle(document.documentElement)
                                .getPropertyValue('--color-text-secondary').trim()
                        },
                        ticks: {
                            color: getComputedStyle(document.documentElement)
                                .getPropertyValue('--color-text-secondary').trim()
                        },
                        grid: {
                            color: getComputedStyle(document.documentElement)
                                .getPropertyValue('--color-border').trim()
                        }
                    },
                    y: {
                        type: 'linear',
                        display: true,
                        position: 'left',
                        title: {
                            display: true,
                            text: 'Revenue (₹ Crores)',
                            color: '#1FB8CD'
                        },
                        ticks: {
                            color: getComputedStyle(document.documentElement)
                                .getPropertyValue('--color-text-secondary').trim()
                        },
                        grid: {
                            color: getComputedStyle(document.documentElement)
                                .getPropertyValue('--color-border').trim()
                        }
                    },
                    y1: {
                        type: 'linear',
                        display: true,
                        position: 'right',
                        title: {
                            display: true,
                            text: 'Users (Thousands)',
                            color: '#FFC185'
                        },
                        ticks: {
                            color: getComputedStyle(document.documentElement)
                                .getPropertyValue('--color-text-secondary').trim()
                        },
                        grid: {
                            drawOnChartArea: false,
                        },
                    }
                }
            }
        };
        
        this.chart = new Chart(ctx, config);
    }
    
    // Add fullscreen functionality
    toggleFullscreen() {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen();
        } else {
            if (document.exitFullscreen) {
                document.exitFullscreen();
            }
        }
    }
}

// Initialize the presentation when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    const presentation = new PresentationApp();
    
    // Add fullscreen toggle on F11 or double-click
    document.addEventListener('keydown', (e) => {
        if (e.key === 'F11') {
            e.preventDefault();
            presentation.toggleFullscreen();
        }
    });
    
    // Add loading animation
    document.body.style.opacity = '0';
    setTimeout(() => {
        document.body.style.transition = 'opacity 0.5s ease-in-out';
        document.body.style.opacity = '1';
    }, 100);
    
    // Add hover effects for interactive elements
    const interactiveElements = document.querySelectorAll(
        '.problem-item, .feature-card, .component, .stat-card, .impact-card, .team-member, .advantage-item, .phase-card'
    );
    
    interactiveElements.forEach(element => {
        element.addEventListener('mouseenter', () => {
            element.style.transform = 'translateY(-4px) scale(1.02)';
        });
        
        element.addEventListener('mouseleave', () => {
            element.style.transform = 'translateY(0) scale(1)';
        });
    });
    
    // Add click sound effect (optional)
    const buttons = document.querySelectorAll('.nav-btn');
    buttons.forEach(button => {
        button.addEventListener('click', () => {
            // Add haptic feedback for mobile devices
            if (navigator.vibrate) {
                navigator.vibrate(50);
            }
        });
    });
    
    // Handle visibility change (pause animations when tab is not active)
    document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
            // Pause any running animations
            document.querySelectorAll('*').forEach(el => {
                el.style.animationPlayState = 'paused';
            });
        } else {
            // Resume animations
            document.querySelectorAll('*').forEach(el => {
                el.style.animationPlayState = 'running';
            });
        }
    });
});

// Add CSS for smooth transitions
const style = document.createElement('style');
style.textContent = `
    .slide-content * {
        transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
    }
    
    .problem-item:hover,
    .feature-card:hover,
    .component:hover,
    .stat-card:hover,
    .impact-card:hover,
    .team-member:hover,
    .advantage-item:hover,
    .phase-card:hover {
        box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
        border-color: var(--color-primary);
    }
    
    .nav-btn:active {
        transform: scale(0.95);
    }
    
    @keyframes fadeInUp {
        from {
            opacity: 0;
            transform: translateY(20px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }
    
    .slide.active .slide-content > * {
        animation: fadeInUp 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards;
    }
    
    .slide.active .slide-content > *:nth-child(2) {
        animation-delay: 0.1s;
    }
    
    .slide.active .slide-content > *:nth-child(3) {
        animation-delay: 0.2s;
    }
    
    .slide.active .slide-content > *:nth-child(4) {
        animation-delay: 0.3s;
    }
`;
document.head.appendChild(style);