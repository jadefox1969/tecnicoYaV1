<?php 
// Incluir CORS y headers
require_once '../config/cors.php';
require_once '../config/allow-all.php';
header('Content-Type: application/json');

// Incluir clase Database
require_once '../config/database.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Método no permitido']);
    exit;
}

try {

    // Obtener instancia de conexión usando la misma lógica del segundo código
    $db = new Database();
    $pdo = $db->getConnection();
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);

    // Obtener datos del POST (JSON)
    $input = file_get_contents('php://input');
    $data = json_decode($input, true);

    error_log("Datos recibidos: " . print_r($data, true));

    // Validar JSON
    if (!$data || !is_array($data)) {
        throw new Exception('Datos no válidos o vacíos. Input recibido: ' . $input);
    }

    // Validar campos obligatorios
    $required_fields = ['nombres', 'apellidos', 'ci', 'correoElectronico', 'contrasena', 'nroCelular'];
    foreach ($required_fields as $field) {
        if (!isset($data[$field]) || trim($data[$field]) === '') {
            throw new Exception("El campo $field es obligatorio");
        }
    }

    // Verificar si el correo ya existe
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

    // Hash de contraseña
    $hashedPassword = password_hash($data['contrasena'], PASSWORD_DEFAULT);
    error_log("Datos recivido de contraseña....: " . print_r($hashedPassword, true));
    // Insertar usuario
    $sql = "INSERT INTO usuarios (nombres, apellidos, ci, correoElectronico, nroCelular, contrasena) 
            VALUES (?, ?, ?, ?, ?, ?)";

    $stmt = $pdo->prepare($sql);
    $result = $stmt->execute([
        $data['nombres'],
        $data['apellidos'],
        $data['ci'],
        $data['correoElectronico'],
        $data['nroCelular'],
        $hashedPassword
    ]);

    if ($result) {
        $userId = $pdo->lastInsertId();

        // Obtener usuario insertado
        $stmt = $pdo->prepare("SELECT idUsuario, nombres, apellidos, ci, correoElectronico, nroCelular, estado, fechaRegistro 
                               FROM usuarios 
                               WHERE idUsuario = ?");
        $stmt->execute([$userId]);
        $insertedUser = $stmt->fetch(PDO::FETCH_ASSOC);

        echo json_encode([
            'success' => true,
            'message' => 'Usuario registrado correctamente',
            'usuario' => [
                'idUsuario' => (int)$insertedUser['idUsuario'],
                'nombres' => $insertedUser['nombres'],
                'apellidos' => $insertedUser['apellidos'],
                'contraseña' => $data['contrasena'],
                'ci' => $insertedUser['ci'],
                'correoElectronico' => $insertedUser['correoElectronico'],
                'nroCelular' => $insertedUser['nroCelular'],
                'estado' => $insertedUser['estado'] ?? 'REGISTRADO',
                'fechaRegistro' => $insertedUser['fechaRegistro']
            ]
        ]);
        exit;
    } else {
        throw new Exception('Error al insertar usuario en la base de datos');
    }

} catch (PDOException $e) {
    http_response_code(500);
    error_log("Error DB: " . $e->getMessage());
    echo json_encode([
        'success' => false,
        'message' => 'Error de base de datos: ' . $e->getMessage()
    ]);
} catch (Exception $e) {
    http_response_code(400);
    error_log("Error: " . $e->getMessage());
    echo json_encode([
        'success' => false,
        'message' => $e->getMessage()
    ]);
}
