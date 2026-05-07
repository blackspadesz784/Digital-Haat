<?php
require_once 'config.php';
$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $db = getDB();
    $vid = $_GET['vendor_id'] ?? null;
    if ($vid) {
        $st = $db->prepare("SELECT * FROM shops WHERE vendor_id=? AND active=1");
        $st->execute([$vid]);
    } else {
        $st = $db->query("SELECT s.*,u.name as vendor_name FROM shops s JOIN users u ON s.vendor_id=u.id WHERE s.active=1 ORDER BY s.created_at DESC");
    }
    ok($st->fetchAll(PDO::FETCH_ASSOC));
}

if ($method === 'POST') {
    $auth = getAuth(); if (!$auth||$auth['role']!=='vendor') err('Vendor only',403);
    $b = body(); $name=$b['name']??''; if (!$name) err('name required');
    $db = getDB();
    $st = $db->prepare("INSERT INTO shops (vendor_id,name,description,banner,category) VALUES (?,?,?,?,?)");
    $st->execute([$auth['id'],$name,$b['description']??'',$b['banner']??'',$b['category']??'']);
    ok(['id'=>$db->lastInsertId()]);
}

if ($method === 'PUT') {
    $auth = getAuth(); if (!$auth||$auth['role']!=='vendor') err('Vendor only',403);
    $b = body(); $id=$b['id']??null; if (!$id) err('id required');
    $db = getDB();
    $chk=$db->prepare("SELECT id FROM shops WHERE id=? AND vendor_id=?");
    $chk->execute([$id,$auth['id']]); if (!$chk->fetch()) err('Not found',404);
    $st = $db->prepare("UPDATE shops SET name=?,description=?,banner=?,category=? WHERE id=?");
    $st->execute([$b['name'],$b['description']??'',$b['banner']??'',$b['category']??'',$id]);
    ok(['updated'=>true]);
}

if ($method === 'DELETE') {
    $auth = getAuth(); if (!$auth||$auth['role']!=='vendor') err('Vendor only',403);
    $id=$_GET['id']??null; if (!$id) err('id required');
    $db = getDB();
    $chk=$db->prepare("SELECT id FROM shops WHERE id=? AND vendor_id=?");
    $chk->execute([$id,$auth['id']]); if (!$chk->fetch()) err('Not found',404);
    $db->prepare("UPDATE shops SET active=0 WHERE id=?")->execute([$id]);
    ok(['deleted'=>true]);
}

err('Method not allowed',405);
