<?php
require_once '../config/allow-all.php';
header('Content-Type: application/json');

require_once '../config/database.php';

try {
    $idSolicitud = isset($_GET['idSolicitud']) ? (int)$_GET['idSolicitud'] : (isset($_POST['idSolicitud']) ? (int)$_POST['idSolicitud'] : 0);
    if ($idSolicitud <= 0) {
        throw new Exception('idSolicitud es requerido');
    }

    $db = new Database();
    $pdo = $db->getConnection();

    // Tomar última decisión por técnico para esa solicitud y filtrar los que quedaron en ACEPTO
    $sql = "
        SELECT 
            a.idAceptacionSolicitudServicio,
            a.idTecnico,
            u.nombres,
            u.apellidos,
            t.direccion,
            u.nroCelular,
            u.correoElectronico,
            t.ubicacion,
            a.fechaCreacion
        FROM aceptacionsolicitudservicio a
        INNER JOIN (
            SELECT idTecnico, MAX(fechaCreacion) AS maxFecha
            FROM aceptacionsolicitudservicio
            WHERE idSolicitud = :idSolicitud
            GROUP BY idTecnico
        ) ult ON ult.idTecnico = a.idTecnico AND ult.maxFecha = a.fechaCreacion
        INNER JOIN tecnicos t ON t.idTecnico = a.idTecnico
        LEFT JOIN usuarios u ON u.idUsuario = t.idUsuario
        WHERE a.idSolicitud = :idSolicitud
          AND a.Estado = 'ACEPTO'
        ORDER BY a.fechaCreacion DESC
    ";

    $st = $pdo->prepare($sql);
    $st->execute([':idSolicitud' => $idSolicitud]);
    $rows = $st->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode([
        'success' => true,
        'idSolicitud' => $idSolicitud,
        'tecnicos' => array_map(function($r){
            return [
                'idAceptacionSolicitudServicio' => isset($r['idAceptacionSolicitudServicio']) ? (int)$r['idAceptacionSolicitudServicio'] : null,
                'idTecnico' => (int)$r['idTecnico'],
                'nombres' => $r['nombres'] ?? null,
                'apellidos' => $r['apellidos'] ?? null,
                'direccion' => $r['direccion'] ?? null,
                'nroCelular' => $r['nroCelular'] ?? null,
                'correoElectronico' => $r['correoElectronico'] ?? null,
                'ubicacion' => $r['ubicacion'] ?? null,
                'fecha' => $r['fechaCreacion'] ?? null,
            ];
        }, $rows)
    ]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Error de base de datos: ' . $e->getMessage()]);
} catch (Exception $e) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => $e->getMessage()]);
}
?>
