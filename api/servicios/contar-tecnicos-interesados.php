<?php
require_once '../config/allow-all.php';
header('Content-Type: application/json');

require_once '../config/database.php';

try {
    $idSolicitud = isset($_GET['idSolicitud']) ? (int) $_GET['idSolicitud']
        : (isset($_POST['idSolicitud']) ? (int) $_POST['idSolicitud'] : 0);

    if ($idSolicitud <= 0) {
        throw new Exception('idSolicitud es requerido');
    }

    $database = new Database();
    $pdo = $database->getConnection();

    $sql = "
        SELECT COUNT(1) AS total
        FROM (
            SELECT idTecnico, MAX(fechaCreacion) AS maxFecha
            FROM aceptacionsolicitudservicio
            WHERE idSolicitud = :idSolicitud
            GROUP BY idTecnico
        ) ult
        INNER JOIN aceptacionsolicitudservicio a
            ON a.idSolicitud = :idSolicitud
           AND a.idTecnico = ult.idTecnico
           AND a.fechaCreacion = ult.maxFecha
        WHERE LOWER(TRIM(COALESCE(a.Estado, ''))) IN ('acepto', 'aceptado')
    ";

    $stmt = $pdo->prepare($sql);
    $stmt->execute([':idSolicitud' => $idSolicitud]);
    $row = $stmt->fetch(PDO::FETCH_ASSOC);

    $total = isset($row['total']) ? (int) $row['total'] : 0;

    echo json_encode([
        'success' => true,
        'idSolicitud' => $idSolicitud,
        'tecnicosInteresados' => $total,
    ]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Error de base de datos: ' . $e->getMessage(),
    ]);
} catch (Exception $e) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => $e->getMessage(),
    ]);
}
