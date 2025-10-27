import React, { useEffect, useState } from 'react';
import './AdminDashboard.css'
import SupportStats from './SupportStats';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('http://localhost:5003/api/admin/statistics')
      .then(res => {
        if (!res.ok) throw new Error('Erreur ' + res.status);
        return res.json();
      })
      .then(data => {
        setStats(data);
        setError(null);
      })
      .catch(err => {
        setError(err.message);
        setStats(null);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div>Chargement...</div>;
  if (error) return <div style={{ color: 'red' }}>Erreur : {error}</div>;
  if (!stats) return <div>Aucune donnée</div>;

  return (
    <div className="admin-dashboard-pro">
      <h1>Tableau de bord administrateur</h1>
      <ul>
        <li><b>Total utilisateurs</b><span className="value">{stats.collaborateurs.total}</span></li>
        <li><b>Collaborateurs</b><span className="value">{stats.collaborateurs.collaborateurs}</span></li>
        <li><b>Support</b><span className="value">{stats.collaborateurs.support}</span></li>
        <li><b>Total tickets</b><span className="value">{stats.tickets.total}</span></li>
        <li><b>Tickets résolus</b><span className="value">{stats.tickets.resolus}</span></li>
        <li><b>Tickets en cours</b><span className="value">{stats.tickets.enCours}</span></li>
        <li><b>Nouveaux tickets</b><span className="value">{stats.tickets.nouveaux}</span></li>
        <li><b>Tickets fermés</b><span className="value">{stats.tickets.fermes}</span></li>
        <li><b>Taux de résolution</b><span className="value">{stats.tickets.tauxResolution}%</span></li>
        <li><b>Temps moyen de résolution</b><span className="value">{stats.tickets.tempsResolutionMoyen}h</span></li>
        <li><b>Priorité basse</b><span className="value">{stats.priorites.basse}</span></li>
        <li><b>Priorité moyenne</b><span className="value">{stats.priorites.moyenne}</span></li>
        <li><b>Priorité haute</b><span className="value">{stats.priorites.haute}</span></li>
      </ul>
      {/* Suivi des agents support */}
      <div style={{marginTop: 40}}>
        <SupportStats />
      </div>
    </div>
  );
};

export default AdminDashboard; 