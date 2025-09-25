-- ConectLove Database Schema
-- Execute este script no seu MySQL/RDS para criar as tabelas necessárias

CREATE DATABASE IF NOT EXISTS conectlove;
USE conectlove;

-- Tabela de usuários
CREATE TABLE IF NOT EXISTS users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    password_hash VARCHAR(255),
    age INT,
    gender ENUM('Masculino', 'Feminino', 'Outro') NOT NULL,
    seeking JSON, -- Array de gêneros que busca: ["Masculino", "Feminino"] ou ["Ambos"]
    bio TEXT,
    location VARCHAR(100),
    photos JSON, -- Array de URLs das fotos
    interests JSON, -- Array de interesses
    is_verified BOOLEAN DEFAULT FALSE,
    plan ENUM('Free', 'Premium', 'Diamante') DEFAULT 'Free',
    likes_today INT DEFAULT 0,
    last_like_date DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_email (email),
    INDEX idx_gender (gender),
    INDEX idx_plan (plan)
);

-- Tabela de perfis (pode ser separada da users para flexibilidade)
CREATE TABLE IF NOT EXISTS profiles (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    name VARCHAR(100) NOT NULL,
    age INT,
    bio TEXT,
    photos JSON,
    interests JSON,
    gender ENUM('Masculino', 'Feminino', 'Outro') NOT NULL,
    seeking JSON,
    location VARCHAR(100),
    is_verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id),
    INDEX idx_gender (gender)
);

-- Tabela de likes/passes
CREATE TABLE IF NOT EXISTS likes (
    id INT PRIMARY KEY AUTO_INCREMENT,
    liker_user_id INT NOT NULL,
    liked_user_id INT NOT NULL,
    action ENUM('like', 'pass') NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (liker_user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (liked_user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY unique_like (liker_user_id, liked_user_id),
    INDEX idx_liker (liker_user_id),
    INDEX idx_liked (liked_user_id),
    INDEX idx_action (action)
);

-- Tabela de matches
CREATE TABLE IF NOT EXISTS matches (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user1_id INT NOT NULL,
    user2_id INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user1_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (user2_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY unique_match (user1_id, user2_id),
    INDEX idx_user1 (user1_id),
    INDEX idx_user2 (user2_id)
);

-- Tabela de mensagens
CREATE TABLE IF NOT EXISTS messages (
    id INT PRIMARY KEY AUTO_INCREMENT,
    match_id INT NOT NULL,
    sender_id INT NOT NULL,
    content TEXT NOT NULL,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (match_id) REFERENCES matches(id) ON DELETE CASCADE,
    FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_match (match_id),
    INDEX idx_sender (sender_id),
    INDEX idx_created (created_at)
);

-- Inserir alguns usuários de exemplo
INSERT INTO users (name, email, age, gender, seeking, bio, location, photos, interests, plan) VALUES
('Ana Silva', 'ana@example.com', 25, 'Feminino', '["Masculino"]', 'Apaixonada por viagens e boa comida. Buscando conexões reais.', 'São Paulo', '["https://i.pravatar.cc/400?u=ana"]', '["Viagem", "Cozinhar", "Filmes"]', 'Free'),
('Carlos Santos', 'carlos@example.com', 28, 'Masculino', '["Feminino"]', 'Amante de livros e café. Vamos conversar sobre o universo?', 'Rio de Janeiro', '["https://i.pravatar.cc/400?u=carlos"]', '["Livros", "Música", "Arte"]', 'Premium'),
('Maria Oliveira', 'maria@example.com', 23, 'Feminino', '["Masculino", "Feminino"]', 'Aventureira e fã de esportes. Procuro alguém para compartilhar risadas.', 'Belo Horizonte', '["https://i.pravatar.cc/400?u=maria"]', '["Esportes", "Games", "Música"]', 'Free'),
('João Costa', 'joao@example.com', 30, 'Masculino', '["Feminino"]', 'Gamer e cinéfilo. Match perfeito para maratonas noturnas.', 'Porto Alegre', '["https://i.pravatar.cc/400?u=joao"]', '["Games", "Filmes", "Tecnologia"]', 'Diamante'),
('Sofia Lima', 'sofia@example.com', 26, 'Feminino', '["Masculino"]', 'Artista de coração. Música e criatividade são minha vibe.', 'Salvador', '["https://i.pravatar.cc/400?u=sofia"]', '["Arte", "Música", "Dança"]', 'Premium');

-- Criar perfis correspondentes
INSERT INTO profiles (user_id, name, age, bio, photos, interests, gender, seeking, location, is_verified)
SELECT id, name, age, bio, photos, interests, gender, seeking, location, TRUE
FROM users;

-- Procedure para criar like e verificar match
DELIMITER //
CREATE PROCEDURE sp_create_like(
    IN p_liker_user_id INT,
    IN p_liked_user_id INT,
    IN p_action VARCHAR(10)
)
BEGIN
    DECLARE v_match_exists INT DEFAULT 0;
    DECLARE v_match_id INT DEFAULT NULL;
    
    -- Inserir like/pass
    INSERT INTO likes (liker_user_id, liked_user_id, action, created_at)
    VALUES (p_liker_user_id, p_liked_user_id, p_action, NOW());
    
    -- Se for like, verificar se há match
    IF p_action = 'like' THEN
        SELECT COUNT(*) INTO v_match_exists
        FROM likes
        WHERE liker_user_id = p_liked_user_id 
        AND liked_user_id = p_liker_user_id 
        AND action = 'like';
        
        -- Se há match, criar na tabela matches
        IF v_match_exists > 0 THEN
            INSERT INTO matches (user1_id, user2_id, created_at)
            VALUES (LEAST(p_liker_user_id, p_liked_user_id), GREATEST(p_liker_user_id, p_liked_user_id), NOW());
            
            SET v_match_id = LAST_INSERT_ID();
        END IF;
    END IF;
    
    -- Retornar resultado
    SELECT 
        LAST_INSERT_ID() as like_id,
        v_match_exists > 0 as matched,
        v_match_id as match_id,
        p_action as action;
END //
DELIMITER ;

-- Views úteis
CREATE VIEW v_user_matches AS
SELECT 
    m.id as match_id,
    m.user1_id,
    m.user2_id,
    u1.name as user1_name,
    u2.name as user2_name,
    m.created_at
FROM matches m
JOIN users u1 ON m.user1_id = u1.id
JOIN users u2 ON m.user2_id = u2.id;

CREATE VIEW v_recent_messages AS
SELECT 
    m.id as message_id,
    m.match_id,
    m.sender_id,
    u.name as sender_name,
    m.content,
    m.created_at,
    mat.user1_id,
    mat.user2_id
FROM messages m
JOIN users u ON m.sender_id = u.id
JOIN matches mat ON m.match_id = mat.id
ORDER BY m.created_at DESC;

-- Índices adicionais para performance
CREATE INDEX idx_likes_created ON likes(created_at);
CREATE INDEX idx_matches_created ON matches(created_at);
CREATE INDEX idx_messages_match_created ON messages(match_id, created_at);

-- Comentários das tabelas
ALTER TABLE users COMMENT = 'Tabela principal de usuários do ConectLove';
ALTER TABLE profiles COMMENT = 'Perfis detalhados dos usuários';
ALTER TABLE likes COMMENT = 'Likes e passes entre usuários';
ALTER TABLE matches COMMENT = 'Matches (likes mútuos)';
ALTER TABLE messages COMMENT = 'Mensagens entre usuários que deram match';
