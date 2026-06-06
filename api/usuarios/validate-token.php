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
    
    if (!$data || empty($data['token'])) {
        throw new Exception('Token requerido');
    }
    
    $token = $data['token'];
    $secretKey = '7374dd16bd5ea3526d245f7bd19f07b8'; // Debe coincidir con la del login
    
    try {
        $decoded = JWT::decode($token, $secretKey, array('HS256'));
        
        // Verificar si el usuario existe y está activo
        $stmt = $db->prepare("SELECT idUsuario, nombres, apellidos, ci, correoElectronico, nroCelular, estado, fechaRegistro 
                              FROM usuarios 
                              WHERE idUsuario = ? AND estado = 'ACTIVO'");
        $stmt->execute([$decoded->userId]);
        $user = $stmt->fetch(PDO::FETCH_ASSOC);
        
        if (!$user) {
            echo json_encode(['success' => false, 'message' => 'Usuario no encontrado o inactivo']);
            exit;
        }
        
        echo json_encode([
            'success' => true,
            'message' => 'Token válido',
            'user' => $user
        ]);
        
    } catch (Exception $e) {
        echo json_encode(['success' => false, 'message' => 'Token inválido o expirado']);
    }
    
} catch (Exception $e) {
    error_log("Error en validación de token: " . $e->getMessage());
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Error: ' . $e->getMessage()
    ]);
}
?>