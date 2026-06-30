import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { T } from '../styles/tokens';
import { S, formatFCFA } from '../styles/shared';
import { api } from '../utils/api';

export default function Clients() {
  const navigate = useNavigate();
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filtre, setFiltre] = useState("Tous");
  
  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingClient, setEditingClient] = useState(null);
  const [nom, setNom] = useState('');
  const [prenom, setPrenom] = useState('');
  const [email, setEmail] = useState('');
  const [telephone, setTelephone] = useState('');
  const [entreprise, setEntreprise] = useState('');
  const [adresse, setAdresse] = useState('');
  const [submitting, setSubmitting] = useState(false);

  function openAddModal() {
    setEditingClient(null);
    setNom('');
    setPrenom('');
    setEmail('');
    setTelephone('');
    setEntreprise('');
    setAdresse('');
    setIsModalOpen(true);
  }

  function openEditModal(c) {
    setEditingClient(c);
    setNom(c.nom || '');
    setPrenom(c.prenom || '');
    setEmail(c.email || '');
    setTelephone(c.telephone || '');
    setEntreprise(c.entreprise || '');
    setAdresse(c.adresse || '');
    setIsModalOpen(true);
  }

  async function handleDelete(id) {
    if (!window.confirm("Êtes-vous sûr de vouloir supprimer ce client ainsi que tous ses contrats et chantiers ?")) return;
    try {
      await api.delete(`/clients/${id}`);
      alert("Client supprimé avec succès !");
      loadClients();
    } catch (err) {
      alert("Erreur de suppression du client: " + err.message);
    }
  }

  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const canModify = ['admin', 'direction', 'commercial'].includes(user.role);

  async function loadClients() {
    try {
      const data = await api.get('/clients');
      setClients(data || []);
    } catch (err) {
      console.error("Erreur de récupération des clients:", err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadClients();
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!nom || !prenom || !entreprise) {
      alert("Veuillez remplir les champs obligatoires (*)");
      return;
    }
    setSubmitting(true);
    try {
      const payload = {
        nom,
        prenom,
        email,
        telephone,
        entreprise,
        adresse
      };
      if (editingClient) {
        await api.put(`/clients/${editingClient.id}`, payload);
        alert("Client modifié avec succès !");
      } else {
        await api.post('/clients', payload);
        alert("Client créé avec succès !");
      }
      setIsModalOpen(false);
      
      setNom('');
      setPrenom('');
      setEmail('');
      setTelephone('');
      setEntreprise('');
      setAdresse('');
      
      loadClients();
    } catch (err) {
      alert("Erreur lors de la sauvegarde du client: " + err.message);
    } finally {
      setSubmitting(false);
    }
  }

  // Filtrer les clients
  const data = clients.filter(c => {
    const hasContrats = c.contrats && c.contrats.length > 0;
    const computedStatut = hasContrats ? "Actif" : "Prospect";

    return (filtre === "Tous" || computedStatut === filtre) &&
      (c.nom.toLowerCase().includes(search.toLowerCase()) || 
       c.entreprise.toLowerCase().includes(search.toLowerCase()) ||
       c.prenom.toLowerCase().includes(search.toLowerCase()));
  });

  // Calculs commerciaux pour le Bento
  const totalContractsCount = clients.reduce((acc, c) => acc + (c.contrats ? c.contrats.length : 0), 0);
  const totalPipelineBudget = clients.reduce((acc, c) => {
    return acc + (c.contrats ? c.contrats.reduce((sum, co) => sum + Number(co.montant || 0), 0) : 0);
  }, 0);

  // Fonction pour calculer la durée écoulée d'un contrat en % (Gantt miniature)
  const getContractDurationPercentage = (start, end) => {
    if (!start || !end) return 0;
    const startDate = new Date(start).getTime();
    const endDate = new Date(end).getTime();
    const now = new Date().getTime();

    if (now >= endDate) return 100;
    if (now <= startDate) return 0;

    const totalDuration = endDate - startDate;
    const elapsed = now - startDate;
    return Math.round((elapsed / totalDuration) * 100);
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh', flexDirection: 'column', gap: 12 }}>
        <div style={{ width: 40, height: 40, border: `3.5px solid ${T.border}`, borderTopColor: T.orange, borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        <div style={{ fontSize: 13, color: T.textMuted }}>Chargement de la liste des clients...</div>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div style={S.sectionHeader}>
        <div>
          <div style={S.pageTitle}>Portefeuille Commercial</div>
          <div style={S.pageSub}>Gestion des comptes clients et suivi des budgets marchés</div>
        </div>
        {canModify && (
          <button style={S.btn("primary")} onClick={openAddModal}>
            + Nouveau client
          </button>
        )}
      </div>

      {/* Commercial Bento Indicators */}
      <div className="grid-3" style={{ ...S.grid3, marginBottom: '1.5rem' }}>
        <div style={{ ...S.metric, borderTop: `3.5px solid ${T.blue}` }} className="bento-card">
          <div style={S.metricLabel}>Volume d'affaires engagé</div>
          <div style={S.metricValue}>
            {formatFCFA(totalPipelineBudget)} <span style={{ fontSize: 13, color: T.orangeMid }}>FCFA</span>
          </div>
          <div style={S.metricSub}>Montant cumulé de l'ensemble des marchés</div>
        </div>
        <div style={{ ...S.metric, borderTop: `3.5px solid ${T.orange}` }} className="bento-card">
          <div style={S.metricLabel}>Contrats de services actifs</div>
          <div style={S.metricValue}>{totalContractsCount} marchés</div>
          <div style={S.metricSub}>Chantiers en phase d'exécution financière</div>
        </div>
        <div style={{ ...S.metric, borderTop: `3.5px solid ${T.green}` }} className="bento-card">
          <div style={S.metricLabel}>Taux de fidélité</div>
          <div style={S.metricValue}>
            {clients.length > 0 ? Math.round((clients.filter(c => c.contrats && c.contrats.length > 1).length / clients.length) * 100) : 0}%
          </div>
          <div style={S.metricSub}>Clients détenant plus d'un marché</div>
        </div>
      </div>

      {/* Filters Toolbar */}
      <div style={{ display: "flex", gap: 8, marginBottom: "1.25rem", alignItems: "center", flexWrap: "wrap" }}>
        {["Tous", "Actif", "Prospect"].map(f => (
          <button key={f} style={S.filterBtn(filtre === f)} onClick={() => setFiltre(f)}>{f}</button>
        ))}
        <input 
          style={{ ...S.input, width: 220, marginLeft: "auto" }} 
          placeholder="🔍 Rechercher client, société…" 
          value={search} 
          onChange={e => setSearch(e.target.value)} 
        />
      </div>

      {/* Bento Cards Grid */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: "1.25rem" }} className="grid-3">
        {data.map(c => {
          const contractCount = c.contrats ? c.contrats.length : 0;
          const chantierCount = c.contrats ? c.contrats.reduce((acc, co) => acc + (co.chantiers ? co.chantiers.length : 0), 0) : 0;
          const computedStatut = contractCount > 0 ? "Actif" : "Prospect";

          return (
            <div 
              key={c.id} 
              style={{ ...S.card, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}
              className="bento-card"
            >
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 14 }}>
                  <div style={S.avatar(computedStatut === "Actif" ? T.blueLight : T.grayLight, computedStatut === "Actif" ? T.blue : T.textMuted)}>
                    {c.nom.slice(0, 2).toUpperCase()}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 14, fontWeight: 700, color: T.textPrimary }}>{c.entreprise || `${c.prenom} ${c.nom}`}</div>
                    <div style={{ fontSize: 11, color: T.textMuted }}>{c.entreprise ? `${c.prenom} ${c.nom}` : 'Particulier'}</div>
                  </div>
                  <span style={S.badge(
                    computedStatut === "Actif" ? T.green : T.blue,
                    computedStatut === "Actif" ? T.greenLight : T.blueLight
                  )}>{computedStatut}</span>
                </div>
                
                {/* Stats Summary Panel */}
                <div style={{ display: "flex", gap: "1.5rem", marginBottom: 12, background: 'rgba(255,255,255,0.02)', padding: '10px 14px', borderRadius: 12, border: `1px solid ${T.border}` }}>
                  {[["Chantiers", chantierCount], ["Marchés signés", contractCount]].map(([l, v]) => (
                    <div key={l}>
                      <div style={{ fontSize: 20, fontWeight: 800, color: T.textPrimary }}>{v}</div>
                      <div style={{ fontSize: 10, color: T.textMuted, textTransform: 'uppercase', letterSpacing: '0.04em', fontWeight: 600 }}>{l}</div>
                    </div>
                  ))}
                </div>

                {/* mini Gantt/Duration Chart for active contracts */}
                {c.contrats && c.contrats.length > 0 && (
                  <div style={{ marginBottom: 14 }}>
                    <div style={{ fontSize: 10, fontWeight: 700, color: T.textSecondary, textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: 6 }}>⏱️ Calendrier financier des contrats</div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                      {c.contrats.map(co => {
                        const pct = getContractDurationPercentage(co.date_debut, co.date_fin);
                        return (
                          <div key={co.id} style={{ background: 'rgba(15,23,42,0.3)', padding: 6, borderRadius: 8, border: `1px solid rgba(255,255,255,0.02)` }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 9.5, color: T.textSecondary, marginBottom: 3 }}>
                              <span style={{ fontWeight: 700 }}>Ref: {co.reference}</span>
                              <span style={{ color: T.orangeMid }}>{formatFCFA(co.montant)} F</span>
                            </div>
                            {/* Gantt Bar */}
                            <div style={{ ...S.progressBg, height: 4, background: 'rgba(255,255,255,0.04)' }}>
                              <div style={{ height: 4, width: `${pct}%`, background: `linear-gradient(90deg, ${T.blue} 0%, ${T.orange} 100%)`, borderRadius: 2 }} />
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 8.5, color: T.textMuted, marginTop: 3 }}>
                              <span>Démarrage : {new Date(co.date_debut).toLocaleDateString('fr-FR')}</span>
                              <span>{pct === 100 ? 'Terminé' : `${pct}% consommé`}</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Client Contact Info */}
                <div style={{ fontSize: 11.5, color: T.textSecondary, display: "flex", flexDirection: 'column', gap: 6, padding: '10px 4px', borderTop: `1px solid rgba(255,255,255,0.03)` }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span>✉️</span> <span style={{ textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>{c.email || 'Non renseigné'}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span>📞</span> <span>{c.telephone || 'Non renseigné'}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span>📍</span> <span style={{ textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>{c.adresse || 'Non renseignée'}</span>
                  </div>
                </div>
              </div>

              <div style={{ display: "flex", gap: 8, borderTop: `1px solid rgba(255,255,255,0.03)`, paddingTop: 10, marginTop: 10, flexWrap: 'wrap' }}>
                {user.role !== 'commercial' && (
                  <button 
                    onClick={() => navigate(`/chantiers?client_id=${c.id}`)}
                    style={{ ...S.btn("outline"), flex: 2, padding: '6px 8px', fontSize: 11.5 }}
                  >
                    Voir les chantiers →
                  </button>
                )}
                {canModify && (
                  <>
                    <button 
                      onClick={() => openEditModal(c)}
                      style={{ background: 'none', border: `1px solid ${T.border}`, borderRadius: 8, padding: '6px 10px', color: T.blue, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                      title="Modifier le client"
                    >
                      ✏️
                    </button>
                    <button 
                      onClick={() => handleDelete(c.id)}
                      style={{ background: 'none', border: `1px solid ${T.border}`, borderRadius: 8, padding: '6px 10px', color: T.red, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                      title="Supprimer le client"
                    >
                      🗑️
                    </button>
                  </>
                )}
              </div>
            </div>
          );
        })}

        {data.length === 0 && (
          <div style={{ gridColumn: 'span 3', textAlign: "center", padding: "3rem", color: T.textMuted, fontSize: 13 }}>
            Aucun client trouvé.
          </div>
        )}
      </div>

      {/* Modal de création client */}
      {isModalOpen && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(15,23,42,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 999 }}>
          <div style={{ background: T.modalBg, borderRadius: 16, width: '100%', maxWidth: 500, padding: 24, border: `1px solid ${T.border}`, boxShadow: '0 15px 40px rgba(0,0,0,0.15)', animation: 'fadeIn 0.2s ease-out' }}>
            <style>{`@keyframes fadeIn { from { opacity: 0; transform: scale(0.95); } to { opacity: 1; transform: scale(1); } }`}</style>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
              <h3 style={{ fontSize: 18, fontWeight: 700, color: T.textPrimary, margin: 0 }}>
                {editingClient ? "📝 Modifier le client" : "➕ Ajouter un nouveau client"}
              </h3>
              <button 
                onClick={() => setIsModalOpen(false)}
                style={{ background: 'none', border: 'none', fontSize: 18, cursor: 'pointer', color: T.textMuted }}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
                <div style={{ ...S.formGroup, marginBottom: 12 }}>
                  <label style={S.label}>Prénom *</label>
                  <input type="text" required value={prenom} onChange={e => setPrenom(e.target.value)} style={S.input} placeholder="Mame Awa" />
                </div>
                <div style={{ ...S.formGroup, marginBottom: 12 }}>
                  <label style={S.label}>Nom *</label>
                  <input type="text" required value={nom} onChange={e => setNom(e.target.value)} style={S.input} placeholder="Sarr" />
                </div>
              </div>

              <div style={{ ...S.formGroup, marginBottom: 12 }}>
                <label style={S.label}>Nom de l'entreprise *</label>
                <input type="text" required value={entreprise} onChange={e => setEntreprise(e.target.value)} style={S.input} placeholder="VICAS S.A.R.L." />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
                <div style={{ ...S.formGroup, marginBottom: 12 }}>
                  <label style={S.label}>E-mail</label>
                  <input type="email" value={email} onChange={e => setEmail(e.target.value)} style={S.input} placeholder="client@vicas.sn" />
                </div>
                <div style={{ ...S.formGroup, marginBottom: 12 }}>
                  <label style={S.label}>Téléphone</label>
                  <input type="tel" value={telephone} onChange={e => setTelephone(e.target.value)} style={S.input} placeholder="+221 77..." />
                </div>
              </div>

              <div style={{ ...S.formGroup, marginBottom: 20 }}>
                <label style={S.label}>Adresse physique</label>
                <input type="text" value={adresse} onChange={e => setAdresse(e.target.value)} style={S.input} placeholder="Route de Rufisque, Dakar" />
              </div>

              <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
                <button type="button" onClick={() => setIsModalOpen(false)} style={S.btn("outline")} disabled={submitting}>
                  Annuler
                </button>
                <button type="submit" style={S.btn("primary")} disabled={submitting}>
                  {submitting ? "Enregistrement..." : "Créer le client"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
