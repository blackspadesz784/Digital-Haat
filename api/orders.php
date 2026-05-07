<?php
require_once 'config.php';
$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'POST') {
    $auth = getAuth(); if (!$auth) err('Login required',401);
    $b = body();
    $items = $b['items'] ?? []; if (empty($items)) err('Cart is empty');
    $name=$b['name']??''; $address=$b['address']??''; $phone=$b['phone']??'';
    $payment=$b['payment']??'cod'; $total=$b['total']??0;
    if (!$name||!$address||!$phone) err('Delivery details required');
    $db = getDB();
    $st = $db->prepare("INSERT INTO orders (customer_id,total,name,address,phone,payment) VALUES (?,?,?,?,?,?)");
    $st->execute([$auth['id'],$total,$name,$address,$phone,$payment]);
    $oid = $db->lastInsertId();
    $si = $db->prepare("INSERT INTO order_items (order_id,product_id,qty,price) VALUES (?,?,?,?)");
    foreach ($items as $it) $si->execute([$oid,$it['id'],$it['qty'],$it['price']]);
    ok(['order_id'=>$oid]);
}

if ($method === 'GET') {
    $auth = getAuth(); if (!$auth) err('Login required',401);
    $db = getDB();
    $st = $db->prepare("SELECT o.*,GROUP_CONCAT(oi.qty,'x ',p.name SEPARATOR ', ') as items_summary FROM orders o LEFT JOIN order_items oi ON o.id=oi.order_id LEFT JOIN products p ON oi.product_id=p.id WHERE o.customer_id=? GROUP BY o.id ORDER BY o.created_at DESC");
    $st->execute([$auth['id']]);
    ok($st->fetchAll(PDO::FETCH_ASSOC));
}

err('Method not allowed',405);
