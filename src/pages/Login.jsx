import { useState } from 'react';
import { T } from '../styles/tokens';
import { S } from '../styles/shared';

const DEMO_ACCOUNTS = [
  { email: "admin@vicas.sn",     password: "vicas2025", nom: "Admin Système", role: "admin" },
  { email: "c.ndiaye@vicas.sn",  password: "vicas2025", nom: "C. T. Ndiaye",    role: "direction" },
  { email: "i.diallo@vicas.sn",  password: "vicas2025", nom: "I. Diallo",       role: "chef_chantier" },
  { email: "a.diop@vicas.sn",    password: "vicas2025", nom: "A. Diop",          role: "commercial" },
];

function Field({ label, type="text", value, onChange, onFocus, onBlur, name, placeholder, icon, extra }) {
  return (
    <div style={{ marginBottom: 18 }}>
      <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: T.textSecondary, marginBottom: 6 }}>{label}</label>
      <div style={{ position: 'relative' }}>
        <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', fontSize: 15, pointerEvents: 'none', opacity: 0.5 }}>{icon}</span>
        <input
          type={type} value={value} onChange={onChange} placeholder={placeholder}
          onFocus={onFocus} onBlur={onBlur}
          style={{
            ...S.input,
            paddingLeft: 36,
            paddingRight: extra ? 42 : 12,
            border: `1.5px solid ${T.border}`,
            background: "rgba(15, 23, 42, 0.55)",
            boxShadow: "inset 0 2px 4px rgba(0, 0, 0, 0.2)",
          }}
        />
        {extra}
      </div>
    </div>
  );
}

function Alert({ type, children }) {
  const styles = {
    error:   { bg: 'rgba(239, 68, 68, 0.15)', border: 'rgba(239, 68, 68, 0.3)', color: T.red,   icon: '🚨' },
    success: { bg: 'rgba(34, 197, 94, 0.15)', border: 'rgba(34, 197, 94, 0.3)', color: T.green, icon: '✅' },
    info:    { bg: T.blueLight, border: T.border, color: T.blue, icon: 'ℹ️' },
  };
  const s = styles[type] || styles.info;
  return (
    <div style={{ background: s.bg, border: `1px solid ${s.border}`, borderRadius: 8, padding: '10px 14px', marginBottom: 16, fontSize: 13, color: s.color, display: 'flex', alignItems: 'center', gap: 8 }}>
      <span>{s.icon}</span> {children}
    </div>
  );
}

function Spinner() {
  return (
    <span style={{ display: 'inline-block', width: 14, height: 14, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }}>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </span>
  );
}

function BackLink({ onClick, label="← Retour à la connexion" }) {
  return (
    <button onClick={onClick} style={{ background: 'none', border: 'none', color: T.blue, fontSize: 13, cursor: 'pointer', padding: 0, marginBottom: 20, display: 'flex', alignItems: 'center', gap: 4, fontWeight: 600 }}>
      {label}
    </button>
  );
}

