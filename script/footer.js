    /**
     * Footer Functionality
     * Handles newsletter subscription and dropdown toggles
     */

    document.addEventListener('DOMContentLoaded', function() {
        // Newsletter functionality
        const btn = document.getElementById('newsletter-btn');
        const emailInput = document.getElementById('newsletter-email');
        const thankyou = document.getElementById('newsletter-thankyou');
        
        if(btn && emailInput && thankyou) {
            btn.addEventListener('click', function() {
                if(emailInput.value && /\S+@\S+\.\S+/.test(emailInput.value)) {
                    thankyou.style.display = 'block';
                    setTimeout(() => { 
                        thankyou.style.display = 'none'; 
                    }, 3000);
                    emailInput.value = '';
                } else {
                    emailInput.focus();
                    emailInput.style.borderColor = '#e74c3c';
                    setTimeout(() => { 
                        emailInput.style.borderColor = ''; 
                    }, 1500);
                }
            });
        }
        
        document.querySelectorAll('.footer-dropdown-header').forEach(header => {
                header.addEventListener('click', () => {
                    const parent = header.parentElement;
                    parent.classList.toggle('open');
                });
            });
        
        // Handle smooth scrolling for anchor links in footer
        document.querySelectorAll('.footer-links a[href*="#"]').forEach(anchor => {
            anchor.addEventListener('click', function(e) {
                const href = this.getAttribute('href');
                const hashIndex = href.indexOf('#');
                
                if (hashIndex !== -1) {
                    const targetId = href.substring(hashIndex + 1);
                    const targetPage = href.substring(0, hashIndex);
                    const currentPath = window.location.pathname;
                    
                    // Check if we're on the target page
                    if (targetPage && (currentPath.includes(targetPage) || currentPath.endsWith('aboutus.html'))) {
                        e.preventDefault();
                        const targetElement = document.getElementById(targetId);
                        if (targetElement) {
                            targetElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
                        }
                    }
                    // If not on target page, let the default navigation happen
                }
            });
        });
        
    });
