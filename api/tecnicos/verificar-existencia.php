<?php
// filepath: c:\xampp\htdocs\servicesV5\api\tecnicos\verificar-existencia.php

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type');

require_once '../config/database.php';

$response = ['success' => false];

try {
    // Log de entrada de datos
    error_log('POST: ' . print_r($_POST, true));

    // Recibe solo el idUsuario por POST (FormData)
    $idUsuario = isset($_POST['idUsuario']) ? intval($_POST['idUsuario']) : null;
    error_log('idUsuario recibido: ' . $idUsuario);

    if (!$idUsuario) {
        throw new Exception('Falta el idUsuario');
    }

    $database = new Database();
    $conn = $database->getConnection();

    // Verifica si existe el técnico con ese idUsuario
    $sql = "SELECT * FROM tecnicos WHERE idUsuario = ?";
    $stmt = $conn->prepare($sql);
    $stmt->execute([$idUsuario]);
    $tecnico = $stmt->fetch(PDO::FETCH_ASSOC);

    

    if ($tecnico) {
        $response['success'] = true;
        $response['existe'] = true;
        $response['data'] = $tecnico;
    } else {
        $response['success'] = true;
        $response['existe'] = false;
    }
    error_log('Resultado técnico: ' . print_r($tecnico, true). $response['existe']);
} catch (Exception $e) {
    $response['message'] = $e->getMessage();
    error_log('Error: ' . $e->getMessage());
}

echo json_encode($response);
?>
