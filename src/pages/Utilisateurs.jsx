import { useState, useEffect } from 'react';
import { T } from '../styles/tokens';
import { S } from '../styles/shared';
import { api } from '../utils/api';

export default function Utilisateurs() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [search, setSearch] = useState("");

  // Form fields for new user
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('chef_chantier');
  const [submitting, setSubmitting] = useState(false);

  async function loadUsers() {
    try {
      const data = await api.get('/users');
      setUsers(data || []);
    } catch (err) {
      console.error("Erreur de chargement des utilisateurs:", err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadUsers();
  }, []);

  async function handleToggleActive(id) {
    try {
      await api.patch(`/users/${id}/toggle-active`);
      alert("Statut d'accès de l'utilisateur mis à jour !");
      loadUsers();
    } catch (err) {
      alert("Erreur lors de la mise à jour: " + err.message);
    }
  }

  async function handleDeleteUser(id, name) {
    if (!window.confirm(`Voulez-vous vraiment supprimer définitivement le compte de ${name} ?`)) {
      return;
    }
    try {
      await api.delete(`/users/${id}`);
      alert("Compte utilisateur supprimé avec succès !");
      loadUsers();
    } catch (err) {
      alert("Erreur lors de la suppression: " + err.message);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!name || !email || !password || !role) {
      alert("Veuillez remplir tous les champs !");
      return;
    }
    setSubmitting(true);
    try {
      await api.post('/users', {
        name,
        email,
        password,
        role
      });
      alert("Nouvel utilisateur créé avec succès !");
      setIsModalOpen(false);
      setName('');
      setEmail('');
      setPassword('');
      setRole('chef_chantier');
      loadUsers();
    } catch (err) {
      alert("Erreur lors de la création: " + err.message);
    } finally {
      setSubmitting(false);
    }
  }

  const getRoleLabel = (r) => {
    if (r === 'admin') return 'Administrateur';
    if (r === 'direction') return 'Direction';
    if (r === 'chef_chantier') return 'Chef de chantier';
    if (r === 'commercial') return 'Commercial';
    return r;
  };

  const getRoleBadgeColors = (r) => {
    if (r === 'admin') return { bg: T.blueLight, color: T.blue };
    if (r === 'direction') return { bg: T.blueLight, color: T.blue };
    if (r === 'chef_chantier') return { bg: T.amberLight, color: '#854F0B' };
    if (r === 'commercial') return { bg: T.greenLight, color: T.green };
    return { bg: T.grayLight, color: T.textMuted };
  };

  // Filtrer les utilisateurs
  const data = users.filter(u => 
    u.name.toLowerCase().includes(search.toLowerCase()) || 
    u.email.toLowerCase().includes(search.toLowerCase())
  );

  // Compter par rôles
  const adminCount = users.filter(u => u.role === 'admin').length;
  const directionCount = users.filter(u => u.role === 'direction').length;
  const chefCount = users.filter(u => u.role === 'chef_chantier').length;
  const commCount = users.filter(u => u.role === 'commercial').length;

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh', flexDirection: 'column', gap: 12 }}>
        <div style={{ width: 40, height: 40, border: `3.5px solid ${T.border}`, borderTopColor: T.orange, borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        <div style={{ fontSize: 13, color: T.textMuted }}>Chargement des comptes utilisateurs...</div>
      </div>
    );
  }

  return (
    <div>
      <div style={S.sectionHeader}>
        <div>
          <div style={S.pageTitle}>Comptes Utilisateurs</div>
          <div style={S.pageSub}>Administration des accès et validation des profils</div>
        </div>
        <button style={S.btn("primary")} onClick={() => setIsModalOpen(true)}>+ Nouvel utilisateur</button>
      </div>

      {/* Cartes stats rôles */}
      <div className="grid-4" style={{ ...S.grid4, marginBottom: '1.5rem' }}>
        {[
          { role: "Administrateurs", count: adminCount, desc: "Gère les comptes et accès", color: T.blue },
          { role: "Direction Générale", count: directionCount, desc: "Pilote et consulte les chantiers", color: T.blue },
          { role: "Chefs de chantiers", count: chefCount, desc: "Saisie d'avancement et photos", color: '#fb923c' },
          { role: "Commerciaux", count: commCount, desc: "Gestion des clients et contrats", color: T.green }
        ].map((r, i) => (
          <div key={i} style={{ ...S.card, borderTop: `4px solid ${r.color}`, padding: '16px' }} className="bento-card">
            <div style={{ fontSize: 24, fontWeight: 800, color: r.color }}>{r.count}</div>
            <div style={{ fontSize: 13, fontWeight: 700, margin: "4px 0", color: T.textPrimary }}>{r.role}</div>
            <div style={{ fontSize: 11, color: T.textMuted }}>{r.desc}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', marginBottom: '1rem', justifyContent: 'flex-end' }}>
        <input 
          style={{ ...S.input, width: 260 }} 
          placeholder="🔍 Rechercher un utilisateur..." 
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      {/* Tableau utilisateurs */}
      <div style={{ ...S.card, padding: 0, overflow: "hidden" }}>
        <div style={{ overflowX: "auto" }}>
          <table style={S.table}>
            <thead>
              <tr>
                {["Utilisateur", "Rôle", "E-mail", "Date de création", "Statut", "Actions"].map(h => (
                  <th key={h} style={S.th}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.map(u => {
                const colors = getRoleBadgeColors(u.role);
                const initiales = u.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
                
                return (
                  <tr key={u.id}>
                    <td style={S.td}>
                      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <div style={S.avatar(colors.bg, colors.color)}>{initiales}</div>
                        <span style={{ fontWeight: 600, color: T.textPrimary }}>{u.name}</span>
                      </div>
                    </td>
                    <td style={S.td}>
                      <span style={S.badge(colors.color, colors.bg)}>{getRoleLabel(u.role)}</span>
                    </td>
                    <td style={{ ...S.td, color: T.textMuted }}>{u.email}</td>
                    <td style={{ ...S.td, color: T.textMuted }}>
                      {new Date(u.created_at).toLocaleDateString('fr-FR')}
                    </td>
                    <td style={S.td}>
                      <span style={S.badge(u.is_active ? T.green : T.red, u.is_active ? T.greenLight : T.redLight)}>
                        {u.is_active ? "Actif (Validé)" : "Inactif (En attente)"}
                      </span>
                    </td>
                    <td style={S.td}>
                      <div style={{ display: "flex", gap: 6 }}>
                        <button 
                          onClick={() => handleToggleActive(u.id)}
                          style={{ 
                            ...S.btn("outline"), 
                            color: u.is_active ? T.red : T.green,
                            borderColor: u.is_active ? T.red : T.green,
                            padding: '4px 8px', fontSize: 11
                          }}
                        >
                          {u.is_active ? "Désactiver" : "Activer & Valider"}
                        </button>
                        <button 
                          onClick={() => handleDeleteUser(u.id, u.name)}
                          style={{ ...S.btn("outline"), color: T.red, borderColor: T.red, padding: '4px 8px', fontSize: 11 }}
                        >
                          Supprimer
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {data.length === 0 && (
          <div style={{ textAlign: "center", padding: "3rem", color: T.textMuted, fontSize: 13 }}>Aucun utilisateur trouvé</div>
        )}
      </div>

      {/* Modal Nouvel Utilisateur */}
      {isModalOpen && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(15,23,42,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 999 }}>
          <div style={{ background: T.modalBg, borderRadius: 16, width: '100%', maxWidth: 450, padding: 24, border: `1px solid ${T.border}`, boxShadow: '0 15px 40px rgba(0,0,0,0.15)', animation: 'fadeIn 0.2s ease-out' }}>
            <style>{`@keyframes fadeIn { from { opacity: 0; transform: scale(0.95); } to { opacity: 1; transform: scale(1); } }`}</style>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
              <h3 style={{ fontSize: 17, fontWeight: 700, color: T.textPrimary, margin: 0 }}>➕ Créer un compte utilisateur</h3>
              <button onClick={() => setIsModalOpen(false)} style={{ background: 'none', border: 'none', fontSize: 18, cursor: 'pointer', color: T.textMuted }}>×</button>
            </div>

            <form onSubmit={handleSubmit}>
              <div style={{ ...S.formGroup, marginBottom: 12 }}>
                <label style={S.label}>Nom complet *</label>
                <input type="text" required value={name} onChange={e => setName(e.target.value)} style={S.input} placeholder="Ex: Anta Diama Kama" />
              </div>

              <div style={{ ...S.formGroup, marginBottom: 12 }}>
                <label style={S.label}>Adresse e-mail *</label>
                <input type="email" required value={email} onChange={e => setEmail(e.target.value)} style={S.input} placeholder="a.kama@vicas.sn" />
              </div>

              <div style={{ ...S.formGroup, marginBottom: 12 }}>
                <label style={S.label}>Mot de passe temporaire *</label>
                <input type="password" required value={password} onChange={e => setPassword(e.target.value)} style={S.input} placeholder="••••••••" />
              </div>

              <div style={{ ...S.formGroup, marginBottom: 20 }}>
                <label style={S.label}>Rôle de l'utilisateur *</label>
                <select value={role} onChange={e => setRole(e.target.value)} style={S.input}>
                  <option value="chef_chantier">Chef de chantier</option>
                  <option value="commercial">Commercial</option>
                  <option value="direction">Direction Générale</option>
                  <option value="admin">Administrateur Système</option>
                </select>
              </div>

              <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
                <button type="button" onClick={() => setIsModalOpen(false)} style={S.btn("outline")} disabled={submitting}>Annuler</button>
                <button type="submit" style={S.btn("primary")} disabled={submitting}>
                  {submitting ? "Création..." : "Créer le compte"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
