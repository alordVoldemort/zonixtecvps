document.addEventListener('DOMContentLoaded', function() {
    
    const header = document.getElementById('header');
    const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
    const navLinks = document.querySelector('.nav-links');
    const dropdowns = document.querySelectorAll('.dropdown');
    const body = document.body;
    const hamburgerLines = document.querySelectorAll('.hamburger-line');
    const mobileCloseBtn = document.querySelector('.mobile-close-btn');

    
    let mobileOverlay = document.querySelector('.mobile-overlay');
    if (!mobileOverlay) {
        mobileOverlay = document.createElement('div');
        mobileOverlay.classList.add('mobile-overlay');
        body.appendChild(mobileOverlay);
    }

    
    window.addEventListener('scroll', function() {
        if (window.scrollY > 50) {
            header?.classList.add('scrolled');
        } else {
            header?.classList.remove('scrolled');
        }
    });

    // Store scroll position when menu opens
    let scrollPosition = 0;

    function toggleMobileMenu() {
        const isActive = navLinks?.classList.contains('active');
        
        if (isActive) {
            // Closing menu - restore scroll position
            navLinks?.classList.remove('active');
            mobileMenuBtn?.classList.remove('active');
            mobileOverlay?.classList.remove('active');
            body.classList.remove('menu-open');
            body.style.top = '';
            window.scrollTo(0, scrollPosition);
            mobileMenuBtn?.setAttribute('aria-expanded', 'false');
            

            dropdowns.forEach(dropdown => dropdown.classList.remove('active'));
        } else {
            // Opening menu - save scroll position
            scrollPosition = window.pageYOffset;
            body.style.top = `-${scrollPosition}px`;
            navLinks?.classList.add('active');
            mobileMenuBtn?.classList.add('active');
            mobileOverlay?.classList.add('active');
            body.classList.add('menu-open');
            mobileMenuBtn?.setAttribute('aria-expanded', 'true');
        }
    }

    
    mobileMenuBtn?.addEventListener('click', function(e) {
        e.stopPropagation();
        toggleMobileMenu();
    });

    // Close button click handler
    mobileCloseBtn?.addEventListener('click', function(e) {
        e.stopPropagation();
        toggleMobileMenu();
    });

    
    mobileOverlay?.addEventListener('click', function() {
        if (navLinks?.classList.contains('active')) {
            toggleMobileMenu();
        }
    });


    document.addEventListener('click', function(e) {
        
        if (window.innerWidth <= 768) {
            const isClickInsideNav = navLinks?.contains(e.target);
            const isClickOnMenuBtn = mobileMenuBtn?.contains(e.target);
            const isMenuOpen = navLinks?.classList.contains('active');
            
            // Check if clicking on dropdown toggles or dropdown content
            const isAboutToggle = e.target.closest('.about-toggle');
            const isAboutDropdown = e.target.closest('.about-dropdown');
            const isAboutContent = e.target.closest('.about-container');
            const isAboutClose = e.target.closest('.about-close');
            const isServicesToggle = e.target.closest('.nav-services-toggle');
            const isServicesDropdown = e.target.closest('.nav-services-dropdown');
            const isServicesContent = e.target.closest('.nav-services-content');
            
            // Don't close menu if clicking on dropdowns, their toggles, content, or any interactive elements
            if (isAboutToggle || isAboutDropdown || isAboutContent || isAboutClose || 
                isServicesToggle || isServicesDropdown || isServicesContent) {
                return;
            }

            // Only close menu if clicking completely outside nav area
            if (isMenuOpen && !isClickInsideNav && !isClickOnMenuBtn) {
                toggleMobileMenu();
            }
        }
    });

    
    // Prevent dropdown content clicks from closing the dropdown on desktop
    const dropdownContents = document.querySelectorAll('.dropdown-content');
    dropdownContents.forEach(content => {
        content.addEventListener('click', function(e) {
            // Only stop propagation on desktop, not on mobile
            if (window.innerWidth > 768) {
                e.stopPropagation();
            }
        });
    });


    let resizeTimer;
    window.addEventListener('resize', function() {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(function() {
            if (window.innerWidth > 768) {
                
                navLinks?.classList.remove('active');
                mobileMenuBtn?.classList.remove('active');
                mobileOverlay?.classList.remove('active');
                body.classList.remove('menu-open');
                dropdowns.forEach(dropdown => dropdown.classList.remove('active'));
            }
        }, 150);
    });

    
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            if (navLinks?.classList.contains('active')) {
                toggleMobileMenu();
            }
            dropdowns.forEach(dropdown => dropdown.classList.remove('active'));
        }
    });

    
    window.toggleMobileMenu = toggleMobileMenu;

});


