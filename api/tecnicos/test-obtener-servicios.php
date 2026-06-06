<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type');

require_once '../config/database.php';

try {
    error_log("Test obtener servicios iniciado - " . date('Y-m-d H:i:s'));
    
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        throw new Exception('Método no permitido');
    }

    $idTecnico = $_POST['idTecnico'] ?? '13'; // Default para testing
    
    error_log("Test con idTecnico: $idTecnico");

    $database = new Database();
    $pdo = $database->getConnection();
    error_log("Conexión a base de datos exitosa");

    // PASO 1: Obtener información del técnico
    error_log("PASO 1: Obteniendo información del técnico");
    $sqlTecnico = "SELECT idTecnico, direccion, nroRegistro, fotoTaller1, ubicacion, fechaRegistro, estado 
                    FROM tecnicos 
                    WHERE idTecnico = :idTecnico";
    
    $stmtTecnico = $pdo->prepare($sqlTecnico);
    $stmtTecnico->execute([':idTecnico' => $idTecnico]);
    $tecnico = $stmtTecnico->fetch(PDO::FETCH_ASSOC);

    if (!$tecnico) {
        throw new Exception('Técnico no encontrado');
    }
    error_log("Técnico encontrado: " . json_encode($tecnico));

    // PASO 2: Verificar tabla serviciostecnicos
    error_log("PASO 2: Verificando tabla serviciostecnicos");
    $sqlVerificar = "SHOW TABLES LIKE 'serviciostecnicos'";
    $stmtVerificar = $pdo->prepare($sqlVerificar);
    $stmtVerificar->execute();
    $tablaExiste = $stmtVerificar->fetch(PDO::FETCH_ASSOC);
    
    if (!$tablaExiste) {
        throw new Exception('Tabla serviciostecnicos no existe');
    }
    error_log("Tabla serviciostecnicos existe");

    // PASO 3: Verificar estructura de serviciostecnicos
    error_log("PASO 3: Verificando estructura de serviciostecnicos");
    $sqlEstructura = "DESCRIBE serviciostecnicos";
    $stmtEstructura = $pdo->prepare($sqlEstructura);
    $stmtEstructura->execute();
    $estructura = $stmtEstructura->fetchAll(PDO::FETCH_ASSOC);
    error_log("Estructura: " . json_encode($estructura));

    // PASO 4: Verificar datos en serviciostecnicos
    error_log("PASO 4: Verificando datos en serviciostecnicos");
    $sqlDatos = "SELECT * FROM serviciostecnicos LIMIT 5";
    $stmtDatos = $pdo->prepare($sqlDatos);
    $stmtDatos->execute();
    $datos = $stmtDatos->fetchAll(PDO::FETCH_ASSOC);
    error_log("Datos en serviciostecnicos: " . json_encode($datos));

    // PASO 5: Verificar ofertasservicios
    error_log("PASO 5: Verificando ofertasservicios");
    $sqlOfertas = "SELECT * FROM ofertasservicios WHERE idTecnico = :idTecnico";
    $stmtOfertas = $pdo->prepare($sqlOfertas);
    $stmtOfertas->execute([':idTecnico' => $idTecnico]);
    $ofertas = $stmtOfertas->fetchAll(PDO::FETCH_ASSOC);
    error_log("Ofertas encontradas: " . count($ofertas));
    error_log("Ofertas: " . json_encode($ofertas));

    // PASO 6: Probar el JOIN
    error_log("PASO 6: Probando JOIN");
    $sqlJoin = "SELECT o.idOferta, o.idServicio, o.fechaOferta, o.estado as estadoOferta,
                        s.nombreServicio, s.descripcion
                 FROM ofertasservicios o
                 INNER JOIN serviciostecnicos s ON o.idServicio = s.idServicio
                 WHERE o.idTecnico = :idTecnico AND o.estado = 'ACTIVO'";
    
    $stmtJoin = $pdo->prepare($sqlJoin);
    $stmtJoin->execute([':idTecnico' => $idTecnico]);
    $joinResult = $stmtJoin->fetchAll(PDO::FETCH_ASSOC);
    error_log("JOIN exitoso. Resultados: " . count($joinResult));

    $response = [
        'success' => true,
        'message' => 'Test completado exitosamente',
        'data' => [
            'tecnico' => $tecnico,
            'estructuraServicios' => $estructura,
            'datosServicios' => $datos,
            'ofertas' => $ofertas,
            'joinResult' => $joinResult,
            'totalOfertas' => count($ofertas),
            'totalJoin' => count($joinResult)
        ]
    ];

    error_log("Test completado exitosamente");
    echo json_encode($response);

} catch (Exception $e) {
    error_log("Error en test: " . $e->getMessage());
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
