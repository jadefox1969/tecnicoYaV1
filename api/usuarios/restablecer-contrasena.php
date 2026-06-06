<?php
require_once '../config/cors.php';
require_once '../config/allow-all.php';

header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Metodo no permitido']);
    exit;
}

try {
    require_once '../config/database.php';

    $database = new Database();
    $db = $database->getConnection();

    if (!$db) {
        throw new Exception('No se pudo conectar a la base de datos');
    }

    $rawInput = file_get_contents('php://input');
    $data = json_decode($rawInput, true);

    if (!is_array($data)) {
        $data = $_POST ?? [];
    }

    $email = isset($data['email']) ? trim($data['email']) : '';
    $codigo = isset($data['codigo']) ? trim($data['codigo']) : '';
    $nueva = isset($data['nuevaContrasena']) ? trim($data['nuevaContrasena']) : '';
    $confirmacion = isset($data['confirmarContrasena']) ? trim($data['confirmarContrasena']) : '';

    if (!$email || !$codigo || !$nueva || !$confirmacion) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'Todos los campos son obligatorios']);
        exit;
    }

    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'Formato de correo invalido']);
        exit;
    }

    if (!ctype_digit($codigo) || strlen($codigo) !== 4) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'El codigo debe tener 4 digitos numericos']);
        exit;
    }

    if (strlen($nueva) < 6) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'La nueva contrasena debe tener al menos 6 caracteres']);
        exit;
    }

    if ($nueva !== $confirmacion) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'La confirmacion no coincide']);
        exit;
    }

    $stmt = $db->prepare("SELECT idUsuario, contrasena FROM usuarios WHERE correoElectronico = ? LIMIT 1");
    $stmt->execute([$email]);
    $user = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$user) {
        http_response_code(404);
        echo json_encode(['success' => false, 'message' => 'Usuario no encontrado']);
        exit;
    }

    if (!password_verify($codigo, $user['contrasena'])) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'Codigo incorrecto']);
        exit;
    }

    $hashedPassword = password_hash($nueva, PASSWORD_DEFAULT);
    $update = $db->prepare("UPDATE usuarios SET contrasena = ? WHERE idUsuario = ?");
    $update->execute([$hashedPassword, $user['idUsuario']]);

    if ($update->rowCount() === 0) {
        throw new Exception('No se pudo actualizar la contrasena');
    }

    echo json_encode(['success' => true, 'message' => 'Contrasena actualizada correctamente']);
} catch (Throwable $e) {
    error_log('Error restableciendo contrasena: ' . $e->getMessage());
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'No pudimos procesar la solicitud. Intenta nuevamente mas tarde.'
    ]);
}
