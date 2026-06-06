<?php
// filepath: c:\xampp\htdocs\servicesV5\api\cliente\listarSolicitudes.php

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST');
header('Access-Control-Allow-Headers: Content-Type');

require_once '../config/database.php';

$response = ['success' => false, 'solicitudes' => []];

try {
    // Obtener idCliente desde GET o POST
    $idCliente = $_GET['idCliente'] ?? $_POST['idCliente'] ?? null;
    if (empty($idCliente)) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'idCliente es requerido']);
        exit;
    }

    $database = new Database();
    $pdo = $database->getConnection();

    // Seleccionar solicitudes uniendo con servic iostecnicos para obtener nombreServicio
    $sql = "SELECT ss.idSolicitud,
                   ss.idCliente,
                   ss.idServicio,
                   ss.descripcionTrabajo,
                   ss.fechaRegistro,
                   ss.estado,
                   ss.foto,
                   ss.ubicacion,
                   COALESCE(st.nombreServicio, '') AS nombreServicio
            FROM solicitudesservicios ss
            LEFT JOIN serviciostecnicos st ON ss.idServicio = st.idServicio
            WHERE ss.idCliente = :idCliente
              AND (ss.estado IS NULL OR LOWER(TRIM(ss.estado)) <> 'eliminado')
            ORDER BY ss.fechaRegistro DESC";

    $stmt = $pdo->prepare($sql);
    $stmt->execute([':idCliente' => $idCliente]);
    $solicitudes = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode([
        'success' => true,
        'solicitudes' => $solicitudes
    ]);
} catch (PDOException $e) {
    http_response_code(500);
    error_log('DB error serviciossolicitados: ' . $e->getMessage());
    echo json_encode(['success' => false, 'message' => 'Error de base de datos']);
} catch (Exception $e) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => $e->getMessage()]);
}
?>
