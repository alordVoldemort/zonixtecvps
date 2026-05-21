// =========================
//  GET URL SERVICE PARAM
// =========================
const urlParams = new URLSearchParams(window.location.search);
const serviceParam = urlParams.get("service");

// Mapping same as your URL
const serviceMapping = {
    "web-design-development": "Web Design & Development",
    "web-app-development": "Web App Development",
    "custom-software": "Custom Software Development",
    "crm-solutions": "CRM Solutions",
    "erp-solutions": "ERP Solutions",
    "billing-invoice": "Billing Software",
    "mobile-development": "Mobile App Development",
    "ai-services": "AI Solutions",
    "cloud-solutions": "Cloud Solutions",
    "digital-marketing": "Digital Marketing",
    "ui-ux-design": "UI/UX Design"
};

let selectedDate = null;
let selectedTime = null;
let currentStep = 1;

// =========================
// PAGE LOAD
// =========================
document.addEventListener("DOMContentLoaded", () => {
    const serviceHighlight = document.getElementById("serviceHighlight");
    const pageTitle = document.getElementById("pageTitle");

    if (serviceParam && serviceMapping[serviceParam]) {
        const serviceName = serviceMapping[serviceParam];
        serviceHighlight.textContent = `Consultation for ${serviceName}`;
        serviceHighlight.style.display = "inline-block";
        pageTitle.textContent = `Book Call for ${serviceName}`;
    } else {
        serviceHighlight.style.display = "none";
        pageTitle.textContent = "Book Your Free 30-Minute Consultation";
    }

    initializeCalendar();
    initializeTimeSlots();
});

// =========================
// STEP NAVIGATION
// =========================
function nextStep(step) {
    if (step < 4) {
        document.getElementById(`step${step}`).classList.remove("active");
        document.getElementById(`step${step}`).classList.add("completed");

        const next = document.getElementById(`step${step + 1}`);
        next.classList.add("active");

        updateProgress(step + 1);

        document.querySelector(".booking-main-container").scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    }
}

function previousStep(step) {
    if (step > 1) {
        document.getElementById(`step${step}`).classList.remove("active");

        const prev = document.getElementById(`step${step - 1}`);
        prev.classList.remove("completed");
        prev.classList.add("active");

        updateProgress(step - 1);

        document.querySelector(".booking-main-container").scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    }
}

function updateProgress(step) {
    for (let i = 1; i <= 4; i++) {
        const stepIndicator = document.getElementById(`progress${i}`);
        const line = document.getElementById(`line${i}`);

        stepIndicator.classList.remove("active", "completed");
        if (line) line.classList.remove("completed");

        if (i < step) {
            stepIndicator.classList.add("completed");
            if (line) line.classList.add("completed");
        } else if (i === step) {
            stepIndicator.classList.add("active");
        }
    }
}

// =========================
// DATE PICKER
// =========================
function initializeCalendar() {
    flatpickr("#dateInput", {
        minDate: "today",
        dateFormat: "F j, Y",
        theme: "dark",
        disableMobile: false, // Allow mobile-friendly date picker
        disable: [
            function(date) {
                // Disable all Sundays (0 = Sunday in JavaScript)
                if (date.getDay() === 0) {
                    return true;
                }
                
                // Disable 2nd and 4th Saturday of each month
                if (date.getDay() === 6) { // Saturday
                    // Calculate which Saturday of the month this is
                    const dayOfMonth = date.getDate();
                    const saturdayNumber = Math.ceil(dayOfMonth / 7);
                    
                    // Disable 2nd and 4th Saturday
                    if (saturdayNumber === 2 || saturdayNumber === 4) {
                        return true;
                    }
                }
                
                return false;
            }
        ],
        onChange: (dates) => {
            if (dates.length > 0) {
                selectedDate = dates[0];
                console.log('Date picked from Flatpickr:', selectedDate);
                document.getElementById("dateNextBtn").disabled = false;
                filterTimeSlotsByDate(dates[0]);
            }
        }
    });
}

// =========================
// TIME SLOT SELECTOR
// =========================
function initializeTimeSlots() {
    const timeSlots = document.querySelectorAll(".time-slot");

    timeSlots.forEach(slot => {
        slot.addEventListener("click", function () {
            if (this.classList.contains("disabled")) {
                return; // Don't allow selection of disabled slots
            }
            
            timeSlots.forEach(s => s.classList.remove("selected"));
            this.classList.add("selected");

            selectedTime = this.dataset.time;
            document.getElementById("timeNextBtn").disabled = false;
        });
    });
}

