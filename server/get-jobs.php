<?php
require_once __DIR__ . '/config/cors.php';
require_once __DIR__ . '/config/db.php';

header('Content-Type: application/json');

try {
    // Only fetch active jobs for public display
    $sql = "SELECT id, title, department, location, type, salary, tags, description, requirements 
            FROM jobs 
            WHERE status = 'active' 
            ORDER BY created_at DESC";
    
    $stmt = $pdo->prepare($sql);
    $stmt->execute();
    $jobs = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    // Process jobs data for frontend
    foreach ($jobs as &$job) {
        // Convert tags from comma-separated string to array if needed
        if (!empty($job['tags'])) {
            $job['tags'] = array_map('trim', explode(',', $job['tags']));
        } else {
            $job['tags'] = [];
        }
        
        // Convert requirements from JSON or newline-separated string to array if needed
        if (!empty($job['requirements'])) {
            if (is_string($job['requirements'])) {
                // Try to decode as JSON first
                $decoded = json_decode($job['requirements'], true);
                if (json_last_error() === JSON_ERROR_NONE) {
                    $job['requirements'] = $decoded;
                } else {
                    // Split by newlines or other delimiters
                    $job['requirements'] = array_filter(array_map('trim', preg_split('/\r\n|\r|\n|;/', $job['requirements'])));
                }
            }
        } else {
            $job['requirements'] = [];
        }
    }
    
    echo json_encode([
        'status' => true,
        'statuscode' => 200,
        'message' => 'Jobs fetched successfully',
        'data' => $jobs,
        'count' => count($jobs)
    ]);
    
} catch (Exception $e) {
    echo json_encode([
        'status' => false,
        'statuscode' => 500,
        'message' => 'Failed to fetch jobs',
        'error' => $e->getMessage()
    ]);
}
?>