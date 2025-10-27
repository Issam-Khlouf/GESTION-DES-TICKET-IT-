import React, { useEffect, useState } from 'react';

const SupportStats = () => {
  const [stats, setStats] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('http://localhost:5003/api/admin/support-stats')
      .then(res => res.json())
      .then(data => setStats(data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div>Chargement...</div>;

  return (
    <div style={{ marginTop: 40 }}>
      <h2 style={{ color: '#003366', marginBottom: 20 }}>Suivi des agents support</h2>
      <table style={{ width: '100%', borderCollapse: 'collapse', background: '#fff', borderRadius: 12, boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }}>
        <thead>
          <tr style={{ background: '#f0f2f5' }}>
            <th style={{ padding: 12, border: '1px solid #e6eaf0', fontWeight: 600, color: '#003366' }}>Nom</th>
            <th style={{ padding: 12, border: '1px solid #e6eaf0', fontWeight: 600, color: '#003366' }}>Tickets résolus</th>
            <th style={{ padding: 12, border: '1px solid #e6eaf0', fontWeight: 600, color: '#003366' }}>En cours</th>
            <th style={{ padding: 12, border: '1px solid #e6eaf0', fontWeight: 600, color: '#003366' }}>Nouveaux</th>
          </tr>
        </thead>
        <tbody>
          {stats.map(agent => (
            <tr key={agent.id} style={{ borderBottom: '1px solid #e6eaf0' }}>
              <td style={{ padding: 12, border: '1px solid #e6eaf0' }}>
                {agent.firstName} {agent.lastName}
              </td>
              <td style={{ padding: 12, border: '1px solid #e6eaf0', textAlign: 'center', fontWeight: 500, color: '#52c41a' }}>
                {agent.tickets_resolus}
              </td>
              <td style={{ padding: 12, border: '1px solid #e6eaf0', textAlign: 'center', fontWeight: 500, color: '#1890ff' }}>
                {agent.tickets_en_cours}
              </td>
              <td style={{ padding: 12, border: '1px solid #e6eaf0', textAlign: 'center', fontWeight: 500, color: '#faad14' }}>
                {agent.tickets_ouverts}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default SupportStats; 