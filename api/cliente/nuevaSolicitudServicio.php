<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With");

require_once '../config/database.php';

$response = ['success' => false];

try {
    if (
        !isset($_POST['idCliente']) ||
        !isset($_POST['idServicio']) ||
        !isset($_POST['descripcionTrabajo']) ||
        !isset($_POST['ubicacion'])
    ) {
        throw new Exception('Faltan datos obligatorios');
    }

    $idCliente = intval($_POST['idCliente']);
    $idServicio = intval($_POST['idServicio']);
    $descripcionTrabajo = $_POST['descripcionTrabajo'];
    $ubicacion = $_POST['ubicacion'];

    // Manejo de imagen
    $fotoUrl = null;
    if (isset($_FILES['foto']) && $_FILES['foto']['error'] === UPLOAD_ERR_OK) {
        $uploadDir = __DIR__ . '/uploads/';
        if (!is_dir($uploadDir)) {
            mkdir($uploadDir, 0777, true);
        }
        $fileName = uniqid('solicitud_') . '.jpg';
        $filePath = $uploadDir . $fileName;
        if (move_uploaded_file($_FILES['foto']['tmp_name'], $filePath)) {
            $fotoUrl = 'uploads/' . $fileName;
        } else {
            throw new Exception('Error al guardar la imagen');
        }
    }

    $database = new Database();
    $conn = $database->getConnection();

    $sql = "INSERT INTO solicitudesservicios (idCliente, idServicio, descripcionTrabajo, ubicacion, foto, estado) VALUES (?, ?, ?, ?, ?, ?)";
    $stmt = $conn->prepare($sql);
    $estado = "Pendiente";
    $stmt->execute([$idCliente, $idServicio, $descripcionTrabajo, $ubicacion, $fotoUrl, $estado]);

    $response['success'] = true;
    $response['idSolicitud'] = $conn->lastInsertId();
} catch (Exception $e) {
    $response['message'] = $e->getMessage();
    error_log('Error en catch: ' . $e->getMessage());
}

error_log("POST: " . json_encode($_POST));
error_log("FILES: " . json_encode($_FILES));
error_log("idCliente: $idCliente");
error_log("idServicio: $idServicio");
error_log("descripcionTrabajo: $descripcionTrabajo");
error_log("ubicacion: $ubicacion");
error_log("fotoUrl: $fotoUrl");

echo json_encode($response);
