// Header animation on load
document.addEventListener('DOMContentLoaded', function () {
    const header = document.getElementById('header');
    header.classList.add('loaded');
});

// Scroll Animation Observer with performance optimization
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver(function (entries) {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            // Use requestAnimationFrame to prevent layout thrashing
            requestAnimationFrame(() => {
                entry.target.classList.add('visible');
            });
        }
    });
}, observerOptions);

// Observe all animation elements when DOM is loaded
document.addEventListener('DOMContentLoaded', function () {
    // Throttle animations on mobile for better performance
    const isMobile = window.innerWidth <= 768;
    const animationDelay = isMobile ? 0.05 : 0.1;

    // Add animation classes to elements
    const sections = document.querySelectorAll('section');
    sections.forEach((section, index) => {
        if (index % 2 === 0) {
            section.classList.add('fade-in');
        } else {
            section.classList.add('slide-in-left');
        }
        observer.observe(section);
    });

    // Service cards animation with mobile optimization
    const serviceCards = document.querySelectorAll('.service-card');
    serviceCards.forEach((card, index) => {
        const delay = isMobile ? index * animationDelay : index * 0.1;
        card.style.animationDelay = `${delay}s`;
        card.classList.add('scale-in');
        observer.observe(card);
    });

    // Stat boxes animation
    const statBoxes = document.querySelectorAll('.stat-box');
    statBoxes.forEach((box, index) => {
        const delay = isMobile ? index * animationDelay : index * 0.2;
        box.style.animationDelay = `${delay}s`;
        box.classList.add('bounce-in');
        observer.observe(box);
    });

    // Testimonial cards animation
    const testimonialCards = document.querySelectorAll('.testimonial-card');
    testimonialCards.forEach((card, index) => {
        const delay = isMobile ? index * animationDelay : index * 1.25;
        card.style.animationDelay = `${delay}s`;
        card.classList.add('slide-in-right');
        observer.observe(card);
    });

    // Industry cards animation
    const industryCards = document.querySelectorAll('.industry-card');
    industryCards.forEach((card, index) => {
        const delay = isMobile ? index * animationDelay : index * 1.1;
        card.style.animationDelay = `${delay}s`;
        card.classList.add('fade-in');
        observer.observe(card);
    });

    // Contact form animation
    const contactForm = document.querySelector('.contact-form');
    if (contactForm) {
        contactForm.classList.add('slide-in-right');
        observer.observe(contactForm);
    }

    // Contact info animation
    const contactInfo = document.querySelector('.contact-info');
    if (contactInfo) {
        contactInfo.classList.add('slide-in-left');
        observer.observe(contactInfo);
    }
});

// Number counter animation for stats
function animateValue(element, start, end, duration) {
    let startTimestamp = null;
    const step = (timestamp) => {
        if (!startTimestamp) startTimestamp = timestamp;
        const progress = Math.min((timestamp - startTimestamp) / duration, 1);
        element.textContent = Math.floor(progress * (end - start) + start);
        if (progress < 1) {
            window.requestAnimationFrame(step);
        }
    };
    window.requestAnimationFrame(step);
}

// Trigger number animation when stats come into view
const statsObserver = new IntersectionObserver(function (entries) {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const statNumbers = entry.target.querySelectorAll('.stat-number');
            statNumbers.forEach(number => {
                const finalValue = parseInt(number.textContent);
                number.textContent = '0';
                setTimeout(() => {
                    animateValue(number, 0, finalValue, 2000);
                }, 500);
            });
            statsObserver.unobserve(entry.target);
        }
    });
}, { threshold: 0.5 });

document.addEventListener('DOMContentLoaded', function () {
    const statsSection = document.querySelector('.stats');
    if (statsSection) {
        statsObserver.observe(statsSection);
    }
});

