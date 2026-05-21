<?php
// server/qualifier/save-qualifier.php
// Receives business-qualifier form submissions:
//  1. Creates the table if it does not exist
//  2. Saves the lead to the database
//  3. Sends an email notification to somesh@business.zonixtec.com

require_once '../config/cors.php';
require_once '../config/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed']);
    exit;
}

// ---- Parse & sanitise input ----
$raw = json_decode(file_get_contents('php://input'), true);
if (!is_array($raw)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Invalid JSON']);
    exit;
}

$name         = isset($raw['name'])         ? strip_tags(trim($raw['name']))         : '';
$email        = isset($raw['email'])        ? trim($raw['email'])                    : '';
$phone        = isset($raw['phone'])        ? strip_tags(trim($raw['phone']))        : '';
$businessType = isset($raw['businessType']) ? strip_tags(trim($raw['businessType'])) : '';
$challenge    = isset($raw['challenge'])    ? strip_tags(trim($raw['challenge']))    : '';
$teamSize     = isset($raw['teamSize'])     ? strip_tags(trim($raw['teamSize']))     : '';
$timeline     = isset($raw['timeline'])     ? strip_tags(trim($raw['timeline']))     : '';

// Basic validation
if (strlen($name) < 2 || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Name and a valid email are required']);
    exit;
}

// ---- Human-readable labels ----
$businessLabels = [
    'startup'    => 'Startup',
    'sme'        => 'Small / Medium Business',
    'enterprise' => 'Large Enterprise',
    'freelancer' => 'Freelancer / Individual',
];
$challengeLabels = [
    'crm'     => 'Managing Customers & Sales (CRM)',
    'hrms'    => 'Managing HR & Payroll (HRMS)',
    'website' => 'Need a Professional Website',
    'mobile'  => 'Need a Mobile App',
    'erp'     => 'Need ERP / Billing System',
    'ai'      => 'Need AI or Digital Marketing',
];
$teamLabels = [
    'solo'   => 'Just me (1)',
    'small'  => '2 – 10 people',
    'medium' => '11 – 50 people',
    'large'  => '51+ people',
];
$timelineLabels = [
    'asap'     => 'ASAP (within 1 month)',
    '1to3'     => '1 – 3 months',
    '3to6'     => '3 – 6 months',
    'planning' => 'Still planning',
];

$businessLabel  = isset($businessLabels[$businessType])  ? $businessLabels[$businessType]  : $businessType;
$challengeLabel = isset($challengeLabels[$challenge])     ? $challengeLabels[$challenge]    : $challenge;
$teamLabel      = isset($teamLabels[$teamSize])           ? $teamLabels[$teamSize]           : $teamSize;
$timelineLabel  = isset($timelineLabels[$timeline])       ? $timelineLabels[$timeline]       : $timeline;

// ---- Ensure table exists (auto-migration) ----
try {
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS qualifier_leads (
            id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
            name          VARCHAR(120)  NOT NULL,
            email         VARCHAR(180)  NOT NULL,
            phone         VARCHAR(30)   DEFAULT NULL,
            business_type VARCHAR(60)   DEFAULT NULL,
            challenge     VARCHAR(60)   DEFAULT NULL,
            team_size     VARCHAR(30)   DEFAULT NULL,
            timeline      VARCHAR(30)   DEFAULT NULL,
            created_at    DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    ");
} catch (Exception $e) {
    error_log("Qualifier: could not create table — " . $e->getMessage());
}

// ---- Duplicate email check ----
try {
    $dupCheck = $pdo->prepare("SELECT COUNT(*) FROM qualifier_leads WHERE email = :email");
    $dupCheck->execute([':email' => $email]);
    if ((int)$dupCheck->fetchColumn() > 0) {
        http_response_code(409);
        echo json_encode(['success' => false, 'message' => 'This email address has already submitted a solution request. Our team will contact you very soon!']);
        exit;
    }
} catch (Exception $e) {
    // Table may not exist yet on first run — skip duplicate check
}
// --------------------------------

// ---- Save to database ----
$savedId = null;
try {
    $stmt = $pdo->prepare("
        INSERT INTO qualifier_leads
            (name, email, phone, business_type, challenge, team_size, timeline)
        VALUES
            (:name, :email, :phone, :business_type, :challenge, :team_size, :timeline)
    ");
    $stmt->execute([
        ':name'          => $name,
        ':email'         => $email,
        ':phone'         => $phone ?: null,
        ':business_type' => $businessType ?: null,
        ':challenge'     => $challenge ?: null,
        ':team_size'     => $teamSize ?: null,
        ':timeline'      => $timeline ?: null,
    ]);
    $savedId = $pdo->lastInsertId();
} catch (Exception $e) {
    error_log("Qualifier DB error: " . $e->getMessage());
    // Continue — still send the email
}

// ---- Email notification to admin ----
$notifyTo      = 'somesh@business.zonixtec.com';
$notifySubject = '[New Qualifier Lead] ' . $name . ' — ' . $challengeLabel;
$notifyBody    =
    "A new business qualifier submission has been received on the Zonixtec website.\n\n"
    . "======================================\n"
    . "Lead ID       : " . ($savedId ? '#' . $savedId : 'N/A (DB error)') . "\n"
    . "Name          : " . $name . "\n"
    . "Email         : " . $email . "\n"
    . "Phone         : " . ($phone ?: 'Not provided') . "\n"
    . "--------------------------------------\n"
    . "Business Type : " . $businessLabel . "\n"
    . "Main Challenge: " . $challengeLabel . "\n"
    . "Team Size     : " . $teamLabel . "\n"
    . "Timeline      : " . $timelineLabel . "\n"
    . "======================================\n\n"
    . "Recommended Solution: " . $challengeLabel . "\n\n"
    . "Reach out soon to convert this lead!\n"
    . "Admin Panel: https://zonixtec.com/Admin/admin.html\n";

$notifyHeaders =
    "From: Zonixtec Website <noreply@zonixtec.com>\r\n"
    . "Reply-To: " . $email . "\r\n"
    . "Content-Type: text/plain; charset=UTF-8\r\n";

$mailSent = mail($notifyTo, $notifySubject, $notifyBody, $notifyHeaders);
if (!$mailSent) {
    error_log("Qualifier: mail() failed — to=$notifyTo subject=$notifySubject");
}

// ---- Confirmation email to client ----
$clientSubject = 'Thank You for Reaching Out to Zonixtec!';
$clientBody    =
    "Dear " . $name . ",\n\n"
    . "Thank you for reaching out to Zonixtec!\n\n"
    . "We have received your solution request and our team will get in touch "
    . "with you as soon as possible with the best-fit solution for your business.\n\n"
    . "======================================\n"
    . "Your Submission Summary:\n"
    . "Business Type : " . $businessLabel . "\n"
    . "Main Challenge: " . $challengeLabel . "\n"
    . "Team Size     : " . $teamLabel . "\n"
    . "Timeline      : " . $timelineLabel . "\n"
    . "======================================\n\n"
    . "For any urgent queries, please write to us at somesh@business.zonixtec.com\n\n"
    . "Best Regards,\n"
    . "Team Zonixtec\n"
    . "https://zonixtec.com\n";

$clientHeaders =
    "From: Zonixtec <noreply@zonixtec.com>\r\n"
    . "Content-Type: text/plain; charset=UTF-8\r\n";

mail($email, $clientSubject, $clientBody, $clientHeaders);
// --------------------------------------

// ---- Response ----
http_response_code(201);
echo json_encode([
    'success' => true,
    'message' => 'Qualifier saved',
    'id'      => $savedId,
]);
