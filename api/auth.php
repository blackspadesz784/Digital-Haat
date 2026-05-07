<?php
require_once 'config.php';
$action = $_GET['action'] ?? body()['action'] ?? '';

if ($action === 'register') {
    $b = body();
    $name  = trim($b['name'] ?? '');
    $email = trim($b['email'] ?? '');
    $pass  = $b['password'] ?? '';
    $role  = in_array($b['role'] ?? '', ['customer','vendor']) ? $b['role'] : 'customer';
    if (!$name || !$email || !$pass) err('All fields required');
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) err('Invalid email');
    $db = getDB();
    if ($db->query("SELECT id FROM users WHERE email='".addslashes($email)."'")->fetch()) err('Email already registered');
    $hash = password_hash($pass, PASSWORD_DEFAULT);
    $st = $db->prepare("INSERT INTO users (name,email,password,role) VALUES (?,?,?,?)");
    $st->execute([$name, $email, $hash, $role]);
    $id = $db->lastInsertId();
    $token = makeJWT(['id'=>$id,'name'=>$name,'email'=>$email,'role'=>$role,'exp'=>time()+86400*30]);
    ok(['token'=>$token,'user'=>['id'=>$id,'name'=>$name,'email'=>$email,'role'=>$role]]);
}

if ($action === 'login') {
    $b = body();
    $email = trim($b['email'] ?? '');
    $pass  = $b['password'] ?? '';
    if (!$email || !$pass) err('Email and password required');
    $db = getDB();
    $user = $db->prepare("SELECT * FROM users WHERE email=?");
    $user->execute([$email]);
    $u = $user->fetch(PDO::FETCH_ASSOC);
    if (!$u || !password_verify($pass, $u['password'])) err('Invalid credentials', 401);
    $token = makeJWT(['id'=>$u['id'],'name'=>$u['name'],'email'=>$u['email'],'role'=>$u['role'],'exp'=>time()+86400*30]);
    ok(['token'=>$token,'user'=>['id'=>$u['id'],'name'=>$u['name'],'email'=>$u['email'],'role'=>$u['role']]]);
}

if ($action === 'me') {
    $auth = getAuth(); if (!$auth) err('Unauthorized', 401);
    $db = getDB();
    $st = $db->prepare("SELECT id,name,email,role,avatar,created_at FROM users WHERE id=?");
    $st->execute([$auth['id']]);
    ok($st->fetch(PDO::FETCH_ASSOC));
}

err('Invalid action');
