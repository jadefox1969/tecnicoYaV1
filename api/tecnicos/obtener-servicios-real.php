<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type');

require_once '../config/database.php';

try {
    error_log("Obtención de servicios reales del técnico iniciada - " . date('Y-m-d H:i:s'));
    
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        throw new Exception('Método no permitido');
    }

    // ahora recibimos idUsuario en vez de idTecnico
    $idUsuario = $_POST['idUsuario'] ?? '';
    
    if (empty($idUsuario)) {
        throw new Exception('ID del usuario es requerido');
    }

    error_log("Obteniendo servicios para idUsuario: $idUsuario");

    $database = new Database();
    $pdo = $database->getConnection();
    error_log("Conexión a base de datos exitosa");

    // obtener el técnico asociado al idUsuario y extraer idTecnico
    $sqlTecnicoByUsuario = "SELECT idTecnico, direccion, nroRegistro, fotoTaller1, ubicacion, fechaRegistro, estado 
                            FROM tecnicos 
                            WHERE idUsuario = :idUsuario";
    $stmtTecnicoByUsuario = $pdo->prepare($sqlTecnicoByUsuario);
    $stmtTecnicoByUsuario->execute([':idUsuario' => $idUsuario]);
    $tecnico = $stmtTecnicoByUsuario->fetch(PDO::FETCH_ASSOC);

    if (!$tecnico) {
        throw new Exception('Técnico no encontrado para el usuario proporcionado.....ttt.'.$idUsuario );
    }

    // utilizar el idTecnico obtenido para las consultas siguientes
    $idTecnico = $tecnico['idTecnico'];
    error_log("idTecnico resuelto: $idTecnico");

    // 2. Obtener las ofertas de servicios del técnico
    $sqlOfertas = "SELECT o.idOferta, o.idServicio, o.fechaOferta, o.estado as estadoOferta,
                           s.nombreServicio, s.imagen AS imagenServicio
                    FROM ofertasservicios o
                    INNER JOIN serviciostecnicos s ON o.idServicio = s.idServicio
                    WHERE o.idTecnico = :idTecnico AND o.estado = 'ACTIVO'
                    ORDER BY o.fechaOferta DESC";
    
    $stmtOfertas = $pdo->prepare($sqlOfertas);
    $stmtOfertas->execute([':idTecnico' => $idTecnico]);
    $ofertas = $stmtOfertas->fetchAll(PDO::FETCH_ASSOC);

    error_log("Ofertas encontradas: " . count($ofertas));

    // --- Obtener conteo de solicitudes por idServicio directamente ---
    $sumasPorIdServicio = [];
    if (!empty($ofertas)) {
        $idsServicios = array_values(array_unique(array_column($ofertas, 'idServicio')));
        if (!empty($idsServicios)) {
            // placeholders seguros para IN(...)
            $placeholders = implode(',', array_fill(0, count($idsServicios), '?'));
            // contar solicitudes por idServicio (excluir estado 'Eliminado')
            $sqlSolicitudes = "SELECT idServicio, COUNT(*) as total
                               FROM solicitudesservicios
                               WHERE idServicio IN ($placeholders)
                                 AND (estado IS NULL OR estado <> 'Eliminado')
                               GROUP BY idServicio";
            $stmtSolicitudes = $pdo->prepare($sqlSolicitudes);
            // ejecutar con parámetros en orden
            $stmtSolicitudes->execute($idsServicios);
            $resultSolicitudes = $stmtSolicitudes->fetchAll(PDO::FETCH_ASSOC);
            foreach ($resultSolicitudes as $r) {
                $sumasPorIdServicio[(int)$r['idServicio']] = (int)$r['total'];
            }
        }
    }
    // -------------------------------------------------------------------------

    // 3. Formatear los servicios para el frontend
    $serviciosFormateados = [];
    foreach ($ofertas as $oferta) {
        $idSrv = (int)$oferta['idServicio'];
        $serviciosFormateados[] = [
            // id de la oferta (para acciones sobre la oferta)
            'id' => (string)$oferta['idOferta'],
            // idServicio (útil si el cliente lo necesita)
            'idServicio' => (string)$idSrv,
            'titulo' => $oferta['nombreServicio'],
            'tipo' => $oferta['nombreServicio'],
            'fecha' => !empty($oferta['fechaOferta']) ? date('d/m/Y', strtotime($oferta['fechaOferta'])) : null,
            // usar el conteo calculado por idServicio
            'interesados' => isset($sumasPorIdServicio[$idSrv]) ? $sumasPorIdServicio[$idSrv] : 0,
            // Priorizar imagen del servicio (tabla serviciostecnicos). Si no hay, usar foto del taller y por último placeholder
            'imagen' => !empty($oferta['imagenServicio'])
                       ? ltrim($oferta['imagenServicio'], '/')
                       : (!empty($tecnico['fotoTaller1'])
                          ? ltrim($tecnico['fotoTaller1'], '/')
                          : 'https://via.placeholder.com/80x80/FF6B6B/FFFFFF?text=%F0%9F%9B%8D'),
            'estado' => $oferta['estadoOferta']
        ];
    }

    // 4. Contar total de ofertas activas
    $sqlTotal = "SELECT COUNT(*) as total FROM ofertasservicios 
                   WHERE idTecnico = :idTecnico AND estado = 'ACTIVO'";
    $stmtTotal = $pdo->prepare($sqlTotal);
    $stmtTotal->execute([':idTecnico' => $idTecnico]);
    $total = $stmtTotal->fetch(PDO::FETCH_ASSOC);

    // 5. Preparar respuesta
    $response = [
        'success' => true,
        'data' => [
            'servicios' => $serviciosFormateados,
            'tecnico' => $tecnico,
            'totalServicios' => isset($total['total']) ? (int)$total['total'] : count($serviciosFormateados)
        ]
    ];

    error_log("Respuesta enviada: " . json_encode($response));
    echo json_encode($response);

} catch (Exception $e) {
    error_log("Error obteniendo servicios: " . $e->getMessage());
    http_response_code(400);
    echo json_encode([
        'message' => 'Error: ' . $e->getMessage()
    ]);
} catch (PDOException $e) {
    error_log("Error de base de datos: " . $e->getMessage());
    http_response_code(500);
    echo json_encode([
        'message' => 'Error de base de datos: ' . $e->getMessage()
    ]);
}
?>
