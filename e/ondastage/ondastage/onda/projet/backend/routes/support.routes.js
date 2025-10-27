const express = require('express');
const router = express.Router();
const db = require('../config/db');

const bcrypt = require('bcrypt');

// 🔽 GET tous les utilisateurs avec le rôle support
router.get('/', (req, res) => {
  const sql = "SELECT * FROM utilisateurs WHERE role = 'support'";
  db.query(sql, (err, results) => {
    if (err) return res.status(500).json({ error: 'Erreur SQL' });
    res.json(results);
  });
});

// 🔽 POST ajouter un support
router.post('/', (req, res) => {
  const { firstName, lastName, email, password } = req.body;
  const hashedPassword = bcrypt.hashSync(password, 10);
  const sql = `
    INSERT INTO utilisateurs (firstName, lastName, email, password, department, role)
    VALUES (?, ?, ?, ?, 'DSI', 'support')
  `;
  db.query(sql, [firstName, lastName, email, hashedPassword], (err, result) => {
    if (err) return res.status(500).json({ error: 'Erreur d\'ajout' });
    res.status(201).json({ message: 'Utilisateur support ajouté', id: result.insertId });
  });
});

// 🔽 PUT modifier un support
router.put('/:id', (req, res) => {
  const { firstName, lastName, email, password } = req.body;
  const { id } = req.params;
  let sql, values;

  if (password) {
    const hashedPassword = bcrypt.hashSync(password, 10);
    sql = `UPDATE utilisateurs SET firstName = ?, lastName = ?, email = ?, password = ? WHERE id = ? AND role = 'support'`;
    values = [firstName, lastName, email, hashedPassword, id];
  } else {
    sql = `UPDATE utilisateurs SET firstName = ?, lastName = ?, email = ? WHERE id = ? AND role = 'support'`;
    values = [firstName, lastName, email, id];
  }

  db.query(sql, values, (err) => {
    if (err) return res.status(500).json({ error: 'Erreur de mise à jour' });
    res.json({ message: 'Utilisateur support modifié' });
  });
});

// 🔽 DELETE supprimer un support
router.delete('/:id', (req, res) => {
  const sql = `DELETE FROM utilisateurs WHERE id = ? AND role = 'support'`;
  db.query(sql, [req.params.id], (err) => {
    if (err) return res.status(500).json({ error: 'Erreur de suppression' });
    res.json({ message: 'Utilisateur support supprimé' });
  });
});

module.exports = router;
