import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { T } from '../styles/tokens';
import { S } from '../styles/shared';
import { StatutBadge, ProgressBar } from '../components/UI';
import { api } from '../utils/api';

export default function ChantierDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [chantier, setChantier] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("resume");

  // Edit Modal States
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [usersList, setUsersList] = useState([]);
  const [contratsList, setContratsList] = useState([]);

  // Field States
  const [editNom, setEditNom] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editRegion, setEditRegion] = useState('Dakar');
  const [editVille, setEditVille] = useState('');
  const [editSpecification, setEditSpecification] = useState('');
  const [editTypeTravaux, setEditTypeTravaux] = useState('');
  const [editDateDebut, setEditDateDebut] = useState('');
  const [editDateFinPrevue, setEditDateFinPrevue] = useState('');
  const [editStatut, setEditStatut] = useState('');
  const [editChefId, setEditChefId] = useState('');
  const [editContratId, setEditContratId] = useState('');

  // Formulaires
  const [avancementVal, setAvancementVal] = useState('');
  const [avancementComment, setAvancementComment] = useState('');
  const [blocageTitre, setBlocageTitre] = useState('');
  const [blocageDesc, setBlocageDesc] = useState('');
  
  // Photo upload state
  const [photoFile, setPhotoFile] = useState(null);
  const [photoType, setPhotoType] = useState('pendant');
  const [photoLegende, setPhotoLegende] = useState('');
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  // Custom Intervenants States
  const [intervenants, setIntervenants] = useState([]);
  const [newIntervenantNom, setNewIntervenantNom] = useState('');
  const [newIntervenantRole, setNewIntervenantRole] = useState('');
  const [savingIntervenants, setSavingIntervenants] = useState(false);

  // Before/After slider position (0-100)
  const [sliderPos, setSliderPos] = useState(50);

  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const [typesList, setTypesList] = useState([]);

  // Authenticated user
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const isChef = user.role === 'chef_chantier';
  const isDirectionOrAdmin = user.role === 'direction' || user.role === 'admin';

  async function fetchChantier() {
    try {
      const data = await api.get(`/chantiers/${id}`);
      setChantier(data);
      if (data) {
        setAvancementVal(data.avancement || 0);
        setIntervenants(data.intervenants || []);
      }
    } catch (err) {
      console.error("Erreur lors de la récupération du chantier:", err);
    } finally {
      setLoading(false);
    }
  }

  async function openEditModal() {
    try {
      const [uData, cData, tData] = await Promise.all([
        api.get('/users').catch(() => []),
        api.get('/contrats').catch(() => []),
        api.get('/types-travaux').catch(() => [])
      ]);
      setUsersList((uData || []).filter(u => u.role === 'chef_chantier'));
      setContratsList(cData || []);

      const fetchedTypes = tData || [];
      if (chantier.type_travaux && !fetchedTypes.includes(chantier.type_travaux)) {
        fetchedTypes.push(chantier.type_travaux);
      }
      setTypesList(fetchedTypes);

      setEditNom(chantier.nom);
      setEditDescription(chantier.description || '');

      const locParts = (chantier.localisation || "").split(" - ");
      const initialRegion = locParts[0] || "Dakar";
      const initialVille = locParts[1] || "";
      const initialSpecification = locParts[2] || "";

      setEditRegion(initialRegion);
      setEditVille(initialVille);
      setEditSpecification(initialSpecification);

      setEditTypeTravaux(chantier.type_travaux);
      setEditDateDebut(chantier.date_debut);
      setEditDateFinPrevue(chantier.date_fin_prevue);
      setEditStatut(chantier.statut);
      setEditChefId(chantier.chef_chantier_id || '');
      setEditContratId(chantier.contrat_id || '');

      setIsEditModalOpen(true);
    } catch (err) {
      alert("Erreur lors de la récupération des listes: " + err.message);
    }
  }

  async function handleEditSubmit(e) {
    e.preventDefault();
    if (!editNom || !editRegion || !editVille || !editTypeTravaux || !editDateDebut || !editDateFinPrevue || !editChefId || !editContratId) {
      alert("Veuillez remplir tous les champs obligatoires (*)");
      return;
    }
    if (new Date(editDateDebut) > new Date(editDateFinPrevue)) {
      alert("⚠️ Incohérence temporelle : La date de début ne peut pas être postérieure à la date de fin.");
      return;
    }

    const finalLocalisation = `${editRegion} - ${editVille} - ${editSpecification}`;

    const payload = {
      nom: editNom,
      description: editDescription,
      localisation: finalLocalisation,
      type_travaux: editTypeTravaux,
      date_debut: editDateDebut,
      date_fin_prevue: editDateFinPrevue,
      statut: editStatut,
      chef_chantier_id: Number(editChefId),
      contrat_id: Number(editContratId)
    };

    try {
      await api.put(`/chantiers/${id}`, payload);
      alert("Le chantier a été mis à jour avec succès !");
      setIsEditModalOpen(false);
      fetchChantier();
    } catch (err) {
      alert("Erreur lors de la mise à jour: " + err.message);
    }
  }

  async function handleDelete() {
    if (!window.confirm("⚠️ Attention : Êtes-vous sûr de vouloir supprimer définitivement ce chantier ainsi que tout son historique (photos, avancements, blocages) ? Cette action est irréversible.")) return;
    try {
      await api.delete(`/chantiers/${id}`);
      alert("Le chantier a été supprimé avec succès !");
      navigate('/chantiers');
    } catch (err) {
      alert("Erreur lors de la suppression du chantier: " + err.message);
    }
  }

  useEffect(() => {
    fetchChantier();
  }, [id]);

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh', flexDirection: 'column', gap: 12 }}>
        <div style={{ width: 40, height: 40, border: `3.5px solid ${T.border}`, borderTopColor: T.orange, borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        <div style={{ fontSize: 13, color: T.textMuted }}>Chargement de la fiche chantier...</div>
      </div>
    );
  }

  if (!chantier) {
    return (
      <div style={{ textAlign: "center", padding: "3rem", color: T.textMuted }}>
        <div style={{ fontSize: 36, marginBottom: 8 }}>🏗️</div>
        <div>Chantier introuvable ou inexistant</div>
        <button style={{ ...S.btn("primary"), marginTop: 12 }} onClick={() => navigate("/chantiers")}>Voir les chantiers</button>
      </div>
    );
  }

  // Est-ce son chantier ?
  const isMyChantier = isChef;
  const canUpdate = isDirectionOrAdmin || isMyChantier;

  // Soumission avancement
  async function handleAvancementSubmit(e) {
    e.preventDefault();
    if (avancementVal === '') return;
    try {
      await api.post(`/chantiers/${id}/avancements`, {
        pourcentage: parseInt(avancementVal),
        commentaire: avancementComment
      });
      setAvancementComment('');
      alert("Taux de réalisation mis à jour avec succès !");
      fetchChantier();
    } catch (err) {
      alert("Erreur lors de la mise à jour: " + err.message);
    }
  }

  // Soumission blocage / alerte
  async function handleBlocageSubmit(e) {
    e.preventDefault();
    if (!blocageTitre || !blocageDesc) return;
    try {
      await api.post(`/chantiers/${id}/blocages`, {
        titre: blocageTitre,
        description: blocageDesc
      });
      setBlocageTitre('');
      setBlocageDesc('');
      alert("Alerte de blocage transmise à la Direction.");
      fetchChantier();
    } catch (err) {
      alert("Erreur lors de la signalisation du blocage: " + err.message);
    }
  }

  // Résolution blocage
  async function handleResolveBlocage(blocageId) {
    try {
      await api.patch(`/blocages/${blocageId}`, { statut: 'resolu' });
      alert("Blocage marqué comme résolu ! Le chantier repasse en cours.");
      fetchChantier();
    } catch (err) {
      alert("Erreur lors de la résolution: " + err.message);
    }
  }

  // Upload photo
  async function handlePhotoUpload(e) {
    e.preventDefault();
    if (!photoFile) return;
    setUploadingPhoto(true);

    const formData = new FormData();
    formData.append('photo', photoFile);
    formData.append('type', photoType);
    formData.append('legende', photoLegende);

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:8000/api/chantiers/${id}/photos`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });

      if (!response.ok) {
        throw new Error("L'upload a échoué");
      }

      setPhotoFile(null);
      setPhotoLegende('');
      // Vider le champ de fichier HTML
      document.getElementById('photo-input-field').value = '';
      alert("Photo ajoutée à la galerie avec succès !");
      fetchChantier();
    } catch (err) {
      alert("Erreur lors de l'envoi de la photo: " + err.message);
    } finally {
      setUploadingPhoto(false);
    }
  }

  async function handleDeletePhoto(photoId) {
    if (!window.confirm("⚠️ Voulez-vous vraiment supprimer cette photo de la galerie ?")) return;
    try {
      await api.delete(`/photos/${photoId}`);
      alert("La photo a été supprimée avec succès !");
      fetchChantier();
    } catch (err) {
      alert("Erreur lors de la suppression de la photo: " + err.message);
    }
  }

  async function handleAddIntervenant(e) {
    e.preventDefault();
    if (!newIntervenantNom || !newIntervenantRole) return;

    const updated = [...intervenants, { nom: newIntervenantNom, role: newIntervenantRole }];
    setSavingIntervenants(true);
    try {
      const response = await api.put(`/chantiers/${id}`, {
        nom: chantier.nom,
        description: chantier.description,
        localisation: chantier.localisation,
        type_travaux: chantier.type_travaux,
        date_debut: chantier.date_debut,
        date_fin_prevue: chantier.date_fin_prevue,
        statut: chantier.statut,
        chef_chantier_id: chantier.chef_chantier_id,
        contrat_id: chantier.contrat_id,
        intervenants: updated
      });
      setIntervenants(response.intervenants || []);
      setNewIntervenantNom('');
      setNewIntervenantRole('');
      alert("Intervenant ajouté avec succès !");
      fetchChantier();
    } catch (err) {
      alert("Erreur lors de l'ajout de l'intervenant: " + err.message);
    } finally {
      setSavingIntervenants(false);
    }
  }

  async function handleDeleteIntervenant(indexToDelete) {
    if (!window.confirm("Voulez-vous vraiment retirer cet intervenant ?")) return;

    const updated = intervenants.filter((_, idx) => idx !== indexToDelete);
    setSavingIntervenants(true);
    try {
      const response = await api.put(`/chantiers/${id}`, {
        nom: chantier.nom,
        description: chantier.description,
        localisation: chantier.localisation,
        type_travaux: chantier.type_travaux,
        date_debut: chantier.date_debut,
        date_fin_prevue: chantier.date_fin_prevue,
        statut: chantier.statut,
        chef_chantier_id: chantier.chef_chantier_id,
        contrat_id: chantier.contrat_id,
        intervenants: updated
      });
      setIntervenants(response.intervenants || []);
      alert("Intervenant retiré avec succès !");
      fetchChantier();
    } catch (err) {
      alert("Erreur lors du retrait de l'intervenant: " + err.message);
    } finally {
      setSavingIntervenants(false);
    }
  }

  // Formatter la photo URL
  const formatPhotoUrl = (url) => {
    if (!url) return '';
    return url.startsWith('http') ? url : `http://localhost:8000/storage/${url}`;
  };

  // Trouver les photos avant/après pour le slider
  const photoAvant = chantier.photos?.find(p => p.type === 'avant');
  const photoApres = chantier.photos?.find(p => p.type === 'apres');

  const tabs = [
    { id: "resume",     label: "Résumé & Galerie" },
    { id: "avancement", label: "Suivi Avancement" },
    { id: "blocage",    label: `Blocages & Alertes (${chantier.blocages?.filter(b => b.statut !== 'resolu').length || 0})` },
    { id: "equipe",     label: "Intervenants" },
  ];

  return (
    <div>
      {/* En-tête */}
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: "1rem", flexWrap: "wrap" }}>
        <button style={S.btn("outline")} onClick={() => navigate("/chantiers")}>← Retour</button>
        <div style={{ flex: 1 }}>
          <div style={S.pageTitle}>{chantier.nom}</div>
          <div style={{ fontSize: 12, color: T.textMuted }}>
            Type: <b>{chantier.type_travaux}</b> · Localisation: <b>{chantier.localisation}</b> · Client: <b>{chantier.contrat?.client?.entreprise || chantier.contrat?.client?.nom}</b>
          </div>
        </div>
        {isDirectionOrAdmin && (
          <div style={{ display: 'flex', gap: 8 }}>
            <button style={{ ...S.btn("outline"), padding: '6px 12px', fontSize: 12.5 }} onClick={openEditModal}>
              Modifier
            </button>
            <button style={{ ...S.btn("outline"), padding: '6px 12px', fontSize: 12.5, color: T.red, borderColor: T.red }} onClick={handleDelete}>
              Supprimer
            </button>
          </div>
        )}
        <StatutBadge statut={chantier.statut} />
      </div>

      {/* Onglets */}
      <div style={{ display: "flex", gap: 2, borderBottom: `1px solid ${T.border}`, marginBottom: "1.25rem", overflowX: "auto" }}>
        {tabs.map(t => (
          <button key={t.id} style={{
            padding: "10px 18px", fontSize: 13, fontWeight: tab === t.id ? 600 : 400,
            color: tab === t.id ? T.blue : T.textMuted, background: "none", border: "none",
            borderBottom: tab === t.id ? `2.5px solid ${T.blue}` : "2.5px solid transparent", cursor: "pointer", whiteSpace: "nowrap",
            transition: 'all 0.15s'
          }} onClick={() => setTab(t.id)}>{t.label}</button>
        ))}
      </div>

      {/* CONTENU ONGLET: RÉSUMÉ & GALERIE */}
      {tab === "resume" && (
        <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '1.5rem' }} className="grid-responsive-2">
          
          {/* Informations Générales */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div style={S.card}>
              <div style={S.cardTitle}>📋 Fiche Technique du Projet</div>
              {[
                ["Référence marché", chantier.contrat?.reference || '-'],
                ["Client", chantier.contrat?.client?.entreprise || chantier.contrat?.client?.nom || '-'],
                ["Adresse du Client", chantier.contrat?.client?.adresse || '-'],
                ["Localisation du chantier", chantier.localisation],
                ["Type d'ouvrage", chantier.type_travaux],
                ["Chef de chantier VICAS", chantier.chef_chantier?.name || 'Non attribué'],
                ["Date de démarrage", chantier.date_debut ? new Date(chantier.date_debut).toLocaleDateString('fr-FR') : '-'],
                ["Date de fin prévisionnelle", chantier.date_fin_prevue ? new Date(chantier.date_fin_prevue).toLocaleDateString('fr-FR') : '-'],
                ["Date de livraison réelle", chantier.date_fin_reelle ? new Date(chantier.date_fin_reelle).toLocaleDateString('fr-FR') : 'En cours de travaux'],
                ["Budget global", chantier.contrat?.montant ? `${Number(chantier.contrat.montant).toLocaleString('fr-FR')} FCFA` : '-'],
              ].map(([k, v]) => (
                <div key={k} style={{ display: "flex", borderBottom: `1px solid ${T.bg}`, padding: '8px 0', fontSize: 13 }}>
                  <div style={{ color: T.textMuted, minWidth: 200, fontWeight: 500 }}>{k}</div>
                  <div style={{ fontWeight: 600, color: T.textPrimary }}>{v}</div>
                </div>
              ))}
            </div>

            {/* Description détaillée */}
            <div style={S.card}>
              <div style={S.cardTitle}>Description des Travaux</div>
              <p style={{ fontSize: 13, lineHeight: 1.6, color: T.textPrimary, margin: 0 }}>
                {chantier.description || "Aucune description détaillée fournie."}
              </p>
            </div>
          </div>

          {/* Avancement & Galerie Photo */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {/* Taux d'avancement */}
            <div style={S.card}>
              <div style={S.cardTitle}>État d'Avancement Global</div>
              <div style={{ marginBottom: 12 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                  <span style={{ fontSize: 13, fontWeight: 500, color: T.textMuted }}>Taux de réalisation</span>
                  <span style={{ fontSize: 22, fontWeight: 800, color: (chantier.statut === "bloque" || chantier.statut === "retard") ? T.red : T.blue }}>{chantier.avancement}%</span>
                </div>
                <ProgressBar pct={chantier.avancement} statut={chantier.statut} />
              </div>
            </div>

            {/* Galerie visuelle avec avant/après */}
            <div style={S.card}>
              <div style={S.cardTitle}>Galerie de Suivi Visuel (Avant / Après)</div>
              
              {/* Slider interactif Avant/Après si les deux photos existent */}
              {photoAvant && photoApres ? (
                <div style={{ marginBottom: 20 }}>
                  <div style={{ fontSize: 12, fontWeight: 600, color: T.textMuted, marginBottom: 8 }}>Glissez le curseur pour comparer :</div>
                  <div style={{ position: 'relative', width: '100%', aspectRatio: '16/10', borderRadius: 8, overflow: 'hidden', userSelect: 'none', border: `1px solid ${T.border}` }}>
                    
                    {/* Image "Après" (Background) */}
                    <img 
                      src={formatPhotoUrl(photoApres.url)} 
                      alt="Après travaux" 
                      style={{ width: '100%', height: '100%', objectFit: 'cover', pointerEvents: 'none' }} 
                    />
                    
                    {/* Badge Après */}
                    <div style={{ position: 'absolute', bottom: 10, right: 10, background: 'rgba(30,125,58,0.85)', color: '#fff', fontSize: 10, padding: '4px 8px', borderRadius: 4, fontWeight: 700, zIndex: 10 }}>APRÈS (Terminé)</div>

                    {/* Image "Avant" (Foreground avec clip-path dépendant du slider) */}
                    <div style={{
                      position: 'absolute', top: 0, left: 0, width: '100%', height: '100%',
                      clipPath: `polygon(0 0, ${sliderPos}% 0, ${sliderPos}% 100%, 0 100%)`
                    }}>
                      <img 
                        src={formatPhotoUrl(photoAvant.url)} 
                        alt="Avant travaux" 
                        style={{ width: '100%', height: '100%', objectFit: 'cover', pointerEvents: 'none' }} 
                      />
                      {/* Badge Avant */}
                      <div style={{ position: 'absolute', bottom: 10, left: 10, background: 'rgba(232,101,10,0.85)', color: '#fff', fontSize: 10, padding: '4px 8px', borderRadius: 4, fontWeight: 700, zIndex: 10 }}>AVANT</div>
                    </div>

                    {/* Ligne séparatrice du slider */}
                    <div style={{
                      position: 'absolute', top: 0, bottom: 0, left: `${sliderPos}%`,
                      width: 2, background: '#ffffff', zIndex: 20, boxShadow: '0 0 10px rgba(0,0,0,0.5)'
                    }}>
                      {/* Poignée centrale */}
                      <div style={{
                        position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)',
                        width: 28, height: 28, borderRadius: '50%', background: '#ffffff', border: `2.5px solid ${T.blue}`,
                        display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, color: T.blue, fontWeight: 800,
                        boxShadow: '0 2px 6px rgba(0,0,0,0.3)', cursor: 'ew-resize'
                      }}>↔</div>
                    </div>

                    {/* Range Input transparent superposé */}
                    <input 
                      type="range" min="0" max="100" value={sliderPos} 
                      onChange={(e) => setSliderPos(e.target.value)}
                      style={{
                        position: 'absolute', top: 0, left: 0, width: '100%', height: '100%',
                        opacity: 0, cursor: 'ew-resize', zIndex: 30
                      }}
                    />
                  </div>
                </div>
              ) : (
                <div style={{ fontSize: 12, color: T.textMuted, padding: 10, background: T.bg, borderRadius: 8, textAlign: 'center', marginBottom: 12 }}>
                  Ajoutez une photo étiquetée "Avant" et une photo "Après" pour activer le curseur de comparaison interactif.
                </div>
              )}

              {/* Galerie photo standard */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(110px, 1fr))', gap: 8, marginBottom: 16 }}>
                {chantier.photos?.map(photo => {
                  const canDeletePhoto = user.role === 'direction' || user.role === 'admin' || (user.role === 'chef_chantier' && Number(photo.uploaded_by) === Number(user.id));
                  return (
                    <div 
                      key={photo.id} 
                      onClick={() => setSelectedPhoto(photo)}
                      style={{ position: 'relative', aspectRatio: '4/3', borderRadius: 8, overflow: 'hidden', border: `1px solid ${T.border}`, cursor: 'pointer' }}
                    >
                      <img 
                        src={formatPhotoUrl(photo.url)} 
                        alt={photo.legende} 
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
                      />
                      <div style={{
                        position: 'absolute', top: 4, right: 4, fontSize: 8, fontWeight: 700,
                        background: photo.type === 'avant' ? T.orange : photo.type === 'apres' ? T.green : T.blue,
                        color: '#fff', padding: '2px 5px', borderRadius: 3, textTransform: 'uppercase'
                      }}>{photo.type}</div>
                      
                      {canDeletePhoto && (
                        <button 
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeletePhoto(photo.id);
                          }}
                          style={{
                            position: 'absolute', bottom: 0, left: 0, right: 0,
                            background: 'rgba(239, 68, 68, 0.95)', color: '#fff',
                            border: 'none', padding: '4px 0',
                            textAlign: 'center', fontSize: 10, cursor: 'pointer', zIndex: 10,
                            fontWeight: 600, transition: 'background 0.2s'
                          }}
                          onMouseEnter={e => e.currentTarget.style.background = '#ef4444'}
                          onMouseLeave={e => e.currentTarget.style.background = 'rgba(239, 68, 68, 0.95)'}
                        >
                          Supprimer
                        </button>
                      )}
                    </div>
                  );
                })}
                
                {chantier.photos?.length === 0 && (
                  <div style={{ gridColumn: 'span 3', padding: '2rem 0', color: T.textMuted, textAlign: 'center', fontSize: 12 }}>
                    Aucune photo dans la galerie
                  </div>
                )}
              </div>

              {/* Formulaire d'envoi de photo pour le chef de chantier */}
              {canUpdate && (
                <form onSubmit={handlePhotoUpload} style={{ borderTop: `1px solid ${T.border}`, paddingTop: 12 }}>
                  <div style={{ fontSize: 12, fontWeight: 700, color: T.textPrimary, marginBottom: 8 }}>Ajouter une photo de suivi</div>
                  <div style={{ display: 'flex', gap: 8, marginBottom: 8 }} className="flex-responsive-column">
                    <select 
                      value={photoType} 
                      onChange={e => setPhotoType(e.target.value)}
                      style={{ ...S.input, fontSize: 12, padding: '6px 8px', flex: 0.8 }}
                    >
                      <option value="avant">Avant travaux</option>
                      <option value="pendant">En cours (Suivi)</option>
                      <option value="apres">Après (Terminé)</option>
                    </select>
                    <input 
                      id="photo-input-field"
                      type="file" 
                      accept="image/*" 
                      required
                      onChange={e => setPhotoFile(e.target.files[0])}
                      style={{ fontSize: 12, flex: 1.2 }}
                    />
                  </div>
                  <input 
                    type="text" 
                    placeholder="Légende de la photo..." 
                    value={photoLegende}
                    onChange={e => setPhotoLegende(e.target.value)}
                    style={{ ...S.input, fontSize: 12, padding: '6px 10px', marginBottom: 8, width: '100%' }}
                  />
                  <button 
                    type="submit" 
                    disabled={uploadingPhoto || !photoFile}
                    style={{ ...S.btn("primary"), padding: '8px 12px', fontSize: 12, width: '100%' }}
                  >
                    {uploadingPhoto ? "Téléversement en cours..." : "Téléverser la photo"}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}

      {/* CONTENU ONGLET: SUIVI AVANCEMENT */}
      {tab === "avancement" && (
        <div style={S.grid2} className="grid-2">
          {/* Timeline historique */}
          <div style={S.card}>
            <div style={S.cardTitle}>📅 Journal des Rapports d'Avancement</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginTop: 10 }}>
              {chantier.avancements?.length === 0 ? (
                <div style={{ padding: '2rem', textAlign: 'center', color: T.textMuted, fontSize: 12 }}>
                  Aucun rapport d'avancement consigné pour le moment.
                </div>
              ) : (
                chantier.avancements?.map((e, i) => (
                  <div key={e.id} style={{ display: "flex", gap: 12 }}>
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                      <div style={{ width: 12, height: 12, borderRadius: "50%", background: T.blue, display: 'flex', alignItems: 'center', justifyContent: 'center', border: `2px solid ${T.bg}` }} />
                      {i < chantier.avancements.length - 1 && <div style={{ width: 2, flex: 1, background: T.border, margin: "4px 0" }} />}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: 13, fontWeight: 700, color: T.textPrimary }}>Taux de réalisation : {e.pourcentage}%</span>
                        <span style={{ fontSize: 10, color: T.textMuted }}>{new Date(e.created_at).toLocaleDateString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                      <div style={{ fontSize: 12, color: T.textPrimary, marginTop: 4, background: T.bg, padding: 8, borderRadius: 6, fontStyle: 'italic' }}>
                        "{e.commentaire || 'Aucun commentaire.'}"
                      </div>
                      <div style={{ fontSize: 10, color: T.textMuted, marginTop: 4 }}>
                        Rédigé par : <b>{e.updated_by?.name || e.updatedBy?.name || 'Chef de chantier'}</b>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Formulaire de rapport pour Chef de chantier */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {canUpdate ? (
              <div style={S.card}>
                <div style={S.cardTitle}>🏗️ Transmettre un nouveau rapport d'avancement</div>
                <form onSubmit={handleAvancementSubmit}>
                  <div style={{ marginBottom: 14 }}>
                    <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: T.textPrimary, marginBottom: 6 }}>Taux d'avancement actuel (%)</label>
                    <input 
                      type="number" 
                      min="0" 
                      max="100" 
                      required
                      value={avancementVal}
                      onChange={e => setAvancementVal(e.target.value)}
                      style={{ ...S.input, width: '100%' }}
                      placeholder="Indiquez le pourcentage (ex: 45)"
                    />
                  </div>
                  <div style={{ marginBottom: 14 }}>
                    <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: T.textPrimary, marginBottom: 6 }}>Commentaires / Notes techniques</label>
                    <textarea 
                      value={avancementComment}
                      onChange={e => setAvancementComment(e.target.value)}
                      style={{ ...S.input, width: '100%', height: 100, resize: 'vertical' }}
                      placeholder="Détaillez l'état d'avancement des travaux (Génie civil, curage, etc.) ou les difficultés rencontrées..."
                    />
                  </div>
                  <button type="submit" style={{ ...S.btn("primary"), width: '100%' }}>
                    Transmettre le rapport d'avancement
                  </button>
                </form>
              </div>
            ) : (
              <div style={{ ...S.card, background: T.grayLight, border: `1px solid ${T.border}` }}>
                <div style={{ fontSize: 13, color: T.textMuted, textAlign: 'center', padding: '1rem 0' }}>
                  🔒 Seuls les chefs de chantiers affectés ou la direction peuvent publier des rapports d'avancement.
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* CONTENU ONGLET: BLOCAGES & ALERTES */}
      {tab === "blocage" && (
        <div style={S.grid2} className="grid-2">
          {/* Liste des blocages */}
          <div style={S.card}>
            <div style={S.cardTitle}>Obstacles et Blocages signalés</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {chantier.blocages?.length === 0 ? (
                <div style={{ padding: '2rem', textAlign: 'center', color: T.textMuted, fontSize: 12 }}>
                  Aucun blocage ou retard n'a été signalé sur ce chantier.
                </div>
              ) : (
                chantier.blocages?.map(b => (
                  <div key={b.id} style={{ 
                    padding: '12px 14px', borderRadius: 8, 
                    background: b.statut === 'resolu' ? '#e2e8f0' : 'rgba(239, 68, 68, 0.05)',
                    border: `1px solid ${b.statut === 'resolu' ? '#cbd5e1' : 'rgba(239, 68, 68, 0.2)'}`
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: 13, fontWeight: 700, color: b.statut === 'resolu' ? T.textMuted : T.red }}>
                        {b.titre}
                      </span>
                      <span style={{ 
                        fontSize: 10, fontWeight: 700, padding: '2px 6px', borderRadius: 4,
                        background: b.statut === 'resolu' ? T.greenLight : b.statut === 'en_cours' ? T.amberLight : T.redLight,
                        color: b.statut === 'resolu' ? T.green : b.statut === 'en_cours' ? '#854f0b' : T.red
                      }}>
                        {b.statut === 'resolu' ? 'Résolu' : b.statut === 'en_cours' ? 'Traitement' : 'Bloquant'}
                      </span>
                    </div>
                    <p style={{ fontSize: 12, color: T.textPrimary, margin: '8px 0', lineHeight: 1.5 }}>
                      {b.description}
                    </p>
                    <div style={{ fontSize: 10, color: T.textMuted, display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: `1px solid ${T.border}`, paddingTop: 6, marginTop: 4 }}>
                      <span>Signalé le : <b>{new Date(b.created_at).toLocaleDateString('fr-FR')}</b></span>
                      
                      {/* Résoudre le blocage (seulement chefs de chantier/direction) */}
                      {canUpdate && b.statut !== 'resolu' && (
                        <button 
                          onClick={() => handleResolveBlocage(b.id)}
                          style={{ background: 'none', border: 'none', color: T.green, fontWeight: 700, cursor: 'pointer', fontSize: 11, padding: 0 }}
                        >
                          Marquer comme résolu
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Formulaire de signalement de blocage */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {canUpdate ? (
              <div style={S.card}>
                <div style={{ ...S.cardTitle, color: T.red }}>Signaler un incident / blocage technique</div>
                <form onSubmit={handleBlocageSubmit}>
                  <div style={{ marginBottom: 14 }}>
                    <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: T.textPrimary, marginBottom: 6 }}>Titre de l'incident / retard</label>
                    <input 
                      type="text" 
                      required
                      value={blocageTitre}
                      onChange={e => setBlocageTitre(e.target.value)}
                      style={{ ...S.input, width: '100%' }}
                      placeholder="ex: Retard livraison canalisations, Grève, etc."
                    />
                  </div>
                  <div style={{ marginBottom: 14 }}>
                    <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: T.textPrimary, marginBottom: 6 }}>Description détaillée</label>
                    <textarea 
                      required
                      value={blocageDesc}
                      onChange={e => setBlocageDesc(e.target.value)}
                      style={{ ...S.input, width: '100%', height: 100, resize: 'vertical' }}
                      placeholder="Détaillez le problème technique ou logistique. Cela changera le statut du chantier en 'Bloqué' et enverra une notification immédiate à la direction générale."
                    />
                  </div>
                  <button type="submit" style={{ ...S.btn("outline"), color: T.red, borderColor: T.red, width: '100%' }}>
                    Déclencher l'alerte de blocage
                  </button>
                </form>
              </div>
            ) : (
              <div style={{ ...S.card, background: T.grayLight, border: `1px solid ${T.border}` }}>
                <div style={{ fontSize: 13, color: T.textMuted, textAlign: 'center', padding: '1rem 0' }}>
                  Seuls les chefs de chantiers affectés ou la direction peuvent signaler des blocages.
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* CONTENU ONGLET: INTERVENANTS */}
      {tab === "equipe" && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {/* Encadrement et Surveillance */}
          <div style={S.card}>
            <div style={S.cardTitle}>Superveillance & Encadrement</div>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 10 }}>
              {/* Chefs de chantier */}
              {chantier.chefs_chantier && chantier.chefs_chantier.length > 0 ? (
                chantier.chefs_chantier.map(chef => (
                  <div key={chef.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 0", borderBottom: `1px solid ${T.border}` }}>
                    <div style={S.avatar(T.blueLight, T.blue)}>
                      {chef.name ? chef.name.split(' ').map(n=>n[0]).join('').slice(0,2).toUpperCase() : 'CC'}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 13, fontWeight: 700, color: T.textPrimary }}>{chef.name}</div>
                      <div style={{ fontSize: 11, color: T.textMuted }}>{chef.email}</div>
                    </div>
                    <span style={S.badge(T.blue, T.blueLight)}>Chef de chantier VICAS</span>
                  </div>
                ))
              ) : (
                <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 0", borderBottom: `1px solid ${T.border}` }}>
                  <div style={S.avatar(T.blueLight, T.blue)}>
                    {chantier.chef_chantier?.name ? chantier.chef_chantier.name.split(' ').map(n=>n[0]).join('').slice(0,2).toUpperCase() : 'CC'}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13, fontWeight: 700, color: T.textPrimary }}>{chantier.chef_chantier?.name || 'Non attribué'}</div>
                    <div style={{ fontSize: 11, color: T.textMuted }}>{chantier.chef_chantier?.email || '-'}</div>
                  </div>
                  <span style={S.badge(T.blue, T.blueLight)}>Chef de chantier VICAS</span>
                </div>
              )}

              {/* Client Responsable */}
              <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 0", borderBottom: `1px solid ${T.border}` }}>
                <div style={S.avatar(T.amberLight, '#854F0B')}>
                  CL
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: '#854F0B' }}>
                    {chantier.contrat?.client?.prenom} {chantier.contrat?.client?.nom} ({chantier.contrat?.client?.entreprise})
                  </div>
                  <div style={{ fontSize: 11, color: T.textMuted }}>
                    Email: {chantier.contrat?.client?.email || '-'} · Tel: {chantier.contrat?.client?.telephone}
                  </div>
                </div>
                <span style={S.badge('#854F0B', T.amberLight)}>Maitre d'Ouvrage (Client)</span>
              </div>
              
              {/* Commercial affecté */}
              <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 0" }}>
                <div style={S.avatar(T.greenLight, '#27500A')}>
                  CO
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: '#27500A' }}>Aminata Diop</div>
                  <div style={{ fontSize: 11, color: T.textMuted }}>a.diop@vicas.sn</div>
                </div>
                <span style={S.badge('#27500A', T.greenLight)}>Commercial Affecté</span>
              </div>
            </div>
          </div>

          {/* Équipe de terrain et Sous-traitants */}
          <div style={S.card}>
            <div style={S.cardTitle}>Équipe de terrain & Intervenants</div>
            
            {/* List of custom crew members */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 12 }}>
              {intervenants.map((item, idx) => (
                <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 12px', background: 'rgba(255,255,255,0.01)', border: `1px solid ${T.border}`, borderRadius: 10 }}>
                  <div style={S.avatar(T.purpleLight, T.purple)}>
                    {item.nom ? item.nom.split(' ').map(n=>n[0]).join('').slice(0,2).toUpperCase() : 'IT'}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13, fontWeight: 700, color: T.textPrimary }}>{item.nom}</div>
                    <div style={{ fontSize: 11, color: T.textMuted }}>{item.role}</div>
                  </div>
                  {canUpdate && (
                    <button 
                      type="button" 
                      onClick={() => handleDeleteIntervenant(idx)}
                      disabled={savingIntervenants}
                      style={{ background: 'none', border: 'none', color: T.red, cursor: 'pointer', fontSize: 12, fontWeight: 600 }}
                    >
                      Retirer
                    </button>
                  )}
                </div>
              ))}

              {intervenants.length === 0 && (
                <div style={{ textAlign: 'center', padding: '1.5rem', color: T.textMuted, fontSize: 12 }}>
                  Aucun intervenant enregistré pour le moment.
                </div>
              )}
            </div>

            {/* Form to Add New Crew Member */}
            {canUpdate && (
              <form onSubmit={handleAddIntervenant} style={{ borderTop: `1px solid ${T.border}`, paddingTop: 16, marginTop: 16 }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: T.textPrimary, marginBottom: 10 }}>Ajouter un intervenant à l'équipe</div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: 10, alignItems: 'end' }} className="flex-responsive-column">
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                    <label style={{ fontSize: 11, color: T.textMuted }}>Nom complet</label>
                    <input 
                      type="text" 
                      required
                      value={newIntervenantNom}
                      onChange={e => setNewIntervenantNom(e.target.value)}
                      placeholder="ex: Ibrahima Fall"
                      style={S.input}
                    />
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                    <label style={{ fontSize: 11, color: T.textMuted }}>Fonction / Rôle</label>
                    <input 
                      type="text" 
                      required
                      value={newIntervenantRole}
                      onChange={e => setNewIntervenantRole(e.target.value)}
                      placeholder="ex: Grutier, Maçon, Conducteur..."
                      style={S.input}
                    />
                  </div>
                  <button 
                    type="submit" 
                    disabled={savingIntervenants}
                    style={{ ...S.btn("primary"), padding: '10px 16px' }}
                  >
                    {savingIntervenants ? 'Ajout...' : 'Ajouter'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Modal Modifier le Chantier */}
      {isEditModalOpen && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(15,23,42,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 999 }}>
          <div style={{ background: T.modalBg, borderRadius: 16, width: '100%', maxWidth: 550, padding: 24, border: `1px solid ${T.border}`, boxShadow: '0 15px 40px rgba(0,0,0,0.15)', animation: 'fadeIn 0.2s ease-out' }}>
            <style>{`@keyframes fadeIn { from { opacity: 0; transform: scale(0.95); } to { opacity: 1; transform: scale(1); } }`}</style>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
              <h3 style={{ fontSize: 18, fontWeight: 700, color: T.textPrimary, margin: 0 }}>
                Modifier la fiche chantier
              </h3>
              <button onClick={() => setIsEditModalOpen(false)} style={{ background: 'none', border: 'none', fontSize: 18, cursor: 'pointer', color: T.textMuted }}>×</button>
            </div>

            <form onSubmit={handleEditSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: 12 }}>
                <div style={S.formGroup}>
                  <label style={S.label}>Nom du chantier *</label>
                  <input 
                    style={S.input} 
                    value={editNom}
                    onChange={e => setEditNom(e.target.value)}
                    required
                  />
                </div>
                <div style={S.formGroup}>
                  <label style={S.label}>Statut *</label>
                  <select 
                    style={{ ...S.input, background: T.modalBg }}
                    value={editStatut}
                    onChange={e => setEditStatut(e.target.value)}
                    required
                  >
                    <option value="planifie">Planifié</option>
                    <option value="en_cours">En cours</option>
                    <option value="bloque">Bloqué</option>
                    <option value="termine">Terminé</option>
                  </select>
                </div>
              </div>

              {/* Dynamic Location Grid 3 */}
              <div style={{ ...S.grid3 }} className="grid-3">
                <div style={S.formGroup}>
                  <label style={S.label}>Région *</label>
                  <select 
                    style={{ ...S.input, background: T.modalBg }}
                    value={editRegion}
                    onChange={e => {
                      setEditRegion(e.target.value);
                      setEditVille('');
                    }}
                    required
                  >
                    {["Dakar", "Thiès", "Diourbel", "Fatick", "Kaffrine", "Kaolack", "Kédougou", "Kolda", "Louga", "Matam", "Saint-Louis", "Sédhiou", "Tambacounda", "Ziguinchor"].map(r => (
                      <option key={r} value={r}>{r}</option>
                    ))}
                  </select>
                </div>

                <div style={S.formGroup}>
                  <label style={S.label}>Ville / Commune *</label>
                  {editRegion === 'Dakar' ? (
                    <select 
                      required 
                      value={editVille} 
                      onChange={e => setEditVille(e.target.value)} 
                      style={{ ...S.input, background: T.modalBg }}
                    >
                      <option value="">— Choisir une commune —</option>
                      <option value="Dakar-Plateau">Dakar-Plateau</option>
                      <option value="Fann">Fann</option>
                      <option value="Médina">Médina</option>
                      <option value="Grand Yoff">Grand Yoff</option>
                      <option value="Pikine">Pikine</option>
                      <option value="Guédiawaye">Guédiawaye</option>
                      <option value="Rufisque">Rufisque</option>
                      <option value="Mbao">Mbao</option>
                    </select>
                  ) : editRegion === 'Thiès' ? (
                    <select 
                      required 
                      value={editVille} 
                      onChange={e => setEditVille(e.target.value)} 
                      style={{ ...S.input, background: T.modalBg }}
                    >
                      <option value="">— Choisir une ville —</option>
                      <option value="Thiès">Thiès</option>
                      <option value="Mbour">Mbour</option>
                    </select>
                  ) : (
                    <input 
                      type="text" 
                      required 
                      value={editVille} 
                      placeholder="Ex: Touba, Matam..." 
                      onChange={e => setEditVille(e.target.value)} 
                      style={S.input}
                    />
                  )}
                </div>

                <div style={S.formGroup}>
                  <label style={S.label}>Rue / Spécifications</label>
                  <input 
                    type="text" 
                    value={editSpecification} 
                    placeholder="Ex: Rue 12, Villa 4..." 
                    onChange={e => setEditSpecification(e.target.value)} 
                    style={S.input}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div style={S.formGroup}>
                  <label style={S.label}>Type d'ouvrage *</label>
                  <select 
                    style={{ ...S.input, background: T.modalBg }}
                    value={editTypeTravaux}
                    onChange={e => setEditTypeTravaux(e.target.value)}
                    required
                  >
                    <option value="" disabled>Sélectionner un type...</option>
                    {typesList.map(t => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>
                <div style={S.formGroup}>
                  <label style={S.label}>Chef de chantier *</label>
                  <select 
                    style={{ ...S.input, background: T.modalBg }}
                    value={editChefId}
                    onChange={e => setEditChefId(e.target.value)}
                    required
                  >
                    <option value="" disabled>Sélectionner un chef...</option>
                    {usersList.map(u => (
                      <option key={u.id} value={u.id}>{u.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div style={S.formGroup}>
                  <label style={S.label}>Contrat de base *</label>
                  <select 
                    style={{ ...S.input, background: T.modalBg }}
                    value={editContratId}
                    onChange={e => {
                      const val = e.target.value;
                      setEditContratId(val);
                      const selected = contratsList.find(c => Number(c.id) === Number(val));
                      if (selected) {
                        if (selected.date_debut) setEditDateDebut(selected.date_debut);
                        if (selected.date_fin) setEditDateFinPrevue(selected.date_fin);
                      }
                    }}
                    required
                  >
                    <option value="" disabled>Sélectionner un contrat...</option>
                    {contratsList.map(co => (
                      <option key={co.id} value={co.id}>{co.reference} ({co.client?.entreprise || co.client?.nom})</option>
                    ))}
                  </select>
                </div>
                <div style={S.formGroup}>
                  <label style={S.label}>Date de démarrage *</label>
                  <input 
                    type="date"
                    style={S.input} 
                    value={editDateDebut}
                    onChange={e => setEditDateDebut(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 12 }}>
                <div style={S.formGroup}>
                  <label style={S.label}>Date de fin prévue *</label>
                  <input 
                    type="date"
                    style={S.input} 
                    value={editDateFinPrevue}
                    onChange={e => setEditDateFinPrevue(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div style={S.formGroup}>
                <label style={S.label}>Description détaillée</label>
                <textarea 
                  style={{ ...S.input, height: 60, resize: 'none' }}
                  placeholder="Objet et détails du chantier..."
                  value={editDescription}
                  onChange={e => setEditDescription(e.target.value)}
                />
              </div>

              <div style={{ display: 'flex', gap: 12, marginTop: 10 }}>
                <button type="button" onClick={() => setIsEditModalOpen(false)} style={{ ...S.btn("outline"), flex: 1 }}>
                  Annuler
                </button>
                <button type="submit" style={{ ...S.btn("primary"), flex: 1 }}>
                  Enregistrer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Fullscreen Photo Lightbox Modal */}
      {selectedPhoto && (
        <div 
          onClick={() => setSelectedPhoto(null)}
          style={{
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
            background: 'rgba(11, 15, 25, 0.85)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            zIndex: 9999, padding: 24,
            animation: 'fadeIn 0.2s ease',
            backdropFilter: 'blur(8px)',
            WebkitBackdropFilter: 'blur(8px)'
          }}
        >
          <div 
            onClick={e => e.stopPropagation()}
            style={{
              background: T.modalBg,
              borderRadius: 20,
              maxWidth: 750,
              width: '100%',
              overflow: 'hidden',
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
              animation: 'zoomIn 0.25s cubic-bezier(0.34, 1.56, 0.64, 1)',
              border: `1px solid ${T.border}`,
              display: 'flex',
              flexDirection: 'column'
            }}
          >
            {/* Header info */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 20px', borderBottom: `1px solid ${T.border}` }}>
              <div>
                <h4 style={{ fontSize: 14, fontWeight: 800, color: T.textPrimary, margin: 0 }}>
                  {chantier.nom || 'Suivi photo Vicas'}
                </h4>
                <span style={{ fontSize: 10, color: T.textMuted }}>
                  Ajoutée le {new Date(selectedPhoto.created_at).toLocaleDateString('fr-FR')}
                </span>
              </div>
              <button 
                onClick={() => setSelectedPhoto(null)} 
                style={{
                  background: 'none', border: 'none',
                  fontSize: 22, cursor: 'pointer', color: T.textMuted
                }}
              >
                ×
              </button>
            </div>

            {/* Photo preview container */}
            <div style={{ background: '#070a13', display: 'flex', alignItems: 'center', justifyContent: 'center', maxHeight: '60vh', overflow: 'hidden' }}>
              <img 
                src={formatPhotoUrl(selectedPhoto.url)} 
                alt={selectedPhoto.legende} 
                style={{ maxWidth: '100%', maxHeight: '60vh', objectFit: 'contain' }} 
              />
            </div>

            {/* Footer info & button */}
            <div style={{ padding: '16px 20px', borderTop: `1px solid ${T.border}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
              <div style={{ flex: 1, minWidth: 200 }}>
                <span style={S.badge(
                  selectedPhoto.type === "avant" ? T.coral : selectedPhoto.type === "apres" ? T.green : T.blue,
                  selectedPhoto.type === "avant" ? T.coralLight : selectedPhoto.type === "apres" ? T.greenLight : T.blueLight
                )}>
                  {selectedPhoto.type === 'avant' ? 'Avant travaux' : selectedPhoto.type === 'apres' ? 'Après travaux' : 'Suivi en cours'}
                </span>
                <p style={{ fontSize: 12.5, color: T.textSecondary, margin: '8px 0 0 0', fontStyle: 'italic' }}>
                  "{selectedPhoto.legende || 'Aucune légende enregistrée pour cette photo.'}"
                </p>
              </div>
              
              <div style={{ display: 'flex', gap: 8 }}>
                {(user.role === 'direction' || user.role === 'admin' || (user.role === 'chef_chantier' && Number(selectedPhoto.uploaded_by) === Number(user.id))) && (
                  <button 
                    onClick={() => {
                      handleDeletePhoto(selectedPhoto.id);
                      setSelectedPhoto(null);
                    }}
                    style={{ ...S.btn("outline"), color: T.red, borderColor: T.red }}
                  >
                    Supprimer
                  </button>
                )}
                <a 
                  href={formatPhotoUrl(selectedPhoto.url)}
                  download={`photo_vicas_${selectedPhoto.id}.jpg`}
                  target="_blank"
                  rel="noreferrer"
                  style={{ ...S.btn("outline"), textDecoration: 'none', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}
                >
                  Télécharger
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
