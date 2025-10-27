const db = require('./config/db');

async function checkNotifications() {
    try {
        // Vérifier la structure de la table
        console.log('1. Vérification de la structure de la table notifications...');
        const [tableInfo] = await db.promise().query('DESCRIBE notifications');
        console.log('Structure de la table:', tableInfo);

        // Compter le nombre total de notifications
        console.log('\n2. Comptage des notifications...');
        const [count] = await db.promise().query('SELECT COUNT(*) as total FROM notifications');
        console.log('Nombre total de notifications:', count[0].total);

        // Récupérer les dernières notifications
        console.log('\n3. Dernières notifications créées:');
        const [notifications] = await db.promise().query(
            'SELECT * FROM notifications ORDER BY created_at DESC LIMIT 5'
        );
        console.log(notifications);

        process.exit(0);
    } catch (error) {
        console.error('Erreur lors de la vérification des notifications:', error);
        process.exit(1);
    }
}

checkNotifications(); 