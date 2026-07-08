<?php
$baseDir = is_dir(__DIR__ . '/../src') ? __DIR__ . '/..' : __DIR__;

error_reporting(E_ALL);
ini_set('display_errors', 0);
ini_set('log_errors', 1);
ini_set('error_log', $baseDir . '/logs/php_errors.log');

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

require_once $baseDir . '/vendor/autoload.php';

use Dotenv\Dotenv;
$dotenv = Dotenv::createImmutable($baseDir);
$dotenv->load();

date_default_timezone_set('Asia/Karachi');

set_exception_handler(function ($e) {
    if (!headers_sent()) http_response_code(500);
    $r = ['success' => false, 'message' => 'Internal server error'];
    if (($_ENV['APP_DEBUG'] ?? 'false') === 'true') {
        $r['error'] = $e->getMessage();
        $r['file']  = $e->getFile();
        $r['line']  = $e->getLine();
    }
    echo json_encode($r);
    exit;
});

$config = require_once $baseDir . '/src/config/database.php';
$dsn    = "mysql:host={$config['host']};dbname={$config['database']};charset={$config['charset']}";
$pdo    = new PDO($dsn, $config['username'], $config['password'], $config['options']);

require_once $baseDir . '/src/routes/api.php';
