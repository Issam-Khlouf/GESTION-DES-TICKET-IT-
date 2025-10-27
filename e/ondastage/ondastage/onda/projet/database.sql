-- Suppression des tables si elles existent déjà
DROP TABLE IF EXISTS ticket_attachments;
DROP TABLE IF EXISTS ticket_comments;
DROP TABLE IF EXISTS tickets;
DROP TABLE IF EXISTS users;
DROP TABLE IF EXISTS departments;
DROP TABLE IF EXISTS roles;
DROP TABLE IF EXISTS notifications;

-- Table des rôles
CREATE TABLE roles (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(50) NOT NULL UNIQUE,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table des départements
CREATE TABLE departments (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table des utilisateurs
CREATE TABLE users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role_id INT NOT NULL,
    department_id INT NOT NULL,
    status ENUM('active', 'inactive') DEFAULT 'active',
    tickets_resolved INT DEFAULT 0,
    rating DECIMAL(3,2) DEFAULT 0.00,
    is_leader BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (role_id) REFERENCES roles(id),
    FOREIGN KEY (department_id) REFERENCES departments(id)
);

-- Table des tickets
CREATE TABLE tickets (
    id INT PRIMARY KEY AUTO_INCREMENT,
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    status ENUM('ouvert', 'en_cours', 'resolu', 'ferme') DEFAULT 'ouvert',
    priority ENUM('low', 'medium', 'high') DEFAULT 'medium',
    category VARCHAR(50) NOT NULL,
    created_by INT NOT NULL,
    assigned_to INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    resolved_at TIMESTAMP NULL,
    FOREIGN KEY (created_by) REFERENCES users(id),
    FOREIGN KEY (assigned_to) REFERENCES users(id)
);

-- Table des commentaires de tickets
CREATE TABLE ticket_comments (
    id INT PRIMARY KEY AUTO_INCREMENT,
    ticket_id INT NOT NULL,
    user_id INT NOT NULL,
    content TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (ticket_id) REFERENCES tickets(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Table des pièces jointes de tickets
CREATE TABLE ticket_attachments (
    id INT PRIMARY KEY AUTO_INCREMENT,
    ticket_id INT NOT NULL,
    comment_id INT,
    file_name VARCHAR(255) NOT NULL,
    file_path VARCHAR(255) NOT NULL,
    file_type VARCHAR(100) NOT NULL,
    file_size INT NOT NULL,
    uploaded_by INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (ticket_id) REFERENCES tickets(id) ON DELETE CASCADE,
    FOREIGN KEY (comment_id) REFERENCES ticket_comments(id) ON DELETE CASCADE,
    FOREIGN KEY (uploaded_by) REFERENCES users(id)
);

-- Table des notifications
CREATE TABLE notifications (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    title VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,
    type ENUM('ticket_update', 'assignment', 'mention', 'system') NOT NULL,
    reference_id INT,  -- ID du ticket ou commentaire concerné
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Insertion des données de base
INSERT INTO roles (name, description) VALUES
('admin', 'Administrateur système'),
('support', 'Agent du support technique'),
('collaborateur', 'Utilisateur standard');

INSERT INTO departments (name, description) VALUES
('DSI', 'Direction des Systèmes d''Information'),
('RH', 'Ressources Humaines'),
('Finance', 'Département Finance'),
('Marketing', 'Département Marketing');

-- Index pour optimiser les performances
CREATE INDEX idx_tickets_status ON tickets(status);
CREATE INDEX idx_tickets_priority ON tickets(priority);
CREATE INDEX idx_tickets_assigned_to ON tickets(assigned_to);
CREATE INDEX idx_notifications_user_unread ON notifications(user_id, is_read);
CREATE INDEX idx_ticket_comments_ticket ON ticket_comments(ticket_id);
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role_id);
CREATE INDEX idx_users_department ON users(department_id);

-- Triggers pour la mise à jour automatique
DELIMITER //

-- Trigger pour mettre à jour le nombre de tickets résolus
CREATE TRIGGER after_ticket_resolved
AFTER UPDATE ON tickets
FOR EACH ROW
BEGIN
    IF NEW.status = 'resolu' AND OLD.status != 'resolu' THEN
        UPDATE users 
        SET tickets_resolved = tickets_resolved + 1
        WHERE id = NEW.assigned_to;
    END IF;
END//

-- Trigger pour créer une notification lors de l'assignation d'un ticket
CREATE TRIGGER after_ticket_assigned
AFTER UPDATE ON tickets
FOR EACH ROW
BEGIN
    IF NEW.assigned_to IS NOT NULL AND NEW.assigned_to != OLD.assigned_to THEN
        INSERT INTO notifications (user_id, title, content, type, reference_id)
        VALUES (
            NEW.assigned_to,
            'Nouveau ticket assigné',
            CONCAT('Vous avez été assigné au ticket #', NEW.id),
            'assignment',
            NEW.id
        );
    END IF;
END//

-- Trigger pour créer une notification lors d'un nouveau commentaire
CREATE TRIGGER after_comment_created
AFTER INSERT ON ticket_comments
FOR EACH ROW
BEGIN
    DECLARE ticket_creator INT;
    DECLARE ticket_assignee INT;
    
    SELECT created_by, assigned_to 
    INTO ticket_creator, ticket_assignee
    FROM tickets 
    WHERE id = NEW.ticket_id;
    
    -- Notifier le créateur du ticket
    IF ticket_creator != NEW.user_id THEN
        INSERT INTO notifications (user_id, title, content, type, reference_id)
        VALUES (
            ticket_creator,
            'Nouveau commentaire',
            CONCAT('Nouveau commentaire sur le ticket #', NEW.ticket_id),
            'ticket_update',
            NEW.ticket_id
        );
    END IF;
    
    -- Notifier l'assigné si différent
    IF ticket_assignee IS NOT NULL AND ticket_assignee != NEW.user_id AND ticket_assignee != ticket_creator THEN
        INSERT INTO notifications (user_id, title, content, type, reference_id)
        VALUES (
            ticket_assignee,
            'Nouveau commentaire',
            CONCAT('Nouveau commentaire sur le ticket #', NEW.ticket_id),
            'ticket_update',
            NEW.ticket_id
        );
    END IF;
END//

DELIMITER ; 