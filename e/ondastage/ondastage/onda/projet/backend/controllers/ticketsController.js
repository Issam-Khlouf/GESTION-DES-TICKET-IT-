const db = require('../db');
const path = require('path');

// 1. Voir tous les tickets avec info créateur
exports.getAllTickets = (req, res) => {
  const query = `
    SELECT t.*, u.firstName, u.lastName
    FROM tickets t
    JOIN utilisateurs u ON t.created_by = u.id
    ORDER BY t.created_at DESC
  `;

  db.query(query, (err, results) => {
    if (err) return res.status(500).json({ error: err });
    res.json(results);
  });
};

// 2. Modifier le statut d'un ticket
exports.updateTicketStatus = (req, res) => {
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

  const query = `UPDATE tickets SET status = ? WHERE id = ?`;
  db.query(query, [status, id], (err, result) => {
    if (err) return res.status(500).json({ error: err });
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Ticket non trouvé' });
    }
    res.json({ message: 'Statut mis à jour' });
  });
};

// 3. Ajouter un commentaire avec pièce jointe
exports.addCommentWithAttachments = (req, res) => {
  const ticketId = req.params.id;
  const { user_id, content } = req.body;

  if (!content || !user_id) {
    return res.status(400).json({ error: 'Contenu et user_id requis' });
  }

  const insertComment = `
    INSERT INTO comments (ticket_id, user_id, content) VALUES (?, ?, ?)
  `;

  db.query(insertComment, [ticketId, user_id, content], (err, result) => {
    if (err) return res.status(500).json({ error: err });

    const commentId = result.insertId;

    if (!req.files || req.files.length === 0) {
      return res.json({ message: 'Commentaire ajouté sans fichier' });
    }

    const attachmentValues = req.files.map(file => [
      file.originalname,
      file.path,
      user_id,
      ticketId,
      commentId
    ]);

    const insertFiles = `
      INSERT INTO attachments (file_name, file_path, uploaded_by, ticket_id, comment_id)
      VALUES ?
    `;

    db.query(insertFiles, [attachmentValues], (err2) => {
      if (err2) return res.status(500).json({ error: err2 });
      res.json({ message: 'Commentaire et fichiers ajoutés' });
    });
  });
};
