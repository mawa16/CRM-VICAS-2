// Design tokens — VICAS CRM Premium Mode Sombre & Clair
export const T = {
  // === PALETTE D'ACCENTS (VICAS BRAND) ===
  blue:        "#2563eb",   // Bleu royal vif Vicas
  blueDark:    "#1d4ed8",   // Bleu profond Vicas
  blueLight:   "rgba(37, 99, 235, 0.12)", // Fond bleu translucide
  bluePale:    "rgba(37, 99, 235, 0.05)",

  orange:      "#f97316",   // Orange vif Vicas
  orangeLight: "rgba(249, 115, 22, 0.12)",  // Fond orange translucide
  orangeMid:   "#fb923c",
  amber:       "#f59e0b",   // Warning jaune-orange
  amberLight:  "rgba(245, 158, 11, 0.12)",

  // === STATUTS / UTILITAIRES ===
  red:         "#ef4444",   // Rouge vif alerte
  redLight:    "rgba(239, 68, 68, 0.15)",
  green:       "#22c55e",   // Vert vif succès
  greenLight:  "rgba(34, 197, 94, 0.15)",
  purple:      "#a855f7",   // Violet type travaux
  purpleLight: "rgba(168, 85, 247, 0.12)",
  coral:       "#f43f5e",   // Rose-rouge
  coralLight:  "rgba(244, 63, 94, 0.12)",

  // === NEUTRES THÉMATISÉS (DYNAMIQUES PAR CSS VARIABLES) ===
  white:       "var(--cardBg)",
  bg:          "var(--bg)",   
  cardBg:      "var(--cardBg)", 
  modalBg:     "var(--modalBg)",
  columnBg:    "var(--columnBg)",
  headerBg:    "var(--headerBg)",  
  sidebarBg:   "var(--sidebarBg)",   
  border:      "var(--border)", 
  textPrimary: "var(--textPrimary)",   
  textSecondary:"var(--textSecondary)",  
  textMuted:   "var(--textMuted)",   

  // === NAVIGATION ACCÈS DYNAMIQUES ===
  sidebarActive: "linear-gradient(90deg, #1d4ed8 0%, #1e40af 100%)",
  sidebarText:   "var(--sidebarText)",
  gray:          "#475569",
  grayLight:     "var(--border)",
  grayMid:       "var(--border)",
};
