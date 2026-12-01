<?php
require "../auth/verificar_lider.php";
include "../config/conexao.php";

$id     = $_POST['id'];
$nome   = $_POST['nome'];
$email  = $_POST['email'];
$funcao = $_POST['funcao'];
$lider  = $_POST['lider'] && $_POST['lider'] === '1' ? 1 : 0;

// WHERE id = ? garante que só atualiza o membro correto
$sql  = "UPDATE membros SET nome = ?, email = ?, funcao = ?, lider = ? WHERE id = ?";
$stmt = $pdo->prepare($sql);
$stmt->execute([$nome, $email, $funcao, $lider, $id]);

header("Location: ../membros.php?cadastro=atualizado");
exit;
?>