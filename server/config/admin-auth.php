<?php
// server/config/admin-auth.php
// Drop-in authentication middleware for admin-only endpoints.
// Include this file BEFORE any data access in every admin endpoint.
//
// Expected request header:
//   Authorization: Bearer <jwt_token>
//
// The JWT token is issued by admin-login.php on successful login.

require_once __DIR__ . '/jwt.php';

// Load JWT secret from environment variable — set JWT_SECRET on your server.
// The fallback default is intentionally strong but should still be overridden
// via the web-server environment (e.g. PHP-FPM pool, .htaccess SetEnv, or
// a secrets manager) so it is never committed to version control.
$jwtSecret = getenv('JWT_SECRET');
if (empty($jwtSecret)) {
    // Hard-coded fallback — replace with env var in production.
    $jwtSecret = 'Z0n!xt3c_Adm!n_JWT_S3cr3t_2024#@$';
}

// ----------------------------------------------------------------
// Extract Bearer token from Authorization header.
// Apache sometimes hides the header; the RewriteRule pass-through
// below is a common workaround (add to server/.htaccess if needed):
//   RewriteRule .* - [E=HTTP_AUTHORIZATION:%{HTTP:Authorization}]
// ----------------------------------------------------------------
$authHeader = '';
if (!empty($_SERVER['HTTP_AUTHORIZATION'])) {
    $authHeader = $_SERVER['HTTP_AUTHORIZATION'];
} elseif (!empty($_SERVER['REDIRECT_HTTP_AUTHORIZATION'])) {
    $authHeader = $_SERVER['REDIRECT_HTTP_AUTHORIZATION'];
}

$token = '';
if (stripos($authHeader, 'Bearer ') === 0) {
    $token = trim(substr($authHeader, 7));
}

// Reject if no token or token is invalid / expired
$adminPayload = $token ? JWT::verify($token, $jwtSecret) : null;

if (
    !$adminPayload
    || !isset($adminPayload['role'])
    || $adminPayload['role'] !== 'admin'
) {
    http_response_code(401);
    header('Content-Type: application/json');
    // Generic message — do not reveal why the check failed
    echo json_encode([
        'status'     => false,
        'statuscode' => 401,
        'message'    => 'Unauthorized. Admin access required.',
    ]);
    exit;
}

// $adminPayload is now available to the including file for any role checks.
