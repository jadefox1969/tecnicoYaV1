<?php
// Endpoint para crear un registro y/o cambiar el Estado
// Tabla: aceptacionsolicitudservicio

require_once '../config/allow-all.php';
header('Content-Type: application/json');

require_once '../config/database.php';

try {
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        throw new Exception('Método no permitido');
    }

    $accion = $_POST['accion'] ?? 'crear';
    $accion = strtolower(trim($accion));

    $database = new Database();
    $pdo = $database->getConnection();

    $estadosPermitidos = ['ACEPTO', 'NOACEPTO'];

    // Helper: resolver idTecnico a partir de idUsuario si es necesario
    $resolverIdTecnico = function($pdo, $idTecnico, $idUsuario) {
        if (!empty($idTecnico)) {
            return (int)$idTecnico;
        }
        if (!empty($idUsuario)) {
            $q = $pdo->prepare('SELECT idTecnico FROM tecnicos WHERE idUsuario = :idUsuario LIMIT 1');
            $q->execute([':idUsuario' => $idUsuario]);
            $row = $q->fetch(PDO::FETCH_ASSOC);
            if (!$row) {
                throw new Exception('No se encontró técnico para el idUsuario');
            }
            return (int)$row['idTecnico'];
        }
        throw new Exception('Debe enviar idTecnico o idUsuario');
    };

    switch ($accion) {
        case 'crear':
            // Requeridos
            if (!isset($_POST['idSolicitud']) && !isset($_POST['idTecnico']) && !isset($_POST['idUsuario'])) {
                throw new Exception('idSolicitud y (idTecnico o idUsuario) son requeridos');
            }

            $idSolicitud = (int) $_POST['idSolicitud'];
            $idTecnico   = $resolverIdTecnico($pdo, $_POST['idTecnico'] ?? null, $_POST['idUsuario'] ?? null);
            $estado      = strtoupper(trim($_POST['estado'] ?? 'ACEPTO'));

            if (!in_array($estado, $estadosPermitidos, true)) {
                throw new Exception('Estado inválido. Use ACEPTO o NOACEPTO');
            }

            $sql = 'INSERT INTO aceptacionsolicitudservicio (idSolicitud, idTecnico, fechaCreacion, Estado)
                    VALUES (:idSolicitud, :idTecnico, NOW(), :estado)';
            $stmt = $pdo->prepare($sql);
            $stmt->execute([
                ':idSolicitud' => $idSolicitud,
                ':idTecnico'   => $idTecnico,
                ':estado'      => $estado,
            ]);

            echo json_encode([
                'success' => true,
                'message' => 'Registro creado correctamente',
                'idAceptacionSolicitudServicio' => $pdo->lastInsertId(),
            ]);
            break;

        case 'cambiar_estado':
            $estado = strtoupper(trim($_POST['estado'] ?? ''));
            if (empty($estado)) {
                throw new Exception('estado es requerido');
            }
            if (!in_array($estado, $estadosPermitidos, true)) {
                throw new Exception('Estado inválido. Use ACEPTO o NOACEPTO');
            }

            $idAceptacion = isset($_POST['idAceptacion']) ? (int) $_POST['idAceptacion'] : null;
            $idSolicitud  = isset($_POST['idSolicitud']) ? (int) $_POST['idSolicitud'] : null;
            $idTecnico    = isset($_POST['idTecnico']) || isset($_POST['idUsuario'])
                ? $resolverIdTecnico($pdo, $_POST['idTecnico'] ?? null, $_POST['idUsuario'] ?? null)
                : null;

            if ($idAceptacion) {
                $sql = 'UPDATE aceptacionsolicitudservicio
                        SET Estado = :estado
                        WHERE idAceptacionSolicitudServicio = :idAceptacion';
                $stmt = $pdo->prepare($sql);
                $stmt->execute([
                    ':estado' => $estado,
                    ':idAceptacion' => $idAceptacion,
                ]);
                $afectadas = $stmt->rowCount();
            } elseif ($idSolicitud && $idTecnico) {
                // Tomar el registro más reciente de esa combinación
                $sqlSel = 'SELECT idAceptacionSolicitudServicio
                           FROM aceptacionsolicitudservicio
                           WHERE idSolicitud = :idSolicitud AND idTecnico = :idTecnico
                           ORDER BY fechaCreacion DESC
                           LIMIT 1';
                $sel = $pdo->prepare($sqlSel);
                $sel->execute([':idSolicitud' => $idSolicitud, ':idTecnico' => $idTecnico]);
                $row = $sel->fetch(PDO::FETCH_ASSOC);
                if (!$row) {
                    throw new Exception('No existe registro para esa solicitud/técnico');
                }
                $sql = 'UPDATE aceptacionsolicitudservicio
                        SET Estado = :estado
                        WHERE idAceptacionSolicitudServicio = :idAceptacion';
                $stmt = $pdo->prepare($sql);
                $stmt->execute([
                    ':estado' => $estado,
                    ':idAceptacion' => $row['idAceptacionSolicitudServicio'],
                ]);
                $afectadas = $stmt->rowCount();
            } else {
                throw new Exception('Proporcione idAceptacion o la combinación idSolicitud + idTecnico');
            }

            echo json_encode([
                'success' => true,
                'message' => 'Estado actualizado correctamente',
                'rowsAffected' => $afectadas,
            ]);
            break;

        default:
            throw new Exception('Acción no válida. Use crear o cambiar_estado');
    }
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Error de base de datos: ' . $e->getMessage()]);
} catch (Exception $e) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => $e->getMessage()]);
}

?>
