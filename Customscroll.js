// Helper function to get responsive scroll amount based on device
function getResponsiveScrollAmount(desktopPx, mobilePx) {
  const isMobile = window.innerWidth <= 768;
  const isTablet = window.innerWidth > 768 && window.innerWidth <= 1024;
  
  if (isMobile) {
    return mobilePx;
  } else if (isTablet) {
    // Tablet gets a value between mobile and desktop
    return Math.round((desktopPx + mobilePx) / 2);
  }
  return desktopPx;
}

// Helper function to scroll to a target element by ID or scroll by pixels
function scrollToTargetOrByPixels(targetId, desktopPx, mobilePx) {
  const targetElement = document.getElementById(targetId);
  
  if (targetElement) {
    // If target element exists, scroll to it smoothly
    setTimeout(() => {
      targetElement.scrollIntoView({ 
        behavior: 'smooth', 
        block: 'start' 
      });
    }, 100);
  } else {
    // Fallback to pixel-based scrolling with responsive values
    const scrollAmount = getResponsiveScrollAmount(desktopPx, mobilePx);
    setTimeout(() => {
      window.scrollTo({
        top: scrollAmount,
        behavior: 'smooth'
      });
    }, 100);
  }
}

window.addEventListener("load", () => {
  // Check if the user came by clicking the link
  if (sessionStorage.getItem("scrollAfterLoad") === "true") {
    // Try to scroll to about section, fallback to responsive pixel scroll
    scrollToTargetOrByPixels("about-section", 700, 400);
    sessionStorage.removeItem("scrollAfterLoad"); // reset flag
  }
});

const aboutLink = document.getElementById("aboutLink");
if (aboutLink) {
  aboutLink.addEventListener("click", () => {
    sessionStorage.setItem("scrollAfterLoad", "true");
  });
}

window.addEventListener("load", () => {
  // Check if the user came by clicking the link
  if (sessionStorage.getItem("scrollAfterLoad2") === "true") {
    // Try to scroll to journey section, fallback to responsive pixel scroll
    scrollToTargetOrByPixels("our-journey", 2200, 1200);
    sessionStorage.removeItem("scrollAfterLoad2"); // reset flag
  }
});

const ourJouLink = document.getElementById("OurJou");
if (ourJouLink) {
  ourJouLink.addEventListener("click", () => {
    sessionStorage.setItem("scrollAfterLoad2", "true");
  });
}

window.addEventListener("load", () => {
  // Check if the user came by clicking the link
  if (sessionStorage.getItem("scrollAfterLoad3") === "true") {
    // Try to scroll to core values section, fallback to responsive pixel scroll
    scrollToTargetOrByPixels("core-values", 1200, 700);
    sessionStorage.removeItem("scrollAfterLoad3"); // reset flag
  }
});

const ourCoreLink = document.getElementById("OurCore");
if (ourCoreLink) {
  ourCoreLink.addEventListener("click", () => {
    sessionStorage.setItem("scrollAfterLoad3", "true");
  });
}




 document.addEventListener("DOMContentLoaded", function () {
   const dropdownToggles = document.querySelectorAll(".dropdown-toggle");

   dropdownToggles.forEach((toggle) => {
     toggle.addEventListener("click", function (e) {
       if (window.innerWidth <= 768) {
         e.preventDefault();
         const dropdown = this.parentElement;
         dropdown.classList.toggle("active");

         // Close other dropdowns
         document.querySelectorAll(".dropdown").forEach((otherDropdown) => {
           if (otherDropdown !== dropdown) {
             otherDropdown.classList.remove("active");
           }
         });
       }
     });
   });

   // Close dropdowns when clicking outside
   document.addEventListener("click", function (e) {
     if (
       !e.target.closest(".dropdown") &&
       !e.target.closest(".mobile-menu-btn")
     ) {
       document.querySelectorAll(".dropdown").forEach((dropdown) => {
         dropdown.classList.remove("active");
       });
     }
   });

   // Newsletter functionality
   const btn = document.getElementById("newsletter-btn");
   const emailInput = document.getElementById("newsletter-email");
   const thankyou = document.getElementById("newsletter-thankyou");

   if (btn && emailInput && thankyou) {
     btn.addEventListener("click", function () {
       if (emailInput.value && /\S+@\S+\.\S+/.test(emailInput.value)) {
         thankyou.style.display = "block";
         setTimeout(() => {
           thankyou.style.display = "none";
         }, 3000);
         emailInput.value = "";
       } else {
         emailInput.focus();
         emailInput.style.borderColor = "#e74c3c";
         setTimeout(() => {
           emailInput.style.borderColor = "";
         }, 1500);
       }
     });
   }

   // Show image placeholder if image fails to load
   const image = document.querySelector(".services-image img");
   const placeholder = document.getElementById("image-placeholder");

   if (image && image.naturalWidth === 0) {
     image.style.display = "none";
     placeholder.style.display = "flex";
   }
 });