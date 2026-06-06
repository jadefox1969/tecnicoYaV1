<?php
require_once '../config/allow-all.php';
header('Content-Type: application/json');

require_once '../config/database.php';

$pdo = null;

try {
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        throw new Exception('Método no permitido');
    }

    $rawInput = file_get_contents('php://input');
    $jsonInput = json_decode($rawInput, true);

    $getValue = function($key, $default = null) use ($jsonInput) {
        if (is_array($jsonInput) && array_key_exists($key, $jsonInput)) {
            return $jsonInput[$key];
        }
        if (isset($_POST[$key])) {
            return $_POST[$key];
        }
        if (isset($_GET[$key])) {
            return $_GET[$key];
        }
        return $default;
    };

    $idAceptacion = (int)($getValue('idAceptacionSolicitudServicio') ?? 0);
    $idSolicitud  = (int)($getValue('idSolicitud') ?? 0);
    $idTecnico    = (int)($getValue('idTecnico') ?? 0);

    if ($idAceptacion <= 0 && ($idSolicitud <= 0 || $idTecnico <= 0)) {
        throw new Exception('Debe enviar idAceptacionSolicitudServicio o la combinación idSolicitud + idTecnico');
    }

    $db = new Database();
    $pdo = $db->getConnection();

    $pdo->beginTransaction();

    if ($idAceptacion <= 0) {
        $sel = $pdo->prepare('SELECT idAceptacionSolicitudServicio FROM aceptacionsolicitudservicio WHERE idSolicitud = :idSolicitud AND idTecnico = :idTecnico ORDER BY fechaCreacion DESC LIMIT 1');
        $sel->execute([
            ':idSolicitud' => $idSolicitud,
            ':idTecnico'   => $idTecnico,
        ]);
        $row = $sel->fetch(PDO::FETCH_ASSOC);
        if (!$row) {
            throw new Exception('No existe registro para la solicitud y técnico proporcionados');
        }
        $idAceptacion = (int)$row['idAceptacionSolicitudServicio'];
    }

    $del = $pdo->prepare('DELETE FROM aceptacionsolicitudservicio WHERE idAceptacionSolicitudServicio = :id');
    $del->execute([':id' => $idAceptacion]);

    $deleted = $del->rowCount();
    if ($deleted === 0) {
        throw new Exception('No se encontró el registro a eliminar');
    }

    $pdo->commit();

    echo json_encode([
        'success' => true,
        'message' => 'Registro eliminado correctamente',
        'idEliminado' => $idAceptacion,
    ]);
} catch (PDOException $e) {
    if ($pdo && $pdo->inTransaction()) {
        $pdo->rollBack();
    }
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Error de base de datos: ' . $e->getMessage()]);
} catch (Exception $e) {
    if ($pdo && $pdo->inTransaction()) {
        $pdo->rollBack();
    }
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => $e->getMessage()]);
}
