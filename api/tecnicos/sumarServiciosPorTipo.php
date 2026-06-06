<?php
// filepath: c:\xampp\htdocs\servicesV5\api\tecnicos\sumarServiciosPorTipo.php

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type');

require_once '../config/database.php';

$response = ['success' => false];

try {
    $idServicio = isset($_POST['idServicio']) ? intval($_POST['idServicio']) : null;
    if (!$idServicio) {
        throw new Exception('Falta el idServicio');
    }

    $database = new Database();
    $conn = $database->getConnection();

    // Sumar cantidad de solicitudes para el idServicio recibido
    $sql = "SELECT idServicio, COUNT(*) as total
            FROM solicitudesservicios
            WHERE idServicio = ?
            GROUP BY idServicio";
    $stmt = $conn->prepare($sql);
    $stmt->execute([$idServicio]);
    $resultados = $stmt->fetchAll(PDO::FETCH_ASSOC);

    $response['success'] = true;
    $response['sumas'] = $resultados;
} catch (Exception $e) {
    $response['message'] = $e->getMessage();
}

// Log de depuración antes de enviar el JSON
error_log('sumarServiciosPorTipo.php response: ' . print_r($response, true));

echo json_encode($response);