<?php
// server/booking/save-booking.php
// Save booking request to database

require_once '../config/cors.php';
require_once '../config/db.php';

// Log for debugging
error_log("Booking request received - Method: " . $_SERVER['REQUEST_METHOD']);

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed']);
    exit;
}

try {
    // Get JSON input
    $input = json_decode(file_get_contents('php://input'), true);
    error_log("Booking data received: " . json_encode($input));
    
    // Validate required fields
    $requiredFields = ['name', 'email', 'phone', 'bookingDate', 'bookingTime', 'service'];
    foreach ($requiredFields as $field) {
        if (empty($input[$field])) {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => "Missing required field: $field"]);
            exit;
        }
    }
    
    // Validate email format
    if (!filter_var($input['email'], FILTER_VALIDATE_EMAIL)) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'Invalid email format']);
        exit;
    }
    
    // Validate date format (YYYY-MM-DD)
    $dateTime = DateTime::createFromFormat('Y-m-d', $input['bookingDate']);
    if (!$dateTime || $dateTime->format('Y-m-d') !== $input['bookingDate']) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'Invalid date format']);
        exit;
    }
    
    // Validate time format (HH:MM)
    $timeMatch = preg_match('/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/', $input['bookingTime']);
    if (!$timeMatch) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'Invalid time format']);
        exit;
    }

    // ---- Duplicate email check ----
    $dupCheck = $pdo->prepare("SELECT COUNT(*) FROM bookings WHERE email = :email");
    $dupCheck->execute([':email' => $input['email']]);
    if ((int)$dupCheck->fetchColumn() > 0) {
        http_response_code(409);
        echo json_encode(['success' => false, 'message' => 'This email address has already been used for a booking. Please use a different email or contact us directly at somesh@business.zonixtec.com']);
        exit;
    }
    // --------------------------------

    // Prepare SQL statement
    $sql = "INSERT INTO bookings (name, email, phone, company, booking_date, booking_time, service, message, status) 
            VALUES (:name, :email, :phone, :company, :booking_date, :booking_time, :service, :message, 'pending')";
    
    $stmt = $pdo->prepare($sql);
    
    // Bind parameters
    $stmt->bindParam(':name', $input['name']);
    $stmt->bindParam(':email', $input['email']);
    $stmt->bindParam(':phone', $input['phone']);
    $stmt->bindParam(':company', $input['company']);
    $stmt->bindParam(':booking_date', $input['bookingDate']);
    $stmt->bindParam(':booking_time', $input['bookingTime']);
    $stmt->bindParam(':service', $input['service']);
    $stmt->bindParam(':message', $input['message']);
    
    // Execute query
    if ($stmt->execute()) {
        $bookingId = $pdo->lastInsertId();

        // ===== EMAIL NOTIFICATION TO ADMIN =====
        $notifyTo      = 'somesh@business.zonixtec.com';
        $notifySubject = '[New 30-Min Call Booking] #' . $bookingId . ' - ' . $input['name'];
        $notifyBody    = "A new 30-minute call booking has been submitted on the Zonixtec website.\n\n"
            . "--------------------------------------\n"
            . "Booking ID : #" . $bookingId . "\n"
            . "Name       : " . $input['name'] . "\n"
            . "Email      : " . $input['email'] . "\n"
            . "Phone      : " . $input['phone'] . "\n"
            . "Company    : " . (!empty($input['company']) ? $input['company'] : 'N/A') . "\n"
            . "Date       : " . $input['bookingDate'] . "\n"
            . "Time       : " . $input['bookingTime'] . "\n"
            . "Service    : " . $input['service'] . "\n"
            . "Message    : " . (!empty($input['message']) ? $input['message'] : 'N/A') . "\n"
            . "--------------------------------------\n\n"
            . "Please log in to the admin panel to view and confirm this booking.\n"
            . "https://zonixtec.com/Admin/admin.html\n";

        $notifyHeaders = "From: Zonixtec Website <noreply@zonixtec.com>\r\n"
            . "Reply-To: " . $input['email'] . "\r\n"
            . "Content-Type: text/plain; charset=UTF-8\r\n";

        mail($notifyTo, $notifySubject, $notifyBody, $notifyHeaders);
        // =======================================

        // ===== CONFIRMATION EMAIL TO CLIENT =====
        $clientSubject = 'Thank You for Booking a Call with Zonixtec!';
        $clientBody    =
            "Dear " . $input['name'] . ",\n\n"
            . "Thank you for reaching out to Zonixtec!\n\n"
            . "We have successfully received your 30-minute call booking request. "
            . "Our team will get in touch with you as soon as possible to confirm your appointment.\n\n"
            . "--------------------------------------\n"
            . "Your Booking Details:\n"
            . "Date    : " . $input['bookingDate'] . "\n"
            . "Time    : " . $input['bookingTime'] . "\n"
            . "Service : " . $input['service'] . "\n"
            . "--------------------------------------\n\n"
            . "For any urgent queries, please write to us at somesh@business.zonixtec.com\n\n"
            . "Best Regards,\n"
            . "Team Zonixtec\n"
            . "https://zonixtec.com\n";

        $clientHeaders =
            "From: Zonixtec <noreply@zonixtec.com>\r\n"
            . "Content-Type: text/plain; charset=UTF-8\r\n";

        mail($input['email'], $clientSubject, $clientBody, $clientHeaders);
        // ========================================

        http_response_code(201);
        echo json_encode([
            'success' => true,
            'message' => 'Booking saved successfully',
            'bookingId' => $bookingId
        ]);
    } else {
        http_response_code(500);
        echo json_encode(['success' => false, 'message' => 'Failed to save booking']);
    }
    
} catch (PDOException $e) {
    error_log("Booking save error (PDO): " . $e->getMessage());
    http_response_code(500);
    echo json_encode([
        'success' => false, 
        'message' => 'Database error occurred',
        'error' => $e->getMessage() // Show actual error for debugging
    ]);
} catch (Exception $e) {
    error_log("Booking save error (General): " . $e->getMessage());
    http_response_code(500);
    echo json_encode([
        'success' => false, 
        'message' => 'An error occurred',
        'error' => $e->getMessage() // Show actual error for debugging
    ]);
}
