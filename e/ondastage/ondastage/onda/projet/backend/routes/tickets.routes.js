const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const db = require('../config/db');
const ticketsController = require('../controllers/tickets.controller');
const notificationsController = require('../controllers/notifications.controller');
const authMiddleware = require('../middleware/auth.middleware');

// Configuration Multer pour l'upload des fichiers
const storage = multer.diskStorage({
  destination: function(req, file, cb) {
    cb(null, path.join(__dirname, '../uploads/'));
  },
  filename: function(req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = [
    'image/jpeg',
    'image/png',
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ];
  
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Type de fichier non supporté'), false);
  }
};

const upload = multer({ 
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB max
  }
});

// Middleware pour gérer les erreurs multer
const handleMulterError = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        error: true,
        message: 'Le fichier est trop volumineux. Taille maximale: 5MB'
      });
    }
    return res.status(400).json({
      error: true,
      message: 'Erreur lors de l\'upload du fichier',
      details: err.message
    });
  } else if (err) {
    return res.status(400).json({
      error: true,
      message: err.message || 'Erreur lors de l\'upload du fichier'
    });
  }
  next();
};

// Appliquer le middleware d'authentification à toutes les routes
router.use(authMiddleware);

// Route pour récupérer les pièces jointes d'un ticket (doit être avant les routes dynamiques)
router.get('/:ticketId/attachments', async (req, res) => {
  const { ticketId } = req.params;
  const [rows] = await db.promise().query(
    'SELECT * FROM attachments WHERE ticket_id = ?',
    [ticketId]
  );
  res.json(rows);
});

/** ✅ Créer un ticket (avec ou sans fichiers) */
router.post('/', upload.array('files'), handleMulterError, async (req, res) => {
  try {
    const { title, description, priority, created_by } = req.body;

    if (!title || !description || !priority || !created_by) {
      return res.status(400).json({
        error: true,
        message: "Champs requis manquants"
      });
    }

    // Insérer le ticket
    const insertTicket = `
      INSERT INTO tickets (title, description, priority, status, created_by, created_at, updated_at)
      VALUES (?, ?, ?, 'ouvert', ?, NOW(), NOW())
    `;

    db.query(insertTicket, [title, description, priority, created_by], async (err, result) => {
      if (err) {
        console.error("Erreur création ticket:", err);
        return res.status(500).json({ error: "Erreur lors de la création du ticket" });
      }

      const ticketId = result.insertId;

      try {
        // Notifier le créateur du ticket
        await notificationsController.createNotification({
          body: {
            user_id: created_by,
            title: "Nouveau ticket créé",
            message: `Votre ticket "${title}" a été créé avec succès`,
            type: "ticket_created",
            reference_id: ticketId
          },
          sendNotificationToUser: req.sendNotificationToUser
        }, { status: () => {}, json: () => {} });

        // Notifier tous les agents support
        const [supportUsers] = await db.promise().query("SELECT id FROM utilisateurs WHERE role = 'support'");
        for (const agent of supportUsers) {
          await notificationsController.createNotification({
            body: {
              user_id: agent.id,
              title: "Nouveau ticket à traiter",
              message: `Un nouveau ticket "${title}" a été créé`,
              type: "ticket_created",
              reference_id: ticketId
            },
            sendNotificationToUser: req.sendNotificationToUser
          }, { status: () => {}, json: () => {} });
        }
      } catch (notifError) {
        console.error("Erreur lors de la création des notifications:", notifError);
      }

      // Si des fichiers ont été uploadés
      if (req.files && req.files.length > 0) {
        const insertFiles = `
          INSERT INTO attachments (ticket_id, file_name, file_path, uploaded_by, created_at)
          VALUES ?
        `;
        
        const filesData = req.files.map(file => [
          ticketId,
          file.originalname,
          file.filename, // Utiliser le nom de fichier généré
          created_by,
          new Date()
        ]);

        db.query(insertFiles, [filesData], (err) => {
          if (err) {
            console.error("Erreur enregistrement fichiers:", err);
            return res.status(500).json({ error: "Erreur lors de l'enregistrement des fichiers" });
          }

          // Récupérer les détails du ticket avec les pièces jointes
          const getTicketDetails = `
            SELECT t.*, a.id as attachment_id, a.file_name, a.file_path
            FROM tickets t
            LEFT JOIN attachments a ON t.id = a.ticket_id
            WHERE t.id = ?
          `;

          db.query(getTicketDetails, [ticketId], (err, results) => {
            if (err) {
              return res.status(500).json({ error: "Erreur lors de la récupération des détails" });
            }

            const ticket = {
              ...results[0],
              attachments: results.map(row => ({
                id: row.attachment_id,
                file_name: row.file_name,
                file_path: row.file_path
              })).filter(att => att.id)
            };

            res.status(201).json(ticket);
          });
        });
      } else {
        res.status(201).json({ 
          message: "Ticket créé", 
          ticketId,
          attachments: [] 
        });
      }
    });
  } catch (error) {
    console.error("Erreur:", error);
    res.status(500).json({
      error: true,
      message: "Erreur serveur",
      details: error.message
    });
  }
});

