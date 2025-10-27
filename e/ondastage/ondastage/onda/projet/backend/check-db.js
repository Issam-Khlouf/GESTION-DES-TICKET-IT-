const db = require('./config/db');

async function checkAndCreateTables() {
    try {
        // Vérifier si la table comments existe
        const [tables] = await db.promise().query(`
            SELECT TABLE_NAME 
            FROM information_schema.TABLES 
            WHERE TABLE_SCHEMA = 'gestion_users' 
            AND TABLE_NAME = 'comments'
        `);

        if (tables.length === 0) {
            console.log('❌ Table comments non trouvée, création en cours...');

            // Créer la table comments
            await db.promise().query(`
                CREATE TABLE IF NOT EXISTS comments (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    ticket_id INT NOT NULL,
                    user_id INT NOT NULL,
                    content TEXT NOT NULL,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    FOREIGN KEY (ticket_id) REFERENCES tickets(id) ON DELETE CASCADE,
                    FOREIGN KEY (user_id) REFERENCES utilisateurs(id) ON DELETE CASCADE
                ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci
            `);

            console.log('✅ Table comments créée avec succès');
        } else {
            console.log('✅ Table comments existe déjà');
        }

        process.exit(0);
    } catch (error) {
        console.error('❌ Erreur lors de la vérification/création des tables:', error);
        process.exit(1);
    }
}

checkAndCreateTables(); 