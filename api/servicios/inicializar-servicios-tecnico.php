<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type');

require_once '../config/database.php';

try {
    error_log("Inicializar servicios para técnico iniciado - " . date('Y-m-d H:i:s'));
    
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        throw new Exception('Método no permitido');
    }

    $idUsuario = $_POST['idUsuario'] ?? '';
    
    if (empty($idUsuario)) {
        throw new Exception('ID del usuario es requerido');
    }

    error_log("Inicializando servicios para usuario ID: $idUsuario");

    $database = new Database();
    $pdo = $database->getConnection();
    $pdo->beginTransaction(); // Iniciar transacción

    // 1. Obtener el idTecnico a partir del idUsuario
    $sqlTecnico = "SELECT idTecnico FROM tecnicos WHERE idUsuario = :idUsuario";
    $stmtTecnico = $pdo->prepare($sqlTecnico);
    $stmtTecnico->execute([':idUsuario' => $idUsuario]);
    $tecnico = $stmtTecnico->fetch(PDO::FETCH_ASSOC);

    if (!$tecnico) {
        $pdo->rollBack();
        throw new Exception('Técnico no encontrado para el usuario proporcionado.');
    }
    $idTecnico = $tecnico['idTecnico'];
    error_log("idTecnico encontrado: $idTecnico");

    // 2. Obtener todos los tipos de servicio disponibles
    $sqlServicios = "SELECT idServicio FROM serviciostecnicos ORDER BY idServicio";
    $stmtServicios = $pdo->prepare($sqlServicios);
    $stmtServicios->execute();
    $todosServicios = $stmtServicios->fetchAll(PDO::FETCH_ASSOC);

    if (empty($todosServicios)) {
        $pdo->rollBack();
        throw new Exception('No se encontraron tipos de servicio disponibles.');
    }

    error_log("Total de tipos de servicio disponibles: " . count($todosServicios));

    // 3. Obtener los servicios que ya tiene el técnico
    $sqlExistentes = "SELECT idServicio FROM ofertasservicios WHERE idTecnico = :idTecnico";
    $stmtExistentes = $pdo->prepare($sqlExistentes);
    $stmtExistentes->execute([':idTecnico' => $idTecnico]);
    $serviciosExistentes = $stmtExistentes->fetchAll(PDO::FETCH_ASSOC);

    $idsExistentes = array_column($serviciosExistentes, 'idServicio');
    error_log("Servicios ya existentes para el técnico: " . json_encode($idsExistentes));

    // 4. Insertar solo los servicios que no existen
    $serviciosInsertados = 0;
    foreach ($todosServicios as $servicio) {
        $idServicio = $servicio['idServicio'];
        
        if (!in_array($idServicio, $idsExistentes)) {
            $sqlInsert = "INSERT INTO ofertasservicios (idTecnico, idServicio, fechaOferta, estado) 
                          VALUES (:idTecnico, :idServicio, NOW(), 'DESACTIVADO')";
            $stmtInsert = $pdo->prepare($sqlInsert);
            $stmtInsert->execute([
                ':idTecnico' => $idTecnico,
                ':idServicio' => $idServicio
            ]);
            $serviciosInsertados++;
            error_log("Servicio $idServicio insertado con estado DESACTIVADO para técnico $idTecnico");
        }
    }

    $pdo->commit(); // Confirmar transacción

    echo json_encode([
        'success' => true,
        'message' => "Servicios inicializados correctamente. $serviciosInsertados nuevos servicios agregados.",
        'data' => [
            'totalServicios' => count($todosServicios),
            'serviciosExistentes' => count($serviciosExistentes),
            'serviciosInsertados' => $serviciosInsertados
        ]
    ]);

} catch (Exception $e) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack(); // Revertir transacción en caso de error
    }
    error_log("Error en inicializar servicios: " . $e->getMessage());
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => 'Error: ' . $e->getMessage()
    ]);
} catch (PDOException $e) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack(); // Revertir transacción en caso de error
    }
    error_log("Error de base de datos en inicializar servicios: " . $e->getMessage());
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Error de base de datos: ' . $e->getMessage()
    ]);
}
?>
