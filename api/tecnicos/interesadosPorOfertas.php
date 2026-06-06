<?php
// Evitar que warnings/notice rompan el JSON de respuesta
ini_set('display_errors', '0');
error_reporting(E_ALL);

// Iniciar buffer para poder limpiar cualquier salida previa accidental (debug/prints)
ob_start();

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST');
header('Access-Control-Allow-Headers: Content-Type, Accept, Authorization');

require_once '../config/database.php';

function tableExists(PDO $pdo, string $tableName): bool {
    $sql = "
        SELECT 1
        FROM information_schema.tables
        WHERE table_schema = DATABASE()
          AND table_name = :tableName
        LIMIT 1
    ";
    $stmt = $pdo->prepare($sql);
    $stmt->execute([':tableName' => $tableName]);
    return (bool)$stmt->fetchColumn();
}

function resolveIdTecnico(PDO $pdo, $idTecnico = null, $idUsuario = null): ?int {
    if (!empty($idTecnico)) {
        $id = (int)$idTecnico;
        if ($id > 0) {
            return $id;
        }
    }
    if (!empty($idUsuario)) {
        $sql = 'SELECT idTecnico FROM tecnicos WHERE idUsuario = :idUsuario LIMIT 1';
        $stmt = $pdo->prepare($sql);
        $stmt->execute([':idUsuario' => $idUsuario]);
        $row = $stmt->fetch(PDO::FETCH_ASSOC);
        if ($row && isset($row['idTecnico'])) {
            $id = (int)$row['idTecnico'];
            if ($id > 0) {
                return $id;
            }
        }
    }
    return null;
}

function sendJson($payload, $httpCode = 200) {
    // limpiar buffer para que la respuesta sea JSON limpio
    if (ob_get_length()) {
        @ob_clean();
    }
    http_response_code($httpCode);
    echo json_encode($payload);
    exit;
}

