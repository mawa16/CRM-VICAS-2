import { useState, useRef, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Login from './pages/Login';
import { S } from './styles/shared';
import { T } from './styles/tokens';
import { api } from './utils/api';

import Dashboard from './pages/Dashboard';
import Chantiers from './pages/Chantiers';
import ChantierDetail from './pages/ChantierDetail';
import FicheChantier from './pages/FicheChantier';
import Clients from './pages/Clients';
import Contrats from './pages/Contrats';
import Rapports from './pages/Rapports';
import Alertes from './pages/Alertes';
import Galerie from './pages/Galerie';
import Utilisateurs from './pages/Utilisateurs';
import Parametres from './pages/Parametres';

function UserMenu({ user, onLogout }) {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  // Fermer si clic extérieur
  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const displayName = user.name || user.nom || 'Utilisateur';
  const initiales = displayName.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();

  const roleColor = {
    'admin':            { bg: T.blueLight,   color: T.blue   },
    'direction':        { bg: T.blueLight,   color: T.blue   },
    'chef_chantier':    { bg: T.orangeLight,  color: '#8B3A06'},
    'commercial':       { bg: T.greenLight,   color: T.green  },
    'Direction':        { bg: T.blueLight,   color: T.blue   },
    'Chef de chantier': { bg: T.orangeLight,  color: '#8B3A06'},
    'Commercial':       { bg: T.greenLight,   color: T.green  },
  }[user.role] || { bg: T.grayLight, color: T.textMuted };

  const getRoleLabel = (r) => {
    if (r === 'admin') return 'Administrateur';
    if (r === 'direction') return 'Direction';
    if (r === 'chef_chantier') return 'Chef de chantier';
    if (r === 'commercial') return 'Commercial';
    return r;
  };

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      {/* Bouton avatar */}
      <button
        onClick={() => setOpen(o => !o)}
        style={{
          display: 'flex', alignItems: 'center', gap: 8,
          background: open ? T.bluePale : 'transparent',
          border: `1px solid ${open ? T.blue : T.border}`,
          borderRadius: 9, padding: '5px 10px 5px 5px',
          cursor: 'pointer', transition: 'all 0.15s',
        }}
        onMouseEnter={e => { if (!open) { e.currentTarget.style.background = T.bg; e.currentTarget.style.borderColor = T.grayMid; }}}
        onMouseLeave={e => { if (!open) { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.borderColor = T.border; }}}
      >
        {/* Avatar */}
        <div style={{
          width: 30, height: 30, borderRadius: '50%',
          background: `linear-gradient(135deg, ${T.blueDark}, ${T.blue})`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 11, fontWeight: 700, color: '#fff', flexShrink: 0,
          border: `2px solid rgba(232,101,10,0.5)`,
        }}>{initiales}</div>
        {/* Nom + rôle */}
        <div style={{ textAlign: 'left', lineHeight: 1 }}>
          <div style={{ fontSize: 12, fontWeight: 600, color: T.textPrimary }}>{displayName.split(' ')[0]}</div>
          <div style={{ fontSize: 10, color: T.textMuted, marginTop: 2 }}>{getRoleLabel(user.role)}</div>
        </div>
        {/* Chevron */}
        <span style={{
          fontSize: 10, color: T.textMuted, marginLeft: 2,
          transform: open ? 'rotate(180deg)' : 'none',
          transition: 'transform 0.2s', display: 'inline-block',
        }}>▾</span>
      </button>

      {/* Dropdown */}
      {open && (
        <div style={{
          position: 'absolute', top: 'calc(100% + 8px)', right: 0,
          width: 220, background: T.modalBg,
          border: `1px solid ${T.border}`, borderRadius: 12,
          boxShadow: '0 12px 40px rgba(0, 0, 0, 0.15)',
          overflow: 'hidden', zIndex: 999,
          animation: 'fadeDown 0.15s ease',
        }}>
          <style>{`@keyframes fadeDown { from { opacity:0; transform:translateY(-6px);} to { opacity:1; transform:none; } }`}</style>

          {/* En-tête utilisateur */}
          <div style={{ padding: '14px 16px', borderBottom: `1px solid ${T.border}` }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{
                width: 40, height: 40, borderRadius: '50%',
                background: `linear-gradient(135deg, ${T.blueDark}, ${T.blue})`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 14, fontWeight: 700, color: '#fff', flexShrink: 0,
                border: `2px solid rgba(232,101,10,0.5)`,
              }}>{initiales}</div>
              <div>
                <div style={{ fontSize: 13, fontWeight: 600, color: T.textPrimary }}>{displayName}</div>
                <div style={{ fontSize: 11, color: T.textMuted, marginTop: 1 }}>{user.email}</div>
              </div>
            </div>
            {/* Badge rôle */}
            <div style={{
              marginTop: 10,
              display: 'inline-flex', alignItems: 'center', gap: 4,
              background: roleColor.bg, color: roleColor.color,
              fontSize: 11, fontWeight: 600, padding: '3px 10px',
              borderRadius: 20,
            }}>
              { (user.role === 'Direction' || user.role === 'direction') ? '👑' : (user.role === 'Chef de chantier' || user.role === 'chef_chantier') ? '🏗️' : '🤝' }
              {getRoleLabel(user.role)}
            </div>
          </div>

          {/* Items menu */}
          {[
            { icon: '👤', label: 'Mon profil',       action: () => navigate('/parametres')  },
            { icon: '⚙️', label: 'Paramètres',       action: () => navigate('/parametres')  },
            { icon: '🔔', label: 'Notifications',    action: () => navigate('/alertes')  },
          ].map((item, i) => (
            <button key={i} onClick={() => { setOpen(false); if (item.action) item.action(); }} style={{
              width: '100%', display: 'flex', alignItems: 'center', gap: 10,
              padding: '10px 16px', background: 'none', border: 'none',
              fontSize: 13, color: T.textPrimary, cursor: 'pointer', textAlign: 'left',
              transition: 'background 0.12s',
            }}
              onMouseEnter={e => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)'}
              onMouseLeave={e => e.currentTarget.style.background = 'none'}
            >
              <span style={{ fontSize: 15 }}>{item.icon}</span>
              {item.label}
            </button>
          ))}

          {/* Séparateur */}
          <div style={{ height: 1, background: T.border, margin: '4px 0' }} />

          {/* Déconnexion */}
          <button
            onClick={() => { setOpen(false); onLogout(); }}
            style={{
              width: '100%', display: 'flex', alignItems: 'center', gap: 10,
              padding: '10px 16px', background: 'none', border: 'none',
              fontSize: 13, color: T.red, cursor: 'pointer', textAlign: 'left',
              transition: 'background 0.12s', fontWeight: 500,
            }}
            onMouseEnter={e => e.currentTarget.style.background = T.redLight}
            onMouseLeave={e => e.currentTarget.style.background = 'none'}
          >
            <span style={{ fontSize: 15 }}>🚪</span>
            Se déconnecter
          </button>
        </div>
      )}
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('user');
    return saved ? JSON.parse(saved) : null;
  });

  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem('theme');
    return saved ? saved : 'light';
  });

  // Global report modal states
  const [chantiers, setChantiers] = useState([]);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [selectedChantierId, setSelectedChantierId] = useState('');
  const [pourcentage, setPourcentage] = useState('');
  const [commentaire, setCommentaire] = useState('');
  const [submittingReport, setSubmittingReport] = useState(false);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    if (user) {
      api.get('/chantiers').then(data => {
        setChantiers(data || []);
      }).catch(err => console.error("Erreur chargement chantiers pour modal:", err));
    }
  }, [user]);

  const toggleTheme = () => {
    const next = theme === 'light' ? 'dark' : 'light';
    setTheme(next);
    localStorage.setItem('theme', next);
  };

  const handleReportSubmit = async (e) => {
    e.preventDefault();
    if (!selectedChantierId || pourcentage === '') {
      alert("Veuillez remplir les champs obligatoires (*)");
      return;
    }
    setSubmittingReport(true);
    try {
      await api.post(`/chantiers/${selectedChantierId}/avancements`, {
        pourcentage: parseInt(pourcentage),
        commentaire
      });
      alert("Rapport d'avancement soumis avec succès !");
      setIsReportModalOpen(false);
      setSelectedChantierId('');
      setPourcentage('');
      setCommentaire('');
      // Recharger la page pour voir les changements
      window.location.reload();
    } catch (err) {
      alert("Erreur lors de la soumission du rapport: " + err.message);
    } finally {
      setSubmittingReport(false);
    }
  };

  if (!user) {
    return <Login onLogin={(account) => setUser(account)} />;
  }

  // Filtrer les chantiers : le chef de chantier ne voit que ses chantiers
  const myChantiers = user.role === 'chef_chantier' 
    ? chantiers.filter(c => Number(c.chef_chantier_id) === Number(user.id))
    : chantiers;

  const canWriteReport = ['admin', 'direction', 'chef_chantier'].includes(user.role);

  return (
    <BrowserRouter>
      <div style={{ display: "flex", minHeight: "100vh", background: T.bg }}>
        <Sidebar />
        <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
          {/* Top bar */}
          <header style={{
            height: 56,
            background: T.headerBg,
            backdropFilter: 'blur(12px)',
            WebkitBackdropFilter: 'blur(12px)',
            borderBottom: `1px solid ${T.border}`,
            display: "flex",
            alignItems: "center",
            padding: "0 1.5rem",
            gap: 12,
            flexShrink: 0,
            boxShadow: "0 4px 30px rgba(0, 0, 0, 0.05)",
            zIndex: 100,
          }}>
            {/* Indicateur en ligne */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <div style={{
                width: 7, height: 7, borderRadius: "50%",
                background: T.green,
                boxShadow: "0 0 0 2px rgba(34, 197, 94, 0.2)",
              }} />
              <span style={{ fontSize: 11, color: T.textMuted }}>En ligne</span>
            </div>

            <div style={{ flex: 1 }} />

            {/* Quick Action Button: + Rapport (Chef, Admin, Direction) */}
            {canWriteReport && (
              <button 
                onClick={() => setIsReportModalOpen(true)}
                style={{
                  ...S.btn("primary"),
                  padding: '6px 14px',
                  fontSize: 12,
                  marginRight: 6
                }}
              >
                📝 + Rapport rapide
              </button>
            )}

            {/* Theme Toggle Button */}
            <button 
              onClick={toggleTheme}
              style={{
                background: 'rgba(255, 255, 255, 0.03)',
                border: `1px solid ${T.border}`,
                borderRadius: 10,
                width: 34,
                height: 34,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 14,
                marginRight: 6,
                transition: 'all 0.15s',
                color: T.textPrimary
              }}
              title={theme === 'dark' ? "Thème clair" : "Thème sombre"}
            >
              {theme === 'dark' ? '☀️' : '🌙'}
            </button>

            {/* Menu utilisateur */}
            <UserMenu user={user} onLogout={() => setUser(null)} />
          </header>

          <main style={S.main}>
            <Routes>
              <Route path="/" element={
                user.role === 'admin'
                  ? <Navigate to="/utilisateurs" />
                  : user.role === 'commercial'
                    ? <Navigate to="/clients" />
                    : <Dashboard />
              } />
              <Route path="/chantiers" element={['direction', 'chef_chantier'].includes(user.role) ? <Chantiers /> : <Navigate to="/" />} />
              <Route path="/chantiers/:id" element={['direction', 'chef_chantier'].includes(user.role) ? <ChantierDetail /> : <Navigate to="/" />} />
              <Route path="/fiche" element={user.role === 'direction' ? <FicheChantier /> : <Navigate to="/" />} />
              <Route path="/clients" element={['direction', 'commercial'].includes(user.role) ? <Clients /> : <Navigate to="/" />} />
              <Route path="/contrats" element={['direction', 'commercial'].includes(user.role) ? <Contrats /> : <Navigate to="/" />} />
              <Route path="/rapports" element={user.role === 'direction' ? <Rapports /> : <Navigate to="/" />} />
              <Route path="/alertes" element={user.role === 'direction' ? <Alertes /> : <Navigate to="/" />} />
              <Route path="/galerie" element={user.role !== 'admin' ? <Galerie /> : <Navigate to="/utilisateurs" />} />
              <Route path="/utilisateurs" element={['admin', 'direction'].includes(user.role) ? <Utilisateurs /> : <Navigate to="/" />} />
              <Route path="/parametres" element={['admin', 'direction'].includes(user.role) ? <Parametres /> : <Navigate to="/" />} />
              <Route path="*" element={<Dashboard />} />
            </Routes>
          </main>
        </div>
      </div>

      {/* Global Quick Report Modal overlay */}
      {isReportModalOpen && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(15,23,42,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 999 }}>
          <div style={{ background: T.modalBg, borderRadius: 16, width: '100%', maxWidth: 450, padding: 24, border: `1px solid ${T.border}`, boxShadow: '0 15px 40px rgba(0,0,0,0.15)', animation: 'fadeIn 0.2s ease-out' }}>
            <style>{`@keyframes fadeIn { from { opacity: 0; transform: scale(0.95); } to { opacity: 1; transform: scale(1); } }`}</style>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
              <h3 style={{ fontSize: 17, fontWeight: 700, color: T.textPrimary, margin: 0 }}>📝 Nouveau Rapport d'Avancement</h3>
              <button onClick={() => setIsReportModalOpen(false)} style={{ background: 'none', border: 'none', fontSize: 18, cursor: 'pointer', color: T.textMuted }}>×</button>
            </div>

            <form onSubmit={handleReportSubmit}>
              <div style={{ ...S.formGroup, marginBottom: 12 }}>
                <label style={S.label}>Sélectionner le chantier *</label>
                <select 
                  required
                  value={selectedChantierId}
                  onChange={e => setSelectedChantierId(e.target.value)}
                  style={S.input}
                >
                  <option value="">— Choisir un chantier —</option>
                  {myChantiers.map(c => (
                    <option key={c.id} value={c.id}>
                      {c.nom} ({c.localisation})
                    </option>
                  ))}
                </select>
              </div>

              <div style={{ ...S.formGroup, marginBottom: 12 }}>
                <label style={S.label}>Taux d'avancement actuel *</label>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <input 
                    type="range" 
                    min="0" 
                    max="100" 
                    required
                    value={pourcentage} 
                    onChange={e => setPourcentage(e.target.value)} 
                    style={{ flex: 1 }} 
                  />
                  <input 
                    type="number" 
                    min="0" 
                    max="100"
                    required
                    value={pourcentage}
                    onChange={e => setPourcentage(e.target.value)}
                    style={{ ...S.input, width: 70, textAlign: 'center' }} 
                  />
                  <span style={{ fontSize: 13, fontWeight: 700, color: T.textSecondary }}>%</span>
                </div>
              </div>

              <div style={{ ...S.formGroup, marginBottom: 20 }}>
                <label style={S.label}>Commentaire / Observations du terrain</label>
                <textarea 
                  value={commentaire} 
                  onChange={e => setCommentaire(e.target.value)} 
                  style={{ ...S.input, minHeight: 90, resize: 'vertical' }} 
                  placeholder="Décrivez l'avancement des travaux (ex: coulage dalle terminé, curage en cours...)" 
                />
              </div>

              <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
                <button type="button" onClick={() => setIsReportModalOpen(false)} style={S.btn("outline")} disabled={submittingReport}>Annuler</button>
                <button type="submit" style={S.btn("primary")} disabled={submittingReport}>
                  {submittingReport ? "Soumission..." : "Soumettre le rapport"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </BrowserRouter>
  );
}
