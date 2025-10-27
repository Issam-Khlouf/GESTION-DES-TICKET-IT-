// routes/auth.routes.js
console.log('✅ La route REGISTER est bien enregistrée');

const express = require('express');
const router = express.Router();
const db = require('../config/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
console.log("✅ auth.routes.js chargé !");
// ✅ Route test simple
router.get('/test', (req, res) => {
  res.send('✅ Route test fonctionne');
});

// Middleware global pour s'assurer que toutes les réponses sont en JSON
router.use((req, res, next) => {
  res.jsonResponse = (data, status = 200) => {
    res.status(status).json(data);
  };
  next();
});

// Gestionnaire d'erreur global
router.use((err, req, res, next) => {
  console.error('Erreur auth:', err);
  return res.jsonResponse({ 
    error: "Erreur serveur",
    details: err.message 
  }, 500);
});

// 🔐 Enregistrement d'un nouvel utilisateur (collaborateur par défaut)
router.post('/register', async (req, res) => {
  const { firstName, lastName, email, password, department } = req.body;

  if (!firstName || !lastName || !email || !password || !department) {
    return res.status(400).json({ message: 'Tous les champs sont requis.' });
  }

  db.query('SELECT * FROM utilisateurs WHERE email = ?', [email], async (err, results) => {
    if (err) return res.status(500).json({ message: 'Erreur MySQL' });
    if (results.length > 0) return res.status(409).json({ message: 'Email déjà utilisé.' });

    const hashed = await bcrypt.hash(password, 10);
    const insertSql = `
      INSERT INTO utilisateurs (firstName, lastName, email, password, department, role)
      VALUES (?, ?, ?, ?, ?, 'collaborateur')
    `;

    db.query(insertSql, [firstName, lastName, email, hashed, department], (err2) => {
      if (err2) return res.status(500).json({ message: "Erreur lors de l'enregistrement." });
      return res.status(201).json({ message: "Utilisateur enregistré avec succès ✅" });
    });
  });
});

// 🔑 Connexion utilisateur
router.post('/login', (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.sendStatus(400);
  }

  db.query('SELECT * FROM utilisateurs WHERE email = ?', [email], async (err, results) => {
    if (err) return res.status(500).json({ message: 'Erreur MySQL' });
    if (results.length === 0) return res.status(401).json({ message: 'Email ou mot de passe incorrect.' });

    const user = results[0];
    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(401).json({ message: 'Mot de passe incorrect.' });

    // Générer le token JWT
    const token = jwt.sign(
      { 
        id: user.id,
        email: user.email,
        role: user.role
      },
      process.env.JWT_SECRET || 'votre_secret_jwt',
      { expiresIn: '24h' }
    );

    res.status(200).json({
      message: 'Connexion réussie',
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        department: user.department,
        role: user.role
      },
      token
    });
  });
});

// Middleware pour gérer les erreurs 404 - DOIT ÊTRE À LA FIN
router.use((req, res) => {
  console.log('Route non trouvée:', req.path);
  res.jsonResponse({ 
    error: "Route non trouvée",
    path: req.path 
  }, 404);
});

module.exports = router;
