<?php
require_once 'config.php';
$auth = getAuth(); if (!$auth) err('Login required',401);

if ($_SERVER['REQUEST_METHOD'] !== 'POST') err('POST only',405);
if (!isset($_FILES['image'])) err('No file uploaded');

$f = $_FILES['image'];
$allowed = ['image/jpeg','image/png','image/gif','image/webp'];
if (!in_array($f['type'], $allowed)) err('Invalid file type');
if ($f['size'] > 5 * 1024 * 1024) err('Max 5MB');

$ext = pathinfo($f['name'], PATHINFO_EXTENSION);
$filename = uniqid('img_') . '.' . $ext;
$uploadDir = dirname(__DIR__) . '/uploads/';
if (!is_dir($uploadDir)) mkdir($uploadDir, 0755, true);
$dest = $uploadDir . $filename;

if (!move_uploaded_file($f['tmp_name'], $dest)) err('Upload failed');
ok(['url' => 'uploads/' . $filename]);
