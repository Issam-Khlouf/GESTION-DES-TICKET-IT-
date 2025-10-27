const db = require('../config/db');

// Obtenir les détails d'un ticket avec ses commentaires
exports.getTicketById = async (req, res) => {
  const { id } = req.params;

  try {
    // Récupérer le ticket
    const [ticket] = await db.promise().query(
      'SELECT * FROM tickets WHERE id = ?',
      [id]
    );

    if (ticket.length === 0) {
      return res.status(404).json({ message: "Ticket non trouvé" });
    }

    // Récupérer les commentaires du ticket
    const [comments] = await db.promise().query(
      `SELECT c.*, u.nom, u.prenom 
       FROM comments c 
       JOIN utilisateurs u ON c.user_id = u.id 
       WHERE c.ticket_id = ? 
       ORDER BY c.created_at DESC`,
      [id]
    );

    // Récupérer les pièces jointes
    const [attachments] = await db.promise().query(
      'SELECT * FROM attachments WHERE ticket_id = ?',
      [id]
    );

    res.json({
      ...ticket[0],
      comments,
      attachments
    });
  } catch (error) {
    console.error('Erreur:', error);
    res.status(500).json({
      message: "Une erreur est survenue lors de la récupération du ticket",
      error: error.message
    });
  }
};

// Ajouter un commentaire à un ticket
exports.addComment = async (req, res) => {
  const { ticket_id, user_id, content } = req.body;

  try {
    // Vérifier si l'utilisateur existe
    const [userRows] = await db.promise().query(
      'SELECT id FROM utilisateurs WHERE id = ?',
      [user_id]
    );

    if (userRows.length === 0) {
      return res.status(404).json({ message: "Utilisateur non trouvé" });
    }

    // Vérifier si le ticket existe
    const [ticketRows] = await db.promise().query(
      'SELECT id FROM tickets WHERE id = ?',
      [ticket_id]
    );

    if (ticketRows.length === 0) {
      return res.status(404).json({ message: "Ticket non trouvé" });
    }

    // Ajouter le commentaire
    const [result] = await db.promise().query(
      'INSERT INTO comments (ticket_id, user_id, content) VALUES (?, ?, ?)',
      [ticket_id, user_id, content]
    );

    if (result.affectedRows === 1) {
      // Récupérer le commentaire nouvellement créé avec les informations de l'utilisateur
      const [newComment] = await db.promise().query(
        `SELECT c.*, u.nom, u.prenom 
         FROM comments c 
         JOIN utilisateurs u ON c.user_id = u.id 
         WHERE c.id = ?`,
        [result.insertId]
      );

      res.status(201).json({
        message: "Commentaire ajouté avec succès",
        comment: newComment[0]
      });
    } else {
      throw new Error("Erreur lors de l'insertion du commentaire");
    }
  } catch (error) {
    console.error('Erreur:', error);
    res.status(500).json({
      message: "Une erreur est survenue lors de l'ajout du commentaire",
      error: error.message
    });
  }
}; 