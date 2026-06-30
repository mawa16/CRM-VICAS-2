import { useState, useEffect } from 'react';
import { T } from '../styles/tokens';
import { S } from '../styles/shared';
import { NiveauBadge } from '../components/UI';
import { api } from '../utils/api';

export default function Alertes() {
  const [alertes, setAlertes] = useState([]);
  const [loading, setLoading] = useState(true);

  async function loadAlertes() {
    try {
      const [alertData, chantierData] = await Promise.all([
        api.get('/notifications'),
        api.get('/chantiers')
      ]);

      const dateIncoherences = (chantierData || [])
        .filter(c => c.date_debut && c.date_fin_prevue && new Date(c.date_debut) > new Date(c.date_fin_prevue))
        .map(c => ({
          id: `incoh-${c.id}`,
          titre: "⚠️ Date Incohérente",
          message: `Le chantier "${c.nom}" présente des dates contradictoires : Début le ${new Date(c.date_debut).toLocaleDateString('fr-FR')} et Fin le ${new Date(c.date_fin_prevue).toLocaleDateString('fr-FR')}.`,
          type: "blocage",
          lu: false,
          created_at: new Date().toISOString()
        }));

      setAlertes([...dateIncoherences, ...(alertData || [])]);
    } catch (err) {
      console.error("Erreur lors de la récupération des notifications:", err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAlertes();
  }, []);

  async function handleMarquerLue(id) {
    if (String(id).startsWith("incoh-")) {
      setAlertes(prev => prev.filter(a => a.id !== id));
      return;
    }
    try {
      await api.patch(`/notifications/${id}/lu`);
      loadAlertes();
    } catch (err) {
      alert("Erreur lors du marquage comme lu: " + err.message);
    }
  }

  async function handleToutMarquerLu() {
    try {
      const nonLues = alertes.filter(a => !a.lu && !String(a.id).startsWith("incoh-"));
      await Promise.all(nonLues.map(a => api.patch(`/notifications/${a.id}/lu`)));
      alert("Toutes les alertes ont été marquées comme lues !");
      loadAlertes();
    } catch (err) {
      alert("Erreur lors du marquage en masse: " + err.message);
    }
  }

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh', flexDirection: 'column', gap: 12 }}>
        <div style={{ width: 40, height: 40, border: `3.5px solid ${T.border}`, borderTopColor: T.orange, borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        <div style={{ fontSize: 13, color: T.textMuted }}>Chargement des alertes...</div>
      </div>
    );
  }

  const unreadCount = alertes.filter(a => !a.lu).length;

  return (
    <div>
      <div style={S.sectionHeader}>
        <div>
          <div style={S.pageTitle}>Alertes & Notifications</div>
          <div style={S.pageSub}>{unreadCount} alertes actives non résolues</div>
        </div>
        {unreadCount > 0 && (
          <button style={S.btn("outline")} onClick={handleToutMarquerLu}>
            Tout marquer lu
          </button>
        )}
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {alertes.map(a => {
          // Déterminer le niveau de l'alerte
          const niveau = a.type === 'blocage' || a.type === 'retard' ? 'Urgent' : 'Info';
          
          return (
            <div key={a.id} style={{
              ...S.card,
              background: a.lu ? T.cardBg : niveau === "Urgent" ? "var(--alertUrgentBg)" : "var(--alertInfoBg)",
              borderLeft: `4.5px solid ${a.lu ? T.border : niveau === "Urgent" ? T.red : T.blue}`,
              display: "flex", alignItems: "flex-start", gap: 14, padding: "14px 16px",
              boxShadow: a.lu ? 'none' : '0 4px 12px rgba(0, 0, 0, 0.05)',
              transition: 'all 0.2s'
            }}>
              <div style={{
                width: 36, height: 36, borderRadius: "50%", flexShrink: 0, display: "flex", alignItems: "center",
                justifyContent: "center", fontSize: 16,
                background: a.lu ? T.grayLight : niveau === "Urgent" ? T.redLight : T.blueLight
              }}>
                {a.lu ? "✉️" : niveau === "Urgent" ? "🚨" : "ℹ️"}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: a.lu ? 500 : 700, color: T.textPrimary }}>{a.titre}</div>
                <div style={{ fontSize: 12, color: T.textPrimary, marginTop: 4, lineHeight: 1.5 }}>{a.message}</div>
                <div style={{ fontSize: 10, color: T.textMuted, marginTop: 6 }}>
                  Reçu le : {new Date(a.created_at).toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <NiveauBadge niveau={niveau} />
                {!a.lu && (
                  <button 
                    style={{ ...S.btn("outline"), padding: '4px 8px', fontSize: 12 }} 
                    onClick={() => handleMarquerLue(a.id)} 
                    title="Marquer comme lue"
                  >
                    ✓ Marquer lue
                  </button>
                )}
              </div>
            </div>
          );
        })}

        {alertes.length === 0 && (
          <div style={{ textAlign: "center", padding: "4rem 0", color: T.textMuted, background: T.white, borderRadius: 12, border: `1px solid ${T.border}` }}>
            <div style={{ fontSize: 40, marginBottom: 8 }}>🎉</div>
            <div style={{ fontSize: 14, fontWeight: 600 }}>Aucune notification</div>
            <div style={{ fontSize: 12, marginTop: 4 }}>Votre journal d'alertes est complètement propre.</div>
          </div>
        )}
      </div>
    </div>
  );
}
