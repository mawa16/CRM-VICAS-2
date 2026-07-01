import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { T } from '../styles/tokens';
import { S } from '../styles/shared';
import { api } from '../utils/api';

export default function Rapports() {
  const [chantiers, setChantiers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filtre, setFiltre] = useState("Tous");

  useEffect(() => {
    async function getChantiers() {
      try {
        const data = await api.get('/chantiers');
        setChantiers(data || []);
      } catch (err) {
        console.error("Erreur lors de la récupération des rapports:", err);
      } finally {
        setLoading(false);
      }
    }
    getChantiers();
  }, []);

  // Déterminer le statut du rapport d'avancement
  const getReportStatus = (c) => {
    if (c.avancement === 100) return "Validé";
    if (c.statut === "bloque") return "Alerte";
    return "Soumis";
  };

  const data = chantiers.filter(c => {
    const status = getReportStatus(c);
    return filtre === "Tous" || status === filtre;
  });

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh', flexDirection: 'column', gap: 12 }}>
        <div style={{ width: 40, height: 40, border: `3.5px solid ${T.border}`, borderTopColor: T.orange, borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        <div style={{ fontSize: 13, color: T.textMuted }}>Chargement des rapports...</div>
      </div>
    );
  }

  return (
    <div>
      <div style={S.sectionHeader}>
        <div>
          <div style={S.pageTitle}>Rapports Hebdomadaires</div>
          <div style={S.pageSub}>Suivi de la production et fiches d'avancement</div>
        </div>
      </div>
      
      <div style={{ display: "flex", gap: 8, marginBottom: "1rem" }}>
        {["Tous", "Soumis", "Alerte", "Validé"].map(f => (
          <button key={f} style={S.filterBtn(filtre === f)} onClick={() => setFiltre(f)}>{f}</button>
        ))}
      </div>
      
      <div style={{ ...S.card, padding: 0, overflow: "hidden" }}>
        <div style={{ overflowX: "auto" }}>
          <table style={S.table}>
            <thead>
              <tr>
                {["Chantier", "Dernière Mise à jour", "Responsable (Chef)", "Taux d'Avancement", "Statut Rapport", "Actions"].map(h => (
                  <th key={h} style={S.th}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.map((c) => {
                const reportStatus = getReportStatus(c);
                const updateDate = c.updated_at ? new Date(c.updated_at).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '-';
                
                return (
                  <tr key={c.id}>
                    <td style={{ ...S.td, fontWeight: 600, color: T.textPrimary }}>{c.nom}</td>
                    <td style={S.td}>{updateDate}</td>
                    <td style={S.td}>{c.chef_chantier?.name || 'Non affecté'}</td>
                    <td style={S.td}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <div style={{ ...S.progressBg, width: 80 }}>
                          <div style={{ height: 6, width: `${c.avancement}%`, background: reportStatus === "Alerte" ? T.red : T.blue, borderRadius: 3 }} />
                        </div>
                        <span style={{ fontSize: 12, fontWeight: 600 }}>{c.avancement}%</span>
                      </div>
                    </td>
                    <td style={S.td}>
                      <span style={S.badge(
                        reportStatus === "Validé" ? T.green : reportStatus === "Alerte" ? T.red : T.blue,
                        reportStatus === "Validé" ? T.greenLight : reportStatus === "Alerte" ? T.redLight : T.blueLight
                      )}>
                        {reportStatus}
                      </span>
                    </td>
                    <td style={S.td}>
                      <div style={{ display: "flex", gap: 6 }}>
                        <Link to={`/chantiers/${c.id}`} style={{ ...S.btn("outline"), textDecoration: 'none', display: 'inline-flex', alignItems: 'center' }}>Consulter</Link>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {data.length === 0 && (
          <div style={{ textAlign: "center", padding: "3rem", color: T.textMuted, fontSize: 13 }}>Aucun rapport trouvé</div>
        )}
      </div>
    </div>
  );
}
