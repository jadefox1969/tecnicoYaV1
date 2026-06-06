<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
  http_response_code(204);
  exit;
}

require_once '../config/database.php';

$fallback = [
  [ 'idServicio' => '1', 'nombreServicio' => 'Albañilería' ],
  [ 'idServicio' => '2', 'nombreServicio' => 'Plomería' ],
  [ 'idServicio' => '3', 'nombreServicio' => 'Carpintería' ],
  [ 'idServicio' => '4', 'nombreServicio' => 'Electricidad' ],
];

try {
  if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    throw new Exception('Método no permitido');
  }

  $db = new Database();
  $pdo = $db->getConnection();

  $sql = "SELECT DISTINCT idServicio, nombreServicio FROM serviciostecnicos ORDER BY nombreServicio ASC";
  $stmt = $pdo->query($sql);
  $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);

  $servicios = array_map(function ($r) {
    return [
      'idServicio' => isset($r['idServicio']) ? strval($r['idServicio']) : '',
      'nombreServicio' => $r['nombreServicio'] ?? '',
    ];
  }, $rows ?: []);

  if (empty($servicios)) {
    echo json_encode([
      'success' => true,
      'message' => 'Sin datos en tabla, usando valores por defecto',
      'servicios' => $fallback,
    ]);
    exit;
  }

  echo json_encode([
    'success' => true,
    'message' => 'Servicios listados correctamente',
    'servicios' => $servicios,
  ]);
} catch (Throwable $e) {
  http_response_code(200);
  echo json_encode([
    'success' => true,
    'message' => 'Fallback por error: ' . $e->getMessage(),
    'servicios' => $fallback,
  ]);
}
?>

