<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

$response = [
    'success' => false,
    'timestamp' => date('Y-m-d H:i:s'),
    'clientIp' => $_SERVER['REMOTE_ADDR'] ?? null,
    'serverName' => $_SERVER['SERVER_NAME'] ?? php_uname('n'),
    'serverIp' => $_SERVER['SERVER_ADDR'] ?? gethostbyname(gethostname()),
];

try {
    require_once __DIR__ . '/config/database.php';

    $db = new Database();
    $pdo = $db->getConnection();

    // Probar consulta simple
    $stmt = $pdo->query('SELECT DATABASE() AS db, NOW() AS now');
    $meta = $stmt ? $stmt->fetch(PDO::FETCH_ASSOC) : null;

    $response['success'] = true;
    $response['message'] = 'Backend y base de datos OK';
    $response['database'] = $meta['db'] ?? null;
    $response['serverTime'] = $meta['now'] ?? null;
} catch (Throwable $e) {
    http_response_code(500);
    $response['success'] = false;
    $response['message'] = 'Error: ' . $e->getMessage();
}

echo json_encode($response, JSON_UNESCAPED_UNICODE);
?>

