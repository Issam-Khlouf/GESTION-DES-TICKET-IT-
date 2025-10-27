const express = require('express');
const router = express.Router();
const db = require('../config/db');
const bcrypt = require('bcryptjs');

router.post('/login', (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.sendStatus(400);
  }

  
  const sql = 'SELECT * FROM utilisateurs WHERE email = ?';
  db.query(sql, [email], async (err, results) => {
    if (err) {
      console.error('Erreur base de données :', err);
      return res.status(500).json({ message: 'Erreur serveur.' });
    }

    // 2. Vérifie si l'utilisateur existe
    if (results.length === 0) {
      return res.status(401).json({ message: 'Email ou mot de passe incorrect.' });
    }

    const user = results[0];

    // 3. Compare le mot de passe
    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res.status(401).json({ message: 'Email ou mot de passe incorrect.' });
    }

    // 4. Connexion réussie
    return res.status(200).json({
      message: 'Connexion réussie',
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        department: user.department
      },
      role: user.role,
      token: 'fake-jwt-token' // à remplacer plus tard par un vrai JWT
    });
  });
});

module.exports = router;
