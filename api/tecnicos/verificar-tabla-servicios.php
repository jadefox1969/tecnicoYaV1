<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET');
header('Access-Control-Allow-Headers: Content-Type');

require_once '../config/database.php';

try {
    error_log("Verificación de tabla serviciostecnicos iniciada - " . date('Y-m-d H:i:s'));
    
    $database = new Database();
    $pdo = $database->getConnection();
    error_log("Conexión a base de datos exitosa");

    // 1. Verificar si la tabla existe
    $sqlTabla = "SHOW TABLES LIKE 'serviciostecnicos'";
    $stmtTabla = $pdo->prepare($sqlTabla);
    $stmtTabla->execute();
    $tablaExiste = $stmtTabla->fetch(PDO::FETCH_ASSOC);
    
    if (!$tablaExiste) {
        throw new Exception('La tabla serviciostecnicos no existe');
    }
    
    error_log("Tabla serviciostecnicos existe");

    // 2. Verificar estructura de la tabla
    $sqlEstructura = "DESCRIBE serviciostecnicos";
    $stmtEstructura = $pdo->prepare($sqlEstructura);
    $stmtEstructura->execute();
    $estructura = $stmtEstructura->fetchAll(PDO::FETCH_ASSOC);
    
    error_log("Estructura de la tabla: " . json_encode($estructura));

    // 3. Verificar datos en la tabla
    $sqlDatos = "SELECT * FROM serviciostecnicos LIMIT 5";
    $stmtDatos = $pdo->prepare($sqlDatos);
    $stmtDatos->execute();
    $datos = $stmtDatos->fetchAll(PDO::FETCH_ASSOC);
    
    error_log("Datos en la tabla: " . json_encode($datos));

    // 4. Verificar tabla ofertasservicios
    $sqlOfertas = "SELECT * FROM ofertasservicios LIMIT 5";
    $stmtOfertas = $pdo->prepare($sqlOfertas);
    $stmtOfertas->execute();
    $ofertas = $stmtOfertas->fetchAll(PDO::FETCH_ASSOC);
    
    error_log("Datos en ofertasservicios: " . json_encode($ofertas));

    // 5. Probar el JOIN que falla
    $sqlJoin = "SELECT o.idOferta, o.idServicio, o.fechaOferta, o.estado as estadoOferta,
                        s.nombreServicio, s.descripcion
                 FROM ofertasservicios o
                 INNER JOIN serviciostecnicos s ON o.idServicio = s.idServicio
                 WHERE o.idTecnico = 13 AND o.estado = 'ACTIVO'
                 LIMIT 5";
    
    $stmtJoin = $pdo->prepare($sqlJoin);
    $stmtJoin->execute();
    $joinResult = $stmtJoin->fetchAll(PDO::FETCH_ASSOC);
    
    error_log("Resultado del JOIN: " . json_encode($joinResult));

    $response = [
        'success' => true,
        'message' => 'Verificación completada',
        'data' => [
            'tablaExiste' => true,
            'estructura' => $estructura,
            'datosServicios' => $datos,
            'datosOfertas' => $ofertas,
            'joinResult' => $joinResult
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
