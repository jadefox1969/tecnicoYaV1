<?php
// Configuración de errores
error_reporting(E_ALL);
ini_set('display_errors', 0); // Para que no se impriman warnings en la salida JSON

class Database {
    private $host = '127.0.0.1';
    private $db_name = 'u489982654_appcelular';
    private $username = 'u489982654_appcelular';
    private $password = 'Jadefox_1969';
    private $conn;

    public function getConnection() {
        $this->conn = null;

        try {
            $this->conn = new PDO(
                "mysql:host=" . $this->host . ";dbname=" . $this->db_name,
                $this->username,
                $this->password
            );
            $this->conn->exec("set names utf8");
            $this->conn->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
        } catch(PDOException $exception) {
            throw new Exception("Error de conexión: " . $exception->getMessage());
        }

        return $this->conn;
    }
}