// =========================
// FILTER TIME SLOTS BY DATE
// =========================
function filterTimeSlotsByDate(selectedDate) {
    const timeSlots = document.querySelectorAll(".time-slot");
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const selected = new Date(selectedDate);
    selected.setHours(0, 0, 0, 0);
    
    const isToday = selected.getTime() === today.getTime();
    
    if (isToday) {
        const now = new Date();
        const currentHour = now.getHours();
        const currentMinute = now.getMinutes();
        
        // Add 30 minutes buffer to current time
        const bufferMinutes = 30;
        const totalCurrentMinutes = currentHour * 60 + currentMinute + bufferMinutes;
        
        timeSlots.forEach(slot => {
            const timeString = slot.dataset.time;
            const [hours, minutes] = timeString.split(':').map(Number);
            const slotTotalMinutes = hours * 60 + minutes;
            
            // Disable if the time slot is within 30 minutes from now or has already passed
            if (slotTotalMinutes <= totalCurrentMinutes) {
                slot.classList.add("disabled");
                slot.classList.remove("selected");
                slot.style.opacity = "0.5";
                slot.style.cursor = "not-allowed";
                slot.style.backgroundColor = "#f5f5f5";
            } else {
                slot.classList.remove("disabled");
                slot.style.opacity = "1";
                slot.style.cursor = "pointer";
                slot.style.backgroundColor = "";
            }
        });
    } else {
        // Enable all slots for future dates
        timeSlots.forEach(slot => {
            slot.classList.remove("disabled");
            slot.style.opacity = "1";
            slot.style.cursor = "pointer";
            slot.style.backgroundColor = "";
        });
    }
    
    // Reset selection if currently selected slot is now disabled
    const selectedSlot = document.querySelector(".time-slot.selected");
    if (selectedSlot && selectedSlot.classList.contains("disabled")) {
        selectedSlot.classList.remove("selected");
        selectedTime = null;
        document.getElementById("timeNextBtn").disabled = true;
    }
}

// =========================
// LIVE VALIDATION
// =========================

// FULL NAME — only letters
const nameField = document.getElementById("bookingName");
nameField.addEventListener("input", function () {
    this.value = this.value.replace(/[^A-Za-z\s]/g, ""); 
});

// EMAIL — proper validation with real-time feedback
const emailField = document.getElementById("bookingEmail");
emailField.addEventListener("input", function () {
    const emailValue = this.value.trim();
    
    if (emailValue.length > 0) {
        // Comprehensive email validation regex
        const emailRegex = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.(com|org|net|edu|gov|in|co|uk|us|info|biz|io|tech|dev)$/i;
        
        if (!emailRegex.test(emailValue)) {
            this.style.borderColor = "#dc3545";
        } else {
            this.style.borderColor = "#28a745";
        }
    } else {
        this.style.borderColor = "";
    }
});

// PHONE — only digits and real-time validation
const phoneField = document.getElementById("bookingPhone");
phoneField.addEventListener("input", function () {
    // Remove any non-digit characters
    this.value = this.value.replace(/[^0-9]/g, "");
    
    // Limit to 10 digits
    if (this.value.length > 10) {
        this.value = this.value.slice(0, 10);
    }
    
    // Real-time validation feedback
    if (this.value.length > 0) {
        if (!/^[6-9]/.test(this.value)) {
            this.style.borderColor = "#dc3545";
        } else if (this.value.length !== 10) {
            this.style.borderColor = "#dc3545";
        } else {
            this.style.borderColor = "#28a745";
        }
    } else {
        this.style.borderColor = "";
    }
});

