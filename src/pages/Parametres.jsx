import { useState, useEffect } from 'react';
import { T } from '../styles/tokens';
import { S } from '../styles/shared';
import { Toggle } from '../components/UI';
import { api } from '../utils/api';

export default function Parametres() {
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const [notifEmail, setNotifEmail] = useState(() => JSON.parse(localStorage.getItem('notifEmail') ?? 'true'));
  const [notifPush, setNotifPush] = useState(() => JSON.parse(localStorage.getItem('notifPush') ?? 'true'));
  const [seuilRetard, setSeuilRetard] = useState(() => Number(localStorage.getItem('seuilRetard') ?? '7'));

  const [orgNom, setOrgNom] = useState(() => localStorage.getItem('orgNom') || "Groupe VICAS");
  const [orgSecteur, setOrgSecteur] = useState(() => localStorage.getItem('orgSecteur') || "Assainissement & Génie Civil");
  const [orgEmail, setOrgEmail] = useState(() => localStorage.getItem('orgEmail') || "contact@vicas.sn");
  const [orgTel, setOrgTel] = useState(() => localStorage.getItem('orgTel') || "+221 33 832 23 23");

  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);

  const [types, setTypes] = useState([]);
  const [loadingTypes, setLoadingTypes] = useState(true);

  // Persist notifications settings automatically
  useEffect(() => {
    localStorage.setItem('notifEmail', JSON.stringify(notifEmail));
    localStorage.setItem('notifPush', JSON.stringify(notifPush));
    localStorage.setItem('seuilRetard', seuilRetard);
  }, [notifEmail, notifPush, seuilRetard]);

  function handleSaveOrg(e) {
    e.preventDefault();
    localStorage.setItem('orgNom', orgNom);
    localStorage.setItem('orgSecteur', orgSecteur);
    localStorage.setItem('orgEmail', orgEmail);
    localStorage.setItem('orgTel', orgTel);
    alert("Paramètres de l'organisation enregistrés avec succès !");
  }

  async function handlePasswordChange(e) {
    e.preventDefault();
    if (!newPassword || newPassword.trim().length < 6) {
      alert("Le nouveau mot de passe doit comporter au moins 6 caractères.");
      return;
    }
    setSavingPassword(true);
    try {
      await api.put(`/users/${user.id}`, { password: newPassword });
      alert("Mot de passe mis à jour avec succès !");
      setOldPassword("");
      setNewPassword("");
    } catch (err) {
      alert("Erreur lors de la mise à jour : " + err.message);
    } finally {
      setSavingPassword(false);
    }
  }

  async function loadTypes() {
    try {
      const data = await api.get('/types-travaux');
      setTypes(data || []);
    } catch (err) {
      console.error("Erreur de chargement des types:", err);
    } finally {
      setLoadingTypes(false);
    }
  }

  useEffect(() => {
    loadTypes();
  }, []);

  async function handleAddType() {
    const nom = prompt("Entrez le nom du nouveau type de travaux :");
    if (!nom || !nom.trim()) return;
    try {
      await api.post('/types-travaux', { nom: nom.trim() });
      loadTypes();
    } catch (err) {
      alert("Erreur lors de l'ajout: " + err.message);
    }
  }

  async function handleEditType(ancien) {
    const nouveau = prompt(`Modifier le type "${ancien}" en :`, ancien);
    if (!nouveau || !nouveau.trim() || nouveau.trim() === ancien) return;
    try {
      await api.put('/types-travaux', { ancien, nouveau: nouveau.trim() });
      loadTypes();
    } catch (err) {
      alert("Erreur lors de la modification: " + err.message);
    }
  }

  async function handleDeleteType(nom) {
    if (!confirm(`Êtes-vous sûr de vouloir supprimer le type "${nom}" ?`)) return;
    try {
      await api.delete('/types-travaux', { body: JSON.stringify({ nom }) });
      loadTypes();
    } catch (err) {
      alert("Erreur lors de la suppression: " + err.message);
    }
  }

  return (
    <div>
      <div style={S.pageTitle}>Paramètres</div>
      <div style={S.pageSub}>Configuration du CRM VICAS</div>

      <div style={S.grid2} className="grid-2">
        <div>
          <div style={S.card}>
            <div style={S.cardTitle}>Profil organisation</div>
             <form onSubmit={handleSaveOrg}>
               <div style={S.formGroup}>
                 <label style={S.label}>Nom organisation</label>
                 <input style={S.input} value={orgNom} onChange={e => setOrgNom(e.target.value)} required />
               </div>
               <div style={S.formGroup}>
                 <label style={S.label}>Secteur</label>
                 <input style={S.input} value={orgSecteur} onChange={e => setOrgSecteur(e.target.value)} required />
               </div>
               <div style={S.formGroup}>
                 <label style={S.label}>Email contact</label>
                 <input type="email" style={S.input} value={orgEmail} onChange={e => setOrgEmail(e.target.value)} required />
               </div>
               <div style={S.formGroup}>
                 <label style={S.label}>Téléphone</label>
                 <input style={S.input} value={orgTel} onChange={e => setOrgTel(e.target.value)} required />
               </div>
               <button type="submit" style={S.btn("primary")}>Sauvegarder</button>
             </form>
          </div>

          <div style={S.card}>
            <div style={S.cardTitle}>Notifications</div>
            {[
              ["Alertes par email", notifEmail, setNotifEmail, "Envoyer un email en cas de retard ou blocage"],
              ["Notifications push", notifPush, setNotifPush, "Notifications dans l'application"],
            ].map(([l, v, fn, desc]) => (
              <div key={l} style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 14 }}>
                <Toggle value={v} onChange={fn} />
                <div>
                  <div style={{ fontSize: 13, fontWeight: 500 }}>{l}</div>
                  <div style={{ fontSize: 11, color: T.textMuted }}>{desc}</div>
                </div>
              </div>
            ))}
            <div style={S.formGroup}>
              <label style={S.label}>Seuil d'alerte retard (jours) : <strong>{seuilRetard}j</strong></label>
              <input type="range" min="1" max="30" value={seuilRetard} onChange={e => setSeuilRetard(+e.target.value)} style={{ width: "100%" }} />
            </div>
          </div>
        </div>

        <div>
          <div style={S.card}>
            <div style={S.cardTitle}>Types de travaux configurés</div>
            {loadingTypes ? (
              <div style={{ fontSize: 12, color: T.textMuted, padding: '10px 0' }}>Chargement des types...</div>
            ) : (
              types.map((t, i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, padding: "7px 0", borderBottom: `1px solid ${T.border}` }}>
                  <div style={{ width: 8, height: 8, borderRadius: "50%", background: T.blue }} />
                  <span style={{ flex: 1, fontSize: 13 }}>{t}</span>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button 
                      onClick={() => handleEditType(t)}
                      style={{ ...S.btn("outline"), padding: "4px 8px", fontSize: 11, border: `1px solid ${T.blue}40`, color: T.blue }}
                    >
                      Modifier
                    </button>
                    <button 
                      onClick={() => handleDeleteType(t)}
                      style={{ ...S.btn("outline"), padding: "4px 8px", fontSize: 11, border: `1px solid ${T.red}40`, color: T.red }}
                    >
                      Supprimer
                    </button>
                  </div>
                </div>
              ))
            )}
            <button onClick={handleAddType} style={{ ...S.btn("outline"), marginTop: 12, fontSize: 12, fontWeight: 600 }}>
              + Ajouter un type
            </button>
          </div>

          <div style={S.card}>
            <div style={S.cardTitle}>Sécurité</div>
             <form onSubmit={handlePasswordChange}>
               <div style={S.formGroup}>
                 <label style={S.label}>Mot de passe actuel</label>
                 <input 
                   type="password" 
                   style={S.input} 
                   placeholder="••••••••" 
                   value={oldPassword}
                   onChange={e => setOldPassword(e.target.value)}
                 />
               </div>
               <div style={S.formGroup}>
                 <label style={S.label}>Nouveau mot de passe</label>
                 <input 
                   type="password" 
                   style={S.input} 
                   placeholder="••••••••" 
                   value={newPassword}
                   onChange={e => setNewPassword(e.target.value)}
                   required
                 />
               </div>
               <button type="submit" disabled={savingPassword} style={S.btn("primary")}>
                 {savingPassword ? "Changement..." : "Changer le mot de passe"}
               </button>
             </form>
          </div>

          <div style={S.card}>
            <div style={S.cardTitle}>À propos</div>
            <div style={{ fontSize: 12, color: T.textMuted, lineHeight: 1.8 }}>
              <div>CRM VICAS — v1.0.0</div>
              <div>Développés par :</div>
              <div style={{ fontWeight: 600, color: T.textPrimary }}>
                • Mame Awa Bakhoum SARR<br />
                • Anta Diama KAMA<br />
                • Ndeye Maty NIANG
              </div>
              <div style={{ marginTop: 4 }}>Cycle Licence L3GLSIb</div>
              <div style={{ marginTop: 8, color: T.blue }}>contact@vicas.sn</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
