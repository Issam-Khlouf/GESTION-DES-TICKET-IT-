const db = require('./config/db');

async function createTestNotification() {
    try {
        // Récupérer le premier utilisateur
        const [users] = await db.promise().query('SELECT id FROM utilisateurs LIMIT 1');
        
        if (users.length === 0) {
            console.error('Aucun utilisateur trouvé');
            process.exit(1);
        }

        const userId = users[0].id;

        // Créer une notification de test
        await db.promise().query(
            `INSERT INTO notifications (user_id, title, message, type, is_read) 
             VALUES (?, ?, ?, ?, ?)`,
            [userId, 'Notification de test', 'Ceci est une notification de test', 'test', false]
        );

        console.log('✅ Notification de test créée avec succès');
        process.exit(0);
    } catch (error) {
        console.error('❌ Erreur lors de la création de la notification:', error);
        process.exit(1);
    }
}

createTestNotification(); 