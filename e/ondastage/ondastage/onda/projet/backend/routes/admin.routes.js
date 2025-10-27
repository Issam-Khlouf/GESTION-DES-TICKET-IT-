const express = require('express');
const router = express.Router();
const db = require('../config/db');

// Statistiques globales pour le dashboard admin
router.get('/statistics', async (req, res) => {
  try {
    // Utilisateurs
    const [users] = await db.promise().query('SELECT COUNT(*) as total FROM utilisateurs');
    const [collaborateurs] = await db.promise().query("SELECT COUNT(*) as collaborateurs FROM utilisateurs WHERE role = 'collaborateur'");
    const [support] = await db.promise().query("SELECT COUNT(*) as support FROM utilisateurs WHERE role = 'support'");

    // Tickets
    const [tickets] = await db.promise().query('SELECT COUNT(*) as total FROM tickets');
    const [resolus] = await db.promise().query("SELECT COUNT(*) as resolus FROM tickets WHERE status = 'resolu'");
    const [enCours] = await db.promise().query("SELECT COUNT(*) as enCours FROM tickets WHERE status = 'en_cours'");
    const [nouveaux] = await db.promise().query("SELECT COUNT(*) as nouveaux FROM tickets WHERE status = 'ouvert'");
    const [fermes] = await db.promise().query("SELECT COUNT(*) as fermes FROM tickets WHERE status = 'ferme'");

    // Priorités
    const [basse] = await db.promise().query("SELECT COUNT(*) as basse FROM tickets WHERE priority = 'basse'");
    const [moyenne] = await db.promise().query("SELECT COUNT(*) as moyenne FROM tickets WHERE priority = 'moyenne'");
    const [haute] = await db.promise().query("SELECT COUNT(*) as haute FROM tickets WHERE priority = 'haute'");

    // Taux de résolution
    const tauxResolution = tickets[0].total > 0 ? Math.round((resolus[0].resolus / tickets[0].total) * 100) : 0;

    // Temps moyen de résolution (en heures)
    const [temps] = await db.promise().query(
      "SELECT AVG(TIMESTAMPDIFF(HOUR, created_at, updated_at)) as tempsResolutionMoyen FROM tickets WHERE status = 'resolu' AND updated_at IS NOT NULL"
    );

    res.json({
      collaborateurs: {
        total: users[0].total,
        collaborateurs: collaborateurs[0].collaborateurs,
        support: support[0].support
      },
      tickets: {
        total: tickets[0].total,
        resolus: resolus[0].resolus,
        enCours: enCours[0].enCours,
        nouveaux: nouveaux[0].nouveaux,
        fermes: fermes[0].fermes,
        tauxResolution,
        tempsResolutionMoyen: Math.round(temps[0].tempsResolutionMoyen || 0)
      },
      priorites: {
        basse: basse[0].basse,
        moyenne: moyenne[0].moyenne,
        haute: haute[0].haute
      }
    });
  } catch (error) {
    console.error('Erreur statistiques admin:', error);
    res.status(500).json({ message: 'Erreur lors de la récupération des statistiques', details: error.message });
  }
});

// Statistiques par agent support : nombre de tickets résolus
router.get('/support-stats', async (req, res) => {
  try {
    const [rows] = await db.promise().query(`
      SELECT 
        u.id, 
        u.firstName, 
        u.lastName, 
        COUNT(CASE WHEN t.status = 'resolu' THEN 1 END) as tickets_resolus,
        COUNT(CASE WHEN t.status = 'en_cours' THEN 1 END) as tickets_en_cours,
        COUNT(CASE WHEN t.status = 'ouvert' THEN 1 END) as tickets_ouverts
      FROM utilisateurs u
      LEFT JOIN tickets t ON t.assigned_to = u.id
      WHERE u.role = 'support'
      GROUP BY u.id, u.firstName, u.lastName
      ORDER BY tickets_resolus DESC
    `);
    res.json(rows);
  } catch (error) {
    console.error('Erreur support-stats:', error);
    res.status(500).json({ message: 'Erreur lors de la récupération des stats support', details: error.message });
  }
});

module.exports = router;
