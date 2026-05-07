<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Authorization, Content-Type");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Content-Type: application/json");
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(200); exit(); }

define('DB_HOST', 'localhost');
define('DB_USER', 'root');
define('DB_PASS', '');
define('DB_NAME', 'digitalhaat');
define('JWT_SECRET', 'dh_secret_key_2024_change_in_prod');

function getDB() {
    try {
        $pdo = new PDO("mysql:host=".DB_HOST.";dbname=".DB_NAME.";charset=utf8", DB_USER, DB_PASS);
        $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
        return $pdo;
    } catch(PDOException $e) {
        http_response_code(500);
        echo json_encode(['error' => 'DB connection failed']);
        exit();
    }
}

function makeJWT($payload) {
    $header = base64_encode(json_encode(['alg'=>'HS256','typ'=>'JWT']));
    $body   = base64_encode(json_encode($payload));
    $sig    = base64_encode(hash_hmac('sha256', "$header.$body", JWT_SECRET, true));
    return "$header.$body.$sig";
}

function verifyJWT($token) {
    $parts = explode('.', $token);
    if (count($parts) !== 3) return false;
    $sig = base64_encode(hash_hmac('sha256', "$parts[0].$parts[1]", JWT_SECRET, true));
    if (!hash_equals($sig, $parts[2])) return false;
    return json_decode(base64_decode($parts[1]), true);
}

function getAuth() {
    $h = $_SERVER['HTTP_AUTHORIZATION'] ?? '';
    if (!$h) return null;
    $token = str_replace('Bearer ', '', $h);
    return verifyJWT($token);
}

function ok($data)  { echo json_encode(['success'=>true,'data'=>$data]); exit(); }
function err($msg, $code=400) { http_response_code($code); echo json_encode(['success'=>false,'error'=>$msg]); exit(); }
function body()     { return json_decode(file_get_contents('php://input'), true) ?? []; }
