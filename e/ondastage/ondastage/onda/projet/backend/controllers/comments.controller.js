const db = require('../config/db');

// Ajouter un commentaire
exports.addComment = async (req, res) => {
    const { ticket_id, user_id, content } = req.body;

    console.log('Données reçues:', { ticket_id, user_id, content });

    try {
        // Vérifier si l'utilisateur existe
        console.log('Vérification de l\'utilisateur:', user_id);
        const [userRows] = await db.promise().query(
            'SELECT id, firstName, lastName FROM utilisateurs WHERE id = ?',
            [user_id]
        );

        if (userRows.length === 0) {
            console.log('Utilisateur non trouvé:', user_id);
            return res.status(404).json({ error: "Utilisateur non trouvé" });
        }
        console.log('Utilisateur trouvé:', userRows[0]);

        // Vérifier si le ticket existe
        console.log('Vérification du ticket:', ticket_id);
        const [ticketRows] = await db.promise().query(
            'SELECT id FROM tickets WHERE id = ?',
            [ticket_id]
        );

        if (ticketRows.length === 0) {
            console.log('Ticket non trouvé:', ticket_id);
            return res.status(404).json({ error: "Ticket non trouvé" });
        }
        console.log('Ticket trouvé:', ticketRows[0]);

        // Insérer le commentaire
        console.log('Insertion du commentaire...');
        const [result] = await db.promise().query(
            'INSERT INTO comments (ticket_id, user_id, content) VALUES (?, ?, ?)',
            [ticket_id, user_id, content]
        );
        console.log('Commentaire inséré:', result);

        // Récupérer le commentaire avec les informations de l'utilisateur
        const [comment] = await db.promise().query(
            `SELECT c.*, u.firstName, u.lastName 
             FROM comments c 
             JOIN utilisateurs u ON c.user_id = u.id 
             WHERE c.id = ?`,
            [result.insertId]
        );
        console.log('Commentaire récupéré:', comment[0]);

        res.status(201).json(comment[0]);
    } catch (error) {
        console.error('Erreur détaillée lors de l\'ajout du commentaire:', error);
        res.status(500).json({ 
            error: "Erreur lors de l'ajout du commentaire",
            details: error.message
        });
    }
};

// Récupérer les commentaires d'un ticket
exports.getTicketComments = async (req, res) => {
    const { ticketId } = req.params;

    try {
        const [comments] = await db.promise().query(
            `SELECT c.*, u.firstName, u.lastName 
             FROM comments c 
             JOIN utilisateurs u ON c.user_id = u.id 
             WHERE c.ticket_id = ? 
             ORDER BY c.created_at DESC`,
            [ticketId]
        );

        res.json(comments);
    } catch (error) {
        console.error('Erreur lors de la récupération des commentaires:', error);
        res.status(500).json({ error: "Erreur lors de la récupération des commentaires" });
    }
};

// Supprimer un commentaire
exports.deleteComment = async (req, res) => {
    const { commentId } = req.params;
    const { user_id } = req.body; // Pour vérifier que l'utilisateur est autorisé

    try {
        // Vérifier si le commentaire existe et appartient à l'utilisateur
        const [comment] = await db.promise().query(
            'SELECT * FROM comments WHERE id = ? AND user_id = ?',
            [commentId, user_id]
        );

        if (comment.length === 0) {
            return res.status(404).json({ error: "Commentaire non trouvé ou non autorisé" });
        }

        // Supprimer le commentaire
        await db.promise().query(
            'DELETE FROM comments WHERE id = ?',
            [commentId]
        );

        res.json({ message: "Commentaire supprimé avec succès" });
    } catch (error) {
        console.error('Erreur lors de la suppression du commentaire:', error);
        res.status(500).json({ error: "Erreur lors de la suppression du commentaire" });
    }
};

// Modifier un commentaire
exports.updateComment = async (req, res) => {
    const { commentId } = req.params;
    const { content, user_id } = req.body;

    try {
        // Vérifier si le commentaire existe et appartient à l'utilisateur
        const [comment] = await db.promise().query(
            'SELECT * FROM comments WHERE id = ? AND user_id = ?',
            [commentId, user_id]
        );

        if (comment.length === 0) {
            return res.status(404).json({ error: "Commentaire non trouvé ou non autorisé" });
        }

        // Mettre à jour le commentaire
        await db.promise().query(
            'UPDATE comments SET content = ? WHERE id = ?',
            [content, commentId]
        );

        // Récupérer le commentaire mis à jour avec les informations de l'utilisateur
        const [updatedComment] = await db.promise().query(
            `SELECT c.*, u.firstName, u.lastName 
             FROM comments c 
             JOIN utilisateurs u ON c.user_id = u.id 
             WHERE c.id = ?`,
            [commentId]
        );

        res.json(updatedComment[0]);
    } catch (error) {
        console.error('Erreur lors de la modification du commentaire:', error);
        res.status(500).json({ error: "Erreur lors de la modification du commentaire" });
    }
}; 