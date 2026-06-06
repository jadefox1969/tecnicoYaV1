<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type');

// Configuración de la base de datos
require_once '../config/database.php';

try {
    // Log para debug
    error_log("Registro de técnico iniciado - " . date('Y-m-d H:i:s'));
    
    // Verificar que sea una petición POST
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        throw new Exception('Método no permitido');
    }

    // Obtener datos del formulario
    $direccion = $_POST['direccion'] ?? '';
    $tipoServicio = $_POST['tipoServicio'] ?? '';
    $numeroRegistro = $_POST['numeroRegistro'] ?? '';
    $ubicacion = $_POST['ubicacion'] ?? '';
    $latitud = $_POST['latitud'] ?? null;
    $longitud = $_POST['longitud'] ?? null;
    $idUsuario = $_POST['idUsuario'] ?? '';

    // Log de datos recibidos
    error_log("Datos recibidos - Dirección: $direccion, Tipo: $tipoServicio, Nro: $numeroRegistro, Ubicación: $ubicacion, ID Usuario: $idUsuario");
    error_log("Coordenadas - Lat: $latitud, Long: $longitud");
    error_log("Archivos recibidos: " . print_r($_FILES, true));

    // Si hay coordenadas GPS, agregarlas a la descripción de ubicación
    if ($latitud && $longitud) {
        $ubicacion .= "\nCoordenadas GPS: $latitud, $longitud";
    }

    // Validar campos obligatorios
    if (empty($direccion) || empty($tipoServicio) || empty($numeroRegistro) || empty($idUsuario)) {
        throw new Exception('Todos los campos son obligatorios');
    }

    // Procesar la imagen
    $fotoTaller = null;
    if (isset($_FILES['fotoTaller']) && $_FILES['fotoTaller']['error'] === UPLOAD_ERR_OK) {
        $uploadDir = '../../api/tecnicos/fotos_taller/';
        
        // Crear directorio si no existe
        if (!is_dir($uploadDir)) {
            mkdir($uploadDir, 0755, true);
        }

        // Generar nombre único para la imagen
        $fileExtension = pathinfo($_FILES['fotoTaller']['name'], PATHINFO_EXTENSION);
        $fileName = 'taller_' . time() . '_' . uniqid() . '.' . $fileExtension;
        $uploadPath = $uploadDir . $fileName;

        // Mover la imagen al directorio
        if (move_uploaded_file($_FILES['fotoTaller']['tmp_name'], $uploadPath)) {
            $fotoTaller = 'tecnicos/fotos_taller/' . $fileName;
        } else {
            throw new Exception('Error al subir la imagen');
        }
    } else {
        throw new Exception('La foto del taller es obligatoria');
    }

    // Conectar a la base de datos usando la clase Database
    error_log("Conectando a la base de datos...");
    $database = new Database();
    $pdo = $database->getConnection();
    error_log("Conexión a base de datos exitosa");

    // INICIAR TRANSACCIÓN para garantizar consistencia
    $pdo->beginTransaction();
    error_log("Transacción iniciada");

    try {
        // 1. INSERTAR EN TABLA TECNICOS
        $sqlTecnico = "INSERT INTO tecnicos (direccion, nroRegistro, fotoTaller1, ubicacion, fechaRegistro, estado, idUsuario) 
                        VALUES (:direccion, :numeroRegistro, :fotoTaller, :ubicacion, NOW(), 'ACTIVO', :idUsuario)";
        
        error_log("SQL Técnico: $sqlTecnico");
        $stmtTecnico = $pdo->prepare($sqlTecnico);
        
        $paramsTecnico = [
            ':direccion' => $direccion,
            ':numeroRegistro' => $numeroRegistro,
            ':fotoTaller' => $fotoTaller,
            ':ubicacion' => $ubicacion,
            ':idUsuario' => $idUsuario
        ];
        error_log("Parámetros Técnico: " . print_r($paramsTecnico, true));
        
        $resultTecnico = $stmtTecnico->execute($paramsTecnico);
        error_log("Técnico insertado. Resultado: " . ($resultTecnico ? 'true' : 'false'));

        if (!$resultTecnico) {
            throw new Exception('Error al insertar técnico en la base de datos');
        }

        $idTecnico = $pdo->lastInsertId();
        error_log("Técnico registrado exitosamente. ID: $idTecnico");

        // 2. OBTENER idTecnico usando idUsuario de la sesión
        $sqlObtenerTecnico = "SELECT idTecnico FROM tecnicos WHERE idUsuario = :idUsuario ORDER BY fechaRegistro DESC LIMIT 1";
        error_log("SQL Obtener Técnico: $sqlObtenerTecnico");
        
        $stmtObtenerTecnico = $pdo->prepare($sqlObtenerTecnico);
        $stmtObtenerTecnico->execute([':idUsuario' => $idUsuario]);
        $tecnicoEncontrado = $stmtObtenerTecnico->fetch(PDO::FETCH_ASSOC);
        
        if (!$tecnicoEncontrado) {
            throw new Exception('No se pudo obtener el ID del técnico');
        }
        
        $idTecnicoParaOferta = $tecnicoEncontrado['idTecnico'];
        error_log("Técnico encontrado para oferta. ID: $idTecnicoParaOferta");

        // 3. OBTENER idServicio de la tabla maestra serviciostecnicos
        $sqlObtenerServicio = "SELECT idServicio FROM serviciostecnicos WHERE nombreServicio = :tipoServicio";
        error_log("SQL Obtener Servicio: $sqlObtenerServicio");
        
        $stmtObtenerServicio = $pdo->prepare($sqlObtenerServicio);
        $stmtObtenerServicio->execute([':tipoServicio' => $tipoServicio]);
        $servicioEncontrado = $stmtObtenerServicio->fetch(PDO::FETCH_ASSOC);
        
        if (!$servicioEncontrado) {
            throw new Exception('Tipo de servicio no encontrado en la tabla maestra');
        }
        
        $idServicio = $servicioEncontrado['idServicio'];
        error_log("Servicio encontrado en tabla maestra. ID: $idServicio");

        // 4. INSERTAR EN TABLA OFERTASSERVICIOS (usando idTecnico y idServicio)
        $sqlOferta = "INSERT INTO ofertasservicios (idTecnico, idServicio, fechaOferta, estado) 
                       VALUES (:idTecnico, :idServicio, NOW(), 'ACTIVO')";
        
        error_log("SQL Oferta: $sqlOferta");
        $stmtOferta = $pdo->prepare($sqlOferta);
        
        $paramsOferta = [
            ':idTecnico' => $idTecnicoParaOferta,
            ':idServicio' => $idServicio
        ];
        error_log("Parámetros Oferta: " . print_r($paramsOferta, true));
        
        $resultOferta = $stmtOferta->execute($paramsOferta);
        error_log("Oferta insertada. Resultado: " . ($resultOferta ? 'true' : 'false'));

        if (!$resultOferta) {
            throw new Exception('Error al insertar oferta en la base de datos');
        }

        $idOferta = $pdo->lastInsertId();
        error_log("Oferta registrada exitosamente. ID: $idOferta");

        // CONFIRMAR TRANSACCIÓN si todo salió bien
        $pdo->commit();
        error_log("Transacción confirmada exitosamente");

    } catch (Exception $e) {
        // REVERTIR TRANSACCIÓN si algo salió mal
        $pdo->rollBack();
        error_log("Transacción revertida debido a error: " . $e->getMessage());
        throw $e; // Re-lanzar la excepción para el manejo externo
    }

    // RESPUESTA FINAL
    $response = [
        'success' => true,
        'message' => 'Técnico, servicio y oferta registrados correctamente',
        'data' => [
            'idTecnico' => $idTecnico,
            'idServicio' => $idServicio,
            'idOferta' => $idOferta,
            'idUsuario' => $idUsuario,
            'direccion' => $direccion,
            'tipoServicio' => $tipoServicio,
            'numeroRegistro' => $numeroRegistro,
            'fotoTaller' => $fotoTaller,
            'ubicacion' => $ubicacion,
            'fechaRegistro' => date('Y-m-d H:i:s')
        ]
    ];
    
    error_log("Respuesta final enviada: " . json_encode($response));
    echo json_encode($response);

} catch (Exception $e) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => $e->getMessage()
    ]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Error de base de datos: ' . $e->getMessage()
    ]);
}
?>
