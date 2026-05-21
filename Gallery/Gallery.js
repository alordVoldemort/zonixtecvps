/* ============================================================
   GALLERY PAGE — Gallery.js
   Filter, lightbox, stat counters, header scroll effect
   ============================================================ */

(function () {
  "use strict";

  /* ── header scroll ─────────────────────────────────────── */
  const header = document.getElementById("header");
  if (header) {
    window.addEventListener("scroll", () => {
      header.classList.toggle("scrolled", window.scrollY > 50);
    }, { passive: true });
  }

  /* ── lightbox ───────────────────────────────────────────── */
  const galleryGrid = document.getElementById("galleryGrid");
  const lightbox     = document.getElementById("galLightbox");
  const lbImg        = document.getElementById("galLbImg");
  const lbEventName  = document.querySelector(".gal-lb-event-name");
  const lbDate       = document.querySelector(".gal-lb-date");
  const lbCounter    = document.querySelector(".gal-lb-counter");
  const lbClose      = document.querySelector(".gal-lb-close");
  const lbPrev       = document.querySelector(".gal-lb-prev");
  const lbNext       = document.querySelector(".gal-lb-next");
  const lbLoader     = document.querySelector(".gal-lb-loader");

  let visibleItems = [];
  let currentIndex = 0;

  function buildVisibleList() {
    visibleItems = Array.from(
      galleryGrid ? galleryGrid.querySelectorAll(".gal-item") : []
    );
  }
  buildVisibleList();

  function openLightbox(item) {
    if (!lightbox || !lbImg) return;
    currentIndex = visibleItems.indexOf(item);
    showSlide(currentIndex);
    lightbox.classList.add("open");
    document.body.style.overflow = "hidden";
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove("open");
    document.body.style.overflow = "";
  }

  function showSlide(index) {
    if (!visibleItems.length) return;
    if (index < 0) index = visibleItems.length - 1;
    if (index >= visibleItems.length) index = 0;
    currentIndex = index;

    const item   = visibleItems[currentIndex];
    const img    = item.querySelector("img");
    const eName  = item.dataset.event  || "";
    const eDate  = item.dataset.date   || "";

    if (lbLoader) lbLoader.style.display = "flex";
    if (lbImg)    lbImg.style.opacity    = "0";

    const newImg = new Image();
    newImg.src   = img ? img.src : "";
    newImg.onload = () => {
      if (lbImg)    { lbImg.src         = newImg.src; lbImg.style.opacity = "1"; }
      if (lbLoader) lbLoader.style.display = "none";
    };
    newImg.onerror = () => {
      if (lbImg)    { lbImg.src = newImg.src; lbImg.style.opacity = "1"; }
      if (lbLoader) lbLoader.style.display = "none";
    };

    if (lbEventName) lbEventName.textContent = eName;
    if (lbDate)      lbDate.textContent      = eDate;
    if (lbCounter)   lbCounter.textContent   = (currentIndex + 1) + " / " + visibleItems.length;
  }

  /* Zoom button clicks */
  document.addEventListener("click", e => {
    const zoomBtn = e.target.closest(".gal-zoom-btn");
    if (zoomBtn) {
      const item = zoomBtn.closest(".gal-item");
      if (item) openLightbox(item);
    }
    const galItem = e.target.closest(".gal-item");
    if (galItem && !zoomBtn && !e.target.closest(".gal-info")) {
      openLightbox(galItem);
    }
  });

  if (lbClose)   lbClose.addEventListener("click", closeLightbox);
  if (lbPrev)    lbPrev.addEventListener("click",  () => showSlide(currentIndex - 1));
  if (lbNext)    lbNext.addEventListener("click",  () => showSlide(currentIndex + 1));

  /* Backdrop close */
  if (lightbox) {
    lightbox.querySelector(".gal-lightbox-backdrop")?.addEventListener("click", closeLightbox);
  }

  /* Keyboard navigation */
  document.addEventListener("keydown", e => {
    if (!lightbox?.classList.contains("open")) return;
    if (e.key === "ArrowLeft")  showSlide(currentIndex - 1);
    if (e.key === "ArrowRight") showSlide(currentIndex + 1);
    if (e.key === "Escape")     closeLightbox();
  });

  /* Touch swipe */
  let touchStartX = 0;
  if (lightbox) {
    lightbox.addEventListener("touchstart", e => { touchStartX = e.changedTouches[0].clientX; }, { passive: true });
    lightbox.addEventListener("touchend",   e => {
      const dx = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(dx) > 50) showSlide(dx < 0 ? currentIndex + 1 : currentIndex - 1);
    }, { passive: true });
  }

})();
