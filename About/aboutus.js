// Header scroll effect
window.addEventListener('scroll', function () {
    const header = document.getElementById('header');
    if (window.scrollY > 50) {
        header.classList.add('scrolled');
    } else {
        header.classList.remove('scrolled');
    }
});

// Story Slider
let currentSlide = 0;
const slides = document.querySelectorAll('.slider-slide');
const indicators = document.querySelectorAll('.slider-indicator');

function showSlide(index) {
    // Hide all slides
    slides.forEach(slide => slide.classList.remove('active'));
    indicators.forEach(indicator => indicator.classList.remove('active'));

    // Show current slide
    slides[index].classList.add('active');
    indicators[index].classList.add('active');

    currentSlide = index;
}

// Auto-advance slides
setInterval(() => {
    let nextSlide = (currentSlide + 1) % slides.length;
    showSlide(nextSlide);
}, 9000);

// Add click events to indicators
indicators.forEach((indicator, index) => {
    indicator.addEventListener('click', () => {
        showSlide(index);
    });
});

// Scroll after load handlers
window.addEventListener('load', () => {
    if (sessionStorage.getItem('scrollAfterLoad') === 'true') {
        window.scrollBy(0, 700);
        sessionStorage.removeItem('scrollAfterLoad');
    }
});

document.getElementById('aboutLink')?.addEventListener('click', () => {
    sessionStorage.setItem('scrollAfterLoad', 'true');
});

window.addEventListener('load', () => {
    if (sessionStorage.getItem('scrollAfterLoad2') === 'true') {
        window.scrollBy(0, 2200);
        sessionStorage.removeItem('scrollAfterLoad2');
    }
});

document.getElementById('OurJou')?.addEventListener('click', () => {
    sessionStorage.setItem('scrollAfterLoad2', 'true');
});

window.addEventListener('load', () => {
    if (sessionStorage.getItem('scrollAfterLoad3') === 'true') {
        window.scrollBy(0, 1200);
        sessionStorage.removeItem('scrollAfterLoad3');
    }
});

document.getElementById('OurCore')?.addEventListener('click', () => {
    sessionStorage.setItem('scrollAfterLoad3', 'true');
});

// Professional easing function
function easeOutQuart(t) {
    return 1 - (--t) * t * t * t;
}

// Animated Number Counter
function animateNumbers() {
    const numberElements = document.querySelectorAll('.impact-number');
    
    if (numberElements.length === 0) {
        console.log('No impact numbers found');
        return;
    }

    console.log('Animating', numberElements.length, 'numbers');

    numberElements.forEach((element, index) => {
        const target = parseInt(element.getAttribute('data-target'));
        
        if (isNaN(target)) {
            console.log('Invalid target for element:', element);
            return;
        }

        console.log('Element', index, 'target:', target);

        const duration = 2000;
        const startDelay = index * 200;

        setTimeout(() => {
            let startTime = null;

            function animate(currentTime) {
                if (!startTime) startTime = currentTime;
                const elapsed = currentTime - startTime;
                const progress = Math.min(elapsed / duration, 1);
                
                const easedProgress = easeOutQuart(progress);
                const current = Math.floor(easedProgress * target);
                
                element.textContent = current;

                if (progress < 1) {
                    requestAnimationFrame(animate);
                } else {
                    // Final value with suffix
                    const cardIndex = Array.from(numberElements).indexOf(element);
                    if (cardIndex === 3) {
                        element.textContent = target + '%';
                    } else {
                        element.textContent = target + '+';
                    }

                    element.style.transform = 'scale(1.1)';
                    setTimeout(() => {
                        element.style.transform = 'scale(1)';
                    }, 200);
                }
            }

            requestAnimationFrame(animate);
        }, startDelay);
    });
}

// Initialize counter animation when DOM is ready
document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM Content Loaded');
    
    const impactSection = document.querySelector('#impact');
    let hasAnimated = false;

    if (impactSection) {
        console.log('Impact section found');
        
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                console.log('Intersection observed:', entry.isIntersecting, 'hasAnimated:', hasAnimated);
                
                if (entry.isIntersecting && !hasAnimated) {
                    console.log('Starting animation');
                    setTimeout(() => {
                        animateNumbers();
                        hasAnimated = true;
                    }, 300);
                }
            });
        }, {
            threshold: 0.3,
            rootMargin: '0px 0px -50px 0px'
        });

        observer.observe(impactSection);
    } else {
        console.log('Impact section not found');
    }
});
  