/** ✅ Récupérer tous les tickets */
router.get('/', (req, res) => {
  const { userId, status, priority, search, startDate, endDate } = req.query;
  console.log('Filtres reçus:', req.query);

  let sql = `
    SELECT t.*, 
           u.firstName as creator_firstName, 
           u.lastName as creator_lastName,
           a.firstName as assigned_firstName,
           a.lastName as assigned_lastName
    FROM tickets t
    LEFT JOIN utilisateurs u ON t.created_by = u.id
    LEFT JOIN utilisateurs a ON t.assigned_to = a.id
    WHERE 1=1
  `;

  const params = [];

  if (userId) {
    sql += ` AND t.created_by = ?`;
    params.push(userId);
  }
  if (status) {
    sql += ` AND t.status = ?`;
    params.push(status);
  }
  if (priority) {
    sql += ` AND t.priority = ?`;
    params.push(priority);
  }
  if (search) {
    sql += ` AND (t.title LIKE ? OR t.description LIKE ?)`;
    params.push(`%${search}%`, `%${search}%`);
  }
  if (startDate && endDate) {
    sql += ` AND DATE(t.created_at) BETWEEN ? AND ?`;
    params.push(startDate, endDate);
  }

  sql += ` ORDER BY t.created_at DESC`;

  db.query(sql, params, (err, results) => {
    if (err) {
      console.error("Erreur récupération des tickets:", err);
      return res.status(500).json({ error: "Erreur serveur" });
    }
    res.json(results);
  });
});

/** ✅ Récupérer les détails d'un ticket (avec commentaires + fichiers) */
router.get('/:id', (req, res) => {
  const ticketId = req.params.id;

  const ticketQuery = `
    SELECT t.*, 
           u.firstName as creator_firstName, 
           u.lastName as creator_lastName,
           a.firstName as assigned_firstName,
           a.lastName as assigned_lastName
    FROM tickets t
    LEFT JOIN utilisateurs u ON t.created_by = u.id
    LEFT JOIN utilisateurs a ON t.assigned_to = a.id
    WHERE t.id = ?
  `;

  const commentsQuery = `
    SELECT c.*, u.firstName, u.lastName, u.role
    FROM comments c
    JOIN utilisateurs u ON c.user_id = u.id
    WHERE c.ticket_id = ?
    ORDER BY c.created_at ASC
  `;

  const attachmentsQuery = `
    SELECT id, file_name, file_path, created_at
    FROM attachments 
    WHERE ticket_id = ?
  `;

  // Récupérer les informations du ticket
  db.query(ticketQuery, [ticketId], (err, ticketResults) => {
    if (err) {
      console.error("Erreur récupération ticket:", err);
      return res.status(500).json({ error: "Erreur serveur" });
    }

    if (ticketResults.length === 0) {
      return res.status(404).json({ error: "Ticket non trouvé" });
    }

    const ticket = ticketResults[0];

    // Récupérer les commentaires
    db.query(commentsQuery, [ticketId], (err, comments) => {
      if (err) {
        console.error("Erreur récupération commentaires:", err);
        return res.status(500).json({ error: "Erreur serveur" });
      }

      // Récupérer les pièces jointes
      db.query(attachmentsQuery, [ticketId], (err, attachments) => {
        if (err) {
          console.error("Erreur récupération pièces jointes:", err);
          return res.status(500).json({ error: "Erreur serveur" });
        }

        // Construire la réponse complète
        const response = {
          ...ticket,
          comments: comments,
          attachments: attachments
        };

        res.json(response);
      });
    });
  });
});

