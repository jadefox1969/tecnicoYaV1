<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type');

// Configuración de la base de datos
require_once '../config/database.php';

try {
    // Log para debug
    error_log("Obtención de servicios de técnico iniciada - " . date('Y-m-d H:i:s'));
    
    // Verificar que sea una petición POST
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        throw new Exception('Método no permitido');
    }

    // Obtener el idTecnico del formulario
    $idTecnico = $_POST['idTecnico'] ?? '';
    
    if (empty($idTecnico)) {
        throw new Exception('ID del técnico es requerido');
    }

    error_log("Obteniendo servicios para técnico ID: $idTecnico");

    // Conectar a la base de datos
    $database = new Database();
    $pdo = $database->getConnection();
    error_log("Conexión a base de datos exitosa");

    // Obtener información del técnico
    $sqlTecnico = "SELECT idTecnico, direccion, nroRegistro, fotoTaller1, ubicacion, fechaRegistro, estado 
                    FROM tecnicos 
                    WHERE idTecnico = :idTecnico";
    
    $stmtTecnico = $pdo->prepare($sqlTecnico);
    $stmtTecnico->execute([':idTecnico' => $idTecnico]);
    $tecnico = $stmtTecnico->fetch(PDO::FETCH_ASSOC);

    if (!$tecnico) {
        throw new Exception('Técnico no encontrado');
    }

    // Obtener todos los servicios del técnico
    $sqlServicios = "SELECT st.idServicio, st.tipoServicio, st.direccion, st.nroRegistro, 
                              st.fotoTaller, st.ubicacion, st.fechaRegistro, st.estado,
                              o.idOferta, o.fechaOferta, o.estado as estadoOferta
                     FROM serviciostecnicos st
                     LEFT JOIN ofertasservicios o ON st.idServicio = o.idServicio
                     WHERE st.idTecnico = :idTecnico 
                     ORDER BY st.fechaRegistro DESC";
    
    $stmtServicios = $pdo->prepare($sqlServicios);
    $stmtServicios->execute([':idTecnico' => $idTecnico]);
    $servicios = $stmtServicios->fetchAll(PDO::FETCH_ASSOC);

    error_log("Servicios encontrados: " . count($servicios));

    // Contar total de servicios activos
    $sqlTotal = "SELECT COUNT(*) as total FROM serviciostecnicos 
                  WHERE idTecnico = :idTecnico AND estado = 'ACTIVO'";
    $stmtTotal = $pdo->prepare($sqlTotal);
    $stmtTotal->execute([':idTecnico' => $idTecnico]);
    $total = $stmtTotal->fetch(PDO::FETCH_ASSOC);

    // Preparar respuesta
    $response = [
        'success' => true,
        'message' => 'Servicios obtenidos correctamente',
        'data' => [
            'tecnico' => $tecnico,
            'servicios' => $servicios,
            'totalServicios' => $total['total'],
            'esPrimeraVez' => ($total['total'] == 0)
        ]
    ];

    error_log("Respuesta enviada: " . json_encode($response));
    echo json_encode($response);

} catch (Exception $e) {
    error_log("Error obteniendo servicios: " . $e->getMessage());
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => 'Error: ' . $e->getMessage()
    ]);
} catch (PDOException $e) {
    error_log("Error de base de datos: " . $e->getMessage());
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Error de base de datos: ' . $e->getMessage()
    ]);
}
?>