// ─── VUE : CONNEXION ────────────────────────────────────────────────────────
function VueConnexion({ onLogin, onForgot, onRegister }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handle = async (e) => {
    e.preventDefault();
    if (!email || !password) { setError('Veuillez remplir tous les champs.'); return; }
    
    setError('');
    setLoading(true);
    
    try {
        const response = await fetch('http://127.0.0.1:8000/api/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password }),
        });
        
        const data = await response.json();
        
        if (!response.ok) {
            setError(data.message || 'Email ou mot de passe incorrect.');
            setLoading(false);
            return;
        }
        
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        
        setLoading(false);
        onLogin(data.user);
        
    } catch (err) {
        setError('Erreur de connexion au serveur. Vérifiez que le backend tourne.');
        setLoading(false);
    }
  };

  const eyeBtn = (
    <button type="button" onClick={() => setShowPwd(v => !v)} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', fontSize: 14, opacity: 0.5, padding: 2 }}>
      {showPwd ? '🙈' : '👁'}
    </button>
  );

  const getRoleLabel = (r) => {
    if (r === 'admin') return 'Admin';
    if (r === 'direction') return 'Direction';
    if (r === 'chef_chantier') return 'Chef';
    if (r === 'commercial') return 'Commercial';
    return r;
  };

  return (
    <>
      <div style={{ marginBottom: 24, textAlign: 'center' }}>
        <h2 style={{ fontSize: 24, fontWeight: 800, color: T.textPrimary, margin: '0 0 6px', letterSpacing: '-0.02em' }}>Connexion</h2>
        <p style={{ fontSize: 13, color: T.textMuted, margin: 0 }}>Accédez au CRM de suivi VICAS S.A.R.L.</p>
      </div>

      <form onSubmit={handle} noValidate>
        <Field label="Adresse e-mail" name="email" type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="prenom.nom@vicas.sn" icon="✉" />
        <Field label="Mot de passe" name="pwd" type={showPwd?'text':'password'} value={password} onChange={e=>setPassword(e.target.value)} placeholder="••••••••" icon="🔒" extra={eyeBtn} />

        <div style={{ textAlign: 'right', marginBottom: 18, marginTop: -10 }}>
          <button type="button" onClick={onForgot} style={{ background: 'none', border: 'none', color: T.blue, fontSize: 12, fontWeight: 600, cursor: 'pointer', padding: 0 }}>
            Mot de passe oublié ?
          </button>
        </div>

        {error && <Alert type="error">{error}</Alert>}

        <button type="submit" disabled={loading} style={{ ...S.btn("primary"), width: '100%', padding: '12px' }}>
          {loading ? <><Spinner /> Connexion...</> : 'Se connecter'}
        </button>
      </form>

      <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '20px 0' }}>
        <div style={{ flex: 1, height: 1, background: T.border }} />
        <span style={{ fontSize: 11, color: T.textMuted, textTransform: 'uppercase', letterSpacing: '0.04em' }}>ou</span>
        <div style={{ flex: 1, height: 1, background: T.border }} />
      </div>

      <button onClick={onRegister} style={{ ...S.btn("outline"), width: '100%', padding: '11px', fontWeight: 700 }}>
        Créer un compte collaborateur
      </button>

      {/* Comptes demo
      <div style={{ marginTop: 24, padding: '14px', background: 'rgba(255,255,255,0.02)', borderRadius: 12, border: `1px solid ${T.border}` }}>
        <div style={{ fontSize: 10, fontWeight: 700, color: T.textSecondary, marginBottom: 8, letterSpacing: '0.06em', textTransform: 'uppercase' }}>🔧 Comptes de démo (Soutenance)</div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
          {DEMO_ACCOUNTS.map(a => (
            <div 
              key={a.email} 
              onClick={() => { setEmail(a.email); setPassword(a.password); }} 
              style={{ 
                fontSize: 11, color: T.textSecondary, cursor: 'pointer', padding: '6px 8px', 
                background: 'rgba(255,255,255,0.04)', borderRadius: 8, border: `1px solid ${T.border}`,
                textAlign: 'center', fontWeight: 600, transition: 'all 0.15s',
                display: 'flex', flexDirection: 'column', gap: 2
              }}
              onMouseEnter={e => { e.currentTarget.style.background = 'rgba(59, 130, 246, 0.1)'; e.currentTarget.style.borderColor = T.blue; }}
              onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255, 255, 255, 0.04)'; e.currentTarget.style.borderColor = T.border; }}
            >
              <span style={{ color: T.textPrimary }}>{a.nom}</span>
              <span style={{ fontSize: 9, color: T.textMuted }}>{getRoleLabel(a.role)}</span>
            </div>
          ))}
        </div>
        <div style={{ fontSize: 10, color: T.textMuted, marginTop: 10, textAlign: 'center' }}>
          Mot de passe universel : <b>vicas2025</b>
        </div>
      </div>
      */}
    </>
  );
}

