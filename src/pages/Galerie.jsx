import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { T } from '../styles/tokens';
import { S } from '../styles/shared';
import { api } from '../utils/api';

export default function Galerie() {
  const navigate = useNavigate();
  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filtre, setFiltre] = useState("Tous");
  const [selectedPhoto, setSelectedPhoto] = useState(null);

  const user = JSON.parse(localStorage.getItem('user') || '{}') || {};
  const role = user.role;

  useEffect(() => {
    async function loadPhotos() {
      try {
        const data = await api.get('/photos');
        const list = role === 'chef_chantier'
          ? (data || []).filter(p => p.chantier && Number(p.chantier.chef_chantier_id) === Number(user.id))
          : (data || []);
        setPhotos(list);
      } catch (err) {
        console.error("Erreur de récupération de la galerie:", err);
      } finally {
        setLoading(false);
      }
    }
    loadPhotos();
  }, [role, user.id]);

  async function handleDeletePhoto(photoId) {
    if (!window.confirm("⚠️ Voulez-vous vraiment supprimer cette photo ?")) return;
    try {
      await api.delete('/photos/' + photoId);
      alert("La photo a été supprimée avec succès !");
      setPhotos(prev => prev.filter(p => p.id !== photoId));
      setSelectedPhoto(null);
    } catch (err) {
      alert("Erreur lors de la suppression de la photo: " + err.message);
    }
  }

  const tags = [
    { label: "Tous", value: "Tous" },
    { label: "Avant travaux", value: "avant" },
    { label: "En cours (Suivi)", value: "pendant" },
    { label: "Après travaux (Terminé)", value: "apres" },
  ];

  const data = photos.filter(p => filtre === "Tous" || p.type === filtre);

  const formatUploaderName = (photo) => {
    const author = photo.auteur;
    if (!author) return 'Chef de chantier';
    const roleLabels = {
      'chef_chantier': 'Chef de chantier',
      'direction': 'Direction',
      'admin': 'Administrateur',
      'commercial': 'Commercial'
    };
    const label = roleLabels[author.role] || 'Chef de chantier';
    return `${label}, ${author.name}`;
  };

  // Formatter la photo URL
  const formatPhotoUrl = (url) => {
    if (!url) return '';
    return url.startsWith('http') ? url : `http://localhost:8000/storage/${url}`;
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh', flexDirection: 'column', gap: 12 }}>
        <div style={{ width: 40, height: 40, border: `3.5px solid ${T.border}`, borderTopColor: T.orange, borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        <div style={{ fontSize: 13, color: T.textMuted }}>Chargement de la galerie photos...</div>
      </div>
    );
  }

  return (
    <div>
      <div style={S.sectionHeader}>
        <div>
          <div style={S.pageTitle}>Galerie photos</div>
          <div style={S.pageSub}>Suivi visuel des chantiers en cours — {photos.length} photos enregistrées</div>
        </div>
      </div>

      <div style={{ display: "flex", gap: 8, marginBottom: "1.25rem", flexWrap: 'wrap' }}>
        {tags.map(t => (
          <button key={t.value} style={S.filterBtn(filtre === t.value)} onClick={() => setFiltre(t.value)}>{t.label}</button>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: "1rem" }} className="grid-4">
        {data.map(p => (
          <div 
            key={p.id} 
            style={{ ...S.card, padding: 0, overflow: "hidden", cursor: "pointer", display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}
            onClick={() => setSelectedPhoto(p)}
          >
            <div style={{ aspectRatio: "4/3", width: '100%', overflow: 'hidden', background: T.grayLight }}>
              <img 
                src={formatPhotoUrl(p.url)} 
                alt={p.legende || 'Photo de suivi'} 
                style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.3s ease' }}
                onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.05)'}
                onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
              />
            </div>
            
            <div style={{ padding: "12px" }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: T.textPrimary, marginBottom: 4, textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                {p.chantier?.nom || 'Chantier Vicas'}
              </div>
              <div style={{ fontSize: 11, color: T.textPrimary, marginBottom: 8, fontStyle: 'italic' }}>
                "{p.legende || 'Aucune légende.'}"
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderTop: `1px solid ${T.bg}`, paddingTop: 8 }}>
                <span style={S.badge(
                  p.type === "avant" ? T.coral : p.type === "apres" ? T.green : T.blue,
                  p.type === "avant" ? T.coralLight : p.type === "apres" ? T.greenLight : T.blueLight
                )}>
                  {p.type === 'avant' ? 'Avant' : p.type === 'apres' ? 'Après' : 'Pendant'}
                </span>
                <span style={{ fontSize: 10, color: T.textMuted }}>
                  {new Date(p.created_at).toLocaleDateString('fr-FR')}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {data.length === 0 && (
        <div style={{ textAlign: "center", padding: "4rem 0", color: T.textMuted }}>
          <div style={{ fontSize: 14, fontWeight: 600 }}>Aucune photo trouvée</div>
          <div style={{ fontSize: 12, marginTop: 4 }}>Aucune photo ne correspond au filtre sélectionné.</div>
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
          <style>{`
            @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
            @keyframes zoomIn { from { transform: scale(0.95); } to { transform: scale(1); } }
          `}</style>
          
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
                  {selectedPhoto.chantier?.nom || 'Chantier Vicas'}
                </h4>
                <span style={{ fontSize: 10, color: T.textMuted }}>
                  Ajoutée le {new Date(selectedPhoto.created_at).toLocaleDateString('fr-FR')} par {formatUploaderName(selectedPhoto)}
                </span>
              </div>
              <button 
                onClick={() => setSelectedPhoto(null)} 
                style={{
                  background: 'rgba(255,255,255,0.05)', border: `1px solid ${T.border}`,
                  fontSize: 16, cursor: 'pointer', color: T.textPrimary,
                  width: 32, height: 32, borderRadius: '50%',
                  display: 'flex', alignItems: 'center', justifyContent: 'center'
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
                <button 
                  onClick={() => {
                    setSelectedPhoto(null);
                    navigate(`/chantiers/${selectedPhoto.chantier_id}`);
                  }}
                  style={S.btn("primary")}
                >
                  Fiche chantier →
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
