// ================= OPEN MODAL =================
function openBookingModal() {
    document.getElementById("bookingModal").style.display = "block";
    resetBookingModal();
}

// ================= CLOSE MODAL =================
function closeBookingModal() {
    document.getElementById("bookingModal").style.display = "none";
    resetBookingModal();
}

// =============== RESET ALL STEPS ===============
function resetBookingModal() {
    document.querySelectorAll(".booking-modal-step").forEach(step => {
        step.classList.remove("booking-active");
        step.style.display = "none";
    });

    document.getElementById("step1").classList.add("booking-active");
    document.getElementById("step1").style.display = "block";

    document.getElementById("bookingFormPage").reset();

    document.getElementById("dateInput").value = "";
    document.getElementById("dateNextBtn").disabled = true;

    document.querySelectorAll(".booking-time-slot").forEach(slot => slot.classList.remove("booking-selected"));
    document.getElementById("timeNextBtn").disabled = true;

    updateProgress(1);
}

// ================= UPDATE PROGRESS =================
function updateProgress(step) {
    for (let i = 1; i <= 4; i++) {
        const progressStep = document.getElementById(`progress${i}`);
        const progressLine = document.getElementById(`line${i}`);

        progressStep.classList.remove("booking-active", "booking-completed");
        if (progressLine) progressLine.classList.remove("booking-completed");

        if (i < step) {
            progressStep.classList.add("booking-completed");
            if (progressLine) progressLine.classList.add("booking-completed");
        } else if (i === step) {
            progressStep.classList.add("booking-active");
        }
    }
}

// ================= FLATPICKR =================
let selectedDate = null;

