
   
    // FAQ functionality
    const faqItems = document.querySelectorAll('.faq-item');

    faqItems.forEach(item => {
        const question = item.querySelector('.faq-question');

        question.addEventListener('click', () => {
            // Close other FAQ items
            faqItems.forEach(otherItem => {
                if (otherItem !== item) {
                    otherItem.classList.remove('active');
                }
            });

            // Toggle current FAQ item
            item.classList.toggle('active');
        });
    });

   
    // Header scroll effect
    window.addEventListener('scroll', function() {
        const header = document.getElementById('header');
        if (header) {
            if (window.scrollY > 50) {
                header.classList.add('scrolled');
            } else {
                header.classList.remove('scrolled');
            }
        }
    });

    // Booking modal functionality
    window.openBookingModal = function() {
        const modal = document.getElementById('bookingModal');
        if (modal) {
            modal.style.display = 'block';
            document.body.style.overflow = 'hidden';
        }
    };

    window.closeBookingModal = function() {
        const modal = document.getElementById('bookingModal');
        if (modal) {
            modal.style.display = 'none';
            document.body.style.overflow = 'auto';
        }
    };

    // Close modal when clicking outside
    window.addEventListener('click', function(event) {
        const modal = document.getElementById('bookingModal');
        if (modal && event.target === modal) {
            closeBookingModal();
        }
    });


// Navigation step functions for booking modal
window.nextStep = function(currentStep) {
    // Implementation for next step in booking modal
    console.log('Next step from:', currentStep);
};

window.previousStep = function(currentStep) {
    // Implementation for previous step in booking modal
    console.log('Previous step from:', currentStep);
};

// Initialize Flatpickr for date input
document.addEventListener('DOMContentLoaded', function() {
    // Flashcard flip functionality for mobile
    const flashcards = document.querySelectorAll('.flashcard');
    flashcards.forEach(card => {
        card.addEventListener('click', function() {
            // Toggle flipped class on click (for mobile/touch devices)
            this.classList.toggle('flipped');
        });
    });

    const dateInput = document.getElementById('dateInput');
    if (dateInput) {
        flatpickr(dateInput, {
            minDate: "today",
            dateFormat: "Y-m-d",
            onChange: function(selectedDates, dateStr, instance) {
                const nextBtn = document.getElementById('dateNextBtn');
                if (nextBtn) {
                    nextBtn.disabled = !dateStr;
                }
            }
        });
    }

    // Time slot selection
    document.querySelectorAll('.booking-time-slot').forEach(slot => {
        slot.addEventListener('click', function() {
            // Remove active class from all slots
            document.querySelectorAll('.booking-time-slot').forEach(s => {
                s.classList.remove('active');
            });
            
            // Add active class to clicked slot
            this.classList.add('active');
            
            // Enable next button
            const nextBtn = document.getElementById('timeNextBtn');
            if (nextBtn) {
                nextBtn.disabled = false;
            }
        });
    });

    // Form submission
    const bookingForm = document.getElementById('bookingFormPage');
    if (bookingForm) {
        bookingForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            // Basic form validation
            const name = document.getElementById('bookingName').value;
            const email = document.getElementById('bookingEmail').value;
            const phone = document.getElementById('bookingPhone').value;
            
            let isValid = true;
            
            // Reset errors
            document.querySelectorAll('.error-text').forEach(error => {
                error.textContent = '';
            });
            
            // Name validation
            if (!name.trim()) {
                document.getElementById('nameError').textContent = 'Name is required';
                isValid = false;
            }
            
            // Email validation
            if (!email.trim()) {
                document.getElementById('emailError').textContent = 'Email is required';
                isValid = false;
            } else if (!isValidEmail(email)) {
                document.getElementById('emailError').textContent = 'Please enter a valid email';
                isValid = false;
            }
            
            // Phone validation
            if (!phone.trim()) {
                document.getElementById('phoneError').textContent = 'Phone is required';
                isValid = false;
            }
            
            if (isValid) {
                // Simulate form submission
                console.log('Form submitted successfully');
                
                // Show success message
                const successPage = document.getElementById('bookingSuccessPage');
                const step4 = document.getElementById('step4');
                if (successPage && step4) {
                    step4.style.display = 'none';
                    successPage.style.display = 'block';
                    
                    // Close modal after 3 seconds
                    setTimeout(() => {
                        closeBookingModal();
                    }, 3000);
                }
            }
        });
    }
    
    // Close mobile menu when clicking links
    const allNavLinks = document.querySelectorAll('.nav-links a:not(.about-toggle):not(.nav-services-toggle)');
    allNavLinks.forEach(link => {
        link.addEventListener('click', function() {
            if (window.innerWidth <= 768) {
                const navLinksContainer = document.querySelector('.nav-links');
                const mobileBtn = document.querySelector('.mobile-menu-btn');
                
                if (navLinksContainer) navLinksContainer.classList.remove('active');
                if (mobileBtn) mobileBtn.classList.remove('active');
                document.body.classList.remove('menu-open');
                document.body.style.overflow = '';
            }
        });
    });
    
    // Close menu when clicking outside
    document.addEventListener('click', function(e) {
        if (window.innerWidth <= 768) {
            const navLinksContainer = document.querySelector('.nav-links');
            const mobileBtn = document.querySelector('.mobile-menu-btn');
            
            if (navLinksContainer && 
                navLinksContainer.classList.contains('active') && 
                !navLinksContainer.contains(e.target) && 
                !mobileBtn.contains(e.target)) {
                navLinksContainer.classList.remove('active');
                mobileBtn.classList.remove('active');
                document.body.classList.remove('menu-open');
                document.body.style.overflow = '';
            }
        }
    });
    
    // Handle window resize
    window.addEventListener('resize', function() {
        if (window.innerWidth > 768) {
            const navLinksContainer = document.querySelector('.nav-links');
            const mobileBtn = document.querySelector('.mobile-menu-btn');
            
            if (navLinksContainer) navLinksContainer.classList.remove('active');
            if (mobileBtn) mobileBtn.classList.remove('active');
            document.body.classList.remove('menu-open');
            document.body.style.overflow = '';
        }
    });
});

// Email validation helper function
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}
