import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { T } from '../styles/tokens';
import { S, formatFCFA } from '../styles/shared';
import { StatutBadge, ProgressBar } from '../components/UI';
import { api } from '../utils/api';

export default function Dashboard() {
  const [kpis, setKpis] = useState(null);
  const [chantiers, setChantiers] = useState([]);
  const [alertes, setAlertes] = useState([]);
  const [contrats, setContrats] = useState([]);
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedChantier, setSelectedChantier] = useState(null);
  
  // Interactive chart state
  const [hoveredPoint, setHoveredPoint] = useState(null);
  const [hoveredRadial, setHoveredRadial] = useState(null);

  const user = JSON.parse(localStorage.getItem('user') || '{}') || {};
  const role = user.role;

  useEffect(() => {
    async function fetchData() {
      try {
        const [kpiData, chantierData, alerteData, contractsData, clientsData] = await Promise.all([
          api.get('/dashboard'),
          api.get('/chantiers'),
          api.get('/notifications'),
          api.get('/contrats').catch(() => []),
          api.get('/clients').catch(() => [])
        ]);
        
        let chs = chantierData || [];
        let als = alerteData || [];
        let calculatedKpis = kpiData;

        if (role === 'chef_chantier') {
          chs = chs.filter(c => Number(c.chef_chantier_id) === Number(user.id));
          als = als.filter(a => a.chantier_id && chs.some(c => Number(c.id) === Number(a.chantier_id)));
          
          const total_chantiers = chs.length;
          const chantiers_en_cours = chs.filter(c => c.statut === 'en_cours').length;
          const chantiers_bloques = chs.filter(c => c.statut === 'bloque').length;
          const chantiers_en_retard = chs.filter(c => c.statut === 'bloque').length;
          
          const sumPct = chs.reduce((acc, c) => acc + Number(c.avancement || 0), 0);
          const avancement_moyen = total_chantiers > 0 ? Math.round(sumPct / total_chantiers) : 0;
          
          calculatedKpis = {
            total_chantiers,
            chantiers_en_cours,
            chantiers_bloques,
            chantiers_en_retard,
            avancement_moyen,
            total_contrats: 0,
            contrats_en_cours: 0
          };
        }

        const dateIncoherences = chs
          .filter(c => c.date_debut && c.date_fin_prevue && new Date(c.date_debut) > new Date(c.date_fin_prevue))
          .map(c => ({
            id: `incoh-${c.id}`,
            titre: "⚠️ Date Incohérente",
            message: `Le chantier "${c.nom}" débute le ${new Date(c.date_debut).toLocaleDateString('fr-FR')} mais finit le ${new Date(c.date_fin_prevue).toLocaleDateString('fr-FR')}.`,
            type: "blocage",
            lu: false,
            created_at: new Date().toISOString()
          }));

        setKpis(calculatedKpis);
        setChantiers(chs);
        setAlertes([...dateIncoherences, ...als.filter(a => !a.lu)]);
        setContrats(contractsData || []);
        setClients(clientsData || []);
        
        if (chs.length > 0) {
          setSelectedChantier(chs[0]);
        } else {
          setSelectedChantier(null);
        }
      } catch (err) {
        console.error("Erreur de récupération du Dashboard:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [role, user.id]);

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh', flexDirection: 'column', gap: 12 }}>
        <div style={{ width: 40, height: 40, border: `3.5px solid ${T.border}`, borderTopColor: T.orange, borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        <div style={{ fontSize: 13, color: T.textMuted }}>Chargement des données en temps réel...</div>
      </div>
    );
  }

  // Coordonnées de la carte radar SVG
  const mapCoordinates = {
    // Dakar Specific Communes
    'Dakar-Plateau': { x: 70,  y: 200 },
    'Fann':          { x: 50,  y: 200 },
    'Médina':        { x: 90,  y: 200 },
    'Grand Yoff':    { x: 130, y: 140 },
    'Pikine':        { x: 160, y: 140 },
    'Guédiawaye':    { x: 150, y: 100 },
    'Mbao':          { x: 210, y: 150 },
    'Rufisque':      { x: 260, y: 160 },
    'Mbour':         { x: 290, y: 240 },
    'Thiès':         { x: 410, y: 120 },
    
    // Regional Fallback Coordinates (positioned creatively)
    'Dakar':         { x: 110, y: 170 },
    'Diourbel':      { x: 380, y: 160 },
    'Fatick':        { x: 340, y: 220 },
    'Kaffrine':      { x: 420, y: 230 },
    'Kaolack':       { x: 370, y: 240 },
    'Kédougou':      { x: 470, y: 280 },
    'Kolda':         { x: 360, y: 280 },
    'Louga':         { x: 380, y: 90 },
    'Matam':         { x: 470, y: 70 },
    'Saint-Louis':   { x: 430, y: 70 },
    'Sédhiou':       { x: 280, y: 290 },
    'Tambacounda':   { x: 460, y: 190 },
    'Ziguinchor':    { x: 180, y: 280 }
  };

  // Répartition par type de travaux
  const typeCounts = chantiers.reduce((acc, c) => {
    acc[c.type_travaux] = (acc[c.type_travaux] || 0) + 1;
    return acc;
  }, {});

  const typeColors = {
    'Pose réseaux': T.blue,
    'Génie civil': T.purple,
    'Curage': T.amber,
    'Construction': T.green,
    'Réhabilitation': T.coral
  };

  const repartition = Object.keys(typeCounts).map(type => ({
    label: type,
    count: typeCounts[type],
    color: typeColors[type] || T.blue
  }));

  // Données de tendance historiques pour le graphique interactif (Février - Juillet)
  const evolutionData = [
    { month: 'Février', avancement: 22, chantiers: 14, active: 10, budget: '120M' },
    { month: 'Mars',    avancement: 38, chantiers: 18, active: 14, budget: '165M' },
    { month: 'Avril',   avancement: 45, chantiers: 22, active: 17, budget: '210M' },
    { month: 'Mai',     avancement: 54, chantiers: 27, active: 20, budget: '280M' },
    { month: 'Juin',    avancement: 68, chantiers: 32, active: 25, budget: '350M' },
    { month: 'Juillet',  avancement: kpis?.avancement_moyen || 72, chantiers: chantiers.length, active: chantiers.filter(c=>c.statut==='en_cours').length, budget: '410M' },
  ];

  // Calcul du tracé courbe SVG (Bézier) pour le graphique en aire
  const chartHeight = 160;
  const chartWidth = 480;
  const paddingX = 40;
  const paddingY = 20;

  const points = evolutionData.map((d, i) => {
    const x = paddingX + (i * (chartWidth - 2 * paddingX)) / (evolutionData.length - 1);
    const y = chartHeight - paddingY - (d.avancement * (chartHeight - 2 * paddingY)) / 100;
    return { x, y, data: d };
  });

  // Génération du tracé SVG path
  let pathD = `M ${points[0].x},${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p1 = points[i];
    const p2 = points[i + 1];
    const cpX1 = p1.x + (p2.x - p1.x) / 2;
    const cpY1 = p1.y;
    const cpX2 = p1.x + (p2.x - p1.x) / 2;
    const cpY2 = p2.y;
    pathD += ` C ${cpX1},${cpY1} ${cpX2},${cpY2} ${p2.x},${p2.y}`;
  }

  // Tracé fermé pour le remplissage sous la courbe (gradient)
  const fillD = `${pathD} L ${points[points.length - 1].x},${chartHeight - paddingY} L ${points[0].x},${chartHeight - paddingY} Z`;

  if (role === 'commercial') {
    const totalVolume = contrats.reduce((sum, c) => sum + Number(c.montant || 0), 0);
    const activeContractsCount = contrats.filter(c => new Date(c.date_fin) > new Date()).length;
    const prospectsCount = clients.filter(c => !c.contrats || c.contrats.length === 0).length;

    const clientVolumeCounts = contrats.reduce((acc, c) => {
      const name = c.client?.entreprise || 'Particulier';
      acc[name] = (acc[name] || 0) + Number(c.montant || 0);
      return acc;
    }, {});

    const clientColors = [T.blue, T.orange, T.green, T.purple, T.coral, T.amber];
    const clientRepartition = Object.keys(clientVolumeCounts).map((client, i) => ({
      label: client,
      count: clientVolumeCounts[client],
      color: clientColors[i % clientColors.length]
    }));

    return (
      <div>
        {/* Commercial Header Area */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <div>
            <div style={S.pageTitle}>Tableau de bord Commercial</div>
            <div style={S.pageSub}>Suivi des engagements financiers et des opportunités d'affaires.</div>
          </div>
          <div style={{
            display: 'flex', alignItems: 'center', gap: 8,
            background: 'rgba(249,115,22,0.06)', border: `1px solid ${T.orange}40`,
            padding: '6px 14px', borderRadius: 20,
            boxShadow: `0 0 10px rgba(249,115,22,0.1)`
          }}>
            <div style={{ width: 8, height: 8, borderRadius: '50%', background: T.orange, animation: 'blink 1.5s infinite' }} />
            <span style={{ fontSize: 11, fontWeight: 700, color: T.orangeMid, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Mode Commercial</span>
          </div>
        </div>

        <style>{`@keyframes blink { 0%, 100% { opacity: 0.3; } 50% { opacity: 1; } }`}</style>

        {/* Commercial KPIs Bento */}
        <div className="grid-3" style={{ ...S.grid3, marginBottom: '1.5rem' }}>
          <div style={{ ...S.metric, borderTop: `3.5px solid ${T.blue}` }} className="bento-card">
            <div style={S.metricLabel}>Volume d'affaires engagé</div>
            <div style={S.metricValue}>
              {formatFCFA(totalVolume)} <span style={{ fontSize: 13, color: T.orangeMid }}>FCFA</span>
            </div>
            <div style={S.metricSub}>Budget cumulé des marchés signés</div>
          </div>
          <div style={{ ...S.metric, borderTop: `3.5px solid ${T.green}` }} className="bento-card">
            <div style={S.metricLabel}>Marchés actifs sous exécution</div>
            <div style={S.metricValue}>{activeContractsCount} contrats</div>
            <div style={S.metricSub}>Engagements juridiques non échus</div>
          </div>
          <div style={{ ...S.metric, borderTop: `3.5px solid ${T.orange}` }} className="bento-card">
            <div style={S.metricLabel}>Opportunités & prospects</div>
            <div style={S.metricValue}>{prospectsCount} prospects</div>
            <div style={S.metricSub}>Clients sans contrats enregistrés</div>
          </div>
        </div>

        {/* Bento Row 1: Donut & Line Chart */}
        <div style={{ ...S.grid2, marginBottom: '1.25rem' }} className="grid-responsive-2">
          {/* Sales Donut chart */}
          <div style={S.card} className="bento-card">
            <div style={S.cardTitle}>💼 Répartition financière par Client</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '2rem', height: 200 }} className="flex-responsive-column">
              <div style={{ position: 'relative', width: 150, height: 150, flexShrink: 0 }}>
                <svg width="150" height="150" viewBox="0 0 150 150">
                  {clientRepartition.map((r, i) => {
                    const radius = 60 - i * 8;
                    const strokeWidth = 5;
                    const circumference = 2 * Math.PI * radius;
                    const percentage = totalVolume > 0 ? r.count / totalVolume : 0;
                    const strokeDashoffset = circumference - percentage * circumference;

                    return (
                      <circle 
                        key={i}
                        cx="75" cy="75" r={radius}
                        fill="none"
                        stroke={r.color}
                        strokeWidth={strokeWidth}
                        strokeDasharray={circumference}
                        strokeDashoffset={strokeDashoffset}
                        strokeLinecap="round"
                        transform="rotate(-90 75 75)"
                        style={{ 
                          cursor: 'pointer',
                          opacity: hoveredRadial && hoveredRadial.label !== r.label ? 0.3 : 1,
                          transition: 'opacity 0.2s' 
                        }}
                        onMouseEnter={() => setHoveredRadial(r)}
                        onMouseLeave={() => setHoveredRadial(null)}
                      />
                    );
                  })}
                </svg>

                {/* Central Text */}
                <div style={{
                  position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)',
                  textAlign: 'center', pointerEvents: 'none', width: '80%'
                }}>
                  <div style={{ fontSize: 13, fontWeight: 800, color: hoveredRadial ? hoveredRadial.color : T.textPrimary, textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                    {hoveredRadial ? `${formatFCFA(hoveredRadial.count)}` : `${formatFCFA(totalVolume)}`}
                  </div>
                  <div style={{ fontSize: 8, color: T.textMuted, textTransform: 'uppercase', letterSpacing: '0.04em', fontWeight: 600 }}>
                    {hoveredRadial ? hoveredRadial.label.slice(0, 12) : 'Total (F)'}
                  </div>
                </div>
              </div>

              {/* Legend */}
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6, overflowY: 'auto', maxHeight: 180 }}>
                {clientRepartition.map((r, i) => (
                  <div 
                    key={i} 
                    style={{ 
                      display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 11.5,
                      opacity: hoveredRadial && hoveredRadial.label !== r.label ? 0.5 : 1,
                      transition: 'opacity 0.15s', cursor: 'pointer'
                    }}
                    onMouseEnter={() => setHoveredRadial(r)}
                    onMouseLeave={() => setHoveredRadial(null)}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, minWidth: 0, flex: 1 }}>
                      <div style={{ width: 8, height: 8, borderRadius: '50%', background: r.color, flexShrink: 0 }} />
                      <span style={{ color: T.textSecondary, textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>{r.label}</span>
                    </div>
                    <span style={{ fontWeight: 700, color: T.textPrimary, marginLeft: 8 }}>
                      {totalVolume > 0 ? Math.round((r.count / totalVolume) * 100) : 0}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Budget signing progression (line chart) */}
          <div style={S.card} className="bento-card-orange">
            <div style={S.cardTitle}>📈 Volume d'affaires cumulé des signatures</div>
            <div style={{ height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(15,23,42,0.02)', borderRadius: 14, border: `1px solid ${T.border}`, padding: '10px 14px' }}>
              <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', gap: 10, flex: 1, alignItems: 'flex-end', justifyContent: 'space-between', paddingBottom: 15 }}>
                  {[
                    { month: 'Jan', val: 45000000 },
                    { month: 'Fév', val: 107000000 },
                    { month: 'Mar', val: 107000000 },
                    { month: 'Avr', val: 202500000 },
                    { month: 'Mai', val: 202500000 },
                    { month: 'Juin', val: 294500000 }
                  ].map((m, idx) => (
                    <div key={idx} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
                      <div style={{ fontSize: 9, fontWeight: 700, color: T.orange }}>{Math.round(m.val / 1000000)}M</div>
                      <div style={{
                        width: '70%',
                        height: `${(m.val / 294500000) * 110}px`,
                        background: `linear-gradient(to top, ${T.orangeMid} 0%, ${T.orange} 100%)`,
                        borderRadius: '6px 6px 0 0',
                        boxShadow: '0 4px 12px rgba(249,115,22,0.1)'
                      }} />
                      <div style={{ fontSize: 10, color: T.textMuted }}>{m.month}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bento Row 2: Contracts list & Recent Clients */}
        <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: '1.25rem' }} className="grid-responsive-2">
          <div style={S.card} className="bento-card">
            <div style={S.cardTitle}>Engagements contractuels en cours</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, maxHeight: 220, overflowY: 'auto', paddingRight: 4 }}>
              {contrats.slice(0, 5).map(c => {
                const isActive = new Date(c.date_fin) > new Date();
                return (
                  <div key={c.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(255,255,255,0.01)', border: `1px solid ${T.border}`, padding: '10px 14px', borderRadius: 12 }}>
                    <div>
                      <div style={{ fontSize: 12.5, fontWeight: 700, color: T.textPrimary }}>Ref: {c.reference}</div>
                      <div style={{ fontSize: 10, color: T.textMuted }}>{c.client?.entreprise || 'Client particulier'}</div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: 12.5, fontWeight: 700, color: T.orange }}>{formatFCFA(c.montant)} F</div>
                      <span style={{ fontSize: 9.5, color: isActive ? T.green : T.textMuted }}>
                        {isActive ? '● En cours execution' : '● Contrat échu'}
                      </span>
                    </div>
                  </div>
                );
              })}
              {contrats.length === 0 && (
                <div style={{ textAlign: 'center', padding: '2rem', color: T.textMuted, fontSize: 12 }}>
                  Aucun contrat actif enregistré.
                </div>
              )}
            </div>
          </div>

          <div style={S.card} className="bento-card">
            <div style={S.cardTitle}>Portefeuille Clients Récents</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, maxHeight: 220, overflowY: 'auto', paddingRight: 4 }}>
              {clients.slice(-4).reverse().map(c => (
                <div key={c.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 10px', borderRadius: 10, background: 'rgba(255,255,255,0.01)', border: `1px solid ${T.border}` }}>
                  <div style={{ width: 28, height: 28, borderRadius: '50%', background: T.blueLight, color: T.blue, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700 }}>
                    {c.entreprise ? c.entreprise.slice(0,2).toUpperCase() : 'CL'}
                  </div>
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div style={{ fontSize: 12, fontWeight: 700, color: T.textPrimary, textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                      {c.entreprise || `${c.prenom} ${c.nom}`}
                    </div>
                    <div style={{ fontSize: 9.5, color: T.textMuted }}>
                      {c.email || 'Pas d\'email'} · {c.telephone || 'Pas de tel'}
                    </div>
                  </div>
                </div>
              ))}
              {clients.length === 0 && (
                <div style={{ textAlign: 'center', padding: '2rem', color: T.textMuted, fontSize: 12 }}>
                  Aucun client enregistré.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Vicas Branding Header Area */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <div>
          <div style={S.pageTitle}>Tableau de bord de pilotage</div>
          <div style={S.pageSub}>Données techniques et indicateurs consolidés · VICAS S.A.R.L.</div>
        </div>
        
        {/* Glowing badge */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: 8,
          background: 'rgba(249,115,22,0.06)', border: `1px solid ${T.orange}40`,
          padding: '6px 14px', borderRadius: 20,
          boxShadow: `0 0 10px rgba(249,115,22,0.1)`
        }}>
          <div style={{ width: 8, height: 8, borderRadius: '50%', background: T.orange, animation: 'blink 1.5s infinite' }} />
          <span style={{ fontSize: 11, fontWeight: 700, color: T.orangeMid, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Mode Temps Réel</span>
        </div>
      </div>

      <style>{`
        @keyframes blink { 0%, 100% { opacity: 0.3; } 50% { opacity: 1; } }
      `}</style>

      {/* Bento Grid: KPIs avec Sparklines (Mini Graphiques) */}
      <div style={role === 'chef_chantier' ? S.grid3 : S.grid4} className={role === 'chef_chantier' ? "grid-3" : "grid-4"}>
        {[
          { label: "Chantiers actifs", value: kpis?.total_chantiers || 0, sub: `${kpis?.chantiers_en_cours || 0} en cours · ${kpis?.chantiers_bloques || 0} bloqués`, spark: [20, 30, 45, 40, 50, 60], color: T.blue },
          { label: "Taux moyen", value: `${kpis?.avancement_moyen || 0}%`, sub: "Progression physique", spark: [15, 25, 30, 45, 60, 72], color: T.orange },
          { label: "Marchés signés", value: kpis?.total_contrats || 0, sub: `${kpis?.contrats_en_cours || 0} en cours`, spark: [5, 8, 10, 12, 11, 15], color: T.green, show: role !== 'chef_chantier' },
          { label: "Alertes incident", value: kpis?.chantiers_en_retard || 0, sub: "Blocages à résoudre", spark: [8, 4, 6, 2, 5, 1], color: T.red },
        ].filter(c => c.show !== false).map((m, i) => (
          <div key={i} style={{ ...S.metric, borderTop: `3.5px solid ${m.color}`, position: 'relative', overflow: 'hidden' }} className="bento-card">
            <div style={S.metricLabel}>{m.label}</div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: 6 }}>
              <div style={{ ...S.metricValue, margin: 0 }}>{m.value}</div>
              
              {/* Mini Sparkline SVG */}
              <svg width="60" height="24" style={{ overflow: 'visible' }}>
                <path 
                  d={`M ${m.spark.map((v, idx) => `${idx * 10},${24 - (v / Math.max(...m.spark)) * 20}`).join(' L ')}`}
                  fill="none" 
                  stroke={m.color} 
                  strokeWidth="2" 
                  strokeLinecap="round"
                />
              </svg>
            </div>
            <div style={S.metricSub}>{m.sub}</div>
          </div>
        ))}
      </div>

      {/* Bento Layout Row 1: Graphique d'Évolution & Répartition par Type */}
      <div style={{ ...S.grid2, marginBottom: '1.25rem' }} className="grid-responsive-2">
        {/* Bento 1: Graphique Courbe Interactif */}
        <div style={S.card} className="bento-card-orange">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <div style={{ ...S.cardTitle, margin: 0 }}>📈 Évolution & Suivi de production</div>
            <span style={{ fontSize: 11, color: T.textMuted }}>Survoler les points</span>
          </div>

          <div style={{ position: 'relative', height: 180, width: '100%', background: 'rgba(15, 23, 42, 0.25)', borderRadius: 12, padding: '10px', border: `1px solid ${T.border}` }}>
            <svg width="100%" height="100%" viewBox={`0 0 ${chartWidth} ${chartHeight}`} preserveAspectRatio="none" style={{ overflow: 'visible' }}>
              <defs>
                <linearGradient id="chart-glow" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={T.orange} stopOpacity="0.25" />
                  <stop offset="100%" stopColor={T.orange} stopOpacity="0" />
                </linearGradient>
              </defs>

              {/* Remplissage dégradé */}
              <path d={fillD} fill="url(#chart-glow)" />

              {/* Ligne principale */}
              <path d={pathD} fill="none" stroke={T.orange} strokeWidth="3" strokeLinecap="round" />

              {/* Lignes horizontales de repère */}
              {[25, 50, 75, 100].map(val => {
                const y = chartHeight - paddingY - (val * (chartHeight - 2 * paddingY)) / 100;
                return (
                  <line key={val} x1={paddingX} y1={y} x2={chartWidth - paddingX} y2={y} stroke="rgba(255,255,255,0.03)" strokeWidth="1" strokeDasharray="3,3" />
                );
              })}

              {/* Rendu des points interactifs */}
              {points.map((p, idx) => (
                <g key={idx} 
                   onMouseEnter={() => setHoveredPoint(p)}
                   onMouseLeave={() => setHoveredPoint(null)}
                   style={{ cursor: 'pointer' }}
                >
                  <circle cx={p.x} cy={p.y} r={hoveredPoint?.data.month === p.data.month ? "8" : "5"} fill={T.orange} stroke="#070a13" strokeWidth="2.5" style={{ transition: 'all 0.15s' }} />
                  <text x={p.x} y={chartHeight - 4} fill={T.textMuted} fontSize="9" fontWeight="600" textAnchor="middle">{p.data.month}</text>
                </g>
              ))}
            </svg>

            {/* Infobulle Chart Hover */}
            {hoveredPoint && (
              <div style={{
                position: 'absolute',
                top: hoveredPoint.y - 65 > 10 ? hoveredPoint.y - 65 : 10,
                left: hoveredPoint.x - 65,
                background: T.modalBg,
                border: `1px solid ${T.orange}80`,
                borderRadius: 8,
                padding: '6px 10px',
                zIndex: 99,
                width: 130,
                pointerEvents: 'none',
                boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
                animation: 'fadeIn 0.15s ease-out'
              }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: T.textPrimary, marginBottom: 2 }}>{hoveredPoint.data.month}</div>
                <div style={{ fontSize: 10, color: T.textSecondary }}>Avancement : <strong style={{ color: T.orange }}>{hoveredPoint.data.avancement}%</strong></div>
                <div style={{ fontSize: 10, color: T.textSecondary }}>Chantiers : <strong>{hoveredPoint.data.chantiers}</strong></div>
              </div>
            )}
          </div>
        </div>

        {/* Bento 2: Radial Donut Chart */}
        <div style={S.card} className="bento-card">
          <div style={S.cardTitle}>Ventilation des ouvrages</div>
          <div style={{ display: 'flex', alignItems: 'center', height: 180 }} className="flex-responsive-column">
            
            {/* SVG Ring Graphique */}
            <div style={{ flex: 1.2, display: 'flex', justifyContent: 'center', position: 'relative' }}>
              <svg width="150" height="150" viewBox="0 0 150 150">
                {repartition.map((r, i) => {
                  const radius = 60 - i * 10;
                  const strokeWidth = 6;
                  const circumference = 2 * Math.PI * radius;
                  const percentage = r.count / chantiers.length;
                  const strokeDashoffset = circumference - percentage * circumference;

                  return (
                    <circle 
                      key={i}
                      cx="75" cy="75" r={radius}
                      fill="none"
                      stroke={r.color}
                      strokeWidth={strokeWidth}
                      strokeDasharray={circumference}
                      strokeDashoffset={strokeDashoffset}
                      strokeLinecap="round"
                      transform="rotate(-90 75 75)"
                      style={{ 
                        cursor: 'pointer',
                        opacity: hoveredRadial && hoveredRadial.label !== r.label ? 0.3 : 1,
                        transition: 'opacity 0.2s, stroke-width 0.2s' 
                      }}
                      onMouseEnter={() => setHoveredRadial(r)}
                      onMouseLeave={() => setHoveredRadial(null)}
                    />
                  );
                })}
              </svg>

              {/* Texte central */}
              <div style={{
                position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)',
                textAlign: 'center', pointerEvents: 'none'
              }}>
                <div style={{ fontSize: 18, fontWeight: 800, color: hoveredRadial ? hoveredRadial.color : T.textPrimary }}>
                  {hoveredRadial ? hoveredRadial.count : chantiers.length}
                </div>
                <div style={{ fontSize: 9, color: T.textMuted, textTransform: 'uppercase', letterSpacing: '0.04em', fontWeight: 600 }}>
                  {hoveredRadial ? hoveredRadial.label.slice(0, 10) : 'Chantiers'}
                </div>
              </div>
            </div>

            {/* Légende du graphique */}
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
              {repartition.map((r, i) => (
                <div 
                  key={i} 
                  style={{ 
                    display: 'flex', alignItems: 'center', gap: 8, padding: '4px 6px', borderRadius: 6,
                    background: hoveredRadial?.label === r.label ? 'rgba(255,255,255,0.03)' : 'transparent',
                    transition: 'all 0.15s'
                  }}
                  onMouseEnter={() => setHoveredRadial(r)}
                  onMouseLeave={() => setHoveredRadial(null)}
                >
                  <div style={{ width: 8, height: 8, borderRadius: 2, background: r.color }} />
                  <span style={{ fontSize: 11, color: T.textSecondary, flex: 1 }}>{r.label}</span>
                  <span style={{ fontSize: 11, fontWeight: 700, color: '#fff' }}>{r.count}</span>
                </div>
              ))}
            </div>

          </div>
        </div>
      </div>

      {/* Bento Layout Row 2: Radar Map & Priority Alerts Inbox */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '1.25rem' }} className="grid-responsive-2">
        
        {/* Section Carte Interactive */}
        <div style={S.card} className="bento-card">
          <div style={{ ...S.cardTitle, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>Radar de couverture géographique</span>
            <span style={{ fontSize: 10, background: 'rgba(59,130,246,0.08)', color: T.blue, padding: '2px 8px', borderRadius: 10, fontWeight: 700 }}>Sensors OK</span>
          </div>
          <div style={{ display: 'flex', gap: '1rem', height: 300 }} className="flex-responsive-column">
            {/* Carte SVG */}
            <div style={{ flex: 1.2, background: 'radial-gradient(circle, #0e1628 0%, #060a12 100%)', borderRadius: 14, position: 'relative', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', border: `1px solid ${T.border}` }}>
              <svg width="100%" height="100%" viewBox="0 0 500 300" style={{ pointerEvents: 'all' }}>
                {/* Représentation stylisée simplifiée de la presqu'île du Cap-Vert (Dakar) à Thiès */}
                <path d="M 30,180 Q 20,230 50,240 Q 90,250 110,210 Q 140,210 160,180 Q 200,190 230,170 Q 270,180 320,160 Q 380,180 430,150 Q 480,110 440,70 Q 380,60 330,80 Q 280,70 240,90 Q 200,80 180,110 Q 150,90 120,120 Q 90,110 70,140 Q 40,140 30,180 Z" fill="rgba(30, 41, 59, 0.4)" stroke="rgba(255,255,255,0.08)" strokeWidth="2" />
                
                {/* Océan Atlantique et texte */}
                <text x="30" y="50" fill="rgba(255,255,255,0.15)" fontSize="9" fontWeight="700" letterSpacing="0.12em">OCÉAN ATLANTIQUE</text>
                <text x="350" y="270" fill="rgba(255,255,255,0.15)" fontSize="9" fontWeight="700" letterSpacing="0.12em">RÉGION DE THIÈS</text>
                <text x="90" y="150" fill="rgba(255,255,255,0.05)" fontSize="14" fontWeight="800" letterSpacing="0.08em">DAKAR</text>
                
                {/* Rendre les pins de chantiers */}
                {chantiers.map(c => {
                  const locParts = (c.localisation || "").split(" - ");
                  const region = locParts[0] || "";
                  const ville = locParts[1] || "";
                  const coord = mapCoordinates[ville] || mapCoordinates[region];
                  if (!coord) return null;
                  const isSelected = selectedChantier?.id === c.id;
                  
                  // Déterminer le statut couleur
                  const statusColors = {
                    'termine': T.green,
                    'en_cours': T.blue,
                    'bloque': T.red,
                    'planifie': T.gray
                  };
                  const color = statusColors[c.statut] || T.blue;

                  return (
                    <g key={c.id} style={{ cursor: 'pointer' }} onClick={() => setSelectedChantier(c)}>
                      {/* Cercle d'animation pulsing */}
                      {c.statut === 'bloque' && (
                        <circle cx={coord.x} cy={coord.y} r="14" fill={color} opacity="0.3">
                          <animate attributeName="r" values="6;22;6" dur="2s" repeatCount="indefinite" />
                          <animate attributeName="opacity" values="0.6;0;0.6" dur="2s" repeatCount="indefinite" />
                        </circle>
                      )}
                      <circle cx={coord.x} cy={coord.y} r={isSelected ? "8" : "5.5"} fill={color} stroke="#fff" strokeWidth="2" style={{ transition: 'all 0.2s' }} />
                      
                      {/* Label étiquette au survol */}
                      <text x={coord.x + 10} y={coord.y + 4} fill={isSelected ? '#ffffff' : '#64748b'} fontSize="9" fontWeight={isSelected ? '700' : '500'}>
                        {ville || region}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Fiche descriptive du chantier cliqué */}
            {selectedChantier && (
              <div style={{ flex: 0.8, display: 'flex', flexDirection: 'column', background: T.modalBg, border: `1px solid ${T.border}`, borderRadius: 16, padding: '12px 14px', justifyContent: 'space-between', boxShadow: '0 8px 32px rgba(0,0,0,0.15)' }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 6 }}>
                    <span style={{ fontSize: 9, fontWeight: 700, color: T.orange, textTransform: 'uppercase', letterSpacing: '0.04em' }}>{selectedChantier.type_travaux}</span>
                    <StatutBadge statut={selectedChantier.statut} />
                  </div>
                  <h4 style={{ fontSize: 13, fontWeight: 700, color: T.textPrimary, margin: '8px 0' }}>{selectedChantier.nom}</h4>
                  <div style={{ fontSize: 11, color: T.textMuted, margin: '4px 0', display: 'flex', alignItems: 'center', gap: 4 }}>
                    <b>Localisation :</b> <b>{selectedChantier.localisation?.replace(/ - /g, ", ")}</b>
                  </div>
                  <p style={{ fontSize: 11, color: T.textSecondary, margin: '6px 0', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden', lineClamp: 3, textOverflow: 'ellipsis' }}>
                    {selectedChantier.description}
                  </p>
                </div>
                
                <div style={{ borderTop: `1px solid ${T.border}`, paddingTop: 10, marginTop: 10 }}>
                  <ProgressBar pct={selectedChantier.avancement} statut={selectedChantier.statut} />
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 12 }}>
                    <div style={{ fontSize: 10 }}>
                      <span style={{ color: T.textMuted }}>Chef :</span> <span style={{ fontWeight: 600, color: T.textSecondary }}>{selectedChantier.chef_chantier?.name || 'Non attribué'}</span>
                    </div>
                    <Link to={`/chantiers/${selectedChantier.id}`} style={{ fontSize: 11, fontWeight: 600, color: T.blue, textDecoration: 'none' }}>
                      Fiche →
                    </Link>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Priority Inbox / Alerts Block */}
        <div style={S.card} className="bento-card">
          <div style={{ ...S.cardTitle, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>Incidents & Actions Prioritaires</span>
            {alertes.length > 0 && <span style={S.badge(T.red, T.redLight)}>{alertes.length}</span>}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, height: 240, overflowY: 'auto', paddingRight: 4 }}>
            {alertes.length === 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', color: T.textMuted }}>
                <div style={{ fontSize: 12, fontWeight: 600 }}>Tous les indicateurs sont au vert</div>
                <div style={{ fontSize: 10 }}>Aucun blocage ou incident actif en cours.</div>
              </div>
            ) : (
              alertes.map(a => (
                <div key={a.id} style={{ display: "flex", gap: 10, padding: "10px 12px", borderRadius: 10, background: a.type === 'blocage' ? 'rgba(239, 68, 68, 0.04)' : 'rgba(245, 158, 11, 0.04)', border: `1px solid ${a.type === 'blocage' ? 'rgba(239, 68, 68, 0.12)' : 'rgba(245, 158, 11, 0.12)'}` }}>
                  <div style={{ width: 6, height: 6, borderRadius: "50%", background: a.type === 'blocage' ? T.red : T.amber, marginTop: 6, flexShrink: 0 }} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 12, color: '#fff', fontWeight: 700 }}>{a.titre}</div>
                    <div style={{ fontSize: 11, color: T.textSecondary, marginTop: 2, lineHeight: 1.4 }}>{a.message}</div>
                  </div>
                  <Link to="/alertes" style={{ ...S.btn("outline"), padding: '4px 8px', fontSize: 10, height: 'fit-content' }}>
                    Résoudre
                  </Link>
                </div>
              ))
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
