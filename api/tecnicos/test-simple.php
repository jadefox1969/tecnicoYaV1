<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type');

require_once '../config/database.php';

try {
    error_log("Test simple iniciado - " . date('Y-m-d H:i:s'));
    
    $database = new Database();
    $pdo = $database->getConnection();
    error_log("Conexión a base de datos exitosa");

    // Probar una consulta simple
    $sql = "SELECT COUNT(*) as total FROM ofertasservicios WHERE idTecnico = 13";
    $stmt = $pdo->prepare($sql);
    $stmt->execute();
    $result = $stmt->fetch(PDO::FETCH_ASSOC);
    
    error_log("Consulta ejecutada. Total: " . $result['total']);

    $response = [
        'success' => true,
        'message' => 'Test simple exitoso',
        'data' => [
            'totalOfertas' => $result['total'],
            'timestamp' => date('Y-m-d H:i:s')
        ]
    ];

    echo json_encode($response);

} catch (Exception $e) {
    error_log("Error en test simple: " . $e->getMessage());
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => 'Error: ' . $e->getMessage()
    ]);
} catch (PDOException $e) {
    error_log("Error de base de datos: " . $e->getMessage());
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Error de base de datos: ' . $e->getMessage()
    ]);
}
?>
