import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { T } from '../styles/tokens';
import { S } from '../styles/shared';
import { StatutBadge, ProgressBar } from '../components/UI';
import { api } from '../utils/api';

export default function Chantiers() {
  const navigate = useNavigate();
  const [chantiers, setChantiers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [viewType, setViewType] = useState("kanban"); // kanban | liste
  const [filterClientId, setFilterClientId] = useState(() => new URLSearchParams(window.location.search).get('client_id'));

  // Roles verification
  const user = JSON.parse(localStorage.getItem('user') || '{}') || {};
  const role = user.role;
  const canCreate = ['admin', 'direction'].includes(user.role);

  async function getChantiers() {
    try {
      const data = await api.get('/chantiers');
      const list = role === 'chef_chantier' 
        ? (data || []).filter(c => Number(c.chef_chantier_id) === Number(user.id))
        : (data || []);
      setChantiers(list);
    } catch (err) {
      console.error("Erreur de récupération des chantiers:", err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    getChantiers();
  }, []);

  // Filter chantiers
  const scopedChantiers = filterClientId
    ? chantiers.filter(c => c.contrat && Number(c.contrat.client_id) === Number(filterClientId))
    : chantiers;

  const filteredChantiers = scopedChantiers.filter(c => 
    c.nom.toLowerCase().includes(search.toLowerCase()) ||
    c.localisation.toLowerCase().includes(search.toLowerCase()) ||
    (c.chef_chantier?.name && c.chef_chantier.name.toLowerCase().includes(search.toLowerCase()))
  );

  // Columns for Kanban
  const KANBAN_COLUMNS = [
    { id: 'planifie', label: 'Planifié', color: T.gray, bg: 'rgba(71,85,105,0.06)', border: 'rgba(71,85,105,0.2)' },
    { id: 'en_cours', label: 'En cours', color: T.blue, bg: 'rgba(59,130,246,0.06)', border: 'rgba(59,130,246,0.2)' },
    { id: 'bloque',   label: 'Bloqué',   color: T.red,  bg: 'rgba(239,68,68,0.06)', border: 'rgba(239,68,68,0.2)' },
    { id: 'termine',  label: 'Terminé',  color: T.green, bg: 'rgba(34,197,94,0.06)', border: 'rgba(34,197,94,0.2)' },
  ];

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh', flexDirection: 'column', gap: 12 }}>
        <div style={{ width: 40, height: 40, border: `3.5px solid ${T.border}`, borderTopColor: T.orange, borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        <div style={{ fontSize: 13, color: T.textMuted }}>Chargement de l'espace chantiers...</div>
      </div>
    );
  }

  return (
    <div>
      {/* Page Header */}
      <div style={S.sectionHeader}>
        <div>
          <div style={S.pageTitle}>Suivi technique des travaux</div>
          <div style={S.pageSub}>{chantiers.length} chantiers déclarés sur le territoire</div>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          {canCreate && (
            <button style={S.btn("primary")} onClick={() => navigate("/fiche")}>
              + Nouveau chantier
            </button>
          )}
        </div>
      </div>

      {filterClientId && (
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: 10,
          background: 'rgba(59, 130, 246, 0.08)', border: `1px solid ${T.blue}40`,
          padding: '8px 14px', borderRadius: 12, marginBottom: '1.25rem',
          fontSize: 12.5, color: T.textPrimary
        }}>
          <span>🔍 Marchés filtrés pour le client : <b>{chantiers.find(c => c.contrat && Number(c.contrat.client_id) === Number(filterClientId))?.contrat?.client?.entreprise || 'Client'}</b></span>
          <button 
            onClick={() => {
              setFilterClientId(null);
              navigate('/chantiers');
            }}
            style={{
              background: 'none', border: 'none', color: T.orange, 
              fontWeight: 700, cursor: 'pointer', fontSize: 13,
              padding: '2px 6px', borderRadius: 6, transition: 'all 0.15s'
            }}
            onMouseEnter={e => e.currentTarget.style.background = 'rgba(249,115,22,0.1)'}
            onMouseLeave={e => e.currentTarget.style.background = 'none'}
          >
            Effacer le filtre ×
          </button>
        </div>
      )}

      {/* Toolbar Filters & Switch */}
      <div style={{ display: 'flex', gap: 12, marginBottom: '1.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
        
        {/* Toggle view type */}
        <div style={{ display: 'flex', background: 'rgba(255,255,255,0.02)', padding: 4, borderRadius: 10, border: `1px solid ${T.border}` }}>
          <button 
            onClick={() => setViewType("kanban")}
            style={{
              padding: '6px 14px', borderRadius: 8, border: 'none', fontSize: 12, fontWeight: 700, cursor: 'pointer',
              background: viewType === "kanban" ? T.blueLight : 'transparent',
              color: viewType === "kanban" ? T.textPrimary : T.textMuted,
              transition: 'all 0.15s'
            }}
          >
            📋 Tableau Kanban
          </button>
          <button 
            onClick={() => setViewType("liste")}
            style={{
              padding: '6px 14px', borderRadius: 8, border: 'none', fontSize: 12, fontWeight: 700, cursor: 'pointer',
              background: viewType === "liste" ? T.blueLight : 'transparent',
              color: viewType === "liste" ? T.textPrimary : T.textMuted,
              transition: 'all 0.15s'
            }}
          >
            ☰ Liste tabulaire
          </button>
        </div>

        {/* Search Input */}
        <input 
          style={{ ...S.input, width: 260, marginLeft: 'auto' }} 
          placeholder="🔍 Rechercher chantier, lieu, chef..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      {/* KANBAN BOARD VIEW */}
      {viewType === "kanban" && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem', alignItems: 'flex-start' }} className="grid-4">
          {KANBAN_COLUMNS.map(col => {
            const columnChantiers = filteredChantiers.filter(c => c.statut === col.id);
            return (
              <div 
                key={col.id} 
                style={{
                  background: T.columnBg,
                  borderRadius: 16,
                  border: `1px solid ${T.border}`,
                  padding: '12px 10px',
                  minHeight: '60vh',
                }}
              >
                {/* Column Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, padding: '0 6px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <div style={{ width: 8, height: 8, borderRadius: '50%', background: col.color }} />
                    <span style={{ fontSize: 13, fontWeight: 800, color: T.textPrimary }}>{col.label}</span>
                  </div>
                  <span style={{ fontSize: 11, background: col.bg, color: col.color, padding: '2px 8px', borderRadius: 20, fontWeight: 700, border: `1.5px solid ${col.border}` }}>
                    {columnChantiers.length}
                  </span>
                </div>

                {/* Cards stack */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {columnChantiers.map(c => (
                    <div 
                      key={c.id} 
                      onClick={() => navigate(`/chantiers/${c.id}`)}
                      style={{
                        background: T.cardBg,
                        border: `1px solid ${T.border}`,
                        borderRadius: 12,
                        padding: '12px',
                        cursor: 'pointer',
                        boxShadow: '0 4px 12px rgba(0,0,0,0.06)',
                        transition: 'transform 0.15s, border-color 0.15s',
                      }}
                      onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.borderColor = T.blue; }}
                      onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.borderColor = T.border; }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                        <span style={S.badge(T.purple, T.purpleLight)}>{c.type_travaux}</span>
                        <span style={{ fontSize: 9, color: T.textMuted }}>#{c.id}</span>
                      </div>
                      
                      <div style={{ fontSize: 12.5, fontWeight: 700, color: T.textPrimary, marginBottom: 6, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                        {c.nom.toUpperCase()}
                      </div>

                      <div style={{ fontSize: 11, color: T.textMuted, display: 'flex', alignItems: 'center', gap: 4, marginBottom: 8 }}>
                        📍 <span>{c.localisation}</span>
                      </div>

                      <div style={{ borderTop: `1px solid rgba(255,255,255,0.03)`, paddingTop: 8, marginTop: 8 }}>
                        <ProgressBar pct={c.avancement} statut={c.statut} />
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 10 }}>
                          <span style={{ fontSize: 9.5, color: T.textSecondary, fontWeight: 500 }}>
                            Chef : {c.chef_chantier?.name ? c.chef_chantier.name.split(' ')[0] : 'Non assigné'}
                          </span>
                          <span style={{ fontSize: 9, color: T.orangeMid, fontWeight: 700 }}>
                            {c.avancement}%
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}

                  {columnChantiers.length === 0 && (
                    <div style={{ textAlign: 'center', padding: '2rem 1rem', color: T.textMuted, fontSize: 11, border: `1.5px dashed rgba(255,255,255,0.02)`, borderRadius: 12 }}>
                      Aucun chantier
                    </div>
                  )}
                </div>

              </div>
            );
          })}
        </div>
      )}

      {/* TABLE LIST VIEW */}
      {viewType === "liste" && (
        <div style={{ ...S.card, padding: 0, overflow: "hidden" }}>
          <div style={{ overflowX: "auto" }}>
            <table style={S.table}>
              <thead>
                <tr>
                  {["Chantier", "Type", "Localisation", "Chef de chantier", "Client", "Délai (Fin prévue)", "Avancement", "Statut"].map(h => (
                    <th key={h} style={S.th}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filteredChantiers.map(c => {
                  const formattedDate = c.date_fin_prevue ? new Date(c.date_fin_prevue).toLocaleDateString('fr-FR') : '-';
                  return (
                    <tr key={c.id} style={{ cursor: "pointer" }} onClick={() => navigate(`/chantiers/${c.id}`)}>
                      <td style={{ ...S.td, fontWeight: 600, color: T.textPrimary }}>{c.nom}</td>
                      <td style={S.td}><span style={S.badge(T.purple, T.purpleLight)}>{c.type_travaux}</span></td>
                      <td style={S.td}>📍 {c.localisation}</td>
                      <td style={S.td}>{c.chef_chantier?.name || 'Non attribué'}</td>
                      <td style={S.td}>{c.contrat?.client?.entreprise || c.contrat?.client?.nom || '-'}</td>
                      <td style={{ ...S.td, color: c.statut === "bloque" ? T.red : T.textPrimary, fontWeight: c.statut === "bloque" ? 600 : 500 }}>{formattedDate}</td>
                      <td style={{ ...S.td, width: 120 }}><ProgressBar pct={c.avancement} statut={c.statut} /></td>
                      <td style={S.td}><StatutBadge statut={c.statut} /></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {filteredChantiers.length === 0 && (
            <div style={{ textAlign: "center", padding: "3rem", color: T.textMuted, fontSize: 13 }}>
              Aucun chantier trouvé.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
