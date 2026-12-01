<?php
require "../auth/verificar_login.php";
require_once "../config/conexao.php";
require_once "../config/upload.php";

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header("Location: ../index.php");
    exit;
}

$titulo = trim($_POST['titulo'] ?? '');
$data = $_POST['data'] ?? '';
$horario = $_POST['horario'] ?? '';
$musicas = $_POST['musicas'] ?? [];
$membros = $_POST['membros'] ?? [];

if ($titulo === '' || $data === '' || $horario === '') {
    header("Location: criar_culto.php?erro=campos_obrigatorios");
    exit;
}

try {
    $pdo->beginTransaction();

    // Insere o culto na tabela cultos
    $stmtCulto = $pdo->prepare("INSERT INTO cultos (nome, data_culto, hora_culto) VALUES (?, ?, ?)");
    $stmtCulto->execute([$titulo, $data, $horario]);
    $cultoId = $pdo->lastInsertId();

    // Insere o repertório na tabela repertorio (id, culto_id, musica_id, tom, foto)
    $stmtRepertorio = $pdo->prepare("INSERT INTO repertorio (culto_id, musica_id, tom, foto) VALUES (?, ?, ?, ?)");

    // Percorre cada música enviada no array, mantendo o índice  e os dados da linha ($item)
    foreach ($musicas as $idx => $item) {
        $musicaId = $item['musica_id'];
        $tom = trim($item['tom'] ?? '');
        $fotoPath = null;

        if ($musicaId > 0 && $tom !== '') {
            // Verifica se existe informação de upload de foto para o índice atual
            if (isset($_FILES['musicas']['name'][$idx]['foto'])) {
                // Reorganiza os dados do arquivo desta linha no formato padrão esperado pela função de upload
                $arquivoLinha = [
                    'name' => $_FILES['musicas']['name'][$idx]['foto'],
                    'type' => $_FILES['musicas']['type'][$idx]['foto'] ?? '',
                    'tmp_name' => $_FILES['musicas']['tmp_name'][$idx]['foto'],
                    'error' => $_FILES['musicas']['error'][$idx]['foto'],
                    'size' => $_FILES['musicas']['size'][$idx]['foto'],
                ];

                $resultadoUpload = salvarImagemCifra($arquivoLinha);

                if (!$resultadoUpload['ok']) {
                    throw new Exception($resultadoUpload['erro']);
                }

                if ($resultadoUpload['arquivo'] !== null) {
                    $fotoPath = $resultadoUpload['caminho'];
                }
            }
            $stmtRep->execute([$cultoId, $musicaId, $tom, $fotoPath]);
        }
    }

    // Insere a escala de membros na tabela culto_membros
    if (!empty($membros)) {
        $stmtEscala = $pdo->prepare("INSERT INTO culto_membros (culto_id, membro_id) VALUES (?, ?)");
        foreach (array_unique(array_map('intval', $membros)) as $membroId) {
            if ($membroId > 0) {
                $stmtEscala->execute([$cultoId, $membroId]);
            }
        }
    }

    $pdo->commit();
    header("Location: ../index.php?sucesso=criado");
    exit;
} catch (Exception $e) {
    $pdo->rollBack();
    $mensagemErro = urlencode($e->getMessage());
    header("Location: criar_culto.php?erro_msg={$mensagemErro}");
    exit;
}
?>