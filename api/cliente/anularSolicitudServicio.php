<?php
// filepath: c:\xampp\htdocs\servicesV5\api\cliente\anularSolicitudServicio.php

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type');

require_once '../config/database.php';

$response = ['success' => false];

try {
    // Recibe el id de la solicitud
    $input = json_decode(file_get_contents('php://input'), true);
    $idSolicitud = isset($input['idSolicitud']) ? intval($input['idSolicitud']) : null;

    if (!$idSolicitud) {
        throw new Exception('Falta el idSolicitud');
    }

    $database = new Database();
    $conn = $database->getConnection();

    $sql = "UPDATE solicitudesservicios SET estado = ? WHERE idSolicitud = ?";
    $stmt = $conn->prepare($sql);
    $nuevoEstado = "Eliminado";
    $stmt->execute([$nuevoEstado, $idSolicitud]);

    $response['success'] = true;
} catch (Exception $e) {
    $response['message'] = $e->getMessage();
}

echo json_encode($response);