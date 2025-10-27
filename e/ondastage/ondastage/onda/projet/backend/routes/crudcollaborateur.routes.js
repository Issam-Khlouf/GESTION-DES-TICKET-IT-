// routes/crudcollaborateur.routes.js

const express = require('express');
const router = express.Router();
const db = require('../config/db');

// GET – Tous les collaborateurs
router.get('/', (req, res) => {
  const sql = `SELECT * FROM utilisateurs WHERE role = 'collaborateur'`;
  db.query(sql, (err, results) => {
    if (err) return res.status(500).json({ error: err });
    res.json(results);
  });
});

// POST – Ajouter un collaborateur
router.post('/', (req, res) => {
  const { firstName, lastName, email, password, department } = req.body;
  const sql = `
    INSERT INTO utilisateurs (firstName, lastName, email, password, department, role)
    VALUES (?, ?, ?, ?, ?, 'collaborateur')
  `;
  db.query(sql, [firstName, lastName, email, password, department], (err, result) => {
    if (err) return res.status(500).json({ error: err });
    res.json({ message: 'Collaborateur ajouté', id: result.insertId });
  });
});

// PUT – Modifier un collaborateur
router.put('/:id', (req, res) => {
  const { id } = req.params;
  const { firstName, lastName, email, department } = req.body;
  const sql = `
    UPDATE utilisateurs 
    SET firstName = ?, lastName = ?, email = ?, department = ?
    WHERE id = ? AND role = 'collaborateur'
  `;
  db.query(sql, [firstName, lastName, email, department, id], (err) => {
    if (err) return res.status(500).json({ error: err });
    res.json({ message: 'Collaborateur mis à jour' });
  });
});

// DELETE – Supprimer un collaborateur
router.delete('/:id', (req, res) => {
  const { id } = req.params;
  const sql = `DELETE FROM utilisateurs WHERE id = ? AND role = 'collaborateur'`;
  db.query(sql, [id], (err) => {
    if (err) return res.status(500).json({ error: err });
    res.json({ message: 'Collaborateur supprimé' });
  });
});

module.exports = router;
