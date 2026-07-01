import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { T } from '../styles/tokens';
import { S } from '../styles/shared';
import { api } from '../utils/api';

export default function FicheChantier() {
  const navigate = useNavigate();

  // Data loaded from API
  const [contrats, setContrats] = useState([]);
  const [chefs, setChefs] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form fields
  const [nom, setNom] = useState('');
  const [description, setDescription] = useState('');
  const [region, setRegion] = useState('Dakar');
  const [ville, setVille] = useState('');
  const [specification, setSpecification] = useState('');
  const [typeTravaux, setTypeTravaux] = useState('');
  const [dateDebut, setDateDebut] = useState('');
  const [dateFinPrevue, setDateFinPrevue] = useState('');
  const [contratId, setContratId] = useState('');
  const [chefChantierId, setChefChantierId] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [types, setTypes] = useState([]);

  useEffect(() => {
    async function loadFormData() {
      try {
        const [contratsData, usersData, typesData] = await Promise.all([
          api.get('/contrats'),
          api.get('/users'),
          api.get('/types-travaux')
        ]);
        setContrats(contratsData || []);
        // Ne filtrer que les chefs de chantiers actifs
        setChefs((usersData || []).filter(u => u.role === 'chef_chantier' && u.is_active));
        setTypes(typesData || []);
        if (typesData && typesData.length > 0) {
          setTypeTravaux(typesData[0]);
        }
      } catch (err) {
        console.error("Erreur lors du chargement du formulaire:", err);
      } finally {
        setLoading(false);
      }
    }
    loadFormData();
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!nom || !region || !ville || !dateDebut || !dateFinPrevue || !contratId || !chefChantierId) {
      alert("Veuillez remplir tous les champs obligatoires (*)");
      return;
    }

    if (new Date(dateDebut) > new Date(dateFinPrevue)) {
      alert("⚠️ Incohérence temporelle : La date de début ne peut pas être postérieure à la date de fin prévue.");
      return;
    }

    const finalLocalisation = `${region} - ${ville} - ${specification}`;

    setSubmitting(true);
    try {
      await api.post('/chantiers', {
        nom,
        description,
        localisation: finalLocalisation,
        type_travaux: typeTravaux,
        date_debut: dateDebut,
        date_fin_prevue: dateFinPrevue,
        contrat_id: parseInt(contratId),
        chef_chantier_id: parseInt(chefChantierId)
      });
      alert("Chantier créé avec succès !");
      navigate('/chantiers');
    } catch (err) {
      alert("Erreur lors de la création du chantier: " + err.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh', flexDirection: 'column', gap: 12 }}>
        <div style={{ width: 40, height: 40, border: `3.5px solid ${T.border}`, borderTopColor: T.orange, borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        <div style={{ fontSize: 13, color: T.textMuted }}>Chargement du formulaire...</div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit}>
      <div style={S.sectionHeader}>
        <div>
          <div style={S.pageTitle}>Créer un nouveau chantier</div>
          <div style={S.pageSub}>Enregistrer une nouvelle fiche d'ouvrage technique</div>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button type="button" style={S.btn("outline")} onClick={() => navigate("/chantiers")} disabled={submitting}>Annuler</button>
          <button type="submit" style={S.btn("primary")} disabled={submitting}>
            {submitting ? "Soumission..." : "✓ Créer le chantier"}
          </button>
        </div>
      </div>

      <div style={S.grid2} className="grid-2">
        <div>
          {/* Identification */}
          <div style={{ ...S.card, borderLeft: `3px solid ${T.blue}` }}>
            <div style={S.cardTitle}>Identification du Chantier</div>
            
            <div style={S.formGroup}>
              <label style={S.label}>Intitulé du chantier *</label>
              <input 
                type="text" 
                required
                value={nom}
                onChange={e => setNom(e.target.value)}
                placeholder="Ex : Réhabilitation du collecteur Fann" 
                style={S.input} 
              />
            </div>

            <div style={S.formGroup}>
              <label style={S.label}>Marché / Contrat rattaché *</label>
              <select 
                required
                value={contratId}
                onChange={e => {
                  const val = e.target.value;
                  setContratId(val);
                  const selected = contrats.find(c => Number(c.id) === Number(val));
                  if (selected) {
                    if (selected.date_debut) setDateDebut(selected.date_debut);
                    if (selected.date_fin) setDateFinPrevue(selected.date_fin);
                  }
                }}
                style={S.input}
              >
                <option value="">— Sélectionner un contrat —</option>
                {contrats.map(c => (
                  <option key={c.id} value={c.id}>
                    {c.reference} — {c.description} ({Number(c.montant).toLocaleString('fr-FR')} FCFA)
                  </option>
                ))}
              </select>
            </div>

            <div style={S.formGroup}>
              <label style={S.label}>Chef de chantier affecté *</label>
              <select 
                required
                value={chefChantierId}
                onChange={e => setChefChantierId(e.target.value)}
                style={S.input}
              >
                <option value="">— Sélectionner un chef —</option>
                {chefs.map(chef => (
                  <option key={chef.id} value={chef.id}>
                    {chef.name}
                  </option>
                ))}
              </select>
            </div>

            <div style={{ ...S.grid3, marginTop: 14 }} className="grid-3">
              <div style={S.formGroup}>
                <label style={S.label}>Région *</label>
                <select 
                  required
                  value={region}
                  onChange={e => {
                    setRegion(e.target.value);
                    setVille('');
                  }}
                  style={S.input}
                >
                  {["Dakar", "Thiès", "Diourbel", "Fatick", "Kaffrine", "Kaolack", "Kédougou", "Kolda", "Louga", "Matam", "Saint-Louis", "Sédhiou", "Tambacounda", "Ziguinchor"].map(r => (
                    <option key={r} value={r}>{r}</option>
                  ))}
                </select>
              </div>

              <div style={S.formGroup}>
                <label style={S.label}>Ville / Commune *</label>
                {region === 'Dakar' ? (
                  <select 
                    required 
                    value={ville} 
                    onChange={e => setVille(e.target.value)} 
                    style={S.input}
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
                ) : region === 'Thiès' ? (
                  <select 
                    required 
                    value={ville} 
                    onChange={e => setVille(e.target.value)} 
                    style={S.input}
                  >
                    <option value="">— Choisir une ville —</option>
                    <option value="Thiès">Thiès</option>
                    <option value="Mbour">Mbour</option>
                  </select>
                ) : (
                  <input 
                    type="text" 
                    required 
                    value={ville} 
                    placeholder="Ex: Touba, Matam..." 
                    onChange={e => setVille(e.target.value)} 
                    style={S.input}
                  />
                )}
              </div>

              <div style={S.formGroup}>
                <label style={S.label}>Rue / Spécifications / Autre</label>
                <input 
                  type="text" 
                  value={specification} 
                  placeholder="Ex: Rue 12, Cité Asecna..." 
                  onChange={e => setSpecification(e.target.value)} 
                  style={S.input}
                />
              </div>
            </div>
          </div>

          {/* Type de travaux */}
          <div style={{ ...S.card, borderLeft: `3px solid ${T.purple}` }}>
            <div style={S.cardTitle}>Nature des travaux</div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(100px, 1fr))", gap: 8, marginBottom: 12 }}>
              {types.map(t => (
                <button 
                  type="button"
                  key={t} 
                  onClick={() => setTypeTravaux(t)} 
                  style={{
                    padding: "10px 4px", borderRadius: 7,
                    border: `1.5px solid ${typeTravaux === t ? T.blue : T.border}`,
                    background: typeTravaux === t ? T.blueLight : "rgba(255,255,255,0.03)",
                    color: typeTravaux === t ? T.textPrimary : T.textMuted,
                    fontSize: 11, cursor: "pointer", textAlign: "center",
                    fontWeight: typeTravaux === t ? 700 : 500,
                    transition: 'all 0.15s'
                  }}
                >{t}</button>
              ))}
            </div>
            <div style={S.formGroup}>
              <label style={S.label}>Description détaillée des ouvrages</label>
              <textarea 
                value={description}
                onChange={e => setDescription(e.target.value)}
                style={{ ...S.input, minHeight: 100, resize: "vertical" }} 
                placeholder="Décrivez la nature précise des travaux à effectuer (longueur de réseau, volume de béton, profondeur de curage...)" 
              />
            </div>
          </div>
        </div>

        <div>
          {/* Calendrier */}
          <div style={{ ...S.card, borderLeft: `3px solid ${T.coral}` }}>
            <div style={S.cardTitle}>Calendrier d'Exécution</div>
            <div style={S.grid2} className="grid-2">
              <div style={S.formGroup}>
                <label style={S.label}>Date de début des travaux *</label>
                <input 
                  type="date" 
                  required
                  value={dateDebut}
                  onChange={e => setDateDebut(e.target.value)}
                  style={S.input} 
                />
              </div>
              <div style={S.formGroup}>
                <label style={S.label}>Date de fin prévue *</label>
                <input 
                  type="date" 
                  required
                  value={dateFinPrevue}
                  onChange={e => setDateFinPrevue(e.target.value)}
                  style={S.input} 
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}
