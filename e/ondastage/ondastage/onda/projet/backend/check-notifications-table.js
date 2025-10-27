const db = require('./config/db');

async function checkAndCreateNotificationsTable() {
    try {
        // Vérifier si la table notifications existe
        const [tables] = await db.promise().query(`
            SELECT TABLE_NAME 
            FROM information_schema.TABLES 
            WHERE TABLE_SCHEMA = 'gestion_users' 
            AND TABLE_NAME = 'notifications'
        `);

        if (tables.length === 0) {
            console.log('❌ Table notifications non trouvée, création en cours...');

            // Créer la table notifications
            await db.promise().query(`
                CREATE TABLE IF NOT EXISTS notifications (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    user_id INT NOT NULL,
                    title VARCHAR(255) NOT NULL,
                    message TEXT NOT NULL,
                    type VARCHAR(50) NOT NULL,
                    reference_id INT,
                    is_read BOOLEAN DEFAULT FALSE,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    FOREIGN KEY (user_id) REFERENCES utilisateurs(id) ON DELETE CASCADE
                ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci
            `);

            console.log('✅ Table notifications créée avec succès');
        } else {
            console.log('✅ Table notifications existe déjà');
        }

        process.exit(0);
    } catch (error) {
        console.error('❌ Erreur lors de la vérification/création de la table notifications:', error);
        process.exit(1);
    }
}

checkAndCreateNotificationsTable(); 