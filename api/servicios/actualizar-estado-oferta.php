<?php

require_once '../config/allow-all.php';
header('Content-Type: application/json');

require_once '../config/database.php';

try {
    error_log("Actualizar estado de oferta iniciado - " . date('Y-m-d H:i:s'));
    
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        throw new Exception('Método no permitido');
    }

    $idUsuario = $_POST['idUsuario'] ?? '';
    $idServicio = $_POST['idServicio'] ?? '';
    $estado = $_POST['estado'] ?? ''; // ACTIVO o DESACTIVADO
    
    if (empty($idUsuario) || empty($idServicio) || empty($estado)) {
        throw new Exception('ID de usuario, ID de servicio y estado son requeridos');
    }

    if (!in_array($estado, ['ACTIVO', 'DESACTIVADO'])) {
        throw new Exception('Estado inválido. Debe ser ACTIVO o DESACTIVADO.');
    }

    error_log("Actualizando oferta para idUsuario: $idUsuario, idServicio: $idServicio, nuevo estado: $estado");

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

    // 2. Verificar si ya existe una oferta para este técnico y servicio
    $sqlCheck = "SELECT idOferta FROM ofertasservicios WHERE idTecnico = :idTecnico AND idServicio = :idServicio";
    $stmtCheck = $pdo->prepare($sqlCheck);
    $stmtCheck->execute([
        ':idTecnico' => $idTecnico,
        ':idServicio' => $idServicio
    ]);
    $ofertaExistente = $stmtCheck->fetch(PDO::FETCH_ASSOC);

    if ($ofertaExistente) {
        // Si la oferta existe, actualizar su estado
        $sql = "UPDATE ofertasservicios SET estado = :estado, fechaOferta = NOW() WHERE idOferta = :idOferta";
        $stmt = $pdo->prepare($sql);
        $stmt->execute([
            ':estado' => $estado,
            ':idOferta' => $ofertaExistente['idOferta']
        ]);
        error_log("Oferta actualizada (idOferta: {$ofertaExistente['idOferta']}) a estado: $estado");
    } else {
        // Si la oferta no existe, SIEMPRE insertarla (sin importar si es ACTIVO o DESACTIVADO)
        $sql = "INSERT INTO ofertasservicios (idTecnico, idServicio, fechaOferta, estado) 
                VALUES (:idTecnico, :idServicio, NOW(), :estado)";
        $stmt = $pdo->prepare($sql);
        $stmt->execute([
            ':idTecnico' => $idTecnico,
            ':idServicio' => $idServicio,
            ':estado' => $estado
        ]);
        error_log("Nueva oferta insertada para idTecnico: $idTecnico, idServicio: $idServicio, estado: $estado");
    }

    $pdo->commit(); // Confirmar transacción

    echo json_encode([
        'success' => true,
        'message' => 'Estado de oferta actualizado exitosamente.'
    ]);

} catch (Exception $e) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack(); // Revertir transacción en caso de error
    }
    error_log("Error en actualizar estado de oferta: " . $e->getMessage());
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => 'Error: ' . $e->getMessage()
    ]);
} catch (PDOException $e) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack(); // Revertir transacción en caso de error
    }
    error_log("Error de base de datos en actualizar estado de oferta: " . $e->getMessage());
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Error de base de datos: ' . $e->getMessage()
    ]);
}
?>