// =========================
// FINAL SUBMIT (DATABASE SAVE) + AUTO CLOSE PAGE
// =========================
document.getElementById("bookingFormPage").addEventListener("submit", async function (e) {
    e.preventDefault();
    let isValid = true;

    // ----------- NAME VALIDATION ------------
    const name = nameField.value.trim();
    if (name === "") {
        showPopupMessage("Full Name is required", "error");
        return;
    } else if (!/^[A-Za-z\s]+$/.test(name)) {
        showPopupMessage("Full Name must contain only letters", "error");
        return;
    }

    // ----------- PHONE VALIDATION ------------
    const phone = phoneField.value.trim();
    if (phone === "") {
        showPopupMessage("Phone number is required", "error");
        return;
    } else if (!/^[6-9][0-9]{9}$/.test(phone)) {
        showPopupMessage("Phone number must start with 6-9 and be exactly 10 digits", "error");
        return;
    }

    // ----------- EMAIL VALIDATION ------------
    const email = emailField.value.trim();
    const emailRegex = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.(com|org|net|edu|gov|in|co|uk|us|info|biz|io|tech|dev)$/i;
    
    if (email === "") {
        showPopupMessage("Email address is required", "error");
        return;
    } else if (!emailRegex.test(email)) {
        showPopupMessage("Please enter a valid email address (e.g., example@domain.com)", "error");
        return;
    }

    // ----------- MESSAGE VALIDATION ------------
    const message = document.getElementById("bookingMessage").value.trim();
    if (message === "") {
        showPopupMessage("Message is required", "error");
        return;
    }

    // ----------- DATE & TIME VALIDATION ------------
    if (!selectedDate) {
        showPopupMessage("Please select a date", "error");
        return;
    }
    if (!selectedTime) {
        showPopupMessage("Please select a time slot", "error");
        return;
    }

    const company = document.getElementById("bookingCompany").value.trim();

    // Format date as YYYY-MM-DD using local timezone to avoid UTC conversion issues
    const year = selectedDate.getFullYear();
    const month = String(selectedDate.getMonth() + 1).padStart(2, '0'); // getMonth() is 0-indexed
    const day = String(selectedDate.getDate()).padStart(2, '0');
    const bookingDate = `${year}-${month}-${day}`;
    
    console.log('Selected Date Object:', selectedDate);
    console.log('Formatted Date (YYYY-MM-DD):', bookingDate);

    const selectedService =
        serviceParam && serviceMapping[serviceParam]
            ? serviceMapping[serviceParam]
            : "General Consultation";

    const payload = {
        name,
        email,
        phone,
        company,
        message,
        bookingDate,
        bookingTime: selectedTime,
        service: selectedService
    };

    console.log("Sending to PHP:", payload);

    // Disable submit UI
    const submitBtn = document.querySelector(".submit-btn-page");
    submitBtn.disabled = true;
    submitBtn.innerHTML = `<i class="fas fa-spinner fa-spin"></i> Booking...`;

    try {
        const response = await fetch("https://zonixtec.com/server/booking/save-booking.php", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });

        const result = await response.json();
        console.log("PHP Response:", result);

        if (result.success) {
            // Show success popup
            showPopupMessage("Booking Successful! Our team will connect with you soon. Thank you for choosing Zonixtec!", "success");

            // AUTO CLOSE PAGE AFTER 2.5 SECONDS
            setTimeout(() => {
                window.location.href = "../Home/home.html";  // Redirect to home page
            }, 2500);
        } else {
            showPopupMessage("Error: " + result.message, "error");
        }
    } catch (err) {
        console.error("Request Error:", err);
        showPopupMessage("Something went wrong while saving booking. Please try again.", "error");
    }

    submitBtn.disabled = false;
    submitBtn.innerHTML = `<i class="fas fa-calendar-check"></i> Book Free Consultation`;
});

// ================= POPUP MESSAGE MODAL =================
function showPopupMessage(message, type = "success") {
    // Remove existing popup if any
    const existingPopup = document.getElementById("customPopupModal");
    if (existingPopup) {
        existingPopup.remove();
    }

    // Create popup modal
    const popupModal = document.createElement("div");
    popupModal.id = "customPopupModal";
    popupModal.className = "custom-popup-modal";
    
    const popupContent = document.createElement("div");
    popupContent.className = "custom-popup-content";
    
    // Icon based on type
    const icon = document.createElement("i");
    if (type === "success") {
        icon.className = "fas fa-check-circle";
        icon.style.color = "#28a745";
    } else {
        icon.className = "fas fa-exclamation-circle";
        icon.style.color = "#dc3545";
    }
    
    // Message
    const messageP = document.createElement("p");
    messageP.textContent = message;
    messageP.style.margin = "15px 0";
    messageP.style.fontSize = "16px";
    messageP.style.lineHeight = "1.5";
    
    // OK Button
    const okButton = document.createElement("button");
    okButton.textContent = "OK";
    okButton.className = "custom-popup-btn";
    okButton.onclick = function() {
        closePopupMessage();
    };
    
    popupContent.appendChild(icon);
    popupContent.appendChild(messageP);
    popupContent.appendChild(okButton);
    popupModal.appendChild(popupContent);
    
    document.body.appendChild(popupModal);
    
    // Show modal with animation
    setTimeout(() => {
        popupModal.style.opacity = "1";
        popupContent.style.transform = "scale(1)";
    }, 10);
}

function closePopupMessage() {
    const popup = document.getElementById("customPopupModal");
    if (popup) {
        popup.style.opacity = "0";
        const content = popup.querySelector(".custom-popup-content");
        if (content) content.style.transform = "scale(0.8)";
        setTimeout(() => popup.remove(), 300);
    }
}