document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
        const href = this.getAttribute('href');
        
        
        if (href && href !== '#' && href !== 'javascript:void(0);' && !href.includes('javascript:')) {
            const target = document.querySelector(href);
            
            if (target) {
                e.preventDefault();
                const header = document.getElementById('header');
                const headerHeight = header ? header.offsetHeight : 0;
                const targetPosition = target.getBoundingClientRect().top + window.pageYOffset - headerHeight;
                
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        }
    });
});

document.addEventListener("DOMContentLoaded", function () {
  const dropdownToggles = document.querySelectorAll(".dropdown-toggle");
  let isDesktop = window.innerWidth > 768;
  

  
  window.addEventListener("resize", () => {
    isDesktop = window.innerWidth > 768;
    if (isDesktop) {
      closeAllDropdowns();
    }
  });

  // Navbar Services Dropdown (unique classes to avoid footer conflicts)
  const navServicesToggles = document.querySelectorAll(".nav-services-toggle");

  navServicesToggles.forEach((toggle) => {
    const dropdown = toggle.parentElement;

    
    toggle.addEventListener("click", function (e) {
      e.preventDefault();
      e.stopPropagation();
      
      
      const isActive = dropdown.classList.contains("active");
      
      // Close all other nav dropdowns first
      document.querySelectorAll(".nav-services-dropdown").forEach((d) => {
        if (d !== dropdown) {
          d.classList.remove("active");
        }
      });
      
      // Toggle the current dropdown
      if (isActive) {
        dropdown.classList.remove("active");
      } else {
        dropdown.classList.add("active");
      }
      
      // Verify class was added
    });

    

    dropdown.addEventListener("mouseenter", () => {
      if (isDesktop) {
        // Close all other nav dropdowns
        document.querySelectorAll(".nav-services-dropdown").forEach((d) => {
          if (d !== dropdown) {
            d.classList.remove("active");
          }
        });
        dropdown.classList.add("active");
      }
    });

    dropdown.addEventListener("mouseleave", () => {
      if (isDesktop) {
        dropdown.classList.remove("active");
      }
    });
  });

  // Ã¢â‚¬â€Ã¢â‚¬â€Ã¢â‚¬â€ KEEP NAV DROPDOWN OPEN WHEN CLICKING LINKS (MOBILE) Ã¢â‚¬â€Ã¢â‚¬â€Ã¢â‚¬â€
  document.querySelectorAll('.nav-services-content a').forEach(link => {
    link.addEventListener('click', function(e) {
      // Don't close dropdown on mobile - keep it open for navigation
      // On desktop, hover will handle closing
      e.stopPropagation();
    });
  });

  
  document.addEventListener("click", function (e) {
    const clickedInsideDropdown = e.target.closest(".nav-services-dropdown");
    const clickedMenuBtn = e.target.closest(".mobile-menu-btn");
    const clickedInsideNavLinks = e.target.closest(".nav-links");
    const isMobile = window.innerWidth <= 768;

    // On mobile, don't close dropdowns when clicking inside nav-links area
    if (isMobile && clickedInsideNavLinks) {
      return;
    }

    if (!clickedInsideDropdown && !clickedMenuBtn) {
      closeAllDropdowns();
    }
  });

  function closeAllDropdowns() {
    document.querySelectorAll(".nav-services-dropdown").forEach((dropdown) => {
      dropdown.classList.remove("active");
    });
  }

  
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeAllDropdowns();
    }
  });
  
});