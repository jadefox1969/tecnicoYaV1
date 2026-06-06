<?php
require_once '../config/database.php'; // Ajusta la ruta si es necesario

header('Content-Type: application/json');

try {
    // Validar campos obligatorios
    if (
        !isset($_POST['idCliente']) ||
        !isset($_POST['direccion']) ||
        !isset($_POST['idServicio']) ||
        !isset($_POST['descripcionTrabajo']) ||
        !isset($_POST['ubicacion'])
    ) {
        throw new Exception('Faltan datos obligatorios');
    }

    $idCliente = intval($_POST['idCliente']);
    $direccion = $_POST['direccion'];
    $idServicio = intval($_POST['idServicio']);
    $descripcionTrabajo = $_POST['descripcionTrabajo'];
    $ubicacion = $_POST['ubicacion']; // formato: "lat,lng"
    $estado = 'Pendiente';

    // Manejar la foto si viene
    $fotoNombre = null;
    if (isset($_FILES['foto']) && $_FILES['foto']['error'] === UPLOAD_ERR_OK) {
        $ext = pathinfo($_FILES['foto']['name'], PATHINFO_EXTENSION);
        $fotoNombre = 'solicitud_' . time() . '_' . rand(1000,9999) . '.' . $ext;
        $destino = '../../uploads/' . $fotoNombre;
        move_uploaded_file($_FILES['foto']['tmp_name'], $destino);
    }

    // Insertar en la base de datos
    $pdo = getPDO(); // Debes tener una función getPDO() en tu config/database.php
    $stmt = $pdo->prepare("
        INSERT INTO solicitudesservicios
        (idCliente, direccion, idServicio, descripcionTrabajo, estado, foto, ubicacion)
        VALUES (?, ?, ?, ?, ?, ?, ?)
    ");
    $stmt->execute([
        $idCliente,
        $direccion,
        $idServicio,
        $descripcionTrabajo,
        $estado,
        $fotoNombre,
        $ubicacion
    ]);

    echo json_encode(['success' => true, 'message' => 'Solicitud registrada correctamente']);
} catch (Exception $e) {
    echo json_encode(['success' => false, 'message' => $e->getMessage()]);
}
