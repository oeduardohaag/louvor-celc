<?php
require "../auth/verificar_lider.php";
require '../config/conexao.php';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $nome   = $_POST['nome'];
    $email  = $_POST['email'];
    $hash   = password_hash($_POST['senha'], PASSWORD_DEFAULT);
    $funcao = $_POST['funcao'];
    $lider  = (isset($_POST['lider']) && $_POST['lider'] === '1') ? 1 : 0;

    $stmt = $pdo->prepare(
        "INSERT INTO membros (nome, email, senha, função, lider) VALUES (?, ?, ?, ?, ?)"
    );
    $stmt->execute([$nome, $email, $hash, $funcao, $lider]);

    header("Location: membros.php");
    exit;
}
?>
