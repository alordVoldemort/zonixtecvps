<?php
require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../config/jwt.php';

header('Content-Type: application/json');

// Only accept POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['status' => false, 'statuscode' => 405, 'message' => 'Method Not Allowed']);
    exit;
}

// Read and decode JSON payload
$input = file_get_contents('php://input');
$data  = json_decode($input, true);

$username = isset($data['username']) ? trim($data['username']) : '';
$password = $data['password'] ?? '';

// Basic input validation — do not reveal which field is wrong
if ($username === '' || $password === '') {
    http_response_code(400);
    echo json_encode(['status' => false, 'statuscode' => 400, 'message' => 'Missing credentials']);
    exit;
}

// Fetch the admin row (only what we need — no SELECT *)
try {
    $stmt = $pdo->prepare('SELECT id, username, password FROM admins WHERE username = ? LIMIT 1');
    $stmt->execute([$username]);
    $admin = $stmt->fetch(PDO::FETCH_ASSOC);
} catch (PDOException $e) {
    error_log('admin-login DB error: ' . $e->getMessage());
    http_response_code(500);
    echo json_encode(['status' => false, 'statuscode' => 500, 'message' => 'Server error']);
    exit;
}

// Verify password — support both bcrypt hashes and a plaintext
// migration fallback.  Once all passwords are re-hashed with
// password_hash(), remove the fallback branch and the comment.
$passwordValid = false;
if ($admin) {
    if (password_verify($password, $admin['password'])) {
        // Bcrypt hash — correct path
        $passwordValid = true;
    } elseif ($admin['password'] === $password) {
        // MIGRATION PATH: plaintext password still in DB.
        // Re-hash it immediately so next login uses bcrypt.
        $newHash = password_hash($password, PASSWORD_BCRYPT);
        $upd = $pdo->prepare('UPDATE admins SET password = ? WHERE id = ?');
        $upd->execute([$newHash, $admin['id']]);
        $passwordValid = true;
    }
}

if (!$passwordValid) {
    // Identical error for wrong user/wrong password — prevents username enumeration
    http_response_code(401);
    echo json_encode(['status' => false, 'statuscode' => 401, 'message' => 'Invalid username or password']);
    exit;
}

// Issue a short-lived JWT (8 hours)
$jwtSecret = getenv('JWT_SECRET');
if (empty($jwtSecret)) {
    $jwtSecret = 'Z0n!xt3c_Adm!n_JWT_S3cr3t_2024#@$';
}

$token = JWT::create([
    'sub'  => $admin['id'],
    'user' => $admin['username'],
    'role' => 'admin',           // All rows in admins table are admins
    'iat'  => time(),
    'exp'  => time() + (8 * 3600),   // 8-hour expiry
], $jwtSecret);

echo json_encode([
    'status'     => true,
    'statuscode' => 200,
    'message'    => 'Login successful',
    'token'      => $token,
]);
