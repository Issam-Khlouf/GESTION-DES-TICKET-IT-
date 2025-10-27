const db = require('./config/db');
const WebSocket = require('ws');

async function testNotifications() {
    try {
        // 1. Récupérer un utilisateur de test
        console.log('1. Récupération d\'un utilisateur de test...');
        const [users] = await db.promise().query('SELECT id FROM utilisateurs LIMIT 1');
        if (users.length === 0) {
            throw new Error('Aucun utilisateur trouvé');
        }
        const userId = users[0].id;
        console.log('Utilisateur de test ID:', userId);

        // 2. Créer une notification de test
        console.log('\n2. Création d\'une notification de test...');
        const [result] = await db.promise().query(
            `INSERT INTO notifications (user_id, title, message, type, is_read) 
             VALUES (?, ?, ?, ?, ?)`,
            [userId, 'Test Notification', 'Ceci est une notification de test', 'test', false]
        );
        console.log('Notification créée avec ID:', result.insertId);

        // 3. Vérifier que la notification a été créée
        console.log('\n3. Vérification de la notification créée...');
        const [notification] = await db.promise().query(
            'SELECT * FROM notifications WHERE id = ?',
            [result.insertId]
        );
        console.log('Notification récupérée:', notification[0]);

        // 4. Vérifier les notifications de l'utilisateur
        console.log('\n4. Vérification des notifications de l\'utilisateur...');
        const [userNotifications] = await db.promise().query(
            'SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC',
            [userId]
        );
        console.log(`Nombre total de notifications pour l'utilisateur: ${userNotifications.length}`);

        // 5. Tester le WebSocket
        console.log('\n5. Test de la connexion WebSocket...');
        const ws = new WebSocket('ws://localhost:5003');
        
        ws.on('open', () => {
            console.log('WebSocket connecté');
            // Envoyer un message de test
            ws.send(JSON.stringify({ type: 'test', userId }));
        });

        ws.on('message', (data) => {
            console.log('Message WebSocket reçu:', data.toString());
        });

        ws.on('error', (error) => {
            console.error('Erreur WebSocket:', error);
        });

        // Attendre un peu pour les messages WebSocket
        await new Promise(resolve => setTimeout(resolve, 2000));

        // 6. Marquer la notification comme lue
        console.log('\n6. Marquage de la notification comme lue...');
        await db.promise().query(
            'UPDATE notifications SET is_read = TRUE WHERE id = ?',
            [result.insertId]
        );
        console.log('Notification marquée comme lue');

        // Fermer la connexion WebSocket
        ws.close();
        console.log('\nTest terminé avec succès!');
        process.exit(0);
    } catch (error) {
        console.error('Erreur lors du test:', error);
        process.exit(1);
    }
}

testNotifications(); 