// Contact Form Functionality with localStorage database
// Contact Form with LocalStorage Database (Working Solution)
document.addEventListener('DOMContentLoaded', function () {
    const contactForm = document.getElementById('contactForm');
    const formMessage = document.getElementById('form-message');

    // Real-time email validation
    const emailInput = document.getElementById('email');
    if (emailInput) {
        emailInput.addEventListener('input', function() {
            const emailValue = this.value.trim();
            const validationHint = this.nextElementSibling;
            
            if (emailValue.length > 0) {
                const emailRegex = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.(com|org|net|edu|gov|in|co|uk|us|info|biz|io|tech|dev)$/i;
                
                if (!emailRegex.test(emailValue)) {
                    this.style.borderColor = '#dc3545';
                    if (validationHint) {
                        validationHint.style.color = '#dc3545';
                        validationHint.textContent = 'Please enter a valid email address (e.g., name@example.com)';
                    }
                } else {
                    this.style.borderColor = '#28a745';
                    if (validationHint) {
                        validationHint.style.color = '#28a745';
                        validationHint.textContent = 'Valid email address';
                    }
                }
            } else {
                this.style.borderColor = '';
                if (validationHint) {
                    validationHint.style.color = '';
                    validationHint.textContent = 'Enter a valid email address';
                }
            }
        });
    }

    if (contactForm) {
        contactForm.addEventListener('submit', function (e) {
            e.preventDefault();

            const submitBtn = contactForm.querySelector('.submit-btn');
            const originalText = submitBtn.textContent;

            submitBtn.disabled = true;
            submitBtn.textContent = 'Saving...';
            formMessage.style.display = 'none';

            const formData = {
                id: Date.now(), // Unique ID
                name: document.getElementById('name').value.trim(),
                email: document.getElementById('email').value.trim(),
                phone: document.getElementById('phone').value.trim(),
                subject: document.getElementById('subject').value.trim(),
                message: document.getElementById('message').value.trim(),
                timestamp: new Date().toLocaleString(),
                ip: 'local',
                status: 'new'
            };

            // Enhanced Validation
            if (!formData.name || !formData.email || !formData.phone || !formData.subject || !formData.message) {
                showMessage('Please fill in all required fields.', 'error');
                submitBtn.disabled = false;
                submitBtn.textContent = originalText;
                return;
            }

            // Name validation (min 2 characters)
            if (formData.name.length < 2) {
                showMessage('Name must be at least 2 characters long.', 'error');
                submitBtn.disabled = false;
                submitBtn.textContent = originalText;
                return;
            }

            // Subject validation (min 5 characters)
            if (formData.subject.length < 5) {
                showMessage('Subject must be at least 5 characters long.', 'error');
                submitBtn.disabled = false;
                submitBtn.textContent = originalText;
                return;
            }

            // Message validation (min 10 characters)
            if (formData.message.length < 10) {
                showMessage('Message must be at least 10 characters long.', 'error');
                submitBtn.disabled = false;
                submitBtn.textContent = originalText;
                return;
            }

            if (!isValidEmail(formData.email)) {
                showMessage('Please enter a valid email address.', 'error');
                submitBtn.disabled = false;
                submitBtn.textContent = originalText;
                return;
            }

            // Phone validation (10 digits)
            const phoneDigits = formData.phone.replace(/\D/g, '');
            if (phoneDigits.length !== 10) {
                showMessage('Please enter a valid 10-digit phone number.', 'error');
                submitBtn.disabled = false;
                submitBtn.textContent = originalText;
                return;
            }

            // Save to database via API
            fetch('https://www.zonixtec.com/server/contact/save-contact.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(formData)
            })
            .then(response => response.json())
            .then(data => {
                submitBtn.disabled = false;
                submitBtn.textContent = originalText;
                
                if (data.success) {
                    // Also save to localStorage as backup
                    try {
                        saveToLocalDatabase(formData);
                        displayAllMessages();
                    } catch (e) {
                    }
                    
                    // Show success modal
                    document.getElementById('successModal').style.display = 'flex';
                    contactForm.reset();
                } else {
                    showMessage(data.message || 'Failed to submit form. Please try again.', 'error');
                }
            })
            .catch(error => {
                submitBtn.disabled = false;
                submitBtn.textContent = originalText;
                showMessage('Network error. Please check your connection and try again.', 'error');
            })
        });
    }

    // Save to localStorage database
    function saveToLocalDatabase(formData) {
        // Get existing messages or initialize empty array
        const existingMessages = JSON.parse(localStorage.getItem('zonixtec_contact_messages') || '[]');

        // Add new message with unique ID
        formData.id = Date.now();
        formData.timestamp = new Date().toLocaleString();

        // Add to array
        existingMessages.push(formData);

        // Save back to localStorage (max 50 messages to prevent overflow)
        const trimmedMessages = existingMessages.slice(-50);
        localStorage.setItem('zonixtec_contact_messages', JSON.stringify(trimmedMessages));

        return formData.id;
    }

    // Display all saved messages in console (for testing)
    function displayAllMessages() {
        const messages = JSON.parse(localStorage.getItem('zonixtec_contact_messages') || '[]');

        // Show recent messages
        if (messages.length > 0) {
            messages.slice(-3).forEach(msg => {
            });
        }
    }

    function showMessage(text, type) {
        formMessage.textContent = text;
        formMessage.style.display = 'block';
        formMessage.style.backgroundColor = type === 'success'
            ? 'rgba(39, 174, 96, 0.1)'
            : 'rgba(231, 76, 60, 0.1)';
        formMessage.style.color = type === 'success' ? '#27ae60' : '#e74c3c';
        formMessage.style.border = `1px solid ${type === 'success' ? '#27ae60' : '#e74c3c'}`;

        if (type === 'success') {
            setTimeout(() => {
                formMessage.style.display = 'none';
            }, 5000);
        }
    }

    function isValidEmail(email) {
        // Strict email validation - only accepts valid TLDs
        const emailRegex = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.(com|org|net|edu|gov|in|co|uk|us|info|biz|io|tech|dev)$/i;
        return emailRegex.test(email);
    }

    // Display existing messages on page load
    setTimeout(() => {
        displayAllMessages();
    }, 1000);
});

