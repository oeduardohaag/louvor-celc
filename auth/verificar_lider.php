<?php
if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

require_once __DIR__ . "/verificar_login.php";
require_once __DIR__ . "/../config/conexao.php";

$usuarioId = intval($_SESSION['usuario_id'] ?? 0);

$stmtLider = $pdo->prepare("SELECT lider FROM membros WHERE id = ?");
$stmtLider->execute([$usuarioId]);
$verificarLideranca = $stmtLider->fetchColumn() === 1;

$_SESSION['usuario_lider'] = $verificarLideranca ? 1 : 0;

if (!$verificarLideranca) {
    header("Location: ../membros.php?cadastro=sem_permissao");
    exit;
}