// ─── VUE : MOT DE PASSE OUBLIÉ ──────────────────────────────────────────────
function VueForgot({ onBack }) {
  const [step, setStep] = useState(1); 
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [pwd, setPwd] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const sendCode = () => {
    if (!email) { setError('Veuillez saisir votre adresse e-mail.'); return; }
    setError(''); setLoading(true);
    setTimeout(() => { setLoading(false); setStep(2); }, 1000);
  };

  const verifyCode = () => {
    if (!code) { setError('Veuillez saisir le code.'); return; }
    if (code !== '123456') { setError('Code incorrect. (Démo : 123456)'); return; }
    setError(''); setStep(3);
  };

  const resetPwd = () => {
    if (!pwd || !confirm) { setError('Veuillez remplir tous les champs.'); return; }
    if (pwd.length < 8) { setError('Le mot de passe doit contenir au moins 8 caractères.'); return; }
    if (pwd !== confirm) { setError('Les mots de passe ne correspondent pas.'); return; }
    setError(''); setLoading(true);
    setTimeout(() => { setLoading(false); setStep(4); }, 1000);
  };

  const eyeBtn = (
    <button type="button" onClick={() => setShowPwd(v => !v)} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', fontSize: 14, opacity: 0.5, padding: 2 }}>
      {showPwd ? '🙈' : '👁'}
    </button>
  );

  return (
    <>
      <BackLink onClick={onBack} />

      {step === 1 && <>
        <div style={{ marginBottom: 24 }}>
          <h2 style={{ fontSize: 22, fontWeight: 800, color: T.textPrimary, margin: '0 0 6px', letterSpacing: '-0.02em' }}>Mot de passe oublié</h2>
          <p style={{ fontSize: 13, color: T.textMuted, margin: 0 }}>Saisissez votre e-mail pour recevoir le code de vérification.</p>
        </div>
        <Field label="Adresse e-mail" name="email" type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="prenom.nom@vicas.sn" icon="✉" />
        {error && <Alert type="error">{error}</Alert>}
        <button onClick={sendCode} disabled={loading} style={{ ...S.btn("primary"), width: '100%', padding: '12px' }}>
          {loading ? <><Spinner /> Envoi...</> : 'Envoyer le code'}
        </button>
      </>}

      {step === 2 && <>
        <div style={{ marginBottom: 24 }}>
          <h2 style={{ fontSize: 22, fontWeight: 800, color: T.textPrimary, margin: '0 0 6px', letterSpacing: '-0.02em' }}>Vérification</h2>
          <p style={{ fontSize: 13, color: T.textMuted, margin: 0 }}>Un code a été envoyé à votre e-mail.</p>
        </div>
        <Alert type="info">Code de démonstration : <b>123456</b></Alert>
        <Field label="Saisir le code à 6 chiffres" name="code" value={code} onChange={e=>setCode(e.target.value)} placeholder="123456" icon="🔑" />
        {error && <Alert type="error">{error}</Alert>}
        <button onClick={verifyCode} style={{ ...S.btn("primary"), width: '100%', padding: '12px' }}>Vérifier le code</button>
      </>}

      {step === 3 && <>
        <div style={{ marginBottom: 24 }}>
          <h2 style={{ fontSize: 22, fontWeight: 800, color: T.textPrimary, margin: '0 0 6px', letterSpacing: '-0.02em' }}>Nouveau mot de passe</h2>
          <p style={{ fontSize: 13, color: T.textMuted, margin: 0 }}>Choisissez un mot de passe solide (min. 8 caractères).</p>
        </div>
        <Field label="Nouveau mot de passe" name="pwd" type={showPwd?'text':'password'} value={pwd} onChange={e=>setPwd(e.target.value)} placeholder="••••••••" icon="🔒" extra={eyeBtn} />
        <Field label="Confirmer le mot de passe" name="confirm" type="password" value={confirm} onChange={e=>setConfirm(e.target.value)} placeholder="••••••••" icon="🔒" />
        {error && <Alert type="error">{error}</Alert>}
        <button onClick={resetPwd} disabled={loading} style={{ ...S.btn("primary"), width: '100%', padding: '12px' }}>
          {loading ? <><Spinner /> Modification...</> : 'Réinitialiser le mot de passe'}
        </button>
      </>}

      {step === 4 && <>
        <div style={{ textAlign: 'center', padding: '24px 0' }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>🎉</div>
          <h2 style={{ fontSize: 22, fontWeight: 800, color: T.textPrimary, marginBottom: 10 }}>Mot de passe modifié !</h2>
          <p style={{ fontSize: 13, color: T.textMuted, marginBottom: 20 }}>Votre mot de passe a été mis à jour avec succès.</p>
          <button onClick={onBack} style={{ ...S.btn("primary"), width: '100%', padding: '12px' }}>Se connecter</button>
        </div>
      </>}
    </>
  );
}

// ─── VUE : CRÉER UN COMPTE ──────────────────────────────────────────────────
function VueRegister({ onBack }) {
  const [step, setStep] = useState(1); 
  const [form, setForm] = useState({ prenom:'', nom:'', email:'', role:'chef_chantier', tel:'' });
  const [pwd, setPwd] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const set = (k,v) => setForm(f => ({ ...f, [k]:v }));

  const nextStep = () => {
    if (!form.prenom || !form.nom || !form.email) { setError('Veuillez remplir les champs obligatoires.'); return; }
    setError(''); setStep(2);
  };

  const submit = async () => {
    if (!pwd || !confirm) { setError('Veuillez remplir tous les champs.'); return; }
    if (pwd.length < 8) { setError('Le mot de passe doit contenir au moins 8 caractères.'); return; }
    if (pwd !== confirm) { setError('Les mots de passe ne correspondent pas.'); return; }
    setError(''); setLoading(true);
    try {
      const response = await fetch('http://127.0.0.1:8000/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: `${form.prenom} ${form.nom}`,
          email: form.email,
          password: pwd,
          role: form.role
        })
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.message || 'Erreur lors de la création du compte.');
        setLoading(false);
        return;
      }
      setLoading(false);
      setStep(3);
    } catch (err) {
      setError('Erreur de connexion au serveur. Vérifiez que le backend tourne.');
      setLoading(false);
    }
  };

  const eyeBtn = (
    <button type="button" onClick={() => setShowPwd(v => !v)} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', fontSize: 14, opacity: 0.5, padding: 2 }}>
      {showPwd ? '🙈' : '👁'}
    </button>
  );

  return (
    <>
      <BackLink onClick={onBack} />

      {step === 1 && <>
        <div style={{ marginBottom: 24 }}>
          <h2 style={{ fontSize: 22, fontWeight: 800, color: T.textPrimary, margin: '0 0 6px', letterSpacing: '-0.02em' }}>Inscription</h2>
          <p style={{ fontSize: 13, color: T.textMuted, margin: 0 }}>Enregistrez votre profil collaborateur.</p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
          <div>
            <label style={S.label}>Prénom *</label>
            <input value={form.prenom} onChange={e=>set('prenom',e.target.value)} placeholder="Cheikh" style={S.input} />
          </div>
          <div>
            <label style={S.label}>Nom *</label>
            <input value={form.nom} onChange={e=>set('nom',e.target.value)} placeholder="Ndiaye" style={S.input} />
          </div>
        </div>

        <div style={S.formGroup}>
          <label style={S.label}>Adresse e-mail professionnelle *</label>
          <input type="email" value={form.email} onChange={e=>set('email',e.target.value)} placeholder="c.ndiaye@vicas.sn" style={S.input} />
        </div>

        <div style={S.formGroup}>
          <label style={S.label}>Téléphone portable</label>
          <input type="tel" value={form.tel} onChange={e=>set('tel',e.target.value)} placeholder="+221 77..." style={S.input} />
        </div>

        <div style={S.formGroup}>
          <label style={S.label}>Rôle de service *</label>
          <select value={form.role} onChange={e=>set('role',e.target.value)} style={S.input}>
            <option value="chef_chantier">Chef de chantier</option>
            <option value="commercial">Commercial</option>
            <option value="direction">Direction Générale</option>
          </select>
        </div>

        {error && <Alert type="error">{error}</Alert>}

        <button onClick={nextStep} style={{ ...S.btn("primary"), width: '100%', padding: '12px' }}>Continuer</button>
      </>}

      {step === 2 && <>
        <div style={{ marginBottom: 24 }}>
          <h2 style={{ fontSize: 22, fontWeight: 800, color: T.textPrimary, margin: '0 0 6px', letterSpacing: '-0.02em' }}>Créer un mot de passe</h2>
          <p style={{ fontSize: 13, color: T.textMuted, margin: 0 }}>Choisissez un mot de passe d'au moins 8 caractères.</p>
        </div>

        <Field label="Mot de passe" name="pwd" type={showPwd?'text':'password'} value={pwd} onChange={e=>setPwd(e.target.value)} placeholder="••••••••" icon="🔒" extra={eyeBtn} />
        <Field label="Confirmer le mot de passe" name="confirm" type="password" value={confirm} onChange={e=>setConfirm(e.target.value)} placeholder="••••••••" icon="🔒" />

        {error && <Alert type="error">{error}</Alert>}

        <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
          <button onClick={() => setStep(1)} style={S.btn("outline")}>Retour</button>
          <button onClick={submit} disabled={loading} style={{ ...S.btn("primary"), flex: 1 }}>
            {loading ? <Spinner /> : "S'inscrire"}
          </button>
        </div>
      </>}

      {step === 3 && (
        <div style={{ textAlign: 'center', padding: '24px 0' }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>⏳</div>
          <h2 style={{ fontSize: 22, fontWeight: 800, color: T.textPrimary, marginBottom: 10 }}>Compte créé !</h2>
          <p style={{ fontSize: 13, color: T.textMuted, lineHeight: 1.6, marginBottom: 20 }}>
            Votre demande d'inscription a bien été transmise.<br />
            Un administrateur de la <b>Direction VICAS</b> doit valider et activer votre accès avant votre première connexion.
          </p>
          <button onClick={onBack} style={{ ...S.btn("primary"), width: '100%', padding: '12px' }}>Retour à la connexion</button>
        </div>
      )}
    </>
  );
}

