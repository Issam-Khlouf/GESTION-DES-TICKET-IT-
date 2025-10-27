const express = require('express');
const router = express.Router();
const notificationsController = require('../controllers/notifications.controller');
const authMiddleware = require('../middleware/auth.middleware');

// Appliquer le middleware d'authentification à toutes les routes
router.use(authMiddleware);

// Créer une nouvelle notification
router.post('/', notificationsController.createNotification);

// Récupérer les notifications d'un utilisateur
router.get('/user/:userId', notificationsController.getUserNotifications);

// Marquer une notification comme lue
router.put('/:notificationId/read', notificationsController.markAsRead);

// Marquer toutes les notifications d'un utilisateur comme lues
router.put('/user/:userId/read-all', notificationsController.markAllAsRead);

// Supprimer une notification
router.delete('/:notificationId', notificationsController.deleteNotification);

module.exports = router; 