try {
    error_log('interesadosPorOfertas.php called - ' . date('c'));
    // recibir idOferta o idServicio (GET o POST)
    $idOferta = $_GET['idOferta'] ?? $_POST['idOferta'] ?? null;
    $idServicio = $_GET['idServicio'] ?? $_POST['idServicio'] ?? null;
    $idTecnicoParam = $_GET['idTecnico'] ?? $_POST['idTecnico'] ?? null;
    $idUsuarioParam = $_GET['idUsuario'] ?? $_POST['idUsuario'] ?? null;

    error_log(
        'Params: idOferta=' . var_export($idOferta, true) .
        ' idServicio=' . var_export($idServicio, true) .
        ' idTecnico=' . var_export($idTecnicoParam, true) .
        ' idUsuario=' . var_export($idUsuarioParam, true)
    );

    if (empty($idOferta) && empty($idServicio)) {
        sendJson(['success' => false, 'message' => 'Se requiere idOferta o idServicio'], 400);
    }

    $database = new Database();
    $pdo = $database->getConnection();
    if (!($pdo instanceof PDO)) {
        error_log('Database::getConnection did not return PDO');
        throw new Exception('Error de conexión a la base de datos');
    }

    if (!empty($idOferta) && empty($idServicio)) {
        $sql = "SELECT idServicio FROM ofertasservicios WHERE idOferta = :idOferta LIMIT 1";
        $stmt = $pdo->prepare($sql);
        $stmt->execute([':idOferta' => $idOferta]);
        $row = $stmt->fetch(PDO::FETCH_ASSOC);
        if (!$row) {
            sendJson(['success' => true, 'interesados' => []]);
        }
        $idServicio = $row['idServicio'];
        error_log('Mapped idOferta ' . $idOferta . ' -> idServicio ' . var_export($idServicio, true));
    }

    $idServicio = (int)$idServicio;
    if ($idServicio <= 0) {
        sendJson(['success' => false, 'message' => 'idServicio inválido'], 400);
    }

    $tableAceptacionExists = tableExists($pdo, 'aceptacionsolicitudservicio');
    $idTecnico = null;
    if (!empty($idTecnicoParam) || !empty($idUsuarioParam)) {
        $idTecnico = resolveIdTecnico($pdo, $idTecnicoParam, $idUsuarioParam);
    }
    $shouldFilterAceptados = $tableAceptacionExists && !empty($idTecnico);

    // usar ss.* y unir con usuarios (tabla donde estan nombres/email/telefono)
    $estadoAceptacionSelect = $shouldFilterAceptados
        ? 'ac.Estado AS estadoAceptacion, ac.fechaCreacion AS fechaAceptacion'
        : 'NULL AS estadoAceptacion, NULL AS fechaAceptacion';

    $sqlInteresados = "
        SELECT 
            ss.*,
            u.nombres AS u_nombres,
            u.apellidos AS u_apellidos,
            u.correoElectronico AS u_email,
            u.nroCelular AS u_telefono,
            c.*, -- opcional: mantener clientes si hay datos alla
            {$estadoAceptacionSelect}
        FROM solicitudesservicios ss
        LEFT JOIN usuarios u ON ss.idCliente = u.idUsuario
        LEFT JOIN clientes c ON ss.idCliente = c.idCliente
    ";

    $params = [':idServicio' => $idServicio];

    if ($shouldFilterAceptados) {
        $sqlInteresados .= "
        LEFT JOIN (
            SELECT a.idSolicitud, a.Estado, a.fechaCreacion
            FROM aceptacionsolicitudservicio a
            INNER JOIN (
                SELECT idSolicitud, MAX(fechaCreacion) AS maxFecha
                FROM aceptacionsolicitudservicio
                WHERE idTecnico = :filtroIdTecnico
                GROUP BY idSolicitud
            ) ult ON a.idSolicitud = ult.idSolicitud
               AND a.fechaCreacion = ult.maxFecha
               AND a.idTecnico = :unionIdTecnico
        ) ac ON ac.idSolicitud = ss.idSolicitud
        ";
        $params[':filtroIdTecnico'] = $idTecnico;
        $params[':unionIdTecnico'] = $idTecnico;
    }

    $sqlInteresados .= "
        WHERE ss.idServicio = :idServicio
          AND (ss.estado IS NULL OR LOWER(TRIM(ss.estado)) <> 'eliminado')
    ";

    if ($shouldFilterAceptados) {
        $sqlInteresados .= "
          AND (ac.Estado IS NULL OR UPPER(TRIM(ac.Estado)) NOT IN ('NOACEPTO', 'NOACEPTADO'))
        ";
    }

    $sqlInteresados .= "
        ORDER BY ss.fechaRegistro DESC
    ";

    $stmt2 = $pdo->prepare($sqlInteresados);
    $ok = $stmt2->execute($params);
    if ($ok === false) {
        $err = $stmt2->errorInfo();
        error_log('SQL execute failed: ' . var_export($err, true));
        throw new Exception('Error en consulta SQL');
    }

    $rows = $stmt2->fetchAll(PDO::FETCH_ASSOC);

    $interesados = array_map(function($r) {
        // priorizar datos de usuarios (u_nombres/u_apellidos), luego clientes (si existen)
        $nombre = $r['u_nombres'] ?? $r['nombre'] ?? $r['nombres'] ?? null;
        $apellido = $r['u_apellidos'] ?? $r['apellido'] ?? $r['apellidos'] ?? null;
        $telefono = $r['u_telefono'] ?? $r['telefono'] ?? $r['celular'] ?? '';
        $correo = $r['u_email'] ?? $r['correoElectronico'] ?? $r['correo'] ?? '';
        $estadoAceptacion = isset($r['estadoAceptacion']) && $r['estadoAceptacion'] !== null
            ? strtoupper(trim($r['estadoAceptacion']))
            : null;

        $nombreCompleto = trim(($nombre ?? '') . ' ' . ($apellido ?? ''));
        if ($nombreCompleto === '') {
            $nombreCompleto = null;
        }

        return [
            'idSolicitud' => isset($r['idSolicitud']) ? (int)$r['idSolicitud'] : null,
            'idCliente' => isset($r['idCliente']) ? (int)$r['idCliente'] : null,
            'nombreCliente' => $nombreCompleto,
            'telefono' => $telefono,
            'correo' => $correo,
            'descripcionTrabajo' => $r['descripcionTrabajo'] ?? '',
            'fechaRegistro' => $r['fechaRegistro'] ?? null,
            'foto' => $r['foto'] ?? null,
            'ubicacion' => $r['ubicacion'] ?? null,
            'idServicio' => $r['idServicio'] ?? null,
            'estadoAceptacion' => $estadoAceptacion,
            'fechaAceptacion' => $r['fechaAceptacion'] ?? null
        ];
    }, $rows);

    sendJson(['success' => true, 'interesados' => $interesados]);

} catch (PDOException $e) {
    error_log('DB error interesadosPorOfertas: ' . $e->getMessage());
    sendJson(['success' => false, 'message' => 'Error de base de datos'], 500);
} catch (Exception $e) {
    error_log('Error interesadosPorOfertas: ' . $e->getMessage());
    sendJson(['success' => false, 'message' => 'Error interno'], 500);
}
?>
