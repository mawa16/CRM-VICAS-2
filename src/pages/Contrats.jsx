import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { T } from '../styles/tokens';
import { S, formatFCFA } from '../styles/shared';
import { api } from '../utils/api';

export default function Contrats() {
  const navigate = useNavigate();
  const [contrats, setContrats] = useState([]);
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  // Modal States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingContrat, setEditingContrat] = useState(null);

  // Form Fields
  const [reference, setReference] = useState("");
  const [description, setDescription] = useState("");
  const [montant, setMontant] = useState("");
  const [dateDebut, setDateDebut] = useState("");
  const [dateFin, setDateFin] = useState("");
  const [clientId, setClientId] = useState("");

  // Document States
  const [pdfFile, setPdfFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [viewPdfUrl, setViewPdfUrl] = useState(null);

  const user = JSON.parse(localStorage.getItem('user') || '{}') || {};
  const canModify = ['admin', 'direction', 'commercial'].includes(user.role);

  async function loadData() {
    try {
      const [contratsData, clientsData] = await Promise.all([
        api.get('/contrats'),
        api.get('/clients')
      ]);
      setContrats(contratsData || []);
      setClients(clientsData || []);
    } catch (err) {
      console.error("Erreur lors de la récupération des contrats:", err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  // Form Handlers
  function openAddModal() {
    setEditingContrat(null);
    setReference("");
    setDescription("");
    setMontant("");
    setDateDebut("");
    setDateFin("");
    setClientId(clients[0]?.id || "");
    setPdfFile(null);
    setIsModalOpen(true);
  }

  function openEditModal(c) {
    setEditingContrat(c);
    setReference(c.reference);
    setDescription(c.description || "");
    setMontant(c.montant);
    setDateDebut(c.date_debut);
    setDateFin(c.date_fin);
    setClientId(c.client_id);
    setPdfFile(null);
    setIsModalOpen(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!reference || !montant || !dateDebut || !dateFin || !clientId) {
      alert("Veuillez remplir tous les champs obligatoires (*)");
      return;
    }

    if (new Date(dateDebut) > new Date(dateFin)) {
      alert("⚠️ Incohérence temporelle : La date de début ne peut pas être postérieure à la date de fin.");
      return;
    }

    setUploading(true);
    try {
      const token = localStorage.getItem('token');
      const formData = new FormData();
      formData.append('reference', reference);
      formData.append('description', description);
      formData.append('montant', Number(montant));
      formData.append('date_debut', dateDebut);
      formData.append('date_fin', dateFin);
      formData.append('client_id', Number(clientId));
      
      if (pdfFile) {
        formData.append('document', pdfFile);
      }

      let response;
      if (editingContrat) {
        formData.append('_method', 'PUT');
        response = await fetch(`http://localhost:8000/api/contrats/${editingContrat.id}`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Accept': 'application/json'
          },
          body: formData
        });
      } else {
        response = await fetch(`http://localhost:8000/api/contrats`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Accept': 'application/json'
          },
          body: formData
        });
      }

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.message || `Erreur serveur: ${response.status}`);
      }

      alert(editingContrat ? "Contrat modifié avec succès !" : "Contrat créé avec succès !");
      setIsModalOpen(false);
      setPdfFile(null);
      loadData();
    } catch (err) {
      alert("Erreur lors de la sauvegarde: " + err.message);
    } finally {
      setUploading(false);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm("Êtes-vous sûr de vouloir supprimer ce contrat ?")) return;
    try {
      await api.delete(`/contrats/${id}`);
      alert("Contrat supprimé !");
      loadData();
    } catch (err) {
      alert("Erreur de suppression: " + err.message);
    }
  }

  // Filtered List
  const filteredContrats = contrats.filter(c => 
    c.reference.toLowerCase().includes(search.toLowerCase()) ||
    (c.client?.entreprise && c.client.entreprise.toLowerCase().includes(search.toLowerCase())) ||
    (c.description && c.description.toLowerCase().includes(search.toLowerCase()))
  );

  // Stats Calculations
  const totalVolume = contrats.reduce((sum, c) => sum + Number(c.montant || 0), 0);
  const activeContractsCount = contrats.filter(c => new Date(c.date_fin) > new Date()).length;

  const isImage = viewPdfUrl && (
    viewPdfUrl.toLowerCase().endsWith('.png') ||
    viewPdfUrl.toLowerCase().endsWith('.jpg') ||
    viewPdfUrl.toLowerCase().endsWith('.jpeg') ||
    viewPdfUrl.toLowerCase().endsWith('.gif')
  );

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh', flexDirection: 'column', gap: 12 }}>
        <div style={{ width: 40, height: 40, border: `3.5px solid ${T.border}`, borderTopColor: T.orange, borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        <div style={{ fontSize: 13, color: T.textMuted }}>Chargement du registre des contrats...</div>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div style={S.sectionHeader}>
        <div>
          <div style={S.pageTitle}>Registre des Marchés & Contrats</div>
          <div style={S.pageSub}>Suivi juridique et financier des engagements commerciaux de VICAS S.A.R.L.</div>
        </div>
        {canModify && (
          <button style={S.btn("primary")} onClick={openAddModal}>
            + Nouveau contrat
          </button>
        )}
      </div>

      {/* KPI Bento Grid */}
      <div className="grid-3" style={{ ...S.grid3, marginBottom: '1.5rem' }}>
        <div style={{ ...S.metric, borderTop: `3.5px solid ${T.blue}` }} className="bento-card">
          <div style={S.metricLabel}>Volume d'affaires consolidé</div>
          <div style={S.metricValue}>
            {formatFCFA(totalVolume)} <span style={{ fontSize: 13, color: T.orangeMid }}>FCFA</span>
          </div>
          <div style={S.metricSub}>Montant cumulé de l'ensemble des contrats</div>
        </div>
        <div style={{ ...S.metric, borderTop: `3.5px solid ${T.green}` }} className="bento-card">
          <div style={S.metricLabel}>Contrats sous exécution</div>
          <div style={S.metricValue}>{activeContractsCount} actifs</div>
          <div style={S.metricSub}>Marchés n'ayant pas atteint leur date d'échéance</div>
        </div>
        <div style={{ ...S.metric, borderTop: `3.5px solid ${T.purple}` }} className="bento-card">
          <div style={S.metricLabel}>Nombre total d'engagements</div>
          <div style={S.metricValue}>{contrats.length} enregistrés</div>
          <div style={S.metricSub}>Total historique des contrats du CRM</div>
        </div>
      </div>

      {/* Filter and Search */}
      <div style={{ display: 'flex', gap: 12, marginBottom: '1.25rem', alignItems: 'center' }}>
        <input 
          style={{ ...S.input, width: 280 }} 
          placeholder="🔍 Rechercher par réf, client, objet..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      {/* Contracts Table */}
      <div style={{ ...S.card, padding: '16px 20px', overflowX: 'auto' }} className="bento-card">
        <table style={S.table}>
          <thead>
            <tr>
              <th style={S.th}>Référence</th>
              <th style={S.th}>Client</th>
              <th style={S.th}>Montant engagé</th>
              <th style={S.th}>Période d'exécution</th>
              <th style={S.th}>Contrat scanné</th>
              <th style={S.th}>Statut</th>
              {canModify && <th style={{ ...S.th, textAlign: 'right' }}>Actions</th>}
            </tr>
          </thead>
          <tbody>
            {filteredContrats.map(c => {
              const isActive = new Date(c.date_fin) > new Date();
              return (
                <tr key={c.id}>
                  <td style={{ ...S.td, fontWeight: 700, color: T.textPrimary }}>{c.reference}</td>
                  <td style={S.td}>{c.client?.entreprise || 'Client particulier'}</td>
                  <td style={{ ...S.td, fontWeight: 700, color: T.orange }}>{formatFCFA(c.montant)} F</td>
                  <td style={S.td}>
                    du {new Date(c.date_debut).toLocaleDateString('fr-FR')} au {new Date(c.date_fin).toLocaleDateString('fr-FR')}
                  </td>
                  <td style={S.td}>
                    {c.pdf_path ? (
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button 
                          onClick={() => setViewPdfUrl(`http://localhost:8000/storage/${c.pdf_path}`)}
                          style={{ background: 'rgba(59,130,246,0.06)', border: `1px solid ${T.blue}40`, color: T.blue, padding: '4px 8px', borderRadius: 6, cursor: 'pointer', fontSize: 10, fontWeight: 600 }}
                        >
                          Visualiser
                        </button>
                        <a 
                          href={`http://localhost:8000/storage/${c.pdf_path}`}
                          download
                          target="_blank"
                          rel="noreferrer"
                          style={{ background: 'rgba(249,115,22,0.06)', border: `1px solid ${T.orange}40`, color: T.orange, padding: '4px 8px', borderRadius: 6, cursor: 'pointer', fontSize: 10, fontWeight: 600, textDecoration: 'none' }}
                        >
                          Télécharger
                        </a>
                      </div>
                    ) : (
                      <span style={{ fontSize: 11, color: T.textMuted }}>Aucun fichier</span>
                    )}
                  </td>
                  <td style={S.td}>
                    <span style={S.badge(
                      isActive ? T.green : T.gray,
                      isActive ? T.greenLight : 'rgba(71,85,105,0.06)'
                    )}>
                      {isActive ? 'Actif' : 'Échu'}
                    </span>
                  </td>
                  {canModify && (
                    <td style={{ ...S.td, textAlign: 'right' }}>
                      <button 
                        onClick={() => openEditModal(c)}
                        style={{ background: 'none', border: 'none', color: T.blue, marginRight: 12, cursor: 'pointer', fontWeight: 600, fontSize: 12 }}
                      >
                        Modifier
                      </button>
                      <button 
                        onClick={() => handleDelete(c.id)}
                        style={{ background: 'none', border: 'none', color: T.red, cursor: 'pointer', fontWeight: 600, fontSize: 12 }}
                      >
                        Supprimer
                      </button>
                    </td>
                  )}
                </tr>
              );
            })}
            {filteredContrats.length === 0 && (
              <tr>
                <td colSpan={canModify ? 7 : 6} style={{ ...S.td, textAlign: 'center', padding: '2rem', color: T.textMuted }}>
                  Aucun contrat trouvé.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Modal Ajouter / Modifier Contrat */}
      {isModalOpen && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(15,23,42,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 999 }}>
          <div style={{ background: T.modalBg, borderRadius: 16, width: '100%', maxWidth: 500, padding: 24, border: `1px solid ${T.border}`, boxShadow: '0 15px 40px rgba(0,0,0,0.15)', animation: 'fadeIn 0.2s ease-out' }}>
            <style>{`@keyframes fadeIn { from { opacity: 0; transform: scale(0.95); } to { opacity: 1; transform: scale(1); } }`}</style>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
              <h3 style={{ fontSize: 18, fontWeight: 700, color: T.textPrimary, margin: 0 }}>
                {editingContrat ? "Modifier le contrat" : "Enregistrer un nouveau contrat"}
              </h3>
              <button onClick={() => setIsModalOpen(false)} style={{ background: 'none', border: 'none', fontSize: 18, cursor: 'pointer', color: T.textMuted }}>×</button>
            </div>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={S.formGroup}>
                <label style={S.label}>Référence du contrat *</label>
                <input 
                  style={S.input} 
                  placeholder="Ex: CONT-2026-001" 
                  value={reference}
                  onChange={e => setReference(e.target.value)}
                  required
                />
              </div>

              <div style={S.formGroup}>
                <label style={S.label}>Client associé *</label>
                <select 
                  style={{ ...S.input, background: T.modalBg }}
                  value={clientId}
                  onChange={e => setClientId(e.target.value)}
                  required
                >
                  <option value="" disabled>Sélectionner un client...</option>
                  {clients.map(cl => (
                    <option key={cl.id} value={cl.id}>{cl.entreprise || `${cl.prenom} ${cl.nom}`}</option>
                  ))}
                </select>
              </div>

              <div style={S.formGroup}>
                <label style={S.label}>Montant du budget engagé (FCFA) *</label>
                <input 
                  type="number"
                  style={S.input} 
                  placeholder="Ex: 45000000" 
                  value={montant}
                  onChange={e => setMontant(e.target.value)}
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div style={S.formGroup}>
                  <label style={S.label}>Date de début *</label>
                  <input 
                    type="date"
                    style={S.input} 
                    value={dateDebut}
                    onChange={e => setDateDebut(e.target.value)}
                    required
                  />
                </div>
                <div style={S.formGroup}>
                  <label style={S.label}>Date de fin prévue *</label>
                  <input 
                    type="date"
                    style={S.input} 
                    value={dateFin}
                    onChange={e => setDateFin(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div style={S.formGroup}>
                <label style={S.label}>Contrat scanné (PDF ou Image/Photo)</label>
                <input 
                  type="file" 
                  accept="application/pdf,image/*"
                  onChange={e => setPdfFile(e.target.files[0])}
                  style={S.input}
                />
                {editingContrat?.pdf_path && (
                  <div style={{ fontSize: 11, color: T.green, marginTop: 4 }}>
                    ✓ Un document de contrat (PDF/Image) est déjà enregistré. Choisissez-en un autre pour le remplacer.
                  </div>
                )}
              </div>

              <div style={S.formGroup}>
                <label style={S.label}>Description / Objet du marché (optionnel)</label>
                <textarea 
                  style={{ ...S.input, height: 60, resize: 'none' }}
                  placeholder="Décrivez l'objet du marché..."
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                />
              </div>

              <div style={{ display: 'flex', gap: 12, marginTop: 10 }}>
                <button type="button" onClick={() => setIsModalOpen(false)} disabled={uploading} style={{ ...S.btn("outline"), flex: 1 }}>
                  Annuler
                </button>
                <button type="submit" disabled={uploading} style={{ ...S.btn("primary"), flex: 1 }}>
                  {uploading ? "Enregistrement..." : (editingContrat ? "Enregistrer" : "Créer le contrat")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PDF Visualization Modal */}
      {viewPdfUrl && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(15,23,42,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: 24 }}>
          <div style={{ background: T.modalBg, borderRadius: 16, width: '100%', height: '90%', maxWidth: 900, display: 'flex', flexDirection: 'column', overflow: 'hidden', border: `1px solid ${T.border}`, boxShadow: '0 20px 50px rgba(0,0,0,0.3)', animation: 'fadeIn 0.2s ease-out' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 24px', borderBottom: `1px solid ${T.border}` }}>
              <h3 style={{ fontSize: 16, fontWeight: 700, color: T.textPrimary, margin: 0 }}>Visualisation du document contrat</h3>
              <button onClick={() => setViewPdfUrl(null)} style={{ background: 'none', border: 'none', fontSize: 20, cursor: 'pointer', color: T.textMuted }}>×</button>
            </div>
            <div style={{ flex: 1, background: isImage ? '#0f172a' : '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'auto', padding: 16 }}>
              {isImage ? (
                <img 
                  src={viewPdfUrl} 
                  alt="Scan Contrat" 
                  style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain', borderRadius: 8, boxShadow: '0 8px 30px rgba(0,0,0,0.5)' }} 
                />
              ) : (
                <iframe 
                  src={viewPdfUrl} 
                  title="Contrat PDF" 
                  style={{ width: '100%', height: '100%', border: 'none' }}
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