/** ✅ Ajouter un commentaire */
router.post('/:id/comments', async (req, res) => {
  const ticketId = req.params.id;
  const { content, user_id } = req.body;

  console.log('Ajout commentaire:', { ticketId, content, user_id }); // Debug

  try {
    // Vérifier les données requises
    if (!content || !user_id) {
      return res.status(400).json({ error: "Contenu et ID utilisateur requis" });
    }

    // Vérifier que l'utilisateur existe
    const checkUser = "SELECT id, firstName, lastName, role FROM utilisateurs WHERE id = ?";
    const [userResults] = await db.promise().query(checkUser, [user_id]);

    if (userResults.length === 0) {
      return res.status(404).json({ error: "Utilisateur non trouvé" });
    }

    // Vérifier que le ticket existe
    const checkTicket = "SELECT id FROM tickets WHERE id = ?";
    const [ticketResults] = await db.promise().query(checkTicket, [ticketId]);

    if (ticketResults.length === 0) {
      return res.status(404).json({ error: "Ticket non trouvé" });
    }

    // Insérer le commentaire
    const insertComment = `
      INSERT INTO comments (ticket_id, user_id, content, created_at)
      VALUES (?, ?, ?, NOW())
    `;

    const [result] = await db.promise().query(insertComment, [ticketId, user_id, content]);

    // Récupérer le commentaire avec les infos utilisateur
    const getComment = `
      SELECT 
        c.*,
        u.firstName,
        u.lastName,
        u.role
      FROM comments c
      JOIN utilisateurs u ON c.user_id = u.id
      WHERE c.id = ?
    `;

    const [commentResult] = await db.promise().query(getComment, [result.insertId]);

    if (commentResult.length === 0) {
      throw new Error("Erreur lors de la récupération du commentaire");
    }

    // Notifier le créateur du ticket si ce n'est pas lui qui commente
    const [ticket] = await db.promise().query("SELECT created_by, title FROM tickets WHERE id = ?", [ticketId]);
    if (ticket.length > 0 && ticket[0].created_by !== user_id) {
      await notificationsController.createNotification({
        body: {
          user_id: ticket[0].created_by,
          title: "Nouveau commentaire",
          message: `Un nouveau commentaire a été ajouté sur votre ticket "${ticket[0].title}"`,
          type: "comment_added",
          reference_id: ticketId
        },
        sendNotificationToUser: req.sendNotificationToUser
      }, { status: () => {}, json: () => {} });
    }

    res.status(201).json(commentResult[0]);
  } catch (error) {
    console.error("Erreur complète:", error);
    res.status(500).json({ 
      error: "Erreur lors de l'ajout du commentaire",
      details: error.message 
    });
  }
});

/** ✅ Modifier le statut d'un ticket (avec assignation automatique si resolu) */
router.patch('/:id/status', authMiddleware, express.json(), async (req, res) => {
  const ticketId = req.params.id;
  const { status } = req.body;
  const userId = req.user && req.user.userId;

  console.log('Tentative de mise à jour du statut:', { ticketId, status, body: req.body, userId });

  // Valider le statut
  const validStatuses = ['ouvert', 'en_cours', 'resolu', 'ferme'];
  if (!status || !validStatuses.includes(status)) {
    console.error('Statut invalide:', status);
    return res.status(400).json({ 
      error: "Statut invalide",
      message: `Le statut doit être l'un des suivants: ${validStatuses.join(', ')}`,
      receivedStatus: status,
      receivedBody: req.body
    });
  }

  let sql, params;
  if (status === 'resolu' && userId) {
    // On assigne le ticket à l'agent connecté
    sql = `UPDATE tickets SET status = ?, assigned_to = ?, updated_at = NOW() WHERE id = ?`;
    params = [status, userId, ticketId];
  } else {
    sql = `UPDATE tickets SET status = ?, updated_at = NOW() WHERE id = ?`;
    params = [status, ticketId];
  }
  console.log('Exécution de la requête SQL:', { sql, params });

  db.query(sql, params, async (err, result) => {
    if (err) {
      console.error("Erreur mise à jour statut:", err);
      return res.status(500).json({ 
        error: "Erreur serveur",
        details: err.message,
        sqlMessage: err.sqlMessage,
        sqlState: err.sqlState
      });
    }

    if (result.affectedRows === 0) {
      console.error("Ticket non trouvé:", { ticketId });
      return res.status(404).json({ 
        error: "Ticket non trouvé",
        ticketId: ticketId
      });
    }

    // Notifier le créateur du ticket et l'agent assigné
    const [ticket] = await db.promise().query("SELECT created_by, assigned_to, title FROM tickets WHERE id = ?", [ticketId]);
    if (ticket.length > 0) {
      const notifMsg = `Le statut du ticket "${ticket[0].title}" est passé à : ${status}`;
      
      try {
        // Notifier le créateur
        await notificationsController.createNotification({
          body: {
            user_id: ticket[0].created_by,
            title: 'Changement de statut',
            message: notifMsg,
            type: 'status_changed',
            reference_id: ticketId
          },
          sendNotificationToUser: req.sendNotificationToUser
        });

        // Notifier l'agent assigné s'il existe
        if (ticket[0].assigned_to) {
          await notificationsController.createNotification({
            body: {
              user_id: ticket[0].assigned_to,
              title: 'Changement de statut',
              message: notifMsg,
              type: 'status_changed',
              reference_id: ticketId
            },
            sendNotificationToUser: req.sendNotificationToUser
          });
        }
      } catch (notifError) {
        console.error("Erreur lors de la création des notifications:", notifError);
        // On continue même si la notification échoue
      }
    }

    console.log('Statut mis à jour avec succès:', { 
      ticketId, 
      status, 
      affectedRows: result.affectedRows,
      changedRows: result.changedRows
    });
    
    res.json({ 
      message: "Statut mis à jour",
      status: status,
      ticketId: ticketId,
      result: {
        affectedRows: result.affectedRows,
        changedRows: result.changedRows
      }
    });
  });
});