// Viewport height fix for mobile
function setVh() {
    let vh = window.innerHeight * 0.01;
    document.documentElement.style.setProperty('--vh', `${vh}px`);
}

setVh();
window.addEventListener('resize', setVh);
window.addEventListener('orientationchange', () => {
    setTimeout(setVh, 100);
});

// Prevent layout shifts during animations
document.addEventListener('DOMContentLoaded', function () {
    // Add loaded class to prevent FOUC
    document.body.classList.add('loaded');

    // Add a small delay before starting animations to ensure layout is stable
    setTimeout(() => {
        document.body.classList.add('animations-ready');
    }, 100);
});

// Ensure video plays on mobile
document.addEventListener('DOMContentLoaded', function() {
    const video = document.querySelector('.hero-bg-video');
    if (video) {
        // Force video attributes for mobile
        video.setAttribute('playsinline', '');
        video.setAttribute('muted', '');
        video.muted = true;
        video.playsInline = true;
        
        // Try to play immediately
        const playPromise = video.play();
        if (playPromise !== undefined) {
            playPromise.catch(function(error) {
                // Play on first touch/click
                document.addEventListener('touchstart', function playVideo() {
                    video.play();
                    document.removeEventListener('touchstart', playVideo);
                }, { once: true });
                
                document.addEventListener('click', function playVideo() {
                    video.play();
                    document.removeEventListener('click', playVideo);
                }, { once: true });
            });
        }
    }
});

// Hero Slider Functionality - Text slides with synchronized background videos
let currentSlideIndex = 0;
let slides = null;
let videos = null;
let totalSlides = 0;
let autoSlideInterval = null;
let isTransitioning = false;

// Initialize slider elements
function initSlider() {
    slides = document.querySelectorAll('.slide');
    videos = document.querySelectorAll('.hero-bg-video');
    totalSlides = slides.length;
    
    
    // Force load all videos on mobile
    if (videos.length > 0) {
        videos.forEach((video, i) => {
            // Force video to load by setting src directly
            const source = video.querySelector('source');
            if (source && source.src) {
                video.src = source.src;
            }
            
            // Set required attributes for mobile
            video.muted = true;
            video.playsInline = true;
            video.loop = true;
            video.setAttribute('playsinline', '');
            video.setAttribute('webkit-playsinline', '');
            video.setAttribute('muted', '');
            
            // Force load
            video.load();
            
            if (i === 0) {
                video.classList.add('active');
                video.style.display = 'block';
                // Small delay to ensure video is loaded
                setTimeout(function() {
                    video.play().catch(function(e) {
                        // Try again on user interaction
                        document.addEventListener('touchstart', function playOnTouch() {
                            video.play();
                            document.removeEventListener('touchstart', playOnTouch);
                        }, { once: true });
                    });
                }, 100);
            } else {
                video.classList.remove('active');
                video.style.display = 'none';
                video.pause();
            }
        });
    }
    
}

