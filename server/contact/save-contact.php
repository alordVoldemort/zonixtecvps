<?php
// save-contact.php - Save contact form data to database
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

// Handle preflight OPTIONS request
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

// Only allow POST requests
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed']);
    exit;
}

// Include database connection
require_once '../config/db.php';

try {
    // Get JSON input
    $input = json_decode(file_get_contents('php://input'), true);
    
    // Validate required fields
    $requiredFields = ['name', 'email', 'phone', 'subject', 'message'];
    foreach ($requiredFields as $field) {
        if (empty($input[$field])) {
            throw new Exception("Field '$field' is required");
        }
    }
    
    // Sanitize and validate data
    $name = trim($input['name']);
    $email = trim($input['email']);
    $phone = trim($input['phone']);
    $subject = trim($input['subject']);
    $message = trim($input['message']);
    
    // Validation
    if (strlen($name) < 2) {
        throw new Exception('Name must be at least 2 characters');
    }
    
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        throw new Exception('Invalid email address');
    }
    
    if (strlen($subject) < 5) {
        throw new Exception('Subject must be at least 5 characters');
    }
    
    if (strlen($message) < 10) {
        throw new Exception('Message must be at least 10 characters');
    }
    
    // Phone validation (10 digits)
    $phoneDigits = preg_replace('/\D/', '', $phone);
    if (strlen($phoneDigits) !== 10) {
        throw new Exception('Phone number must be 10 digits');
    }

    // ---- Duplicate email check ----
    $dupCheck = $pdo->prepare("SELECT COUNT(*) FROM contacts WHERE email = :email");
    $dupCheck->execute([':email' => $email]);
    if ((int)$dupCheck->fetchColumn() > 0) {
        http_response_code(409);
        echo json_encode(['success' => false, 'message' => 'This email address has already been used to send a message. Our team will contact you soon!']);
        exit;
    }
    // --------------------------------
    
    // Get client IP address
    $ipAddress = $_SERVER['HTTP_X_FORWARDED_FOR'] ?? $_SERVER['REMOTE_ADDR'] ?? 'unknown';
    
    // Insert into database
    $sql = "INSERT INTO contacts (name, email, phone, subject, message, ip_address, status) 
            VALUES (:name, :email, :phone, :subject, :message, :ip_address, 'new')";
    
    $stmt = $pdo->prepare($sql);
    $stmt->execute([
        ':name' => $name,
        ':email' => $email,
        ':phone' => $phone,
        ':subject' => $subject,
        ':message' => $message,
        ':ip_address' => $ipAddress
    ]);
    
    $contactId = $pdo->lastInsertId();

    // ---- Confirmation email to client ----
    $clientSubject = 'Thank You for Contacting Zonixtec!';
    $clientBody    =
        "Dear " . $name . ",\n\n"
        . "Thank you for reaching out to Zonixtec!\n\n"
        . "We have received your message and our team will get in touch "
        . "with you as soon as possible.\n\n"
        . "--------------------------------------\n"
        . "Your Message Summary:\n"
        . "Subject : " . $subject . "\n"
        . "--------------------------------------\n\n"
        . "For any urgent queries, please write to us at somesh@business.zonixtec.com\n\n"
        . "Best Regards,\n"
        . "Team Zonixtec\n"
        . "https://zonixtec.com\n";

    $clientHeaders =
        "From: Zonixtec <noreply@zonixtec.com>\r\n"
        . "Content-Type: text/plain; charset=UTF-8\r\n";

    mail($email, $clientSubject, $clientBody, $clientHeaders);
    // ------------------------------------

    // Also notify admin
    $adminTo      = 'somesh@business.zonixtec.com';
    $adminSubject = '[New Contact] ' . $subject . ' — ' . $name;
    $adminBody    =
        "A new contact form message has been received on the Zonixtec website.\n\n"
        . "--------------------------------------\n"
        . "Contact ID : #" . $contactId . "\n"
        . "Name       : " . $name . "\n"
        . "Email      : " . $email . "\n"
        . "Phone      : " . $phone . "\n"
        . "Subject    : " . $subject . "\n"
        . "Message    :\n" . $message . "\n"
        . "--------------------------------------\n\n"
        . "Admin Panel: https://zonixtec.com/Admin/admin.html\n";

    $adminHeaders =
        "From: Zonixtec Website <noreply@zonixtec.com>\r\n"
        . "Reply-To: " . $email . "\r\n"
        . "Content-Type: text/plain; charset=UTF-8\r\n";

    mail($adminTo, $adminSubject, $adminBody, $adminHeaders);
    
    // Success response
    http_response_code(200);
    echo json_encode([
        'success' => true,
        'message' => 'Thank you! Your message has been received successfully.',
        'data' => [
            'id' => $contactId,
            'name' => $name,
            'email' => $email
        ]
    ]);
    
} catch (Exception $e) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => $e->getMessage()
    ]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Database error occurred. Please try again later.'
    ]);
    // Log the actual error for debugging
    error_log('Contact Form Error: ' . $e->getMessage());
}
?>
