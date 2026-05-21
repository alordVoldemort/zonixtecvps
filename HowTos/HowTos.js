// ========================================
// HOWTOS PAGE JAVASCRIPT - Zonixtec
// ========================================

document.addEventListener("DOMContentLoaded", function () {
  // Guide Content Toggle - Read Guide Button
  document
    .querySelectorAll(".read-guide-btn")
    .forEach((button) => {
      button.addEventListener("click", function (e) {
        e.preventDefault();
        const guideId = this.getAttribute("data-guide");

        if (guideId && document.getElementById(guideId)) {
          // Hide all guide content
          document.querySelectorAll(".guide-content").forEach((content) => {
            content.classList.remove("active");
          });

          // Hide all cards
          const cardsContainer = document.querySelector(".howto-cards");
          if (cardsContainer) {
            cardsContainer.style.display = "none";
          }

          // Show selected guide content
          const guideContent = document.getElementById(guideId);
          guideContent.classList.add("active");

          // Scroll to guide content with offset for fixed header
          setTimeout(() => {
            const headerOffset = 100;
            const elementPosition = guideContent.getBoundingClientRect().top;
            const offsetPosition =
              elementPosition + window.pageYOffset - headerOffset;

            window.scrollTo({
              top: offsetPosition,
              behavior: "smooth",
            });
          }, 100);
        }
      });
    });

  // Preview Button - Show Preview Modal
  document
    .querySelectorAll(".preview-btn")
    .forEach((button) => {
      button.addEventListener("click", function (e) {
        e.preventDefault();
        const guideId = this.getAttribute("data-guide");

        if (guideId && document.getElementById(guideId)) {
          const guideContent = document.getElementById(guideId);
          const guideTitle = guideContent.querySelector("h2")?.textContent || "Guide Preview";
          const firstParagraph = guideContent.querySelector("p")?.textContent || "Preview content not available.";
          
          // Create preview modal
          showPreviewModal(guideTitle, firstParagraph, guideId);
        }
      });
    });

  // Back to list functionality
  document.querySelectorAll(".back-to-list").forEach((button) => {
    button.addEventListener("click", function (e) {
      e.preventDefault();

      // Hide all guide content
      document.querySelectorAll(".guide-content").forEach((content) => {
        content.classList.remove("active");
      });

      // Show all cards
      const cardsContainer = document.querySelector(".howto-cards");
      if (cardsContainer) {
        cardsContainer.style.display = "grid";
      }

      // Scroll to top of section
      setTimeout(() => {
        if (cardsContainer) {
          const headerOffset = 100;
          const elementPosition = cardsContainer.getBoundingClientRect().top;
          const offsetPosition =
            elementPosition + window.pageYOffset - headerOffset;

          window.scrollTo({
            top: offsetPosition,
            behavior: "smooth",
          });
        }
      }, 100);
    });
  });
});

// Function to show preview modal
function showPreviewModal(title, preview, guideId) {
  // Remove existing modal if any
  const existingModal = document.getElementById('preview-modal');
  if (existingModal) {
    existingModal.remove();
  }

  // Create modal HTML
  const modal = document.createElement('div');
  modal.id = 'preview-modal';
  modal.className = 'preview-modal';
  modal.innerHTML = `
    <div class="preview-modal-overlay"></div>
    <div class="preview-modal-content">
      <button class="preview-modal-close">&times;</button>
      <h2 class="preview-modal-title">${title}</h2>
      <div class="preview-modal-body">
        <p>${preview.substring(0, 300)}${preview.length > 300 ? '...' : ''}</p>
      </div>
      <div class="preview-modal-footer">
        <button class="preview-close-btn">Close Preview</button>
        <button class="preview-read-full-btn" data-guide="${guideId}">Read Full Guide</button>
      </div>
    </div>
  `;

  document.body.appendChild(modal);

  // Show modal with animation
  setTimeout(() => {
    modal.classList.add('active');
  }, 10);

  // Close button functionality
  modal.querySelector('.preview-modal-close').addEventListener('click', closePreviewModal);
  modal.querySelector('.preview-close-btn').addEventListener('click', closePreviewModal);
  modal.querySelector('.preview-modal-overlay').addEventListener('click', closePreviewModal);

  // Read full guide button
  modal.querySelector('.preview-read-full-btn').addEventListener('click', function() {
    closePreviewModal();
    const readGuideBtn = document.querySelector(`.read-guide-btn[data-guide="${guideId}"]`);
    if (readGuideBtn) {
      readGuideBtn.click();
    }
  });
}

// Function to close preview modal
function closePreviewModal() {
  const modal = document.getElementById('preview-modal');
  if (modal) {
    modal.classList.remove('active');
    setTimeout(() => {
      modal.remove();
    }, 300);
  }
}
