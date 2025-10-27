const express = require('express');
const router = express.Router();
const commentsController = require('../controllers/comments.controller');
const multer = require('multer');
const path = require('path');
const db = require('../config/db');

// Configurer le stockage des fichiers
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname)
});
const upload = multer({ storage });

// Ajouter un commentaire
router.post('/', commentsController.addComment);

// Récupérer les commentaires d'un ticket
router.get('/ticket/:ticketId', commentsController.getTicketComments);

// Supprimer un commentaire
router.delete('/:commentId', commentsController.deleteComment);

// Modifier un commentaire
router.put('/:commentId', commentsController.updateComment);

// Route pour uploader une pièce jointe sur un commentaire
router.post('/:commentId/attachments', upload.single('file'), async (req, res) => {
  const { commentId } = req.params;
  const userId = req.user?.id || req.body.user_id; // selon votre auth
  const file = req.file;
  if (!file) return res.status(400).json({ message: 'Aucun fichier envoyé.' });
  await db.query(
    'INSERT INTO attachments (file_name, file_path, uploaded_by, comment_id, created_at) VALUES (?, ?, ?, ?, NOW())',
    [file.originalname, file.filename, userId, commentId]
  );
  res.status(201).json({ message: 'Fichier attaché au commentaire.' });
});

// Route pour récupérer les pièces jointes d'un commentaire
router.get('/:commentId/attachments', async (req, res) => {
  const { commentId } = req.params;
  const [rows] = await db.query(
    'SELECT * FROM attachments WHERE comment_id = ?',
    [commentId]
  );
  res.json(rows);
});

module.exports = router; 