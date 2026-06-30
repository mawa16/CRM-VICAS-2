import { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { T } from '../styles/tokens';
import { api } from '../utils/api';

const TABS = [
  { to: "/",             label: "Tableau de bord" },
  { to: "/chantiers",    label: "Chantiers (Kanban)" },
  { to: "/fiche",        label: "Fiche chantier" },
  { to: "/clients",      label: "Clients & Marchés" },
  { to: "/contrats",     label: "Marchés & Contrats" },
  { to: "/alertes",      label: "Alertes" },
  { to: "/galerie",      label: "Galerie photos" },
  { to: "/utilisateurs", label: "Utilisateurs" },
  { to: "/parametres",   label: "Paramètres" },
];

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const [alertCount, setAlertCount] = useState(0);

  const user = JSON.parse(localStorage.getItem('user') || '{}') || {};
  const role = user.role;
  const initiales = user.name ? user.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() : 'US';

  useEffect(() => {
    async function loadAlertCount() {
      try {
        const alerteData = await api.get('/notifications');
        if (alerteData) {
          setAlertCount(alerteData.filter(a => !a.lu).length);
        }
      } catch (err) {
        console.error("Erreur de récupération des alertes dans la sidebar:", err);
      }
    }
    
    loadAlertCount();
    const interval = setInterval(loadAlertCount, 15000);
    return () => clearInterval(interval);
  }, []);

  const filteredTabs = TABS.filter(t => {
    if (role === 'admin') {
      return t.to === '/utilisateurs' || t.to === '/parametres';
    }
    if (role === 'commercial') {
      return t.to === '/clients' || t.to === '/contrats' || t.to === '/galerie';
    }
    if (t.to === '/utilisateurs') return role === 'direction';
    if (t.to === '/parametres') return role === 'direction';
    if (t.to === '/fiche') return role === 'direction';
    if (t.to === '/clients') return role === 'direction';
    if (t.to === '/contrats') return role === 'direction';
    if (t.to === '/alertes') return role === 'direction';
    if (t.to === '/chantiers') return role === 'direction' || role === 'chef_chantier';
    return true;
  });

  const W = collapsed ? 68 : 240;

  const getRoleLabel = (r) => {
    if (r === 'admin') return 'Administrateur';
    if (r === 'direction') return 'Direction Générale';
    if (r === 'chef_chantier') return 'Chef de chantier';
    if (r === 'commercial') return 'Commercial';
    return r;
  };

  return (
    <aside style={{
      width: W,
      minHeight: "100vh",
      background: "#080b13",
      display: "flex",
      flexDirection: "column",
      transition: "width 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
      overflow: "hidden",
      flexShrink: 0,
      position: "relative",
      zIndex: 50,
      borderRight: "1px solid rgba(255, 255, 255, 0.05)",
    }}>
      {/* VICAS Prominent Brand Logo */}
      <div style={{
        height: 76,
        display: "flex",
        alignItems: "center",
        padding: collapsed ? "0 0 0 16px" : "0 20px",
        borderBottom: "1px solid rgba(255, 255, 255, 0.04)",
        flexShrink: 0,
        overflow: "hidden",
      }}>
        {/* Futuristic Emblem: Circle with Blue and Orange Wave Arcs representing Water and Engineering */}
        <div style={{
          width: 38, height: 38, borderRadius: "50%",
          background: "#0c1322",
          display: "flex", alignItems: "center", justifyContent: "center",
          flexShrink: 0,
          position: "relative",
          border: "2px solid rgba(255,255,255,0.05)",
          boxShadow: "0 0 12px rgba(59, 130, 246, 0.2)"
        }}>
          {/* Waves */}
          <div style={{
            position: "absolute", top: 0, left: 0, right: 0, bottom: 0,
            borderRadius: "50%",
            border: "2px solid transparent",
            borderTopColor: T.orange,
            borderBottomColor: T.blue,
            animation: "spinSlow 6s linear infinite"
          }} />
          <div style={{
            position: "absolute", top: 3, left: 3, right: 3, bottom: 3,
            borderRadius: "50%",
            border: "1.5px solid transparent",
            borderLeftColor: T.orange,
            borderRightColor: T.blue,
            animation: "spinFast 3s linear infinite reverse"
          }} />
          {/* Central V */}
          <span style={{ fontSize: 16, fontWeight: 900, color: "#fff", zIndex: 5, letterSpacing: "-0.05em", textShadow: "0 2px 4px rgba(0,0,0,0.5)" }}>V</span>
        </div>

        <style>{`
          @keyframes spinSlow { to { transform: rotate(360deg); } }
          @keyframes spinFast { to { transform: rotate(360deg); } }
        `}</style>

        {/* Brand Text */}
        <div style={{
          marginLeft: 12,
          opacity: collapsed ? 0 : 1,
          width: collapsed ? 0 : "auto",
          overflow: "hidden",
          transition: "opacity 0.2s, width 0.3s",
          whiteSpace: "nowrap",
        }}>
          <div style={{ fontWeight: 800, fontSize: 16, color: "#FFFFFF", letterSpacing: "0.02em", lineHeight: 1 }}>
            VICAS <span style={{ color: T.orange, fontSize: 13 }}>S.A.R.L.</span>
          </div>
          <div style={{ fontSize: 9, color: T.textMuted, fontWeight: 700, letterSpacing: "0.18em", marginTop: 4, textTransform: "uppercase" }}>
            Assainissement
          </div>
        </div>
      </div>

      {/* Navigation items */}
      <nav style={{ flex: 1, padding: "16px 12px", overflowY: "auto", overflowX: "hidden" }}>
        {filteredTabs.map(t => (
          <NavLink
            key={t.to}
            to={t.to}
            end={t.to === "/"}
            title={collapsed ? t.label : undefined}
            style={({ isActive }) => ({
              display: "flex",
              alignItems: "center",
              gap: 12,
              padding: collapsed ? "12px 0" : "10px 14px",
              justifyContent: collapsed ? "center" : "flex-start",
              borderRadius: 12,
              marginBottom: 4,
              textDecoration: "none",
              color: isActive ? "#FFFFFF" : T.sidebarText,
              background: isActive
                ? `linear-gradient(90deg, ${T.blueDark}33 0%, ${T.blue}11 100%)`
                : "transparent",
              border: isActive ? `1.5px solid ${T.blue}2a` : "1.5px solid transparent",
              fontWeight: isActive ? 600 : 500,
              fontSize: 13.5,
              transition: "all 0.2s ease",
              position: "relative",
            })}
            onMouseEnter={e => {
              if (!e.currentTarget.classList.contains('active')) {
                e.currentTarget.style.background = "rgba(255, 255, 255, 0.02)";
              }
            }}
            onMouseLeave={e => {
              if (!e.currentTarget.classList.contains('active')) {
                e.currentTarget.style.background = "transparent";
              }
            }}
          >
            {({ isActive }) => (<>
              {/* No icons */}
              <span style={{
                opacity: collapsed ? 0 : 1,
                width: collapsed ? 0 : "auto",
                overflow: "hidden",
                transition: "opacity 0.2s, width 0.3s",
                whiteSpace: "nowrap",
              }}>{t.label}</span>
              
              {/* Highlight bar on the left */}
              {isActive && (
                <div style={{
                  position: "absolute", left: 0, top: "25%", bottom: "25%", width: 3,
                  background: T.orange, borderRadius: "0 4px 4px 0",
                  boxShadow: `0 0 8px ${T.orange}`
                }} />
              )}

              {t.to === "/alertes" && alertCount > 0 && !collapsed && (
                <span style={{
                  marginLeft: "auto",
                  background: `linear-gradient(135deg, ${T.orange} 0%, #ea580c 100%)`,
                  color: "#fff",
                  fontSize: 10,
                  fontWeight: 700,
                  padding: "2px 7px",
                  borderRadius: 10,
                  flexShrink: 0,
                  boxShadow: `0 2px 8px rgba(249, 115, 22, 0.3)`
                }}>{alertCount}</span>
              )}
              {t.to === "/alertes" && alertCount > 0 && collapsed && (
                <span style={{
                  position: "absolute",
                  top: 8, right: 8,
                  width: 8, height: 8,
                  borderRadius: "50%",
                  background: T.orange,
                  border: `2px solid #080b13`,
                }} />
              )}
            </>)}
          </NavLink>
        ))}
      </nav>

      {/* User Status Bar */}
      <div style={{
        borderTop: "1px solid rgba(255, 255, 255, 0.04)",
        padding: collapsed ? "18px 0" : "16px 14px",
        display: "flex",
        alignItems: "center",
        gap: 12,
        justifyContent: collapsed ? "center" : "flex-start",
        overflow: "hidden",
      }}>
        <div style={{
          width: 36, height: 36, borderRadius: "50%",
          background: `linear-gradient(135deg, ${T.blueDark}, ${T.blue})`,
          border: `2px solid ${T.orange}b0`,
          display: "flex", alignItems: "center", justifyItems: "center", justifyContent: "center",
          fontSize: 12, fontWeight: 800, color: "#fff",
          flexShrink: 0,
          boxShadow: `0 0 10px ${T.blue}22`
        }}>{initiales}</div>
        <div style={{
          opacity: collapsed ? 0 : 1,
          width: collapsed ? 0 : "auto",
          overflow: "hidden",
          transition: "opacity 0.2s, width 0.3s",
          whiteSpace: "nowrap",
        }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: "#fff", textOverflow: "ellipsis", overflow: "hidden" }}>
            {user.name || 'Utilisateur'}
          </div>
          <div style={{ fontSize: 10, color: T.textMuted, marginTop: 2, fontWeight: 500 }}>
            {getRoleLabel(role)}
          </div>
        </div>
      </div>

      {/* Toggle button */}
      <button
        onClick={() => setCollapsed(c => !c)}
        title={collapsed ? "Déployer le menu" : "Réduire le menu"}
        style={{
          position: "absolute",
          top: 24,
          right: collapsed ? 20 : 16,
          width: 24, height: 24,
          borderRadius: 8,
          background: "rgba(255,255,255,0.03)",
          border: `1px solid ${T.border}`,
          color: T.textSecondary,
          cursor: "pointer",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 12, fontWeight: 700,
          transition: "all 0.2s",
          padding: 0,
          lineHeight: 1
        }}
        onMouseEnter={e => { e.currentTarget.style.background = "rgba(255,255,255,0.08)"; e.currentTarget.style.color = "#fff"; }}
        onMouseLeave={e => { e.currentTarget.style.background = "rgba(255,255,255,0.03)"; e.currentTarget.style.color = T.textSecondary; }}
      >
        {collapsed ? "›" : "‹"}
      </button>
    </aside>
  );
}