/** ✅ Mettre à jour le statut d'un ticket */
router.patch('/:id/status', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    // Validation des statuts autorisés
    const allowedStatuses = ['ouvert', 'en_cours', 'resolu', 'ferme'];
    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({ 
        error: 'Statut invalide',
        message: `Les statuts autorisés sont: ${allowedStatuses.join(', ')}`
      });
    }

    const query = `UPDATE tickets SET status = ?, updated_at = NOW() WHERE id = ?`;
    db.query(query, [status, id], (err, result) => {
      if (err) {
        console.error("Erreur mise à jour statut:", err);
        return res.status(500).json({ error: "Erreur lors de la mise à jour du statut" });
      }
      if (result.affectedRows === 0) {
        return res.status(404).json({ error: 'Ticket non trouvé' });
      }

      // Récupérer le ticket mis à jour
      const getTicketQuery = `
        SELECT t.*, 
               u.firstName as creator_firstName, 
               u.lastName as creator_lastName,
               a.firstName as assigned_firstName,
               a.lastName as assigned_lastName
        FROM tickets t
        LEFT JOIN utilisateurs u ON t.created_by = u.id
        LEFT JOIN utilisateurs a ON t.assigned_to = a.id
        WHERE t.id = ?
      `;

      db.query(getTicketQuery, [id], (err, results) => {
        if (err) {
          console.error("Erreur récupération ticket:", err);
          return res.status(500).json({ error: "Erreur lors de la récupération du ticket" });
        }

        if (results.length === 0) {
          return res.status(404).json({ error: 'Ticket non trouvé' });
        }

        res.json({
          message: 'Statut mis à jour avec succès',
          ticket: results[0]
        });
      });
    });
  } catch (error) {
    console.error("Erreur:", error);
    res.status(500).json({ error: "Erreur serveur" });
  }
});

// Route pour uploader plusieurs pièces jointes sur un ticket
router.post('/:ticketId/attachments', upload.array('files'), async (req, res) => {
  const { ticketId } = req.params;
  const userId = req.user?.id || req.body.user_id;
  const files = req.files;
  if (!files || files.length === 0) return res.status(400).json({ message: 'Aucun fichier envoyé.' });
  try {
    const values = files.map(file => [file.originalname, file.filename, userId, ticketId, new Date()]);
    await db.promise().query(
      'INSERT INTO attachments (file_name, file_path, uploaded_by, ticket_id, created_at) VALUES ?',
      [values]
    );
    res.status(201).json({ message: 'Fichiers attachés au ticket.' });
  } catch (err) {
    res.status(500).json({ message: 'Erreur lors de l\'upload des fichiers.' });
  }
});

// Middleware global pour s'assurer que toutes les réponses sont en JSON
router.use((req, res, next) => {
  res.jsonResponse = (data, status = 200) => {
    res.status(status).json(data);
  };
  next();
});

// Middleware pour gérer les erreurs 404
router.use((req, res) => {
  res.jsonResponse({ 
    error: "Route non trouvée",
    path: req.path 
  }, 404);
});

module.exports = router;


