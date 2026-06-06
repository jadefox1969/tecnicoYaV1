<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type');

require_once '../config/database.php';

try {
    error_log("Obtener servicios activos del técnico iniciado - " . date('Y-m-d H:i:s'));
    
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        throw new Exception('Método no permitido');
    }

    $idUsuario = $_POST['idUsuario'] ?? '';
    
    if (empty($idUsuario)) {
        throw new Exception('ID del usuario es requerido');
    }

    error_log("Obteniendo servicios activos para usuario ID: $idUsuario");

    $database = new Database();
    $pdo = $database->getConnection();
    error_log("Conexión a base de datos exitosa");

    // 1. Obtener el idTecnico del usuario
    $sqlTecnico = "SELECT idTecnico FROM tecnicos WHERE idUsuario = :idUsuario";
    $stmtTecnico = $pdo->prepare($sqlTecnico);
    $stmtTecnico->execute([':idUsuario' => $idUsuario]);
    $tecnico = $stmtTecnico->fetch(PDO::FETCH_ASSOC);

    if (!$tecnico) {
        // Si no es técnico, devolver array vacío
        echo json_encode([
            'success' => true,
            'message' => 'Usuario no es técnico',
            'data' => []
        ]);
        exit;
    }

    $idTecnico = $tecnico['idTecnico'];
    error_log("Técnico encontrado con ID: $idTecnico");

    // 2. Obtener los servicios activos del técnico
    $sqlServicios = "SELECT DISTINCT s.idServicio, s.nombreServicio
                      FROM serviciostecnicos s
                      INNER JOIN ofertasservicios o ON s.idServicio = o.idServicio
                      WHERE o.idTecnico = :idTecnico AND o.estado = 'ACTIVO'
                      ORDER BY s.nombreServicio ASC";
    
    $stmtServicios = $pdo->prepare($sqlServicios);
    $stmtServicios->execute([':idTecnico' => $idTecnico]);
    $serviciosActivos = $stmtServicios->fetchAll(PDO::FETCH_ASSOC);

    error_log("Servicios activos encontrados: " . json_encode($serviciosActivos));

    echo json_encode([
        'success' => true,
        'message' => 'Servicios activos obtenidos correctamente',
        'data' => $serviciosActivos
    ]);

} catch (Exception $e) {
    error_log("Error al obtener servicios activos: " . $e->getMessage());
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => 'Error: ' . $e->getMessage()
    ]);
} catch (PDOException $e) {
    error_log("Error de base de datos al obtener servicios activos: " . $e->getMessage());
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Error de base de datos: ' . $e->getMessage()
    ]);
}
?>
