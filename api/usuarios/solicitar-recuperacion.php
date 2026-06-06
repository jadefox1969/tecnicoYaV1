<?php
require_once '../config/cors.php';
require_once '../config/allow-all.php';

header('Content-Type: application/json; charset=utf-8');

// ACTIVA/DESACTIVA MODO DEBUG (true = muestra mensaje real de error en la respuesta)
$DEBUG_MODE = true;

// Cargar PHPMailer desde /public_html/PHPMailer/src
require_once __DIR__ . '/../../PHPMailer/src/PHPMailer.php';
require_once __DIR__ . '/../../PHPMailer/src/SMTP.php';
require_once __DIR__ . '/../../PHPMailer/src/Exception.php';

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception as PHPMailerException;
use PHPMailer\PHPMailer\SMTP;

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Metodo no permitido']);
    exit;
}

try {
    require_once '../config/database.php';

    $database = new Database();
    $db = $database->getConnection();

    if (!$db) {
        throw new \Exception('No se pudo conectar a la base de datos');
    }

    // Leer JSON o form-data
    $rawInput = file_get_contents('php://input');
    $data = json_decode($rawInput, true);
    if (!is_array($data)) $data = $_POST ?? [];

    $email = isset($data['email']) ? trim($data['email']) : '';

    if (empty($email)) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'El correo es obligatorio']);
        exit;
    }

    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'Formato de correo inválido']);
        exit;
    }

    // Buscar usuario
    $stmt = $db->prepare("SELECT idUsuario, nombres, apellidos FROM usuarios WHERE correoElectronico = ? LIMIT 1");
    $stmt->execute([$email]);
    $user = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$user) {
        http_response_code(404);
        echo json_encode(['success' => false, 'message' => 'No encontramos un usuario con ese correo']);
        exit;
    }

    // Código de recuperación (OJO: esto reemplaza la contraseña por el código hasheado)
    $codigo = (string) random_int(1000, 9999);
    $codigoHash = password_hash($codigo, PASSWORD_DEFAULT);

    $update = $db->prepare("UPDATE usuarios SET contrasena = ? WHERE idUsuario = ?");
    $update->execute([$codigoHash, $user['idUsuario']]);

    if ($update->rowCount() === 0) {
        error_log('UPDATE no afectó filas para idUsuario=' . $user['idUsuario']);
        throw new \Exception('No se pudo actualizar el código de recuperación');
    }

    // Contenido del correo
    $nombre = trim(($user['nombres'] ?? '') . ' ' . ($user['apellidos'] ?? ''));
    $displayName = $nombre !== '' ? $nombre : 'Usuario';

    $subject = 'Tu código para restablecer tu contraseña';
    $message = "
        <html>
            <body>
                <p>Hola {$displayName},</p>
                <p>Tu código de verificación es:</p>
                <h2 style='font-size:32px;'>{$codigo}</h2>
                <p>Si no solicitaste este cambio, ignora este mensaje.</p>
            </body>
        </html>
    ";

    // Enviar correo
    $mail = new PHPMailer(true);

    try {
        $mail->isSMTP();
        $mail->Host       = 'mail.ubuntupomodoro.com';
        $mail->SMTPAuth   = true;
        $mail->Username   = '_mainaccount@ubuntupomodoro.com';
        $mail->Password   = 'JXK.q481in#s'; // <-- PON AQUÍ LA CONTRASEÑA REAL
        $mail->SMTPSecure = PHPMailer::ENCRYPTION_SMTPS;
        $mail->Port       = 465;
        $mail->CharSet    = 'UTF-8';

        // OPCIONAL: esto ayuda en hostings con certificado SSL raro / self-signed
        $mail->SMTPOptions = [
            'ssl' => [
                'verify_peer'       => false,
                'verify_peer_name'  => false,
                'allow_self_signed' => true,
            ],
        ];

        // DEBUG SMTP (se manda al error_log, no rompe el JSON)
        if ($DEBUG_MODE) {
            $mail->SMTPDebug  = SMTP::DEBUG_SERVER; // o 2 si quieres menos verboso
            $mail->Debugoutput = function($str, $level) {
                error_log("SMTP Debug level $level: $str");
            };
        }

        $mail->setFrom('hupomod@ubuntupomodoro.com', 'ServGo');
        $mail->addAddress($email, $displayName);

        $mail->isHTML(true);
        $mail->Subject = $subject;
        $mail->Body    = $message;

        $mail->send();

    } catch (PHPMailerException $e) {
        // Log detallado de PHPMailer
        error_log("PHPMailer EXCEPTION: " . $e->getMessage());
        error_log("PHPMailer ERROR INFO: " . $mail->ErrorInfo);

        // Lanzamos una excepción con más contexto para que llegue al catch global
        throw new \Exception('No se pudo enviar el correo: ' . $mail->ErrorInfo);
    }

    echo json_encode([
        'success' => true,
        'message' => 'Código enviado. Revisa tu correo para continuar.'
    ]);

} catch (\Throwable $e) {
    error_log('Error recuperar contraseña: ' . $e->getMessage());

    http_response_code(500);

    // En modo debug devolvemos el detalle; en producción, un mensaje genérico
    $message = $DEBUG_MODE
        ? 'Error interno: ' . $e->getMessage()
        : 'Hubo un error procesando la solicitud.';

    echo json_encode([
        'success' => false,
        'message' => $message
    ]);
}
