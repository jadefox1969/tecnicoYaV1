<?php
require_once '../config/cors.php';
require_once '../config/allow-all.php';
require_once '../vendor/autoload.php'; // Incluir autoload de Composer

use \Firebase\JWT\JWT;

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Método no permitido']);
    exit;
}

try {
    require_once '../config/database.php';
    
    $database = new Database();
    $db = $database->getConnection();
    
    if (!$db) {
        throw new Exception('No se pudo conectar a la base de datos');
    }
    
    // Obtener datos del POST
    $input = file_get_contents('php://input');
    $data = json_decode($input, true);
    
    // Log para debug
    error_log("Datos de login recibidos: " . print_r($data, true));
    
    if (!$data) {
        throw new Exception('Datos no válidos o vacíos. Input recibido: ' . $input);
    }
    
    // Validar campos obligatorios
    if (empty($data['correoElectronico']) || empty($data['contrasena'])) {
        throw new Exception('Correo electrónico y contraseña son obligatorios');
    }
    
    // Buscar usuario por email
    $stmt = $db->prepare("SELECT idUsuario, nombres, apellidos, ci, correoElectronico, contrasena, nroCelular, estado, fechaRegistro 
                          FROM usuarios 
                          WHERE correoElectronico = ? AND estado != 'ANULADO'");
    $stmt->execute([$data['correoElectronico']]);
    $user = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if (!$user) {
        echo json_encode(['success' => false, 'message' => 'Usuario no encontrado']);
        exit;
    }
    
    // Verificar contraseña
    if (!password_verify($data['contrasena'], $user['contrasena'])) {
        echo json_encode(['success' => false, 'message' => 'Contraseña incorrecta']);
        exit;
    }
    
    // Verificar estado del usuario
    if ($user['estado'] === 'REGISTRADO') {
        // Cambiar estado a ACTIVO en el primer login
        $updateStmt = $db->prepare("UPDATE usuarios SET estado = 'ACTIVO' WHERE idUsuario = ?");
        $updateStmt->execute([$user['idUsuario']]);
        $user['estado'] = 'ACTIVO';
    }
    
    // Generar JWT token
    $secretKey = '7374dd16bd5ea3526d245f7bd19f07b8'; // Cambia esto por una clave segura
    $issuedAt = time();
    $expirationTime = $issuedAt + 2592000; // 30 días en segundos
    $payload = array(
        'iat' => $issuedAt,
        'exp' => $expirationTime,
        'userId' => $user['idUsuario']
    );
    
    $jwt = JWT::encode($payload, $secretKey, 'HS256');
    
    // Remover contraseña del array de respuesta
    unset($user['contrasena']);
    
    error_log("Login exitoso para usuario: " . $user['correoElectronico']);
    
    echo json_encode([
        'success' => true,
        'message' => 'Login exitoso',
        'user' => $user,
        'token' => $jwt
    ]);
    
} catch (Exception $e) {
    error_log("Error en login: " . $e->getMessage());
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Error: ' . $e->getMessage()
    ]);
}
?>