// ─── COMPOSANT PRINCIPAL (DARK BENTO DESIGN) ──────────────────────────────────
export default function Login({ onLogin }) {
  const [vue, setVue] = useState('login'); 

  return (
    <div style={{ 
      minHeight: '100vh', 
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'center', 
      background: T.bg,
      position: 'relative',
      overflow: 'hidden',
      padding: '2rem 1rem'
    }}>
      {/* Sphères lumineuses d'ambiance pour l'effet néon */}
      <div style={{ 
        position: 'absolute', top: '15%', left: '10%', 
        width: 350, height: 350, borderRadius: '50%', 
        background: 'radial-gradient(circle, rgba(59, 130, 246, 0.15) 0%, rgba(59, 130, 246, 0) 70%)', 
        pointerEvents: 'none', filter: 'blur(40px)', animation: 'pulseBlue 8s infinite alternate' 
      }} />
      <div style={{ 
        position: 'absolute', bottom: '15%', right: '10%', 
        width: 400, height: 400, borderRadius: '50%', 
        background: 'radial-gradient(circle, rgba(249, 115, 22, 0.1) 0%, rgba(249, 115, 22, 0) 70%)', 
        pointerEvents: 'none', filter: 'blur(50px)', animation: 'pulseOrange 8s infinite alternate' 
      }} />

      <style>{`
        @keyframes pulseBlue {
          0% { transform: translate(0, 0) scale(1); }
          100% { transform: translate(40px, -20px) scale(1.1); }
        }
        @keyframes pulseOrange {
          0% { transform: translate(0, 0) scale(1); }
          100% { transform: translate(-30px, 30px) scale(1.15); }
        }
      `}</style>

      {/* Carte Glassmorphic Bento de connexion */}
      <div style={{ 
        width: '100%', 
        maxWidth: 450, 
        background: T.cardBg,
        border: `1px solid ${T.border}`,
        borderRadius: 24,
        padding: '2.5rem 2rem',
        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.7), 0 0 40px rgba(59, 130, 246, 0.05)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        zIndex: 10,
        position: 'relative'
      }}>
        {/* En-tête de marque */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, marginBottom: 28 }}>
          <div style={{ 
            width: 38, height: 38, borderRadius: 10, 
            background: 'linear-gradient(135deg, #f97316 0%, #ea580c 100%)', 
            display: 'flex', alignItems: 'center', justifyContent: 'center', 
            fontSize: 18, fontWeight: 800, color: '#fff', 
            boxShadow: '0 4px 14px rgba(249, 115, 22, 0.45)', flexShrink: 0 
          }}>V</div>
          <div>
            <div style={{ fontWeight: 800, fontSize: 18, color: '#fff', letterSpacing: '-0.02em', lineHeight: 1 }}>VICAS</div>
            <div style={{ fontSize: 10, color: T.orangeMid, fontWeight: 700, letterSpacing: '0.12em', marginTop: 2 }}>CRM</div>
          </div>
        </div>

        {vue === 'login'    && <VueConnexion onLogin={onLogin} onForgot={() => setVue('forgot')} onRegister={() => setVue('register')} />}
        {vue === 'forgot'   && <VueForgot    onBack={() => setVue('login')} />}
        {vue === 'register' && <VueRegister  onBack={() => setVue('login')} />}

        <p style={{ fontSize: 11, color: T.textMuted, textAlign: 'center', marginTop: 24, lineHeight: 1.5 }}>
          Espace sécurisé · Groupe VICAS S.A.R.L.<br />
          Toutes les connexions sont auditées.
        </p>
      </div>
    </div>
  );
}
