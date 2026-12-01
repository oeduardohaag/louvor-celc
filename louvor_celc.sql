CREATE TABLE membros (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    senha VARCHAR(255) NOT NULL,
    funcao VARCHAR(20) NOT NULL,
    lider TINYINT(1) NOT NULL DEFAULT 0,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE cultos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    data_culto DATE NOT NULL,
    hora_culto TIME NOT NULL
);

CREATE TABLE musicas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(255) NOT NULL,
    versao VARCHAR(100) NOT NULL
);

CREATE TABLE repertorio (
    id INT AUTO_INCREMENT PRIMARY KEY,
    culto_id INT NOT NULL,
    musica_id INT NOT NULL,
    tom VARCHAR(5) NOT NULL,
    foto VARCHAR(255) DEFAULT NULL,
    FOREIGN KEY (culto_id) REFERENCES cultos(id) ON DELETE CASCADE,
    FOREIGN KEY (musica_id) REFERENCES musicas(id) ON DELETE CASCADE
);

CREATE TABLE culto_membros (
    culto_id INT NOT NULL,
    membro_id INT NOT NULL,
    PRIMARY KEY (culto_id, membro_id),
    FOREIGN KEY (culto_id) REFERENCES cultos(id) ON DELETE CASCADE,
    FOREIGN KEY (membro_id) REFERENCES membros(id) ON DELETE CASCADE
);

INSERT INTO membros (nome, email, senha, funcao, lider)
VALUES (
    'Eduardo Haag',
    'eduardohaag@gmail.com',
    '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',
    'Baixo  ',
    1
);