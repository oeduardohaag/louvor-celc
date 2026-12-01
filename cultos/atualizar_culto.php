<?php
require "../auth/verificar_login.php";
require_once "../config/conexao.php";
require_once "../config/upload.php";

// Recebe os dados do formulário
$id = $_POST['id'] ?? 0;
$titulo = trim($_POST['titulo'] ?? '');
$data = $_POST['data'] ?? '';
$horario = $_POST['horario'] ?? '';
$musicas = $_POST['musicas'] ?? [];
$membros = $_POST['membros'] ?? [];

// Valida os campos obrigatórios
if ($id <= 0 || $titulo === '' || $data === '' || $horario === '') {
    $_SESSION['erro_form'] = "Preencha título, data e horário do culto.";
    header("Location: editar_culto.php?id={$id}");
    exit;
}

try {
    $pdo->beginTransaction();

    // Atualiza os dados principais do culto
    $stmtUpdate = $pdo->prepare("UPDATE cultos SET nome = ?, data_culto = ?, hora_culto = ? WHERE id = ?");
    $stmtUpdate->execute([$titulo, $data, $horario, $id]);

    // Busca fotos antigas vinculadas ao culto para limpeza caso sejam substituídas ou removidas
    $stmtFotosAntigas = $pdo->prepare("SELECT foto FROM repertorio WHERE culto_id = ? AND foto IS NOT NULL AND foto != ''");
    $stmtFotosAntigas->execute([$id]);
    $fotosAntigas = $stmtFotosAntigas->fetchAll(PDO::FETCH_COLUMN);

    // Recria o repertório na tabela repertorio
    $pdo->prepare("DELETE FROM repertorio WHERE culto_id = ?")->execute([$id]);

    $stmtRep = $pdo->prepare("INSERT INTO repertorio (culto_id, musica_id, tom, foto) VALUES (?, ?, ?, ?)");
    $fotosMantidas = [];

    foreach ($musicas as $idx => $item) {
        $musicaId = intval($item['musica_id'] ?? 0);
        $tom = trim($item['tom'] ?? '');
        $fotoAtual = trim($item['foto_atual'] ?? '');
        $fotoPath = $fotoAtual !== '' ? $fotoAtual : null;

        if ($musicaId > 0 && $tom !== '') {
            if (isset($_FILES['musicas']['name'][$idx]['foto'])) {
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
                    $fotoPath = $resultadoUpload['caminho'] ?? ('uploads/cifras/' . $resultadoUpload['arquivo']);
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
        if (!in_array($fotoAntiga, $fotosMantidas, true)) {
            apagarFotoCifra($fotoAntiga);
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
    $_SESSION['erro_form'] = $e->getMessage() ?: "Erro ao atualizar culto. Tente novamente.";
    header("Location: editar_culto.php?id={$id}");
    exit;
}
?>