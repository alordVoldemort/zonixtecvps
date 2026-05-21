const aboutToggle = document.querySelector(".about-toggle");
const aboutDropdown = document.querySelector(".about-dropdown");
const aboutClose = document.querySelector(".about-close");

aboutToggle.addEventListener("click", (e) => {
  e.preventDefault();
  e.stopPropagation();
  aboutDropdown.classList.toggle("active");
});

// Close button
aboutClose.addEventListener("click", (e) => {
  e.stopPropagation();
  aboutDropdown.classList.remove("active");
});

// Prevent links inside about dropdown from closing dropdown on mobile
document.querySelectorAll('.about-dropdown a').forEach(link => {
  link.addEventListener('click', function(e) {
    e.stopPropagation();
  });
});

// Close on outside click
document.addEventListener("click", (e) => {
  const isMobile = window.innerWidth <= 768;
  const navLinks = document.querySelector(".nav-links");
  const clickedMenuBtn = e.target.closest('.mobile-menu-btn');
  
  // On mobile, don't close if clicking inside nav-links or on menu button
  if (isMobile && (navLinks?.contains(e.target) || clickedMenuBtn)) {
    return;
  }
  
  // Close dropdown if clicking outside of it
  if (!aboutDropdown.contains(e.target) && !aboutToggle.contains(e.target)) {
    aboutDropdown.classList.remove("active");
  }
});
