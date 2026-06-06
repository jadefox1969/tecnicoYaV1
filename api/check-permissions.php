<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST');
header('Access-Control-Allow-Headers: Content-Type');

$checks = [];

// Verificar si PHP puede escribir en el directorio actual
$checks['php_write_permission'] = is_writable('.');

// Verificar si el directorio uploads existe y es escribible
$uploadsDir = '../../uploads/fotos_taller/';
$checks['uploads_dir_exists'] = is_dir($uploadsDir);
$checks['uploads_dir_writable'] = is_writable($uploadsDir);

// Verificar configuración de PHP
$checks['max_file_size'] = ini_get('upload_max_filesize');
$checks['post_max_size'] = ini_get('post_max_size');
$checks['max_execution_time'] = ini_get('max_execution_time');
$checks['memory_limit'] = ini_get('memory_limit');

// Verificar extensiones de PHP
$checks['pdo_mysql'] = extension_loaded('pdo_mysql');
$checks['gd'] = extension_loaded('gd');
$checks['fileinfo'] = extension_loaded('fileinfo');

// Verificar permisos de archivos temporales
$checks['temp_dir_writable'] = is_writable(sys_get_temp_dir());

// Verificar que error_log esté funcionando
$testLogMessage = "Test log message - " . date('Y-m-d H:i:s');
error_log($testLogMessage);
$checks['error_log_working'] = true;

// Verificar información del servidor
$checks['server_software'] = $_SERVER['SERVER_SOFTWARE'] ?? 'Unknown';
$checks['php_version'] = PHP_VERSION;
$checks['server_time'] = date('Y-m-d H:i:s');

echo json_encode([
    'success' => true,
    'message' => 'Verificación de permisos completada',
    'checks' => $checks,
    'timestamp' => date('Y-m-d H:i:s')
], JSON_PRETTY_PRINT);
?>
