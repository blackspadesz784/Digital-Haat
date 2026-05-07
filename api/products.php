<?php
require_once 'config.php';
$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $db = getDB();
    $shop_id = $_GET['shop_id'] ?? null;
    if ($shop_id) {
        $st = $db->prepare("SELECT p.*,s.name as shop_name FROM products p JOIN shops s ON p.shop_id=s.id WHERE p.shop_id=? AND p.active=1");
        $st->execute([$shop_id]);
    } else {
        $st = $db->query("SELECT p.*,s.name as shop_name FROM products p JOIN shops s ON p.shop_id=s.id WHERE p.active=1 ORDER BY p.created_at DESC");
    }
    ok($st->fetchAll(PDO::FETCH_ASSOC));
}

if ($method === 'POST') {
    $auth = getAuth(); if (!$auth || $auth['role']!=='vendor') err('Vendor only',403);
    $b = body();
    $shop_id = $b['shop_id'] ?? null; $name = $b['name'] ?? ''; $price = $b['price'] ?? 0;
    if (!$shop_id||!$name||!$price) err('shop_id, name, price required');
    $db = getDB();
    $own = $db->prepare("SELECT id FROM shops WHERE id=? AND vendor_id=?");
    $own->execute([$shop_id,$auth['id']]);
    if (!$own->fetch()) err('Not your shop',403);
    $st = $db->prepare("INSERT INTO products (shop_id,name,description,price,stock,image,unit) VALUES (?,?,?,?,?,?,?)");
    $st->execute([$shop_id,$name,$b['description']??'',$price,$b['stock']??0,$b['image']??'',$b['unit']??'piece']);
    ok(['id'=>$db->lastInsertId()]);
}

if ($method === 'PUT') {
    $auth = getAuth(); if (!$auth||$auth['role']!=='vendor') err('Vendor only',403);
    $b = body(); $id = $b['id'] ?? null; if (!$id) err('id required');
    $db = getDB();
    $check = $db->prepare("SELECT p.id FROM products p JOIN shops s ON p.shop_id=s.id WHERE p.id=? AND s.vendor_id=?");
    $check->execute([$id,$auth['id']]); if (!$check->fetch()) err('Not found',404);
    $st = $db->prepare("UPDATE products SET name=?,description=?,price=?,stock=?,image=?,unit=? WHERE id=?");
    $st->execute([$b['name'],$b['description']??'',$b['price'],$b['stock']??0,$b['image']??'',$b['unit']??'piece',$id]);
    ok(['updated'=>true]);
}

if ($method === 'DELETE') {
    $auth = getAuth(); if (!$auth||$auth['role']!=='vendor') err('Vendor only',403);
    $id = $_GET['id'] ?? null; if (!$id) err('id required');
    $db = getDB();
    $check = $db->prepare("SELECT p.id FROM products p JOIN shops s ON p.shop_id=s.id WHERE p.id=? AND s.vendor_id=?");
    $check->execute([$id,$auth['id']]); if (!$check->fetch()) err('Not found',404);
    $db->prepare("UPDATE products SET active=0 WHERE id=?")->execute([$id]);
    ok(['deleted'=>true]);
}

err('Method not allowed',405);
