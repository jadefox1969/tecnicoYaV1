<?php
// Archivo de registro completamente limpio
// Configuración de errores y headers
error_reporting(E_ALL);
ini_set('display_errors', 0); // Para que no se impriman warnings en la salida JSON
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With');

// Reutilizar la misma lógica de conexión que registrar.php
require_once '../config/database.php';

// Manejar preflight OPTIONS request
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit(0);
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Método no permitido']);
    exit;
}

try {
    // Obtener instancia con la misma lógica de conexión que registrar.php
    $db = new Database();
    $pdo = $db->getConnection();
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    
    // Obtener datos del POST
    $input = file_get_contents('php://input');
    $data = json_decode($input, true);
    
    if (!$data) {
        throw new Exception('Datos no válidos o vacíos');
    }
    
    // Validar campos obligatorios
    $required_fields = ['nombres', 'apellidos', 'ci', 'correoElectronico', 'contrasena'];
    foreach ($required_fields as $field) {
        if (empty($data[$field])) {
            throw new Exception("El campo $field es obligatorio");
        }
    }
    
    // Verificar si el email ya existe
    $stmt = $pdo->prepare("SELECT idUsuario FROM usuarios WHERE correoElectronico = ?");
    $stmt->execute([$data['correoElectronico']]);
    if ($stmt->fetch()) {
        echo json_encode(['success' => false, 'message' => 'El correo electrónico ya está registrado']);
        exit;
    }
    
    // Verificar si el CI ya existe
    $stmt = $pdo->prepare("SELECT idUsuario FROM usuarios WHERE ci = ?");
    $stmt->execute([$data['ci']]);
    if ($stmt->fetch()) {
        echo json_encode(['success' => false, 'message' => 'El CI ya está registrado']);
        exit;
    }
    
    // Hash de la contraseña
    $hashedPassword = password_hash($data['contrasena'], PASSWORD_DEFAULT);
    
    // Preparar la consulta SQL - CORREGIDA para incluir estado
    $sql = "INSERT INTO usuarios (nombres, apellidos, ci, correoElectronico, contrasena, nroCelular, estado, fechaRegistro) 
            VALUES (?, ?, ?, ?, ?, ?, ?, NOW())";
    
    $stmt = $pdo->prepare($sql);
    
    // Ejecutar la consulta - CORREGIDA para incluir estado
    $result = $stmt->execute([
        $data['nombres'],
        $data['apellidos'],
        $data['ci'],
        $data['correoElectronico'],
        $hashedPassword,
        $data['nroCelular'] ?? null,
        'REGISTRADO'  // Este es el campo estado
    ]);
    
    // DEBUG: Verificar que se insertó correctamente
    if ($result) {
        $userId = $pdo->lastInsertId();
        
        // Verificar que el usuario se insertó con estado
        $stmt = $pdo->prepare("SELECT idUsuario, nombres, apellidos, estado FROM usuarios WHERE idUsuario = ?");
        $stmt->execute([$userId]);
        $insertedUser = $stmt->fetch(PDO::FETCH_ASSOC);
        
        // Log para debug
        error_log("Usuario insertado - ID: $userId, Estado: " . ($insertedUser['estado'] ?? 'NULL'));
    }
    
    if ($result) {
        $userId = $pdo->lastInsertId();
        
        $response = [
            'success' => true,
            'message' => 'Usuario registrado correctamente',
            'idUsuario' => $userId
        ];
        
        echo json_encode($response);
        exit;
        
    } else {
        throw new Exception('Error al insertar en la base de datos');
    }
    
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Error: ' . $e->getMessage()
    ]);
}
