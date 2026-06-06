<?php
// filepath: c:\xampp\htdocs\servicesV5\api\cliente\test_insert_solicitudesservicios.php

header('Content-Type: application/json');
require_once '../config/database.php';

$response = ['success' => false];

try {
    // Datos ficticios para pruebas
    $idCliente = 1;
    $idServicio = 2;
    $descripcionTrabajo = "Prueba de inserción desde script";
    $ubicacion = "0.0000,0.0000";
    $fotoUrl = "uploads/test.jpg";
    $estado = "Pendiente";

    // Conexión a la base de datos
    $conn = new mysqli(DB_HOST, DB_USER, DB_PASS, DB_NAME);
    if ($conn->connect_error) {
        throw new Exception('Error de conexión a la base de datos: ' . $conn->connect_error);
    }
    $conn->set_charset("utf8mb4");

    $stmt = $conn->prepare("INSERT INTO solicitudesservicios 
        (idCliente, idServicio, descripcionTrabajo, ubicacion, foto, estado) 
        VALUES (?, ?, ?, ?, ?, ?)");
    if (!$stmt) {
        throw new Exception("Error en prepare: " . $conn->error);
    }

    $stmt->bind_param("iissss", $idCliente, $idServicio, $descripcionTrabajo, $ubicacion, $fotoUrl, $estado);

    if ($stmt->execute()) {
        $response['success'] = true;
        $response['idSolicitud'] = $stmt->insert_id;
    } else {
        throw new Exception("Error SQL: " . $stmt->error);
    }

    $stmt->close();
    $conn->close();
} catch (Exception $e) {
    $response['message'] = $e->getMessage();
    error_log('Error en catch: ' . $e->getMessage());
}

http_response_code($response['success'] ? 200 : 400);
echo json_encode($response, JSON_UNESCAPED_UNICODE);