// Function to show specific slide and sync video
function showSlide(index) {
    if (isTransitioning || !slides || !videos) return;
    isTransitioning = true;

    const prevIndex = currentSlideIndex;

    if (index < 0) {
        index = totalSlides - 1;
    } else if (index >= totalSlides) {
        index = 0;
    }

    currentSlideIndex = index;

    // Remove active and prev classes from all slides
    slides.forEach((slide, i) => {
        slide.classList.remove('active', 'prev');
    });

    // Add prev class to previous slide
    if (slides[prevIndex]) {
        slides[prevIndex].classList.add('prev');
    }

    // Add active class to current slide
    if (slides[currentSlideIndex]) {
        slides[currentSlideIndex].classList.add('active');
    }

    // Sync background videos with slides
    videos.forEach((video, i) => {
        if (i === currentSlideIndex) {
            video.classList.add('active');
            video.style.display = 'block';
            // Ensure video loads and plays on mobile
            video.load();
            setTimeout(function() {
                video.play().catch(function(e) {
                });
            }, 50);
        } else {
            video.classList.remove('active');
            video.style.display = 'none';
            video.pause();
        }
    });

    setTimeout(() => {
        isTransitioning = false;
    }, 800);
}

// Function to go to next slide
function nextSlide() {
    const nextIndex = (currentSlideIndex + 1) % totalSlides;
    showSlide(nextIndex);
}

// Function to go to previous slide
function prevSlide() {
    const prevIndex = currentSlideIndex === 0 ? totalSlides - 1 : currentSlideIndex - 1;
    showSlide(prevIndex);
}

// Function called by navigation buttons
function changeSlide(direction) {
    if (direction === 1) {
        nextSlide();
    } else {
        prevSlide();
    }
}

// Auto-play slider (8 seconds per slide)
function startAutoSlide() {
    if (autoSlideInterval) {
        clearInterval(autoSlideInterval);
    }
    autoSlideInterval = setInterval(() => {
        nextSlide();
    }, 8000);
}

// Initialize slider when DOM is loaded
document.addEventListener('DOMContentLoaded', function () {
    // Initialize slider elements first
    initSlider();
    
    // Start auto-play
    startAutoSlide();

    const heroSection = document.querySelector('.hero');
    const sliderControls = document.querySelectorAll('.prev-btn, .next-btn');

    if (heroSection) {
        // Pause on hover
        heroSection.addEventListener('mouseenter', () => {
            if (autoSlideInterval) {
                clearInterval(autoSlideInterval);
                autoSlideInterval = null;
            }
        });

        heroSection.addEventListener('mouseleave', () => {
            startAutoSlide();
        });

        sliderControls.forEach(control => {
            control.addEventListener('click', () => {
                if (autoSlideInterval) {
                    clearInterval(autoSlideInterval);
                    autoSlideInterval = null;
                }
                setTimeout(() => {
                    startAutoSlide();
                }, 3000);
            });
        });
    }
        
    document.addEventListener('keydown', function (e) {
        const isInputField = e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA';
        
        if (e.key === 'ArrowLeft' && !isInputField) {
            e.preventDefault();
            prevSlide();
            startAutoSlide();
        } else if (e.key === 'ArrowRight' && !isInputField) {
            e.preventDefault();
            nextSlide();
            startAutoSlide();
        } else if (e.key === ' ' && !isInputField) {
            e.preventDefault();
            if (autoSlideInterval) {
                clearInterval(autoSlideInterval);
                autoSlideInterval = null;
            } else {
                startAutoSlide();
            }
        }
    });

    let touchStartX = 0;
    let touchEndX = 0;
    let touchStartY = 0;
    let touchEndY = 0;

    heroSection?.addEventListener('touchstart', function (e) {
        touchStartX = e.changedTouches[0].screenX;
        touchStartY = e.changedTouches[0].screenY;
    }, { passive: true });

    heroSection?.addEventListener('touchend', function (e) {
        touchEndX = e.changedTouches[0].screenX;
        touchEndY = e.changedTouches[0].screenY;
        handleSwipe();
    }, { passive: true });

    function handleSwipe() {
        const swipeThreshold = 50;
        const diffX = touchStartX - touchEndX;
        const diffY = Math.abs(touchStartY - touchEndY);

        if (Math.abs(diffX) > swipeThreshold && diffY < swipeThreshold) {
            if (diffX > 0) {
                nextSlide();
            } else {
                prevSlide();
            }
            startAutoSlide();
        }
    }
});

