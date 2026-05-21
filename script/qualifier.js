// ============================================================
//  BUSINESS QUALIFIER WIDGET — qualifier.js
//  Floating "Find Your Solution" panel with 4 questions,
//  contact form, recommendation result, and data submission.
// ============================================================
(function () {
  "use strict";

  // ---- Constants ----
  var STEPS_TOTAL = 5; // Q1…Q4 + contact form

  var stepTitles = [
    "Your Business",
    "Main Challenge",
    "Team Size",
    "Timeline",
    "Your Details"
  ];

  // ---- State ----
  var currentStep = 1;
  var answers = {
    businessType: null,
    challenge:    null,
    teamSize:     null,
    timeline:     null,
    name:  "",
    email: "",
    phone: ""
  };

  // ---- Recommendations map (keyed by challenge value) ----
  var recommendations = {
    crm: {
      icon:  'fas fa-handshake',
      title: 'Custom CRM Solutions',
      desc:  'A tailor-made CRM will streamline your entire sales pipeline, manage customer relationships, automate follow-ups and deliver real-time insights — built exactly for your business.',
      tags:  ['Sales Automation', 'Customer Tracking', 'Smart Reports'],
      url:   '../CRMSolutions/CRMSolutions.html'
    },
    hrms: {
      icon:  'fas fa-users-cog',
      title: 'HRMS Solutions',
      desc:  'Automate your HR operations — from payroll, attendance and leave management to performance reviews and compliance — all in one powerful platform.',
      tags:  ['Payroll Automation', 'Attendance & Leave', 'HR Analytics'],
      url:   '../HRMSSolutions/HRMSSolutions.html'
    },
    website: {
      icon:  'fas fa-globe',
      title: 'Web Design & Development',
      desc:  'A fast, modern and conversion-focused website that builds trust and drives leads. We handle design, development and deployment — end to end.',
      tags:  ['Professional Design', 'SEO Ready', 'Mobile Responsive'],
      url:   '../WebDesignDevelopment/WebDesignDevelopment.html'
    },
    mobile: {
      icon:  'fas fa-mobile-alt',
      title: 'Mobile App Development',
      desc:  'Native and cross-platform mobile apps for Android & iOS — high-performing, engaging and designed to delight your users and grow your business.',
      tags:  ['Android & iOS', 'Scalable Architecture', 'Modern UI/UX'],
      url:   '../MobileDevelopment/MobileDevelopment.html'
    },
    erp: {
      icon:  'fas fa-chart-bar',
      title: 'ERP / Billing Solutions',
      desc:  'Unify inventory, billing, accounts and operations into one powerful ERP system — tailored to your industry, your workflow and your growth stage.',
      tags:  ['Billing Automation', 'Inventory Control', 'Financial Reports'],
      url:   '../ERPSolutions/ERPSolutions.html'
    },
    ai: {
      icon:  'fas fa-brain',
      title: 'AI Strategy & Digital Marketing',
      desc:  'Leverage AI-powered automation and targeted digital marketing to scale faster, generate quality leads and outpace your competition.',
      tags:  ['AI Automation', 'Lead Generation', 'Growth Strategy'],
      url:   '../AIStrategy/AIStrategy.html'
    }
  };

  // ============================================================
  //  Helpers
  // ============================================================

  function showStep(id) {
    // id can be a number (1-5) or a string ("Submitting" / "Result")
    document.querySelectorAll(".qualifier-step").forEach(function (el) {
      el.classList.remove("active");
    });
    var target = document.getElementById("qualStep" + id);
    if (target) target.classList.add("active");
  }

  function updateProgress(step) {
    var pct  = ((step - 1) / STEPS_TOTAL) * 100;
    var fill = document.getElementById("qualProgressFill");
    if (fill) fill.style.width = Math.min(pct, 100) + "%";

    var curr = document.getElementById("qualStepCurrent");
    if (curr) curr.textContent = Math.min(step, STEPS_TOTAL);

    var lbl = document.getElementById("qualStepTitleLabel");
    if (lbl) lbl.textContent = stepTitles[step - 1] || "";
  }

  function getRecommendation() {
    return recommendations[answers.challenge] || recommendations["website"];
  }

  // ---- Error popup (shown inside the qualifier panel) ----
  function showQualPopup(message) {
    // Remove any existing popup first
    var existing = document.getElementById("qualErrorPopup");
    if (existing) existing.remove();

    var popup = document.createElement("div");
    popup.id = "qualErrorPopup";
    popup.style.cssText = [
      "position:fixed",
      "top:50%",
      "left:50%",
      "transform:translate(-50%,-50%)",
      "background:#fff",
      "border-radius:12px",
      "padding:32px 28px 24px",
      "text-align:center",
      "box-shadow:0 8px 40px rgba(0,0,0,0.22)",
      "z-index:999999",
      "max-width:340px",
      "width:90%",
      "font-family:inherit"
    ].join(";");

    popup.innerHTML =
      '<div style="font-size:2.6rem;color:#e53e3e;margin-bottom:12px;">' +
        '<i class="fas fa-exclamation-circle"></i>' +
      '</div>' +
      '<p style="font-size:1rem;color:#1a202c;line-height:1.55;margin:0 0 22px;">' +
        message +
      '</p>' +
      '<button id="qualErrorPopupOk" style="' +
        'background:linear-gradient(135deg,#667eea,#764ba2);' +
        'color:#fff;border:none;border-radius:8px;' +
        'padding:10px 32px;font-size:0.95rem;font-weight:600;' +
        'cursor:pointer;letter-spacing:0.3px;' +
      '">OK</button>';

    // Overlay
    var overlay = document.createElement("div");
    overlay.id = "qualErrorOverlay";
    overlay.style.cssText = [
      "position:fixed","inset:0",
      "background:rgba(0,0,0,0.45)",
      "z-index:999998"
    ].join(";");

    document.body.appendChild(overlay);
    document.body.appendChild(popup);

    function closePopup() {
      popup.remove();
      overlay.remove();
    }

    document.getElementById("qualErrorPopupOk").addEventListener("click", closePopup);
    overlay.addEventListener("click", closePopup);
  }

  function validateContact() {
    var name  = (document.getElementById("qualName")  || { value: "" }).value.trim();
    var email = (document.getElementById("qualEmail") || { value: "" }).value.trim();
    return name.length > 1 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  function buildResult() {
    var rec = getRecommendation();
    var iconEl  = document.getElementById("qualResultIcon");
    var titleEl = document.getElementById("qualResultTitle");
    var descEl  = document.getElementById("qualResultDesc");
    var tagsEl  = document.getElementById("qualResultTags");
    var linkEl  = document.getElementById("qualLearnMore");

    if (iconEl)  iconEl.innerHTML  = '<i class="' + rec.icon + '"></i>';
    if (titleEl) titleEl.textContent = rec.title;
    if (descEl)  descEl.textContent  = rec.desc;
    if (tagsEl)  tagsEl.innerHTML    = rec.tags.map(function (t) {
      return '<span class="qual-score-tag">' + t + "</span>";
    }).join("");
    if (linkEl)  linkEl.href = rec.url;
  }

  // ============================================================
  //  Public API (called from inline onclick attributes)
  // ============================================================

  window.toggleQualifier = function () {
    var panel = document.getElementById("qualifierPanel");
    if (!panel) return;
    if (panel.classList.contains("active")) {
      panel.classList.remove("active");
    } else {
      panel.classList.add("active");
    }
  };

  window.closeQualifier = function () {
    var panel = document.getElementById("qualifierPanel");
    if (panel) panel.classList.remove("active");
  };

  // Called when user clicks an option card
  window.qualSelectOption = function (el, key, step) {
    var parent = el.closest(".qual-options");
    if (parent) {
      parent.querySelectorAll(".qual-option").forEach(function (o) {
        o.classList.remove("selected");
      });
    }
    el.classList.add("selected");
    answers[key] = el.getAttribute("data-value");

    // Enable the next button for this step
    var nextBtn = document.getElementById("qualNext" + step);
    if (nextBtn) nextBtn.disabled = false;
  };

  window.qualGoNext = function (fromStep) {
    currentStep = fromStep + 1;
    showStep(currentStep);
    updateProgress(currentStep);
  };

  window.qualGoBack = function (fromStep) {
    currentStep = fromStep - 1;
    showStep(currentStep);
    updateProgress(currentStep);
  };

  window.qualSubmit = function () {
    if (!validateContact()) return;

    answers.name  = (document.getElementById("qualName")  || { value: "" }).value.trim();
    answers.email = (document.getElementById("qualEmail") || { value: "" }).value.trim();
    answers.phone = (document.getElementById("qualPhone") || { value: "" }).value.trim();

    // Show "analysing" screen immediately
    showStep("Submitting");
    updateProgress(STEPS_TOTAL + 1);

    // Send data to server — check for duplicate email before showing result
    fetch("https://zonixtec.com/server/qualifier/save-qualifier.php", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(answers)
    })
    .then(function(res) {
      // Carry status through so errors are never silently treated as success
      return res.text().then(function(text) {
        var data;
        try { data = JSON.parse(text); } catch(e) { data = {}; }
        return { ok: res.ok, status: res.status, data: data };
      });
    })
    .then(function(result) {
      if (!result.data.success) {
        // Go back to contact step first, then show popup
        showStep(5);
        updateProgress(5);
        var emailField = document.getElementById("qualEmail");
        if (emailField) {
          emailField.classList.add("error");
          emailField.focus();
          // Remove any stale inline error
          var oldErr = emailField.parentNode.querySelector(".qual-error");
          if (oldErr) oldErr.remove();
        }
        showQualPopup(result.data.message || "This email address has already been used. Please use a different email.");
        return;
      }
      // Success — show personalised result
      buildResult();
      showStep("Result");
    })
    .catch(function() {
      // Genuine network failure — go back to form with popup, never show false success
      showStep(5);
      updateProgress(5);
      showQualPopup("Network error. Please check your connection and try again.");
    });
  };

  // ============================================================
  //  Direct booking helpers (called from qualBookCall button)
  // ============================================================

  // Returns the next Mon-Sat date as "YYYY-MM-DD", skipping Sundays
  function getNextWorkingDay() {
    var d = new Date();
    d.setDate(d.getDate() + 1);
    while (d.getDay() === 0) { d.setDate(d.getDate() + 1); }
    var mm = String(d.getMonth() + 1).padStart(2, "0");
    var dd = String(d.getDate()).padStart(2, "0");
    return d.getFullYear() + "-" + mm + "-" + dd;
  }

  function showBookingConfirmPopup(rec) {
    var bookingDate = getNextWorkingDay();
    var bookingTime = "10:00";

    ["qualBkgConfirmPopup", "qualBkgConfirmOverlay"].forEach(function (id) {
      var el = document.getElementById(id); if (el) el.remove();
    });

    var overlay = document.createElement("div");
    overlay.id = "qualBkgConfirmOverlay";
    overlay.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,0.5);z-index:999998;";

    var popup = document.createElement("div");
    popup.id = "qualBkgConfirmPopup";
    popup.style.cssText = [
      "position:fixed", "top:50%", "left:50%",
      "transform:translate(-50%,-50%)",
      "background:#fff", "border-radius:14px",
      "padding:30px 28px 24px", "text-align:center",
      "box-shadow:0 8px 40px rgba(0,0,0,0.22)",
      "z-index:999999", "max-width:390px", "width:92%",
      "font-family:inherit"
    ].join(";");

    var dateObj = new Date(bookingDate + "T00:00:00");
    var dateDisplay = dateObj.toLocaleDateString("en-IN", {
      weekday: "long", year: "numeric", month: "long", day: "numeric"
    });

    popup.innerHTML =
      '<div style="font-size:2.2rem;color:#667eea;margin-bottom:10px;">' +
        '<i class="fas fa-calendar-check"></i>' +
      '</div>' +
      '<h3 style="font-size:1.15rem;font-weight:700;color:#1a202c;margin:0 0 6px;">Confirm Your 30-Min Free Call</h3>' +
      '<p style="font-size:0.83rem;color:#718096;margin:0 0 16px;">Your details will be used to book a free strategy call</p>' +
      '<div style="background:#f7f8fc;border-radius:10px;padding:14px 16px;text-align:left;margin-bottom:18px;font-size:0.87rem;line-height:1.9;">' +
        '<div><span style="color:#718096;min-width:60px;display:inline-block;">Name</span> <strong style="color:#000;">' + (answers.name || "—") + '</strong></div>' +
        '<div><span style="color:#718096;min-width:60px;display:inline-block;">Email</span> <strong style="color:#000;">' + (answers.email || "—") + '</strong></div>' +
        '<div><span style="color:#718096;min-width:60px;display:inline-block;">Phone</span> <strong style="color:#000;">' + (answers.phone || "—") + '</strong></div>' +
        '<div><span style="color:#718096;min-width:60px;display:inline-block;">Service</span> <strong style="color:#000;">' + rec.title + '</strong></div>' +
        '<div><span style="color:#718096;min-width:60px;display:inline-block;">Date</span> <strong style="color:#000;">' + dateDisplay + '</strong></div>' +
      '</div>' +
      '<div style="display:flex;gap:10px;justify-content:center;">' +
        '<button id="qualBkgCancelBtn" style="background:#f0f0f0;color:#444;border:none;border-radius:8px;padding:10px 22px;font-size:0.9rem;font-weight:600;cursor:pointer;">Cancel</button>' +
        '<button id="qualBkgConfirmBtn" style="background:linear-gradient(135deg,#667eea,#764ba2);color:#fff;border:none;border-radius:8px;padding:10px 26px;font-size:0.9rem;font-weight:600;cursor:pointer;">Confirm Booking</button>' +
      '</div>';

    document.body.appendChild(overlay);
    document.body.appendChild(popup);

    function closeConfirm() { popup.remove(); overlay.remove(); }

    document.getElementById("qualBkgCancelBtn").addEventListener("click", closeConfirm);
    overlay.addEventListener("click", closeConfirm);

    document.getElementById("qualBkgConfirmBtn").addEventListener("click", function () {
      closeConfirm();
      submitDirectBooking(rec, bookingDate, bookingTime);
    });
  }

  function submitDirectBooking(rec, bookingDate, bookingTime) {
    var parts = ["Booked via Find Your Solution widget"];
    if (answers.businessType) parts.push("Business type: " + answers.businessType);
    if (answers.challenge)    parts.push("Main challenge: " + answers.challenge);
    if (answers.teamSize)     parts.push("Team size: " + answers.teamSize);
    if (answers.timeline)     parts.push("Timeline: " + answers.timeline);

    var payload = {
      name:        answers.name,
      email:       answers.email,
      phone:       answers.phone,
      company:     "",
      bookingDate: bookingDate,
      bookingTime: bookingTime,
      service:     rec.title,
      message:     parts.join(" | ")
    };

    // Loading indicator
    var loadOverlay = document.createElement("div");
    loadOverlay.id = "qualBkgLoadOverlay";
    loadOverlay.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,0.45);z-index:999998;";
    var loadPopup = document.createElement("div");
    loadPopup.id = "qualBkgLoadPopup";
    loadPopup.style.cssText = "position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);background:#fff;border-radius:14px;padding:32px 36px;text-align:center;box-shadow:0 8px 40px rgba(0,0,0,0.22);z-index:999999;font-family:inherit;";
    loadPopup.innerHTML = '<div style="font-size:2rem;color:#667eea;margin-bottom:12px;"><i class="fas fa-spinner fa-spin"></i></div><p style="margin:0;color:#333;font-size:0.95rem;">Booking your call…</p>';
    document.body.appendChild(loadOverlay);
    document.body.appendChild(loadPopup);

    function removeLoader() {
      ["qualBkgLoadPopup", "qualBkgLoadOverlay"].forEach(function (id) {
        var el = document.getElementById(id); if (el) el.remove();
      });
    }

    fetch("https://zonixtec.com/server/booking/save-booking.php", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    })
    .then(function (res) {
      return res.text().then(function (text) {
        var data;
        try { data = JSON.parse(text); } catch (e) { data = {}; }
        return { ok: res.ok, status: res.status, data: data };
      });
    })
    .then(function (result) {
      removeLoader();
      if (result.data.success) {
        closeQualifier();
        showBookingSuccessPopup();
      } else {
        showQualPopup(result.data.message || "Booking failed. Please try again or contact us directly.");
      }
    })
    .catch(function () {
      removeLoader();
      showQualPopup("Network error. Please check your connection and try again.");
    });
  }

  function showBookingSuccessPopup() {
    var overlay = document.createElement("div");
    overlay.id = "qualBkgSuccessOverlay";
    overlay.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,0.5);z-index:999998;";
    var popup = document.createElement("div");
    popup.id = "qualBkgSuccessPopup";
    popup.style.cssText = [
      "position:fixed", "top:50%", "left:50%",
      "transform:translate(-50%,-50%)",
      "background:#fff", "border-radius:14px",
      "padding:34px 30px 28px", "text-align:center",
      "box-shadow:0 8px 40px rgba(0,0,0,0.22)",
      "z-index:999999", "max-width:360px", "width:92%",
      "font-family:inherit"
    ].join(";");
    popup.innerHTML =
      '<div style="font-size:3rem;color:#38a169;margin-bottom:12px;"><i class="fas fa-check-circle"></i></div>' +
      '<h3 style="font-size:1.15rem;font-weight:700;color:#1a202c;margin:0 0 8px;">Call Booked Successfully!</h3>' +
      '<p style="font-size:0.88rem;color:#4a5568;line-height:1.6;margin:0 0 22px;">' +
        'Thank you, <strong>' + (answers.name || "there") + '</strong>! Your 30-minute strategy call has been booked. ' +
        'A confirmation has been sent to <strong>' + (answers.email || "your email") + '</strong>. ' +
        'Our team will be in touch shortly.' +
      '</p>' +
      '<button id="qualBkgSuccessOk" style="background:linear-gradient(135deg,#667eea,#764ba2);color:#fff;border:none;border-radius:8px;padding:10px 36px;font-size:0.95rem;font-weight:600;cursor:pointer;">Great, Thanks!</button>';
    document.body.appendChild(overlay);
    document.body.appendChild(popup);

    function closeSuccess() { popup.remove(); overlay.remove(); }
    document.getElementById("qualBkgSuccessOk").addEventListener("click", closeSuccess);
    overlay.addEventListener("click", closeSuccess);
  }

  // ============================================================
  //  DOM-ready init
  // ============================================================

  document.addEventListener("DOMContentLoaded", function () {
    // Initialise progress display
    updateProgress(1);

    // Live validation on contact form
    ["qualName", "qualEmail", "qualPhone"].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) {
        el.addEventListener("input", function () {
          // Clear error highlight when user edits the email field
          if (id === "qualEmail") {
            el.classList.remove("error");
          }
          var btn = document.getElementById("qualSubmit");
          if (btn) btn.disabled = !validateContact();
        });
      }
    });

    // "Book a Call" button on result page — directly book without opening booking form
    var bookBtn = document.getElementById("qualBookCall");
    if (bookBtn) {
      bookBtn.addEventListener("click", function () {
        var rec = getRecommendation();
        showBookingConfirmPopup(rec);
      });
    }
  });

})();