flatpickr("#dateInput", {
    minDate: "today",
    dateFormat: "F j, Y",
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

// ================= NEXT STEP =================
function nextStep(step) {
    document.getElementById(`step${step}`).style.display = "none";
    document.getElementById(`step${step + 1}`).style.display = "block";

    updateProgress(step + 1);
}

// ================= PREVIOUS STEP =================
function previousStep(step) {
    document.getElementById(`step${step}`).style.display = "none";
    document.getElementById(`step${step - 1}`).style.display = "block";

    updateProgress(step - 1);
}

// ================= TIME SLOT SELECT =================
function initializeTimeSlots() {
    document.querySelectorAll(".booking-time-slot").forEach(slot => {
        slot.addEventListener("click", () => {
            if (slot.classList.contains("disabled")) {
                return; // Don't allow selection of disabled slots
            }
            
            document.querySelectorAll(".booking-time-slot").forEach(s => s.classList.remove("booking-selected"));
            slot.classList.add("booking-selected");
            document.getElementById("timeNextBtn").disabled = false;
        });
    });
}

// ================= FILTER TIME SLOTS BY DATE =================
function filterTimeSlotsByDate(selectedDate) {
    const timeSlots = document.querySelectorAll(".booking-time-slot");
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
                slot.classList.remove("booking-selected");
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
    const selectedSlot = document.querySelector(".booking-time-slot.booking-selected");
    if (selectedSlot && selectedSlot.classList.contains("disabled")) {
        selectedSlot.classList.remove("booking-selected");
        document.getElementById("timeNextBtn").disabled = true;
    }
}

// ================= LIVE VALIDATION =================

// FULL NAME — only letters
const nameField = document.getElementById("bookingName");
nameField.addEventListener("input", function () {
    this.value = this.value.replace(/[^A-Za-z\s]/g, ""); 
});

// EMAIL — proper validation with real-time feedback
const emailField = document.getElementById("bookingEmail");
emailField.addEventListener("input", function () {
    const emailError = document.getElementById("emailError");
    const emailValue = this.value.trim();
    
    if (emailValue.length > 0) {
        // Comprehensive email validation regex
        const emailRegex = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.(com|org|net|edu|gov|in|co|uk|us|info|biz)$/i;
        
        if (!emailRegex.test(emailValue)) {
            emailError.textContent = "Please enter a valid email address (e.g., example@domain.com).";
        } else {
            emailError.textContent = "";
        }
    } else {
        emailError.textContent = "";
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
    const phoneError = document.getElementById("phoneError");
    if (this.value.length > 0) {
        if (!/^[6-9]/.test(this.value)) {
            phoneError.textContent = "Phone number must start with 6, 7, 8, or 9.";
        } else if (this.value.length !== 10) {
            phoneError.textContent = "Phone number must be exactly 10 digits.";
        } else {
            phoneError.textContent = "";
        }
    } else {
        phoneError.textContent = "";
    }
});

// ================= FINAL FORM SUBMIT + VALIDATION =================
document.getElementById("bookingFormPage").addEventListener("submit", async function (e) {
    e.preventDefault();
    let isValid = true;

    // ----------- NAME VALIDATION ------------
    const nameError = document.getElementById("nameError");
    if (nameField.value.trim() === "") {
        nameError.textContent = "Full Name is required.";
        isValid = false;
    } else {
        nameError.textContent = "";
    }

    // ----------- PHONE VALIDATION ------------
    const phoneError = document.getElementById("phoneError");
    const phoneValue = phoneField.value.trim();
    
    if (phoneValue === "") {
        phoneError.textContent = "Phone number is required.";
        isValid = false;
    } else if (!/^[6-9][0-9]{9}$/.test(phoneValue)) {
        phoneError.textContent = "Phone number must start with 6-9 and be exactly 10 digits.";
        isValid = false;
    } else {
        phoneError.textContent = "";
    }

    // ----------- EMAIL VALIDATION ------------
    const emailError = document.getElementById("emailError");
    const emailValue = emailField.value.trim();
    
    // Comprehensive email validation regex matching the real-time validation
    const emailRegex = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.(com|org|net|edu|gov|in|co|uk|us|info|biz)$/i;
    
    if (emailValue === "") {
        emailError.textContent = "Email address is required.";
        isValid = false;
    } else if (!emailRegex.test(emailValue)) {
        emailError.textContent = "Please enter a valid email address (e.g., example@domain.com).";
        isValid = false;
    } else {
        emailError.textContent = "";
    }

    // ----------- MESSAGE VALIDATION ------------
    const messageField = document.getElementById("bookingMessage");
    const messageError = document.getElementById("messageError");

    if (messageField.value.trim() === "") {
        messageError.textContent = "Message is required.";
        isValid = false;
    } else {
        messageError.textContent = "";
    }

    if (!isValid) return;

    // ----------- VALIDATE DATE & TIME ------------
    if (!selectedDate) {
        showPopupMessage("Please select a date", "error");
        return;
    }

    const selectedTimeSlot = document.querySelector(".booking-time-slot.booking-selected");
    if (!selectedTimeSlot) {
        showPopupMessage("Please select a time slot", "error");
        return;
    }

    // Format date as YYYY-MM-DD for backend
    // Extract date parts in local timezone to avoid UTC conversion issues
    const year = selectedDate.getFullYear();
    const month = String(selectedDate.getMonth() + 1).padStart(2, '0'); // getMonth() is 0-indexed
    const day = String(selectedDate.getDate()).padStart(2, '0');
    const formattedDate = `${year}-${month}-${day}`;
    
    console.log('Selected Date Object:', selectedDate);
    console.log('Formatted Date (YYYY-MM-DD):', formattedDate);

    // ----------- PREPARE PAYLOAD ------------
    const payload = {
        name: nameField.value.trim(),
        email: emailField.value.trim(),
        phone: phoneField.value.trim(),
        company: document.getElementById("bookingCompany").value.trim(),
        message: document.getElementById("bookingMessage").value.trim(),
        bookingDate: formattedDate,
        bookingTime: selectedTimeSlot.dataset.time,
        service: "Consultation Call"
    };

    // ----------- SEND TO PHP ------------
    try {
        const response = await fetch("https://zonixtec.com/server/booking/save-booking.php", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });

        const result = await response.json();
        console.log("Response:", result);

        if (result.success) {
            // Show success popup
            showPopupMessage("Booking Successful! Our team will connect with you soon. Thank you for choosing Zonixtec!", "success");

            // Close modal after success
            setTimeout(() => {
                closeBookingModal();
                resetBookingModal();
            }, 2500);
        } else {
            showPopupMessage("Error: " + result.message, "error");
        }
    } catch (err) {
        console.error("Request Error:", err);
        showPopupMessage("Something went wrong while saving booking. Please try again.", "error");
    }
});

// ================= INITIALIZE WHEN PAGE LOADS =================
document.addEventListener("DOMContentLoaded", function () {
    initializeTimeSlots();

    document.getElementById("bookingModal").addEventListener("click", function (e) {
        if (e.target === this) closeBookingModal();
    });

    document.addEventListener("keydown", function (e) {
        if (e.key === "Escape") closeBookingModal();
    });
});

// ================= RE-INITIALIZE WHEN MODAL OPENS =================
const oldOpenModal = openBookingModal;
openBookingModal = function () {
    oldOpenModal();
    setTimeout(initializeTimeSlots, 100);
};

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