const db = require('../config/db');

// Créer une nouvelle notification
exports.createNotification = async (req, res) => {
    console.log('Création d\'une nouvelle notification:', req.body);
    const { user_id, title, message, type, reference_id } = req.body;

    try {
        // Vérifier si l'utilisateur existe
        const [userRows] = await db.promise().query(
            'SELECT id FROM utilisateurs WHERE id = ?',
            [user_id]
        );

        if (userRows.length === 0) {
            console.log('Utilisateur non trouvé:', user_id);
            if (res) {
                return res.status(404).json({ error: "Utilisateur non trouvé" });
            }
            return null;
        }

        // Insérer la notification
        const [result] = await db.promise().query(
            `INSERT INTO notifications 
            (user_id, title, message, type, reference_id, created_at) 
            VALUES (?, ?, ?, ?, ?, NOW())`,
            [user_id, title, message, type, reference_id]
        );

        console.log('Notification créée avec l\'ID:', result.insertId);

        // Récupérer la notification créée
        const [notification] = await db.promise().query(
            'SELECT * FROM notifications WHERE id = ?',
            [result.insertId]
        );

        // Envoyer la notification via WebSocket
        if (req.sendNotificationToUser) {
            req.sendNotificationToUser(user_id, notification[0]);
        }

        if (res) {
            res.status(201).json(notification[0]);
        }
        return notification[0];
    } catch (error) {
        console.error('Erreur lors de la création de la notification:', error);
        if (res) {
            res.status(500).json({ error: "Erreur lors de la création de la notification" });
        }
        return null;
    }
};

// Récupérer les notifications d'un utilisateur
exports.getUserNotifications = async (req, res) => {
    const { userId } = req.params;
    console.log('Récupération des notifications pour l\'utilisateur:', userId);

    try {
        // Récupérer toutes les notifications de l'utilisateur
        const [notifications] = await db.promise().query(
            `SELECT * FROM notifications 
            WHERE user_id = ? 
            ORDER BY created_at DESC`,
            [userId]
        );

        // Compter les notifications non lues
        const [unreadCount] = await db.promise().query(
            'SELECT COUNT(*) as count FROM notifications WHERE user_id = ? AND is_read = FALSE',
            [userId]
        );

        console.log(`${notifications.length} notifications trouvées, ${unreadCount[0].count} non lues`);

        res.json({
            notifications,
            unreadCount: unreadCount[0].count
        });
    } catch (error) {
        console.error('Erreur lors de la récupération des notifications:', error);
        res.status(500).json({ error: "Erreur lors de la récupération des notifications" });
    }
};

// Marquer une notification comme lue
exports.markAsRead = async (req, res) => {
    const { notificationId } = req.params;
    const userId = req.user.id;

    try {
        await db.promise().query(
            'UPDATE notifications SET is_read = TRUE WHERE id = ? AND user_id = ?',
            [notificationId, userId]
        );

        res.json({ message: 'Notification marquée comme lue' });
    } catch (error) {
        console.error('Erreur lors de la mise à jour de la notification:', error);
        res.status(500).json({ error: "Erreur lors de la mise à jour de la notification" });
    }
};

// Marquer toutes les notifications d'un utilisateur comme lues
exports.markAllAsRead = async (req, res) => {
    const { userId } = req.params;
    console.log('Marquage de toutes les notifications comme lues pour l\'utilisateur:', userId);

    try {
        await db.promise().query(
            'UPDATE notifications SET is_read = TRUE WHERE user_id = ?',
            [userId]
        );

        console.log('Toutes les notifications ont été marquées comme lues');
        res.json({ message: "Toutes les notifications ont été marquées comme lues" });
    } catch (error) {
        console.error('Erreur lors de la mise à jour des notifications:', error);
        res.status(500).json({ error: "Erreur lors de la mise à jour des notifications" });
    }
};

// Supprimer une notification
exports.deleteNotification = async (req, res) => {
    const { notificationId } = req.params;
    const { user_id } = req.body;

    try {
        // Vérifier que la notification appartient à l'utilisateur
        const [notification] = await db.promise().query(
            'SELECT * FROM notifications WHERE id = ? AND user_id = ?',
            [notificationId, user_id]
        );

        if (notification.length === 0) {
            return res.status(404).json({ error: "Notification non trouvée ou non autorisée" });
        }

        // Supprimer la notification
        await db.promise().query(
            'DELETE FROM notifications WHERE id = ?',
            [notificationId]
        );

        res.json({ message: "Notification supprimée avec succès" });
    } catch (error) {
        console.error('Erreur lors de la suppression de la notification:', error);
        res.status(500).json({ error: "Erreur lors de la suppression de la notification" });
    }
};

// Créer une notification pour un nouveau ticket
exports.createTicketNotification = async (ticketId, userId, title, createdBy) => {
    try {
        console.log('Création d\'une notification de ticket:', { ticketId, userId, title });
        const message = `Un nouveau ticket a été créé : ${title}`;
        
        const [result] = await db.promise().query(
            `INSERT INTO notifications 
            (user_id, title, message, type, reference_id) 
            VALUES (?, ?, ?, ?, ?)`,
            [userId, "Nouveau ticket", message, "ticket_created", ticketId]
        );

        console.log('Notification de ticket créée avec l\'ID:', result.insertId);
        return result.insertId;
    } catch (error) {
        console.error('Erreur lors de la création de la notification de ticket:', error);
        return null;
    }
};

// Créer une notification pour un nouveau commentaire
exports.createCommentNotification = async (ticketId, userId, commentContent) => {
    try {
        console.log('Création d\'une notification de commentaire:', { ticketId, userId });
        const message = `Nouveau commentaire sur votre ticket : ${commentContent.substring(0, 50)}...`;
        
        const [result] = await db.promise().query(
            `INSERT INTO notifications 
            (user_id, title, message, type, reference_id) 
            VALUES (?, ?, ?, ?, ?)`,
            [userId, "Nouveau commentaire", message, "comment_added", ticketId]
        );

        console.log('Notification de commentaire créée avec l\'ID:', result.insertId);
        return result.insertId;
    } catch (error) {
        console.error('Erreur lors de la création de la notification de commentaire:', error);
        return null;
    }
};

// Récupérer les notifications non lues d'un utilisateur
exports.getUnreadNotifications = async (req, res) => {
    const userId = req.user.id;

    try {
        const [notifications] = await db.promise().query(
            'SELECT * FROM notifications WHERE user_id = ? AND is_read = FALSE ORDER BY created_at DESC',
            [userId]
        );

        res.json(notifications);
    } catch (error) {
        console.error('Erreur lors de la récupération des notifications:', error);
        res.status(500).json({ error: "Erreur lors de la récupération des notifications" });
    }
};

// Récupérer toutes les notifications d'un utilisateur
exports.getAllNotifications = async (req, res) => {
    const userId = req.user.id;

    try {
        const [notifications] = await db.promise().query(
            'SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC',
            [userId]
        );

        res.json(notifications);
    } catch (error) {
        console.error('Erreur lors de la récupération des notifications:', error);
        res.status(500).json({ error: "Erreur lors de la récupération des notifications" });
    }
}; 