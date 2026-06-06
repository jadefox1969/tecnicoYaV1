<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

// Responder rápido a preflight
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

$result = [
    'success' => false,
    'message' => 'Error desconocido',
    'timestamp' => date('Y-m-d H:i:s'),
];

try {
    // Incluir la configuración PDO estándar
    require_once __DIR__ . '/config/database.php';

    $db = new Database();
    $pdo = $db->getConnection();

    // Consultas de validación básicas
    $metaStmt = $pdo->query('SELECT DATABASE() AS db, VERSION() AS version, NOW() AS now');
    $meta = $metaStmt ? $metaStmt->fetch(PDO::FETCH_ASSOC) : null;

    $tablesStmt = $pdo->query('SHOW TABLES');
    $tables = $tablesStmt ? $tablesStmt->fetchAll(PDO::FETCH_NUM) : [];

    $result['success'] = true;
    $result['message'] = 'Conexión a base de datos exitosa';
    $result['database'] = $meta['db'] ?? null;
    $result['serverVersion'] = $meta['version'] ?? null;
    $result['serverTime'] = $meta['now'] ?? null;
    $result['tablesCount'] = is_array($tables) ? count($tables) : 0;
} catch (Throwable $e) {
    $result['success'] = false;
    $result['message'] = 'Error: ' . $e->getMessage();
    http_response_code(500);
}

echo json_encode($result, JSON_UNESCAPED_UNICODE);
?>

