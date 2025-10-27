const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const db = require('./config/db');
const fs = require('fs');
const path = require('path');
const http = require('http');
const WebSocket = require('ws');
const jwt = require('jsonwebtoken');
const websocketAuth = require('./middleware/websocket.auth');
const WebSocketController = require('./controllers/websocket.controller');
const multer = require('multer');

// 📦 Importation des routes
const authRoutes = require('./routes/auth.routes');
const crudCollaborateurRoutes = require('./routes/crudcollaborateur.routes');
const supportManagementRoutes = require('./routes/support.routes');
const ticketRoutes = require('./routes/tickets.routes');
const commentRoutes = require('./routes/comments.routes');
const notificationRoutes = require('./routes/notifications.routes');
const adminRoutes = require('./routes/admin.routes');

const app = express();
const server = http.createServer(app);

// Définir le port
const PORT = process.env.PORT || 5003;

// Middleware pour parser le JSON
app.use(express.json());

// Middleware pour parser les données de formulaire
app.use(express.urlencoded({ extended: true }));

// Middleware de logging pour déboguer les requêtes
app.use((req, res, next) => {
  console.log(`${req.method} ${req.path}`);
  next();
});

// Configuration CORS
app.use(cors());

// Middleware pour s'assurer que toutes les réponses sont en JSON
app.use((req, res, next) => {
  // Surcharger la méthode res.json pour s'assurer que toutes les réponses sont en JSON
  const originalJson = res.json;
  res.json = function(data) {
    res.setHeader('Content-Type', 'application/json');
    return originalJson.call(this, data);
  };
  next();
});

// Middleware pour gérer les erreurs multer
app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    return res.status(400).json({
      error: true,
      message: 'Erreur lors de l\'upload du fichier',
      details: err.message
    });
  }
  next(err);
});

// Middleware global pour gérer les erreurs
app.use((err, req, res, next) => {
  console.error('Erreur serveur:', err);
  
  // S'assurer que la réponse n'a pas déjà été envoyée
  if (res.headersSent) {
    return next(err);
  }

  // Envoyer une réponse JSON
  res.status(err.status || 500).json({
    error: true,
    message: err.message || 'Erreur serveur',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

// Configuration du serveur WebSocket
const wss = new WebSocket.Server({ 
  server,
  path: '/ws',
  verifyClient: websocketAuth
});

// Map pour stocker les connexions WebSocket par utilisateur
const connections = new Map();

wss.on('connection', (ws, req) => {
  console.log('Nouvelle connexion WebSocket établie');
  
  // Récupérer l'ID de l'utilisateur depuis la requête
  const userId = req.userId;
  
  if (!userId) {
    console.error('ID utilisateur manquant dans la connexion WebSocket');
    ws.close();
    return;
  }

  // Stocker la connexion
  connections.set(userId, ws);
  console.log(`Connexion WebSocket stockée pour l'utilisateur ${userId}`);

  // Envoyer les notifications non lues
  sendUnreadNotifications(userId, ws);

  // Gérer la déconnexion
  ws.on('close', () => {
    console.log(`Connexion WebSocket fermée pour l'utilisateur ${userId}`);
    connections.delete(userId);
  });
});

// Fonction pour envoyer les notifications non lues
async function sendUnreadNotifications(userId, ws) {
  try {
    const [notifications] = await db.promise().query(
      'SELECT * FROM notifications WHERE user_id = ? AND is_read = FALSE ORDER BY created_at DESC',
      [userId]
    );
    
    if (ws.readyState === WebSocket.OPEN) {
      console.log(`Envoi de ${notifications.length} notifications non lues à l'utilisateur ${userId}`);
      ws.send(JSON.stringify({
        type: 'init',
        notifications: notifications
      }));
    }
  } catch (error) {
    console.error('Erreur lors de l\'envoi des notifications:', error);
  }
}

// Fonction pour envoyer une notification à un utilisateur spécifique
function sendNotificationToUser(userId, notification) {
  const ws = connections.get(userId);
  if (ws && ws.readyState === WebSocket.OPEN) {
    console.log(`Envoi d'une notification à l'utilisateur ${userId}:`, notification);
    ws.send(JSON.stringify(notification));
  }
}

// Ajouter la fonction sendNotificationToUser à l'objet req
app.use((req, res, next) => {
  req.sendNotificationToUser = sendNotificationToUser;
  next();
});

// 🧠 Middleware JSON
app.use(express.json());

// Routes API
app.use('/api/auth', authRoutes);
app.use('/api/collaborateurs', crudCollaborateurRoutes);
app.use('/api/support', supportManagementRoutes);
app.use('/api/tickets', ticketRoutes);
app.use('/api/comments', commentRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/admin', adminRoutes);

// 📂 Fichiers statiques accessibles via /uploads
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Middleware pour gérer les routes non trouvées - DOIT ÊTRE APRÈS TOUTES LES ROUTES
app.use((req, res) => {
  console.log('Route non trouvée:', req.path);
  res.status(404).json({
    error: true,
    message: 'Route non trouvée',
    path: req.path
  });
});

// 👮‍♂️ Création de l'admin par défaut s'il n'existe pas
const createAdmin = async () => {
  const checkSql = `SELECT * FROM utilisateurs WHERE role = 'admin' LIMIT 1`;

  db.query(checkSql, async (err, result) => {
    if (err) {
      console.error('❌ Erreur vérification admin :', err);
      return;
    }

    if (result.length === 0) {
      const hashedPassword = await bcrypt.hash('admin123', 10);
      const insertSql = `
        INSERT INTO utilisateurs (firstName, lastName, email, password, department, role)
        VALUES (?, ?, ?, ?, ?, ?)
      `;

      db.query(
        insertSql,
        ['Admin', 'Principal', 'admin@example.com', hashedPassword, 'Direction', 'admin'],
        (err) => {
          if (err) {
            console.error('❌ Erreur création admin :', err);
          } else {
            console.log('✅ Admin par défaut créé');
          }
        }
      );
    } else {
      console.log('✅ Admin déjà présent');
    }
  });
};

createAdmin();

// 🚀 Démarrage du serveur
server.listen(PORT, () => {
  console.log(`✅ Serveur démarré sur le port ${PORT}`);
});
