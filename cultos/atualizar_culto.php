<?php
require "../auth/verificar_login.php";
require_once "../config/conexao.php";

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header("Location: ../index.php");
    exit;
}

$id      = $_POST['id'] ?? 0;
$titulo  = trim($_POST['titulo'] ?? '');
$data    = $_POST['data'] ?? '';
$horario = $_POST['horario'] ?? '';
$musicas = $_POST['musicas'] ?? [];
$membros = $_POST['membros'] ?? [];

if ($id <= 0 || $titulo === '' || $data === '' || $horario === '') {
    header("Location: editar_culto.php?id={$id}&erro=campos_obrigatorios");
    exit;
}

try {
    $pdo->beginTransaction();

    // Atualiza os dados principais do culto
    $stmtUpd = $pdo->prepare("UPDATE cultos SET nome = ?, data_culto = ?, hora_culto = ? WHERE id = ?");
    $stmtUpd->execute([$titulo, $data, $horario, $id]);

    // Busca fotos antigas vinculadas ao culto para limpeza caso sejam substituídas ou removidas
    $stmtFotosAntigas = $pdo->prepare("SELECT foto FROM repertorio WHERE culto_id = ? AND foto IS NOT NULL AND foto != ''");
    $stmtFotosAntigas->execute([$id]);
    $fotosAntigas = $stmtFotosAntigas->fetchAll(PDO::FETCH_COLUMN);

    // Recria o repertório na tabela repertorio
    $pdo->prepare("DELETE FROM repertorio WHERE culto_id = ?")->execute([$id]);

    $stmtRep = $pdo->prepare("INSERT INTO repertorio (culto_id, musica_id, tom, foto) VALUES (?, ?, ?, ?)");
    $uploadDir = '../uploads/cifras/';
    if (!is_dir($uploadDir)) {
        mkdir($uploadDir, 0777, true);
    }

    $fotosMantidas = [];

    foreach ($musicas as $idx => $item) {
        $musicaId  = $item['musica_id'] ?? 0;
        $tom       = trim($item['tom'] ?? '');
        $fotoAtual = trim($item['foto_atual'] ?? '');
        $fotoPath  = $fotoAtual !== '' ? $fotoAtual : null;

        if ($musicaId > 0 && $tom !== '') {
            // Se o usuário enviou uma nova foto de cifra nesta linha
            if (
                isset($_FILES['musicas']['error'][$idx]['foto']) &&
                $_FILES['musicas']['error'][$idx]['foto'] === UPLOAD_ERR_OK
            ) {
                $tmpName  = $_FILES['musicas']['tmp_name'][$idx]['foto'];
                $origName = basename($_FILES['musicas']['name'][$idx]['foto']);
                $ext      = pathinfo($origName, PATHINFO_EXTENSION);
                $fileName = time() . '_' . uniqid() . '.' . $ext;

                if (move_uploaded_file($tmpName, $uploadDir . $fileName)) {
                    $fotoPath = 'uploads/cifras/' . $fileName;
                }
            }

            if ($fotoPath) {
                $fotosMantidas[] = $fotoPath;
            }

            $stmtRep->execute([$id, $musicaId, $tom, $fotoPath]);
        }
    }

    // Remove do servidor arquivos de cifras que não são mais usados
    foreach ($fotosAntigas as $fotoAntiga) {
        if (!in_array($fotoAntiga, $fotosMantidas, true) && file_exists('../' . $fotoAntiga)) {
            @unlink('../' . $fotoAntiga);
        }
    }

    // Atualiza a escala na tabela `culto_membros`
    $pdo->prepare("DELETE FROM culto_membros WHERE culto_id = ?")->execute([$id]);

    if (!empty($membros)) {
        $stmtEscala = $pdo->prepare("INSERT INTO culto_membros (culto_id, membro_id) VALUES (?, ?)");
        foreach (array_unique(array_map('intval', $membros)) as $membroId) {
            if ($membroId > 0) {
                $stmtEscala->execute([$id, $membroId]);
            }
        }
    }

    $pdo->commit();
    header("Location: ../index.php?sucesso=atualizado");
    exit;
} catch (Exception $e) {
    $pdo->rollBack();
    header("Location: editar_culto.php?id={$id}&erro=falha_atualizar");
    exit;
}
?>