import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';
import { TALEPLER } from './data.js';
import { ViewDashboard, ViewTalepler, ViewSLA, ViewAI, ViewAnalitik, ViewRaporlar, ViewBirimler, ViewAyarlar } from './views.jsx';

function App() {
  const [view, setView] = useState('dashboard');
  const [selectedTalep, setSelectedTalep] = useState(null);
  const [pendingApproval, setPendingApproval] = useState(null);
  const [dark, setDark] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
  }, [dark]);

  // Onay bekleyen YZ önerisi simülasyonu
  useEffect(() => {
    const t = setTimeout(() => {
      setPendingApproval(TALEPLER[0]);
    }, 2000);
    return () => clearTimeout(t);
  }, []);

  const navItems = [
    { id:'dashboard',    label:'Genel Bakış',   icon:'⬛', badge:0 },
    { id:'talepler',     label:'Talepler',       icon:'≡',  badge: TALEPLER.filter(t=>t.durum==='acik').length },
    { id:'sla',          label:'SLA İhlalleri',  icon:'△',  badge: TALEPLER.filter(t=>t.slaKalan<0).length, badgeClass:'amber' },
    { id:'ai',           label:'YZ Önerileri',   icon:'✦',  badge: TALEPLER.filter(t=>t.durum==='acik').length },
    { id:'analitik',     label:'Analitik',       icon:'▦',  badge:0 },
    { id:'raporlar',     label:'Raporlar',       icon:'▤',  badge:0 },
    { id:'birimler',     label:'Birimler',       icon:'◎',  badge:0 },
    { id:'ayarlar',      label:'Ayarlar',        icon:'⚙',  badge:0 },
  ];

  return (
    <div className="app">
      {/* Sidebar */}
      <aside className={`sidebar${collapsed?' collapsed':''}`}>
        <div className="sidebar-logo" style={{padding:'12px 14px',borderBottom:'1px solid var(--border)'}}>          
          {collapsed
            ? <div style={{width:32,height:32,background:'var(--blue)',borderRadius:6,display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0}}>
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <circle cx="8" cy="8" r="6" stroke="white" strokeWidth="1.4"/>
                  <circle cx="8" cy="8" r="2.5" fill="white"/>
                  <line x1="8" y1="2" x2="8" y2="4" stroke="white" strokeWidth="1.4"/>
                  <line x1="8" y1="12" x2="8" y2="14" stroke="white" strokeWidth="1.4"/>
                  <line x1="2" y1="8" x2="4" y2="8" stroke="white" strokeWidth="1.4"/>
                  <line x1="12" y1="8" x2="14" y2="8" stroke="white" strokeWidth="1.4"/>
                </svg>
              </div>
            : <img src="mercek-logo.png" alt="MERCEK" style={{width:'100%',maxWidth:200,height:'auto',display:'block'}}/>
          }
        </div>
        <nav className="nav-section" style={{flex:1}}>
          {navItems.map(item => (
            <button key={item.id} className={`nav-item${view===item.id?' active':''}`} onClick={()=>setView(item.id)}>
              <span className="nav-label">{item.label}</span>
              {item.badge > 0 && <span className={`nav-badge${item.badgeClass?' '+item.badgeClass:''}`}>{item.badge}</span>}
            </button>
          ))}
        </nav>
        <button className="sidebar-toggle" onClick={()=>setCollapsed(c=>!c)} title={collapsed?'Menüyü Genişlet':'Menüyü Daralt'}>
          {collapsed ? '→' : '←'}
        </button>
      </aside>

      {/* Main */}
      <div className="main">
        {/* Topbar */}
        <header className="topbar">
          <input className="search-input" placeholder="Talep ara..." style={{width:220}}/>
          <div style={{flex:1}}/>
          {pendingApproval && (
            <div style={{display:'flex',alignItems:'center',gap:8,background:'#fffbeb',border:'1px solid #fde68a',borderRadius:7,padding:'5px 12px',cursor:'pointer',fontSize:'.78rem'}} onClick={()=>setView('ai')}>
              <span style={{fontSize:'.85rem'}}>🤖</span>
              <span style={{color:'#92400e',fontWeight:500}}>YZ önerisi onay bekliyor</span>
              <span style={{background:'#f59e0b',color:'#fff',fontSize:'.65rem',padding:'1px 6px',borderRadius:99,fontWeight:700}}>{TALEPLER.filter(t=>t.durum==='acik').length}</span>
            </div>
          )}
          <button className="btn btn-secondary btn-sm" onClick={()=>setDark(d=>!d)} style={{fontSize:'1rem',padding:'5px 10px'}}>
            {dark ? '☀️' : '🌙'}
          </button>
          <button className="btn btn-secondary btn-sm" style={{gap:5}}>
            <span>🔔</span>
            <span style={{background:'var(--red)',color:'#fff',fontSize:'.62rem',padding:'0 4px',borderRadius:99,fontWeight:700}}>3</span>
          </button>
          <div style={{display:'flex',alignItems:'center',gap:8}}>
            <div>
              <div style={{fontSize:'.78rem',fontWeight:600,textAlign:'right'}}>Sistem Yöneticisi</div>
              <div style={{fontSize:'.65rem',color:'var(--text3)',textAlign:'right'}}>ADMIN</div>
            </div>
            <div className="avatar">SY</div>
          </div>
        </header>

        {/* View content */}
        <main className="content fade-in" key={view}>
          {view==='dashboard'  && <ViewDashboard onNavigate={setView}/>}
          {view==='talepler'   && <ViewTalepler onSelect={setSelectedTalep}/>}
          {view==='sla'        && <ViewSLA/>}
          {view==='ai'         && <ViewAI/>}
          {view==='analitik'   && <ViewAnalitik/>}
          {view==='raporlar'   && <ViewRaporlar/>}
          {view==='birimler'   && <ViewBirimler/>}
          {view==='ayarlar'    && <ViewAyarlar/>}
        </main>
      </div>
    </div>
  );
}

createRoot(document.getElementById('root')).render(<App />);
