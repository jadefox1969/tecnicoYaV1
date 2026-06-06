<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST');
header('Access-Control-Allow-Headers: Content-Type');

// Configuración de la base de datos
require_once '../config/database.php';

try {
    echo json_encode([
        'success' => true,
        'message' => 'Iniciando prueba de base de datos...',
        'timestamp' => date('Y-m-d H:i:s')
    ]);

    // Conectar a la base de datos
    $database = new Database();
    $pdo = $database->getConnection();
    
    echo json_encode([
        'success' => true,
        'message' => 'Conexión a base de datos exitosa',
        'timestamp' => date('Y-m-d H:i:s')
    ]);

    // Verificar que la tabla tecnicos existe
    $stmt = $pdo->query("SHOW TABLES LIKE 'tecnicos'");
    $tableExists = $stmt->rowCount() > 0;
    
    if ($tableExists) {
        // Obtener la estructura de la tabla
        $stmt = $pdo->query("DESCRIBE tecnicos");
        $columns = $stmt->fetchAll(PDO::FETCH_ASSOC);
        
        echo json_encode([
            'success' => true,
            'message' => 'Tabla tecnicos encontrada',
            'columns' => $columns,
            'timestamp' => date('Y-m-d H:i:s')
        ]);
    } else {
        echo json_encode([
            'success' => false,
            'message' => 'La tabla tecnicos no existe',
            'timestamp' => date('Y-m-d H:i:s')
        ]);
    }

} catch (Exception $e) {
    echo json_encode([
        'success' => false,
        'message' => 'Error: ' . $e->getMessage(),
        'timestamp' => date('Y-m-d H:i:s')
    ]);
} catch (PDOException $e) {
    echo json_encode([
        'success' => false,
        'message' => 'Error de base de datos: ' . $e->getMessage(),
        'timestamp' => date('Y-m-d H:i:s')
    ]);
}
?>
