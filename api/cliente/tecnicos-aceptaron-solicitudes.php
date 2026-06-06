<?php
require_once '../config/allow-all.php';
header('Content-Type: application/json');

require_once '../config/database.php';

try {
    $idCliente = isset($_GET['idCliente']) ? (int) $_GET['idCliente']
        : (isset($_POST['idCliente']) ? (int) $_POST['idCliente'] : 0);

    if ($idCliente <= 0) {
        throw new Exception('idCliente es requerido');
    }

    $database = new Database();
    $pdo = $database->getConnection();

    /**
     * Se necesita conocer la cantidad de técnicos cuya última decisión
     * para cada solicitud del cliente es "ACEPTO" (o "ACEPTADO").
     *
     * 1. Obtener la lista de solicitudes activas del cliente.
     * 2. Vincular la última decisión de cada técnico (subconsulta que busca MAX(fechaCreacion)).
     * 3. Contar únicamente las decisiones cuyo estado sea ACEPTADO/ACEPTO.
     */
    $sql = "
        SELECT
            ss.idSolicitud,
            SUM(
                CASE
                    WHEN LOWER(COALESCE(a.Estado, '')) IN ('acepto', 'aceptado')
                        THEN 1 ELSE 0
                END
            ) AS tecnicosAceptaron
        FROM solicitudesservicios ss
        LEFT JOIN (
            SELECT base.idSolicitud,
                   base.idTecnico,
                   base.Estado
            FROM aceptacionsolicitudservicio base
            INNER JOIN (
                SELECT idSolicitud, idTecnico, MAX(fechaCreacion) AS maxFecha
                FROM aceptacionsolicitudservicio
                GROUP BY idSolicitud, idTecnico
            ) ult
              ON ult.idSolicitud = base.idSolicitud
             AND ult.idTecnico = base.idTecnico
             AND ult.maxFecha = base.fechaCreacion
        ) a ON a.idSolicitud = ss.idSolicitud
        WHERE ss.idCliente = :idCliente
          AND (ss.estado IS NULL OR LOWER(TRIM(ss.estado)) <> 'eliminado')
        GROUP BY ss.idSolicitud
        ORDER BY ss.fechaRegistro DESC
    ";

    $stmt = $pdo->prepare($sql);
    $stmt->execute([':idCliente' => $idCliente]);
    $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);

    $conteos = [];
    $mapa = [];

    foreach ($rows as $row) {
        $idSolicitud = isset($row['idSolicitud']) ? (int) $row['idSolicitud'] : null;
        $cantidad = isset($row['tecnicosAceptaron']) ? (int) $row['tecnicosAceptaron'] : 0;

        if ($idSolicitud === null) {
            continue;
        }

        $conteos[] = [
            'idSolicitud' => $idSolicitud,
            'tecnicosAceptaron' => $cantidad,
        ];
        $mapa[$idSolicitud] = $cantidad;
    }

    echo json_encode([
        'success' => true,
        'idCliente' => $idCliente,
        'conteos' => $conteos,
        'mapa' => $mapa,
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
