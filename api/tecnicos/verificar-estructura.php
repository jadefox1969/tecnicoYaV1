<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET');
header('Access-Control-Allow-Headers: Content-Type');

require_once '../config/database.php';

try {
    error_log("Verificación de estructura iniciada - " . date('Y-m-d H:i:s'));
    
    $database = new Database();
    $pdo = $database->getConnection();
    error_log("Conexión a base de datos exitosa");

    // 1. Verificar estructura de serviciostecnicos
    error_log("Verificando estructura de serviciostecnicos");
    $sqlEstructura = "DESCRIBE serviciostecnicos";
    $stmtEstructura = $pdo->prepare($sqlEstructura);
    $stmtEstructura->execute();
    $estructura = $stmtEstructura->fetchAll(PDO::FETCH_ASSOC);
    
    error_log("Estructura de serviciostecnicos: " . json_encode($estructura));

    // 2. Verificar estructura de ofertasservicios
    error_log("Verificando estructura de ofertasservicios");
    $sqlEstructuraOfertas = "DESCRIBE ofertasservicios";
    $stmtEstructuraOfertas = $pdo->prepare($sqlEstructuraOfertas);
    $stmtEstructuraOfertas->execute();
    $estructuraOfertas = $stmtEstructuraOfertas->fetchAll(PDO::FETCH_ASSOC);
    
    error_log("Estructura de ofertasservicios: " . json_encode($estructuraOfertas));

    // 3. Verificar estructura de tecnicos
    error_log("Verificando estructura de tecnicos");
    $sqlEstructuraTecnicos = "DESCRIBE tecnicos";
    $stmtEstructuraTecnicos = $pdo->prepare($sqlEstructuraTecnicos);
    $stmtEstructuraTecnicos->execute();
    $estructuraTecnicos = $stmtEstructuraTecnicos->fetchAll(PDO::FETCH_ASSOC);
    
    error_log("Estructura de tecnicos: " . json_encode($estructuraTecnicos));

    // 4. Ver algunos datos de ejemplo
    error_log("Verificando datos de ejemplo");
    $sqlDatos = "SELECT * FROM serviciostecnicos LIMIT 3";
    $stmtDatos = $pdo->prepare($sqlDatos);
    $stmtDatos->execute();
    $datos = $stmtDatos->fetchAll(PDO::FETCH_ASSOC);
    
    error_log("Datos de ejemplo en serviciostecnicos: " . json_encode($datos));

    $response = [
        'success' => true,
        'message' => 'Estructura verificada',
        'data' => [
            'serviciostecnicos' => [
                'estructura' => $estructura,
                'datosEjemplo' => $datos
            ],
            'ofertasservicios' => [
                'estructura' => $estructuraOfertas
            ],
            'tecnicos' => [
                'estructura' => $estructuraTecnicos
            ]
        ]
    ];

    echo json_encode($response);

} catch (Exception $e) {
    error_log("Error en verificación: " . $e->getMessage());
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