// Make functions global for onclick handlers
window.changeSlide = changeSlide;

document.addEventListener('DOMContentLoaded', function () {
    const scrollItems = document.querySelectorAll('.scroll-content-item');
    let currentIndex = 0;
    let autoScrollInterval;

    function showSlide(index) {
        // Remove active class from all items
        scrollItems.forEach(item => item.classList.remove('active'));

        // Add active class to current item
        if (scrollItems[index]) {
            scrollItems[index].classList.add('active');
        }

        currentIndex = index;
    }

    function nextSlide() {
        const nextIndex = (currentIndex + 1) % scrollItems.length;
        showSlide(nextIndex);
    }

    function startAutoScroll() {
        return setInterval(nextSlide, 3000); // Change slide every 3 seconds
    }

    // Initialize
    if (scrollItems.length > 0) {
        showSlide(0); // Start with first slide
        autoScrollInterval = startAutoScroll();

        // Pause on hover
        const aboutSection = document.querySelector('.about-scroll-section');
        if (aboutSection) {
            aboutSection.addEventListener('mouseenter', () => {
                clearInterval(autoScrollInterval);
            });

            aboutSection.addEventListener('mouseleave', () => {
                autoScrollInterval = startAutoScroll();
            });
        }

        // Pause when page is not visible
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                clearInterval(autoScrollInterval);
            } else {
                autoScrollInterval = startAutoScroll();
            }
        });
    }
});

// Tablet navbar alignment fix
function optimizeNavbarForTablet() {
    const nav = document.querySelector('nav');
    const navLinks = document.querySelector('.nav-links');
    const isTablet = window.innerWidth >= 769 && window.innerWidth <= 1024;

    if (isTablet && navLinks) {
        // Ensure proper flex alignment
        navLinks.style.display = 'flex';
        navLinks.style.alignItems = 'center';
        navLinks.style.justifyContent = 'flex-end';
        navLinks.style.gap = '20px';
        navLinks.style.flexWrap = 'nowrap';

        // Adjust CTA button spacing
        const ctaButton = document.querySelector('.cta-buttons');
        if (ctaButton) {
            ctaButton.style.marginLeft = '10px';
            ctaButton.style.flexShrink = '0';
        }

        // Adjust dropdown positioning
        const dropdowns = document.querySelectorAll('.dropdown');
        dropdowns.forEach(dropdown => {
            dropdown.style.position = 'relative';
        });
    }
}

// Run on load and resize
document.addEventListener('DOMContentLoaded', optimizeNavbarForTablet);
window.addEventListener('resize', optimizeNavbarForTablet);

// Handle tablet touch events for dropdowns
document.addEventListener('DOMContentLoaded', function () {
    const isTablet = window.innerWidth >= 769 && window.innerWidth <= 1024;

    if (isTablet) {
        const dropdownToggles = document.querySelectorAll('.dropdown-toggle');

        dropdownToggles.forEach(toggle => {
            toggle.addEventListener('touchstart', function (e) {
                e.preventDefault();
                const dropdown = this.parentElement;
                const isOpen = dropdown.classList.contains('active');

                // Close all other dropdowns
                document.querySelectorAll('.dropdown.active').forEach(d => {
                    if (d !== dropdown) d.classList.remove('active');
                });


                dropdown.classList.toggle('active');
            });
        });

        document.addEventListener('touchstart', function (e) {
            if (!e.target.closest('.dropdown')) {
                document.querySelectorAll('.dropdown.active').forEach(dropdown => {
                    dropdown.classList.remove('active');
                });
            }
        });
    }
});

document.addEventListener("DOMContentLoaded", function () {
    const nameField = document.getElementById("name");

    if (nameField) {
        nameField.addEventListener("input", function () {
            const value = nameField.value.trim();

            if (value.length >= 2) {
                nameField.style.borderColor = "green";
            } else {
                nameField.style.borderColor = "red";
            }
        });
    }
});
