<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type');

require_once '../config/database.php'; // Ajusta el path si es necesario

$response = ['success' => false];

try {
    // Validar campos requeridos
    if (
        !isset($_POST['idCliente']) ||
        !isset($_POST['idServicio']) ||
        !isset($_POST['descripcionTrabajo']) ||
        !isset($_POST['ubicacion'])
    ) {
        throw new Exception('Faltan datos obligatorios');
    }

    $idCliente = $_POST['idCliente'];
    $idServicio = $_POST['idServicio'];
    $descripcionTrabajo = $_POST['descripcionTrabajo'];
    $ubicacion = $_POST['ubicacion'];

    // Manejo de imagen
    $fotoUrl = null;
    if (isset($_FILES['foto']) && $_FILES['foto']['error'] === UPLOAD_ERR_OK) {
        $uploadDir = '../uploads/';
        if (!file_exists($uploadDir)) {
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

    // Conexión a la base de datos
    $conn = new mysqli(DB_HOST, DB_USER, DB_PASS, DB_NAME);
    if ($conn->connect_error) {
        throw new Exception('Error de conexión a la base de datos');
    }

    $stmt = $conn->prepare("INSERT INTO solicitudesservicios (idCliente, idServicio, descripcionTrabajo, ubicacion, foto) VALUES (?, ?, ?, ?, ?)");
    $stmt->bind_param("iisss", $idCliente, $idServicio, $descripcionTrabajo, $ubicacion, $fotoUrl);
    if ($stmt->execute()) {
        $response['success'] = true;
        $response['idSolicitud'] = $stmt->insert_id;
    } else {
        throw new Exception('No se pudo registrar la solicitud');
    }
    $stmt->close();
    $conn->close();
} catch (Exception $e) {
    $response['message'] = $e->getMessage();
}

error_log(print_r($_POST, true));
error_log(print_r($_FILES, true));

echo json_encode($response);