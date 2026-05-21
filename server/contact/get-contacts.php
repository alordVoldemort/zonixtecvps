<?php
// get-contacts.php - Retrieve all contact form submissions (admin-only)
require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/admin-auth.php'; // Requires valid admin JWT

header('Content-Type: application/json');

// Handle preflight OPTIONS request
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

// Only allow GET requests
if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed']);
    exit;
}

// Include database connection
require_once __DIR__ . '/../config/db.php';

try {
    // Get query parameters
    $limit = isset($_GET['limit']) ? (int)$_GET['limit'] : 50;
    $offset = isset($_GET['offset']) ? (int)$_GET['offset'] : 0;
    $status = isset($_GET['status']) ? $_GET['status'] : null;
    
    // Build query
    $sql = "SELECT * FROM contacts";
    $params = [];
    
    if ($status && in_array($status, ['new', 'read', 'responded', 'archived'])) {
        $sql .= " WHERE status = :status";
        $params[':status'] = $status;
    }
    
    $sql .= " ORDER BY created_at DESC LIMIT :limit OFFSET :offset";
    
    $stmt = $pdo->prepare($sql);
    
    // Bind parameters
    foreach ($params as $key => $value) {
        $stmt->bindValue($key, $value);
    }
    $stmt->bindValue(':limit', $limit, PDO::PARAM_INT);
    $stmt->bindValue(':offset', $offset, PDO::PARAM_INT);
    
    $stmt->execute();
    $contacts = $stmt->fetchAll();
    
    // Get total count
    $countSql = "SELECT COUNT(*) as total FROM contacts";
    if ($status) {
        $countSql .= " WHERE status = :status";
    }
    $countStmt = $pdo->prepare($countSql);
    if ($status) {
        $countStmt->bindValue(':status', $status);
    }
    $countStmt->execute();
    $total = $countStmt->fetch()['total'];
    
    // Success response
    http_response_code(200);
    echo json_encode([
        'success' => true,
        'data' => $contacts,
        'total' => $total,
        'limit' => $limit,
        'offset' => $offset
    ]);
    
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Database error occurred'
    ]);
    error_log('Get Contacts Error: ' . $e->getMessage());
}
?>
