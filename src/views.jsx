// ── SHARED HELPERS ───────────────────────────────────────────────────────────
import React, { useState, useEffect, useRef } from 'react';
import { TALEPLER, BIRIMLER, DECISION_FLOW, TREND_DATA, ONCELIK_DATA, KANAL_DATA } from './data.js';

function kanalClass(k){ return k.toLowerCase().replace('-','').replace(' ','').replace('İ','i').replace('Ö','o'); }
function oncelikLabel(o){ return {kritik:'Kritik',yuksek:'Yüksek',orta:'Orta',dusuk:'Düşük'}[o]||o; }
function durumLabel(d){ return {acik:'Açık',islemde:'İşlemde',kapali:'Kapalı'}[d]||d; }

function SLAChip({slaKalan}) {
  if (slaKalan < 0) return <span style={{fontSize:'.72rem',fontWeight:600,color:'var(--red)'}}>{Math.abs(slaKalan)}sa geçti</span>;
  if (slaKalan < 24) return <span style={{fontSize:'.72rem',fontWeight:600,color:'var(--amber)'}}>{slaKalan}sa kaldı</span>;
  return <span style={{fontSize:'.72rem',color:'var(--text3)'}}>{Math.floor(slaKalan/24)}g kaldı</span>;
}

function StatCard({label, value, sub, accent, icon}) {
  return (
    <div className={`stat-card${accent?' '+accent+'-accent':''}`}>
      <div className="stat-label">{icon && <span>{icon}</span>}{label}</div>
      <div className="stat-value" style={{color: accent==='red'?'var(--red)':accent==='blue'?'var(--blue)':accent==='green'?'var(--green)':accent==='amber'?'var(--amber)':'var(--text1)'}}>{value}</div>
      {sub && <div className="stat-sub">{sub}</div>}
    </div>
  );
}

// Mini bar chart (inline SVG)
function TrendChart({data, width=600, height=140}) {
  const [hovered, setHovered] = useState(null);
  const pad = {top:16, right:16, bottom:28, left:32};
  const W = width - pad.left - pad.right;
  const H = height - pad.top - pad.bottom;

  const allVals = data.flatMap(d=>[d.acilan, d.kapatilanV]);
  const maxV = Math.max(...allVals);
  const minV = 0;
  const scaleY = v => H - ((v - minV) / (maxV - minV || 1)) * H;
  const scaleX = i => (i / (data.length - 1)) * W;

  function makePath(key) {
    return data.map((d,i) => `${i===0?'M':'L'}${scaleX(i).toFixed(1)},${scaleY(d[key]).toFixed(1)}`).join(' ');
  }
  function makeArea(key) {
    const line = data.map((d,i) => `${i===0?'M':'L'}${scaleX(i).toFixed(1)},${scaleY(d[key]).toFixed(1)}`).join(' ');
    return `${line} L${scaleX(data.length-1).toFixed(1)},${H} L0,${H} Z`;
  }

  // Y grid lines
  const gridCount = 4;
  const gridLines = Array.from({length:gridCount+1},(_,i)=>({
    y: (i/gridCount)*H,
    v: Math.round(maxV - (i/gridCount)*maxV),
  }));

  const lines = [
    {key:'acilan',     color:'#1e4a8a', label:'Açılan'},
    {key:'kapatilanV', color:'#16a34a', label:'Kapatılan'},
    {key:'slaIhlal',   color:'#dc2626', label:'SLA İhlali', dashed:true},
  ];

  return (
    <div style={{position:'relative',width:'100%'}}>
      <svg width="100%" viewBox={`0 0 ${width} ${height}`} style={{overflow:'visible',display:'block'}}>
        <defs>
          {lines.map(l=>(
            <linearGradient key={l.key} id={`grad-${l.key}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={l.color} stopOpacity="0.18"/>
              <stop offset="100%" stopColor={l.color} stopOpacity="0.01"/>
            </linearGradient>
          ))}
        </defs>
        <g transform={`translate(${pad.left},${pad.top})`}>
          {/* Grid */}
          {gridLines.map((g,i)=>(
            <g key={i}>
              <line x1={0} y1={g.y} x2={W} y2={g.y} stroke="#e5e7eb" strokeWidth={1} strokeDasharray={i===gridCount?'':'4 3'}/>
              <text x={-6} y={g.y+4} fontSize={9} fill="#9ca3af" textAnchor="end">{g.v}</text>
            </g>
          ))}

          {/* Area fills */}
          {lines.filter(l=>!l.dashed).map(l=>(
            <path key={`area-${l.key}`} d={makeArea(l.key)} fill={`url(#grad-${l.key})`}/>
          ))}

          {/* Lines */}
          {lines.map(l=>(
            <path key={`line-${l.key}`}
              d={makePath(l.key)}
              fill="none"
              stroke={l.color}
              strokeWidth={l.dashed?1.5:2}
              strokeDasharray={l.dashed?'5 4':'none'}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ))}

          {/* Dots + hover targets */}
          {data.map((d,i)=>(
            <g key={i}
              onMouseEnter={()=>setHovered({i,d,x:scaleX(i),y:scaleY(d.acilan)})}
              onMouseLeave={()=>setHovered(null)}
              style={{cursor:'pointer'}}
            >
              <rect x={scaleX(i)-8} y={0} width={16} height={H} fill="transparent"/>
              {hovered?.i===i && (
                <line x1={scaleX(i)} y1={0} x2={scaleX(i)} y2={H} stroke="#e5e7eb" strokeWidth={1} strokeDasharray="3 2"/>
              )}
              {lines.map(l=>(
                <circle key={l.key} cx={scaleX(i)} cy={scaleY(d[l.key])} r={hovered?.i===i?4:2.5}
                  fill={l.color} stroke="white" strokeWidth={1.5}
                  style={{transition:'r .1s'}}
                />
              ))}
              {/* X label */}
              {(i===0||i===data.length-1||i%3===0) && (
                <text x={scaleX(i)} y={H+14} fontSize={8.5} fill="#9ca3af" textAnchor="middle">{d.gun}</text>
              )}
            </g>
          ))}
        </g>
      </svg>

      {/* Tooltip */}
      {hovered && (
        <div style={{
          position:'absolute',
          left:`${(hovered.x/width)*100}%`,
          top:pad.top,
          transform:'translateX(-50%)',
          background:'#1f2937',
          color:'#fff',
          borderRadius:8,
          padding:'8px 12px',
          fontSize:'.75rem',
          pointerEvents:'none',
          whiteSpace:'nowrap',
          boxShadow:'0 4px 16px #0004',
          zIndex:10,
        }}>
          <div style={{fontWeight:600,marginBottom:5,color:'#d1d5db'}}>{hovered.d.gun}</div>
          {lines.map(l=>(
            <div key={l.key} style={{display:'flex',gap:8,alignItems:'center',marginBottom:2}}>
              <span style={{width:8,height:8,borderRadius:'50%',background:l.color,display:'inline-block',flexShrink:0}}/>
              <span style={{color:'#9ca3af',flex:1}}>{l.label}</span>
              <span style={{fontWeight:700,fontFamily:'JetBrains Mono,monospace'}}>{hovered.d[l.key]}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// Eski BarChart — geriye dönük uyumluluk
function BarChart({data, width=340, height=80}) {
  return <TrendChart data={data} width={width*1.7} height={height*1.6}/>;
}

function DonutChart({data, size=120}) {
  const total = data.reduce((s,d)=>s+d.sayi,0);
  let offset = 0;
  const r = 40; const cx = size/2; const cy = size/2;
  const circ = 2*Math.PI*r;
  return (
    <svg width={size} height={size}>
      {data.map((d,i)=>{
        const pct = d.sayi/total;
        const dash = pct*circ;
        const el = (
          <circle key={i} cx={cx} cy={cy} r={r}
            fill="none" stroke={d.renk} strokeWidth={18}
            strokeDasharray={`${dash} ${circ}`}
            strokeDashoffset={-offset*circ}
            transform={`rotate(-90 ${cx} ${cy})`}
            opacity={.85}
          />
        );
        offset += pct;
        return el;
      })}
      <text x={cx} y={cy+4} textAnchor="middle" fontSize={13} fontWeight={700} fill="#111827">{total}</text>
      <text x={cx} y={cy+16} textAnchor="middle" fontSize={7} fill="#9ca3af">TOPLAM</text>
    </svg>
  );
}

// ── TALEP DETAY — TAM SAYFA ──────────────────────────────────────────────────
const GECMIS_VAKALAR = [
  { id:'T-1204', tarih:'Mar 2023', konu:'İşyeri açma ruhsatı gecikmesi — Ankara OSB', birim:'Sanayi Sicil', cozum:'Müdürlükler arası koordinasyon toplantısı düzenlendi. 72 saat içinde ruhsat süreci tamamlandı.', sure:'3 gün', etkinlik:94, etiketler:['ruhsat','osb','ankara'] },
  { id:'T-0891', tarih:'Oca 2023', konu:'Ruhsat süreci itirazı — Konya OSB', birim:'Sanayi Sicil', cozum:'Hukuk birimi devreye alındı, itiraz değerlendirilerek 5 iş günü içinde sonuçlandı.', sure:'5 gün', etkinlik:81, etiketler:['ruhsat','itiraz','konya'] },
  { id:'T-0654', tarih:'Kas 2022', konu:'İşyeri açma süreci uzaması — İzmir', birim:'Sanayi Sicil', cozum:'Eksik evrak tamamlatıldı, süreç 4 günde tamamlandı.', sure:'4 gün', etkinlik:88, etiketler:['ruhsat','evrak','izmir'] },
  { id:'T-0412', tarih:'Eyl 2022', konu:'OSB ruhsat talebi gecikme şikayeti', birim:'Sanayi Sicil', cozum:'Üst makama eskalasyon yapıldı. 48 saatte çözüme kavuşturuldu.', sure:'2 gün', etkinlik:96, etiketler:['ruhsat','osb','eskalasyon'] },
];

const TIMELINE = [
  { zaman:'09:41', tip:'giris', metin:'CİMER üzerinden bildirim alındı', ikon:'' },
  { zaman:'09:41', tip:'ai',    metin:'YZ sınıflandırma: "Ruhsat & İzin" / Kritik öncelik', ikon:'' },
  { zaman:'09:42', tip:'ai',    metin:'YZ öneri: Sanayi Sicil Müdürlüğü\'ne ata (güven: %91)', ikon:'' },
  { zaman:'09:45', tip:'bekle', metin:'İnsan onayı bekleniyor', ikon:'' },
];

function TalepDetay({talep, onGeri, onApprove}) {
  const [tab, setTab] = useState('ozet');
  const [approved, setApproved] = useState(false);
  const [rejected, setRejected] = useState(false);
  const [yorum, setYorum] = useState('');
  const [yorumlar, setYorumlar] = useState([]);

  if (!talep) return null;

  const tabs = [
    { id:'ozet',   label:'Özet' },
    { id:'gecmis', label:`Benzer Geçmiş Vakalar (${GECMIS_VAKALAR.length})` },
    { id:'onay',   label:'YZ Önerisi & Onay', badge: talep.durum==='acik' && !approved && !rejected },
  ];

  return (
    <div style={{display:'flex',flexDirection:'column',gap:0,height:'100%'}}>
      {/* Breadcrumb + başlık */}
      <div style={{marginBottom:14}}>
        <div style={{display:'flex',alignItems:'center',gap:6,marginBottom:8}}>
          <button onClick={onGeri} style={{background:'none',border:'none',cursor:'pointer',color:'var(--blue)',fontSize:'.82rem',fontFamily:'inherit',padding:0,display:'flex',alignItems:'center',gap:4}}>
            ← Talepler
          </button>
          <span style={{color:'var(--text3)',fontSize:'.82rem'}}>/</span>
          <span style={{fontSize:'.82rem',color:'var(--text2)',fontFamily:'JetBrains Mono,monospace'}}>{talep.id}</span>
        </div>
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start'}}>
          <div>
            <div style={{display:'flex',gap:6,marginBottom:6,flexWrap:'wrap',alignItems:'center'}}>
              <span className={`badge ${kanalClass(talep.kanal)}`}>{talep.kanal}</span>
              <span className={`badge ${talep.oncelik}`}>{oncelikLabel(talep.oncelik)}</span>
              <span className={`badge ${talep.durum}`}>{durumLabel(talep.durum)}</span>
              {approved && <span className="badge" style={{background:'#f0fdf4',color:'#16a34a',border:'1px solid #bbf7d0'}}>Onaylandı</span>}
              {rejected && <span className="badge" style={{background:'#fef2f2',color:'#dc2626',border:'1px solid #fecaca'}}>Reddedildi</span>}
            </div>
            <h2 style={{fontWeight:700,fontSize:'1.1rem',lineHeight:1.3}}>{talep.konu}</h2>
            <div style={{fontSize:'.75rem',color:'var(--text3)',marginTop:4}}>
              {talep.id} · {talep.tarih} · {talep.birim}
            </div>
          </div>
          <div style={{display:'flex',gap:8,flexShrink:0}}>
            <button className="btn btn-secondary btn-sm">Dışa Aktar</button>
            <select className="filter-select" style={{fontSize:'.78rem'}}>
              <option>Durum Değiştir</option>
              <option>İşleme Al</option>
              <option>Kapat</option>
            </select>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{display:'flex',gap:0,borderBottom:'2px solid var(--border)',marginBottom:16}}>
        {tabs.map(t=>(
          <button key={t.id} onClick={()=>setTab(t.id)} style={{
            padding:'8px 18px',border:'none',background:'none',cursor:'pointer',
            fontFamily:'inherit',fontSize:'.85rem',fontWeight:tab===t.id?600:400,
            color:tab===t.id?'var(--blue)':'var(--text2)',
            borderBottom:tab===t.id?'2px solid var(--blue)':'2px solid transparent',
            marginBottom:-2,display:'flex',alignItems:'center',gap:6,
          }}>
            {t.label}
            {t.badge && <span style={{width:7,height:7,borderRadius:'50%',background:'var(--brand-red)',display:'inline-block'}}/>}
          </button>
        ))}
      </div>

      {/* Tab içerikleri */}
      <div style={{flex:1,overflow:'auto'}}>

        {/* ── ÖZET ── */}
        {tab==='ozet' && (
          <div style={{display:'grid',gridTemplateColumns:'1fr 340px',gap:16}}>
            <div style={{display:'flex',flexDirection:'column',gap:12}}>
              {/* Özet metin */}
              <div className="card">
                <div style={{fontSize:'.72rem',fontWeight:600,color:'var(--text3)',marginBottom:8}}>TALEP ÖZETİ</div>
                <p style={{fontSize:'.88rem',lineHeight:1.7,color:'var(--text2)'}}>{talep.ozet}</p>
              </div>
              {/* Meta grid */}
              <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:10}}>
                {[
                  {l:'Kategori',v:talep.kategori},
                  {l:'Atanan Birim',v:talep.birim},
                  {l:'Sorumlu',v:talep.atanan==='—'?'Atanmadı':talep.atanan},
                  {l:'Kanal',v:talep.kanal},
                  {l:'SLA Süresi',v:`${talep.sla} gün`},
                  {l:'Benzer Vaka',v:`${talep.benzer} kayıt`},
                ].map(m=>(
                  <div key={m.l} style={{background:'var(--bg)',borderRadius:7,padding:'10px 12px'}}>
                    <div style={{fontSize:'.65rem',color:'var(--text3)',marginBottom:3,fontWeight:500}}>{m.l}</div>
                    <div style={{fontSize:'.85rem',fontWeight:600}}>{m.v}</div>
                  </div>
                ))}
              </div>
              {/* SLA */}
              <div className="card">
                <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:8}}>
                  <span style={{fontSize:'.82rem',fontWeight:600}}>SLA Durumu</span>
                  <SLAChip slaKalan={talep.slaKalan}/>
                </div>
                <div className="sla-bar" style={{height:6}}>
                  <div className="sla-fill" style={{
                    width:talep.slaKalan<0?'100%':`${Math.max(5,100-(talep.slaKalan/(talep.sla*24))*100)}%`,
                    background:talep.slaKalan<0?'var(--red)':talep.slaKalan<24?'var(--amber)':'var(--blue)'
                  }}/>
                </div>
                <div style={{display:'flex',justifyContent:'space-between',marginTop:6}}>
                  <span style={{fontSize:'.72rem',color:'var(--text3)'}}>Başlangıç: {talep.tarih}</span>
                  <span style={{fontSize:'.72rem',color:'var(--text3)'}}>Hedef: {talep.sla} gün</span>
                </div>
              </div>
              {/* Yorumlar */}
              <div className="card">
                <div style={{fontSize:'.82rem',fontWeight:600,marginBottom:12}}>Yorumlar & Notlar</div>
                {yorumlar.length===0 && <div style={{fontSize:'.8rem',color:'var(--text3)',marginBottom:12}}>Henüz yorum yok.</div>}
                {yorumlar.map((y,i)=>(
                  <div key={i} style={{display:'flex',gap:10,marginBottom:10}}>
                    <div className="avatar" style={{width:28,height:28,fontSize:'.7rem',flexShrink:0}}>SY</div>
                    <div style={{flex:1,background:'var(--bg)',borderRadius:7,padding:'8px 10px'}}>
                      <div style={{fontSize:'.72rem',color:'var(--text3)',marginBottom:3}}>Sistem Yöneticisi · Az önce</div>
                      <div style={{fontSize:'.82rem'}}>{y}</div>
                    </div>
                  </div>
                ))}
                <div style={{display:'flex',gap:8,marginTop:8}}>
                  <input value={yorum} onChange={e=>setYorum(e.target.value)}
                    placeholder="Yorum ekle..." className="search-input" style={{flex:1}}
                    onKeyDown={e=>{if(e.key==='Enter'&&yorum.trim()){setYorumlar(ys=>[...ys,yorum]);setYorum('');}}}/>
                  <button className="btn btn-primary btn-sm" onClick={()=>{if(yorum.trim()){setYorumlar(ys=>[...ys,yorum]);setYorum('');}}}>Gönder</button>
                </div>
              </div>
            </div>

            {/* Sağ kolon — timeline */}
            <div style={{display:'flex',flexDirection:'column',gap:12}}>
              <div className="card">
                <div style={{fontSize:'.82rem',fontWeight:600,marginBottom:12}}>Aktivite Geçmişi</div>
                <div style={{position:'relative'}}>
                  <div style={{position:'absolute',left:14,top:0,bottom:0,width:1,background:'var(--border)'}}/>
                  {TIMELINE.map((t,i)=>(
                    <div key={i} style={{display:'flex',gap:10,marginBottom:14,position:'relative'}}>
                      <div style={{width:28,height:28,borderRadius:'50%',background:'var(--surface)',border:'2px solid var(--border)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:'.8rem',flexShrink:0,zIndex:1}}>{t.ikon}</div>
                      <div style={{paddingTop:4}}>
                        <div style={{fontSize:'.8rem',color:'var(--text1)'}}>{t.metin}</div>
                        <div style={{fontSize:'.68rem',color:'var(--text3)',marginTop:2}}>{t.zaman}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              {/* Hızlı YZ özet */}
              <div className="ai-panel">
                <div className="ai-panel-title">YZ Özet</div>
                <p style={{fontSize:'.8rem',lineHeight:1.6,color:'var(--text2)'}}>{talep.aiOneri}</p>
                <div style={{marginTop:8,fontSize:'.72rem',color:'var(--blue)',fontWeight:600}}>
                  Benzer vaka: {talep.benzer} · Güven: %{talep.aiGuven}
                </div>
                <button onClick={()=>setTab('onay')} style={{marginTop:10,background:'var(--blue)',color:'#fff',border:'none',borderRadius:6,padding:'6px 12px',fontSize:'.78rem',cursor:'pointer',fontFamily:'inherit',fontWeight:600}}>
                  Onay ekranına git 
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ── BENZERİ GEÇMİŞ VAKALAR ── */}
        {tab==='gecmis' && (
          <div style={{display:'flex',flexDirection:'column',gap:10}}>
            <div style={{background:'#eff6ff',border:'1px solid #bfdbfe',borderRadius:8,padding:'10px 14px',fontSize:'.82rem',color:'var(--blue)'}}>
              YZ bu talep için <strong>{GECMIS_VAKALAR.length} benzer geçmiş vaka</strong> tespit etti. En yüksek etkinlikten düşüğe sıralanmıştır.
            </div>
            {GECMIS_VAKALAR.sort((a,b)=>b.etkinlik-a.etkinlik).map(v=>(
              <div key={v.id} className="card" style={{borderLeft:`4px solid ${v.etkinlik>=90?'var(--green)':v.etkinlik>=80?'var(--blue)':'var(--amber)'}`}}>
                <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:8}}>
                  <div>
                    <div style={{display:'flex',gap:8,alignItems:'center',marginBottom:4}}>
                      <span style={{fontFamily:'JetBrains Mono,monospace',fontSize:'.72rem',color:'var(--blue)'}}>{v.id}</span>
                      <span style={{fontSize:'.72rem',color:'var(--text3)'}}>{v.tarih} · {v.birim}</span>
                    </div>
                    <div style={{fontWeight:600,fontSize:'.9rem'}}>{v.konu}</div>
                  </div>
                  <div style={{textAlign:'center',flexShrink:0,marginLeft:12}}>
                    <div style={{fontSize:'1.1rem',fontWeight:700,color:v.etkinlik>=90?'var(--green)':v.etkinlik>=80?'var(--blue)':'var(--amber)',fontFamily:'JetBrains Mono,monospace'}}>%{v.etkinlik}</div>
                    <div style={{fontSize:'.62rem',color:'var(--text3)'}}>benzerlik</div>
                  </div>
                </div>
                <div style={{background:'var(--bg)',borderRadius:7,padding:'10px 12px',marginBottom:8}}>
                  <div style={{fontSize:'.68rem',color:'var(--text3)',marginBottom:4,fontWeight:600}}>UYGULANAN ÇÖZÜM</div>
                  <div style={{fontSize:'.82rem',color:'var(--text2)',lineHeight:1.5}}>{v.cozum}</div>
                </div>
                <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
                  <div style={{display:'flex',gap:5,flexWrap:'wrap'}}>
                    {v.etiketler.map(e=><span key={e} style={{fontSize:'.65rem',background:'var(--surface2)',border:'1px solid var(--border)',borderRadius:4,padding:'2px 7px',color:'var(--text3)'}}>{e}</span>)}
                  </div>
                  <span style={{fontSize:'.72rem',color:'var(--text3)'}}>Çözüm süresi: {v.sure}</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ── YZ ÖNERİSİ & ONAY ── */}
        {tab==='onay' && (
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:16}}>
            {/* Sol — YZ analizi */}
            <div style={{display:'flex',flexDirection:'column',gap:12}}>
              <div className="ai-panel" style={{padding:18}}>
                <div className="ai-panel-title" style={{fontSize:'.85rem',marginBottom:12}}>YZ Karar Analizi</div>
                <div style={{display:'flex',flexDirection:'column',gap:10}}>
                  <div style={{background:'#fff',borderRadius:8,padding:'10px 14px',border:'1px solid #bfdbfe'}}>
                    <div style={{fontSize:'.68rem',color:'var(--text3)',marginBottom:3,fontWeight:600}}>SINIFLANDIRMA</div>
                    <div style={{fontWeight:600,fontSize:'.88rem'}}>{talep.kategori}</div>
                  </div>
                  <div style={{background:'#fff',borderRadius:8,padding:'10px 14px',border:'1px solid #bfdbfe'}}>
                    <div style={{fontSize:'.68rem',color:'var(--text3)',marginBottom:3,fontWeight:600}}>ÖNERİLEN BİRİM</div>
                    <div style={{fontWeight:600,fontSize:'.88rem'}}>{talep.birim}</div>
                  </div>
                  <div style={{background:'#fff',borderRadius:8,padding:'10px 14px',border:'1px solid #bfdbfe'}}>
                    <div style={{fontSize:'.68rem',color:'var(--text3)',marginBottom:3,fontWeight:600}}>ÖNERİLEN SLA</div>
                    <div style={{fontWeight:600,fontSize:'.88rem'}}>{talep.sla} gün</div>
                  </div>
                  <div style={{background:'#fff',borderRadius:8,padding:'10px 14px',border:'1px solid #bfdbfe'}}>
                    <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:6}}>
                      <span style={{fontSize:'.68rem',color:'var(--text3)',fontWeight:600}}>YZ GÜVEN SKORU</span>
                      <span style={{fontWeight:700,color:'var(--blue)',fontFamily:'JetBrains Mono,monospace'}}>%{talep.aiGuven}</span>
                    </div>
                    <div style={{height:6,background:'#dbeafe',borderRadius:3}}>
                      <div style={{height:'100%',width:`${talep.aiGuven}%`,background:'var(--blue)',borderRadius:3}}/>
                    </div>
                  </div>
                </div>
                <div style={{marginTop:14,fontSize:'.82rem',color:'var(--text2)',lineHeight:1.6,background:'#fff',padding:'10px 14px',borderRadius:8,border:'1px solid #bfdbfe'}}>
                  <strong>Gerekçe:</strong> {talep.aiOneri}
                </div>
                <div style={{marginTop:10,fontSize:'.72rem',color:'var(--blue)'}}>
                  Bu öneri <strong>{talep.benzer} benzer geçmiş vakaya</strong> dayanmaktadır.
                  <button onClick={()=>setTab('gecmis')} style={{background:'none',border:'none',cursor:'pointer',color:'var(--blue)',fontSize:'.72rem',textDecoration:'underline',fontFamily:'inherit',marginLeft:4}}>Vakaları gör </button>
                </div>
              </div>
            </div>

            {/* Sağ — onay formu */}
            <div style={{display:'flex',flexDirection:'column',gap:12}}>
              {approved ? (
                <div style={{background:'#f0fdf4',border:'1px solid #bbf7d0',borderRadius:10,padding:20,textAlign:'center'}}>
                  <div style={{fontSize:'2rem',marginBottom:8}}></div>
                  <div style={{fontWeight:700,color:'var(--green)',marginBottom:4}}>Öneri Onaylandı</div>
                  <div style={{fontSize:'.82rem',color:'var(--text2)'}}>Talep <strong>{talep.birim}</strong>'ne yönlendirildi. Sorumluya bildirim gönderildi.</div>
                </div>
              ) : rejected ? (
                <div style={{background:'#fef2f2',border:'1px solid #fecaca',borderRadius:10,padding:20,textAlign:'center'}}>
                  <div style={{fontSize:'2rem',marginBottom:8}}></div>
                  <div style={{fontWeight:700,color:'var(--red)',marginBottom:4}}>Öneri Reddedildi</div>
                  <div style={{fontSize:'.82rem',color:'var(--text2)'}}>Manuel atama yapılması gerekiyor.</div>
                </div>
              ) : (
                <>
                  <div style={{background:'#fffbeb',border:'1px solid #fde68a',borderRadius:10,padding:16}}>
                    <div style={{fontWeight:600,fontSize:'.88rem',color:'#92400e',marginBottom:6}}>İnsan Onayı Gerekiyor</div>
                    <p style={{fontSize:'.8rem',color:'#78350f',lineHeight:1.6}}>
                      YZ atama önerisi hazır. <strong>Human-in-the-loop</strong> gereği bu öneri ancak yetkili onayı ile hayata geçer. Lütfen YZ analizini inceleyerek karar verin.
                    </p>
                  </div>
                  {/* Düzenleme alanı */}
                  <div className="card">
                    <div style={{fontSize:'.82rem',fontWeight:600,marginBottom:10}}>Atamayı Düzenle (isteğe bağlı)</div>
                    <div style={{display:'flex',flexDirection:'column',gap:8}}>
                      <div>
                        <div style={{fontSize:'.7rem',color:'var(--text3)',marginBottom:4}}>Birim</div>
                        <select className="filter-select" style={{width:'100%'}}>
                          {BIRIMLER.map(b=><option key={b.id} selected={b.ad===talep.birim}>{b.ad}</option>)}
                        </select>
                      </div>
                      <div>
                        <div style={{fontSize:'.7rem',color:'var(--text3)',marginBottom:4}}>Öncelik</div>
                        <select className="filter-select" style={{width:'100%'}}>
                          {['Kritik','Yüksek','Orta','Düşük'].map(o=><option key={o}>{o}</option>)}
                        </select>
                      </div>
                      <div>
                        <div style={{fontSize:'.7rem',color:'var(--text3)',marginBottom:4}}>Not (isteğe bağlı)</div>
                        <textarea placeholder="Onay notu ekleyin..." style={{width:'100%',padding:'8px 10px',border:'1px solid var(--border2)',borderRadius:6,fontSize:'.8rem',fontFamily:'inherit',resize:'vertical',minHeight:72,outline:'none'}}/>
                      </div>
                    </div>
                  </div>
                  <div style={{display:'flex',flexDirection:'column',gap:8}}>
                    <button className="btn btn-primary" style={{justifyContent:'center',padding:'10px'}} onClick={()=>{setApproved(true);if(onApprove)onApprove(talep);}}>
                      Onayla ve Yönlendir
                    </button>
                    <button className="btn btn-secondary" style={{justifyContent:'center'}}>
                      Düzenleyerek Onayla
                    </button>
                    <button className="btn btn-danger" style={{justifyContent:'center'}} onClick={()=>setRejected(true)}>
                      Reddet
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// Eski modal — geriye dönük uyumluluk için boş bırakıldı
function TalepModal({talep, onClose, onApprove}) { return null; }

// ── VIEW: DASHBOARD ──────────────────────────────────────────────────────────
function ViewDashboard({onNavigate}) {
  const [secili, setSecili] = useState(null);
  if (secili) return <TalepDetay talep={secili} onGeri={()=>setSecili(null)} onApprove={()=>{}}/>;
  const acik = TALEPLER.filter(t=>t.durum==='acik').length;
  const kapali = TALEPLER.filter(t=>t.durum==='kapali').length;
  const ihlal = TALEPLER.filter(t=>t.slaKalan<0).length;
  const total = TALEPLER.length;

  return (
    <div style={{display:'flex',flexDirection:'column',gap:16}}>
      {/* Stats row 1 */}
      <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:12}}>
        <StatCard label="Toplam Talep" value={total} sub={`${acik} bugün açık · %${Math.round(acik/total*100)} bu hafta`} accent="blue" icon=""/>
        <StatCard label="Aktif Talep" value={acik} sub="İşlemde olan talepler" accent="blue" icon=""/>
        <StatCard label="Kapalı Talep" value={kapali} sub={`${kapali} bu hafta`} icon=""/>
        <StatCard label="SLA İhlali" value={ihlal} sub="Acil müdahale gerekli" accent="red" icon=""/>
      </div>
      {/* Stats row 2 */}
      <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:12}}>
        <StatCard label="Ortalama Çözüm Süresi" value="1.4 gün" sub="0 dakika" accent="green"/>
        <StatCard label="Ortalama SLA Kullanımı" value="%74.3" sub="Hedef: %75 altı" accent="blue"/>
        <StatCard label="Aktif Birim" value={BIRIMLER.filter(b=>b.aktifTalep>0).length} sub="Talep atanan birim sayısı"/>
      </div>
      {/* Charts row */}
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12}}>
        <div className="card">
          <div style={{fontWeight:600,fontSize:'.88rem',marginBottom:14}}>Kanal Dağılımı</div>
          <div style={{display:'flex',gap:16,alignItems:'center'}}>
            <DonutChart data={KANAL_DATA}/>
            <div style={{display:'flex',flexDirection:'column',gap:7,flex:1}}>
              {KANAL_DATA.map(d=>(
                <div key={d.label} style={{display:'flex',alignItems:'center',gap:8}}>
                  <span className="dot" style={{background:d.renk}}/>
                  <span style={{flex:1,fontSize:'.78rem'}}>{d.label}</span>
                  <span style={{fontSize:'.78rem',fontWeight:600,fontFamily:'JetBrains Mono,monospace'}}>{d.sayi}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="card">
          <div style={{fontWeight:600,fontSize:'.88rem',marginBottom:14}}>Durum Dağılımı</div>
          <div style={{display:'flex',gap:16,alignItems:'center'}}>
            <DonutChart data={[
              {label:'Açık',sayi:acik,renk:'#3b82f6'},
              {label:'İşlemde',sayi:TALEPLER.filter(t=>t.durum==='islemde').length,renk:'#f59e0b'},
              {label:'Kapalı',sayi:kapali,renk:'#16a34a'},
            ]}/>
            <div style={{display:'flex',flexDirection:'column',gap:7,flex:1}}>
              {[{l:'Açık',v:acik,c:'#3b82f6'},{l:'İşlemde',v:TALEPLER.filter(t=>t.durum==='islemde').length,c:'#f59e0b'},{l:'Kapalı',v:kapali,c:'#16a34a'}].map(d=>(
                <div key={d.l} style={{display:'flex',alignItems:'center',gap:8}}>
                  <span className="dot" style={{background:d.c}}/>
                  <span style={{flex:1,fontSize:'.78rem'}}>{d.l}</span>
                  <span style={{fontSize:'.78rem',fontWeight:600,fontFamily:'JetBrains Mono,monospace'}}>{d.v}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      {/* Trend */}
      <div className="card">
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:12}}>
          <div style={{fontWeight:600,fontSize:'.88rem'}}>30 Günlük Trend</div>
          <div style={{display:'flex',gap:12,fontSize:'.72rem'}}>
            <span style={{display:'flex',alignItems:'center',gap:4}}><span className="dot" style={{background:'#3b82f6'}}/> Açılan</span>
            <span style={{display:'flex',alignItems:'center',gap:4}}><span className="dot" style={{background:'#16a34a'}}/> Kapatılan</span>
            <span style={{display:'flex',alignItems:'center',gap:4}}><span className="dot" style={{background:'#dc2626'}}/> SLA İhlali</span>
          </div>
        </div>
        <TrendChart data={TREND_DATA}/>
      </div>
      {/* Öncelik dağılımı */}
      <div className="card">
        <div style={{fontWeight:600,fontSize:'.88rem',marginBottom:12}}>Öncelik Dağılımı</div>
        <div style={{display:'flex',flexDirection:'column',gap:8}}>
          {ONCELIK_DATA.map(d=>{
            const max = Math.max(...ONCELIK_DATA.map(x=>x.sayi));
            return (
              <div key={d.label} style={{display:'flex',alignItems:'center',gap:10}}>
                <div style={{width:56,fontSize:'.78rem',color:'var(--text2)'}}>{d.label}</div>
                <div style={{flex:1,height:6,background:'var(--bg)',borderRadius:3,overflow:'hidden'}}>
                  <div style={{height:'100%',width:`${(d.sayi/max)*100}%`,background:d.renk,borderRadius:3}}/>
                </div>
                <div style={{width:28,textAlign:'right',fontSize:'.78rem',fontWeight:600,fontFamily:'JetBrains Mono,monospace',color:'var(--text2)'}}>{d.sayi}</div>
              </div>
            );
          })}
        </div>
      </div>
          </div>
  );
}

// ── VIEW: TALEPLER ───────────────────────────────────────────────────────────
function ViewTalepler() {
  const [filtre, setFiltre] = useState({kanal:'Tümü',durum:'Tümü',oncelik:'Tümü'});
  const [arama, setArama] = useState('');
  const [secili, setSecili] = useState(null);
  const [approved, setApproved] = useState([]);

  const list = TALEPLER.filter(t=>{
    if(filtre.kanal!=='Tümü'&&t.kanal!==filtre.kanal) return false;
    if(filtre.durum!=='Tümü'&&t.durum!==filtre.durum) return false;
    if(filtre.oncelik!=='Tümü'&&t.oncelik!==filtre.oncelik) return false;
    if(arama&&!t.konu.toLowerCase().includes(arama.toLowerCase())&&!t.id.toLowerCase().includes(arama.toLowerCase())) return false;
    return true;
  });

  // Detay sayfası açıksa onu göster
  if (secili) {
    return <TalepDetay talep={secili} onGeri={()=>setSecili(null)} onApprove={t=>setApproved(a=>[...a,t.id])}/>;
  }

  return (
    <div style={{display:'flex',flexDirection:'column',gap:14}}>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start'}}>
        <div>
          <h2 style={{fontWeight:700,fontSize:'1.2rem'}}>Talepler</h2>
          <p style={{fontSize:'.8rem',color:'var(--text3)',marginTop:2}}>Tüm talepleri görüntüleyin ve yönetin</p>
        </div>
        <div style={{display:'flex',gap:8}}>
          <button className="btn btn-secondary btn-sm">Dışa Aktar</button>
          <button className="btn btn-primary btn-sm">Yeni Talep</button>
        </div>
      </div>
      {/* Stats */}
      <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:10}}>
        <StatCard label="Toplam Talep" value={TALEPLER.length}/>
        <StatCard label="Açık Talepler" value={TALEPLER.filter(t=>t.durum==='acik').length} accent="blue"/>
        <StatCard label="SLA İhlali" value={TALEPLER.filter(t=>t.slaKalan<0).length} accent="red"/>
        <StatCard label="Bugün Açılan" value={3} accent="green"/>
      </div>
      {/* Filters */}
      <div className="card" style={{padding:'12px 14px'}}>
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:10}}>
          <span style={{fontWeight:600,fontSize:'.85rem'}}>Filtreler</span>
          <button className="btn btn-secondary btn-sm" onClick={()=>setFiltre({kanal:'Tümü',durum:'Tümü',oncelik:'Tümü'})}>Temizle</button>
        </div>
        <div className="filter-row">
          <div>
            <div style={{fontSize:'.7rem',color:'var(--text3)',marginBottom:3}}>Kanal</div>
            <select className="filter-select" value={filtre.kanal} onChange={e=>setFiltre(f=>({...f,kanal:e.target.value}))}>
              {['Tümü','CİMER','EBYS','E-Posta','Santral','Sosyal Medya'].map(v=><option key={v}>{v}</option>)}
            </select>
          </div>
          <div>
            <div style={{fontSize:'.7rem',color:'var(--text3)',marginBottom:3}}>Durum</div>
            <select className="filter-select" value={filtre.durum} onChange={e=>setFiltre(f=>({...f,durum:e.target.value}))}>
              {['Tümü','acik','islemde','kapali'].map(v=><option key={v} value={v}>{v==='Tümü'?'Tümü':durumLabel(v)}</option>)}
            </select>
          </div>
          <div>
            <div style={{fontSize:'.7rem',color:'var(--text3)',marginBottom:3}}>Öncelik</div>
            <select className="filter-select" value={filtre.oncelik} onChange={e=>setFiltre(f=>({...f,oncelik:e.target.value}))}>
              {['Tümü','kritik','yuksek','orta','dusuk'].map(v=><option key={v} value={v}>{v==='Tümü'?'Tümü':oncelikLabel(v)}</option>)}
            </select>
          </div>
          <div style={{marginLeft:'auto'}}>
            <div style={{fontSize:'.7rem',color:'var(--text3)',marginBottom:3}}>Ara</div>
            <input className="search-input" value={arama} onChange={e=>setArama(e.target.value)} placeholder="Konu veya ID..." style={{width:200}}/>
          </div>
        </div>
      </div>
      {/* Table */}
      <div className="card" style={{padding:0,overflow:'hidden'}}>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>ID</th><th>Konu</th><th>Kanal</th><th>Öncelik</th><th>Durum</th><th>Birim</th><th>SLA</th><th>Benzer</th><th></th>
              </tr>
            </thead>
            <tbody>
              {list.length===0 ? (
                <tr><td colSpan={9} style={{textAlign:'center',padding:32,color:'var(--text3)'}}>Talep bulunamadı</td></tr>
              ) : list.map(t=>(
                <tr key={t.id} style={{cursor:'pointer'}} onClick={()=>setSecili(t)}>
                  <td><span style={{fontFamily:'JetBrains Mono,monospace',fontSize:'.78rem',color:'var(--blue)'}}>{t.id}</span></td>
                  <td style={{maxWidth:260}}>
                    <div style={{fontWeight:500,fontSize:'.82rem',whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis',maxWidth:250}}>{t.konu}</div>
                    <div style={{fontSize:'.7rem',color:'var(--text3)'}}>{t.kategori}</div>
                  </td>
                  <td><span className={`badge ${kanalClass(t.kanal)}`}>{t.kanal}</span></td>
                  <td><span className={`badge ${t.oncelik}`}>{oncelikLabel(t.oncelik)}</span></td>
                  <td><span className={`badge ${t.durum}`}>{durumLabel(t.durum)}</span></td>
                  <td style={{fontSize:'.78rem',color:'var(--text2)',maxWidth:160,whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>{t.birim}</td>
                  <td><SLAChip slaKalan={t.slaKalan}/></td>
                  <td><span style={{fontSize:'.78rem',color:t.benzer>5?'var(--amber)':'var(--text3)',fontFamily:'JetBrains Mono,monospace'}}>{t.benzer>0?t.benzer:'—'}</span></td>
                  <td><button className="btn btn-secondary btn-sm" onClick={e=>{e.stopPropagation();setSecili(t);}}>Detay </button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ── VIEW: SLA İHLALLERİ ──────────────────────────────────────────────────────
function ViewSLA() {
  const [secili, setSecili] = useState(null);
  if (secili) return <TalepDetay talep={secili} onGeri={()=>setSecili(null)} onApprove={()=>{}}/>;
  const ihlaller = TALEPLER.filter(t=>t.slaKalan<0);
  const kritik = ihlaller.filter(t=>t.oncelik==='kritik');
  const yuksek = ihlaller.filter(t=>t.oncelik==='yuksek');

  return (
    <div style={{display:'flex',flexDirection:'column',gap:14}}>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
        <div>
          <h2 style={{fontWeight:700,fontSize:'1.2rem',display:'flex',alignItems:'center',gap:8}}>
            <span></span> SLA İhlalleri
          </h2>
          <p style={{fontSize:'.8rem',color:'var(--text3)',marginTop:2}}>Hizmet seviye anlaşması aşılan talepler — Acil müdahale gerektirir</p>
        </div>
        <button className="btn btn-secondary btn-sm">↻ Yenile</button>
      </div>
      <div style={{display:'grid',gridTemplateColumns:'repeat(5,1fr)',gap:10}}>
        <StatCard label="Toplam İhlal" value={ihlaller.length} accent="red"/>
        <StatCard label="Kritik Öncelik" value={kritik.length} accent="red"/>
        <StatCard label="Yüksek Öncelik" value={yuksek.length} accent="amber"/>
        <StatCard label="Eskalasyonda" value={1} accent="violet"/>
        <StatCard label="Ort. Geçikme" value="31sa"/>
      </div>
      <div className="card">
        <div style={{fontWeight:600,fontSize:'.9rem',marginBottom:14}}>İhlal Edilen Talepler</div>
        {ihlaller.length===0 ? (
          <div style={{textAlign:'center',padding:40}}>
            <div style={{fontSize:'2rem',marginBottom:8}}></div>
            <div style={{fontWeight:600,color:'var(--green)'}}>Harika!</div>
            <div style={{fontSize:'.82rem',color:'var(--text3)',marginTop:4}}>Şu anda SLA ihlali bulunmuyor.</div>
          </div>
        ) : (
          <div style={{display:'flex',flexDirection:'column',gap:8}}>
            {ihlaller.map(t=>(
              <div key={t.id} style={{border:'1px solid #fecaca',borderLeft:'4px solid var(--red)',borderRadius:8,padding:'12px 14px',background:'#fff5f5',cursor:'pointer'}} onClick={()=>setSecili(t)}>
                <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start'}}>
                  <div>
                    <div style={{display:'flex',gap:6,marginBottom:4}}>
                      <span className={`badge ${t.oncelik}`}>{oncelikLabel(t.oncelik)}</span>
                      <span style={{fontFamily:'JetBrains Mono,monospace',fontSize:'.72rem',color:'var(--blue)'}}>{t.id}</span>
                    </div>
                    <div style={{fontWeight:600,fontSize:'.88rem'}}>{t.konu}</div>
                    <div style={{fontSize:'.75rem',color:'var(--text3)',marginTop:2}}>{t.birim} · {t.tarih}</div>
                  </div>
                  <div style={{textAlign:'right',flexShrink:0}}>
                    <div style={{fontWeight:700,color:'var(--red)',fontSize:'.95rem',fontFamily:'JetBrains Mono,monospace'}}>{Math.abs(t.slaKalan)}sa</div>
                    <div style={{fontSize:'.68rem',color:'var(--red)'}}>gecikme</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      <div style={{background:'#eff6ff',border:'1px solid #bfdbfe',borderRadius:9,padding:14,display:'flex',gap:10,alignItems:'flex-start'}}>
        <span style={{fontSize:'1rem'}}></span>
        <div>
          <div style={{fontWeight:600,fontSize:'.82rem',color:'var(--blue)',marginBottom:3}}>Otomatik Bildirimler</div>
          <div style={{fontSize:'.78rem',color:'var(--text2)'}}>SLA ihlalleri sistem tarafından otomatik olarak tespit edilir ve ilgili birim yöneticilerine e-posta/SMS bildirimi gönderilir. Bu sayfa 30 saniyede bir otomatik olarak güncellenir.</div>
        </div>
      </div>
          </div>
  );
}

// ── VIEW: YZ ÖNERİLERİ ───────────────────────────────────────────────────────
function ViewAI() {
  const [approved, setApproved] = useState([]);
  const [rejected, setRejected] = useState([]);
  const [secili, setSecili] = useState(null);
  if (secili) return <TalepDetay talep={secili} onGeri={()=>setSecili(null)} onApprove={t=>setApproved(a=>[...a,t.id])}/>
  const bekleyen = TALEPLER.filter(t=>t.durum==='acik'&&!approved.includes(t.id)&&!rejected.includes(t.id));

  return (
    <div style={{display:'flex',flexDirection:'column',gap:14}}>
      <div>
        <h2 style={{fontWeight:700,fontSize:'1.2rem',display:'flex',alignItems:'center',gap:8}}>
          <span></span> YZ Önerileri ve Analizler
        </h2>
        <p style={{fontSize:'.8rem',color:'var(--text3)',marginTop:2}}>Yapay zeka destekli analizler, tahminler ve öneriler</p>
      </div>
      <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:10}}>
        <StatCard label="Tekrarlayan Konu" value={3} accent="amber" icon=""/>
        <StatCard label="En Yoğun Kanal" value="E-Posta" icon=""/>
        <StatCard label="Toplam Analiz Edilen" value={TALEPLER.length} icon=""/>
      </div>

      {/* Human-in-the-loop onay kuyruğu */}
      <div className="card">
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:12}}>
          <div style={{fontWeight:600,fontSize:'.9rem',display:'flex',alignItems:'center',gap:8}}>
            Onay Bekleyen YZ Atamaları
            {bekleyen.length>0 && <span className="nav-badge">{bekleyen.length}</span>}
          </div>
          <div style={{fontSize:'.75rem',color:'var(--text3)'}}>Human-in-the-loop — Son onay insanda</div>
        </div>
        {bekleyen.length===0 ? (
          <div style={{textAlign:'center',padding:24,color:'var(--text3)',fontSize:'.85rem'}}>Onay bekleyen öneri yok</div>
        ) : (
          <div style={{display:'flex',flexDirection:'column',gap:8}}>
            {bekleyen.map(t=>(
              <div key={t.id} style={{border:'1px solid #bfdbfe',borderRadius:9,padding:'12px 14px',background:'#f8fbff'}}>
                <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:8}}>
                  <div>
                    <div style={{display:'flex',gap:6,marginBottom:4}}>
                      <span className={`badge ${t.oncelik}`}>{oncelikLabel(t.oncelik)}</span>
                      <span style={{fontFamily:'JetBrains Mono,monospace',fontSize:'.72rem',color:'var(--blue)'}}>{t.id}</span>
                    </div>
                    <div style={{fontWeight:600,fontSize:'.85rem'}}>{t.konu}</div>
                  </div>
                  <div style={{fontSize:'.72rem',color:'var(--blue)',background:'var(--blue-dim)',padding:'3px 8px',borderRadius:5,fontWeight:600,whiteSpace:'nowrap'}}>
                    YZ Güven: %{t.aiGuven}
                  </div>
                </div>
                <div style={{background:'#eff6ff',borderRadius:6,padding:'8px 10px',fontSize:'.8rem',color:'var(--text2)',marginBottom:10}}>
                  <strong>Öneri:</strong> {t.aiOneri}
                </div>
                <div style={{display:'flex',gap:8,alignItems:'center'}}>
                  <button className="btn btn-primary btn-sm" onClick={()=>setApproved(a=>[...a,t.id])}>Onayla</button>
                  <button className="btn btn-secondary btn-sm" onClick={()=>setSecili(t)}>İncele ve Düzenle</button>
                  <button className="btn btn-danger btn-sm" onClick={()=>setRejected(r=>[...r,t.id])}>Reddet</button>
                  <span style={{marginLeft:'auto',fontSize:'.72rem',color:'var(--text3)'}}>Benzer vaka: {t.benzer}</span>
                </div>
              </div>
            ))}
          </div>
        )}
        {approved.length>0 && (
          <div style={{marginTop:12,padding:'10px 12px',background:'var(--green-dim)',border:'1px solid #bbf7d0',borderRadius:7,fontSize:'.78rem',color:'var(--green)'}}>
            {approved.length} öneri onaylandı ve yönlendirildi.
          </div>
        )}
      </div>

      {/* Tekrarlayan şikayetler */}
      <div className="card">
        <div style={{fontWeight:600,fontSize:'.88rem',marginBottom:4}}>Tekrarlayan Şikayetler (Son 30 Gün)</div>
        <p style={{fontSize:'.75rem',color:'var(--text3)',marginBottom:12}}>Aynı konuda 3 veya daha fazla tespit edilen konular. Sistematik sorun göstergesi olabilir.</p>
        <div style={{display:'flex',flexDirection:'column',gap:8}}>
          {[
            {konu:'İşyeri açma ruhsatı gecikmesi',sayi:7,birim:'Sanayi Sicil',trend:''},
            {konu:'KOBİ başvurusu yanlış yönlendirme',sayi:12,birim:'KOBİ Müdürlüğü',trend:''},
            {konu:'OSB altyapı şikayeti',sayi:4,birim:'OSB GM',trend:''},
          ].map((r,i)=>(
            <div key={i} style={{display:'flex',alignItems:'center',gap:12,padding:'10px 12px',background:'var(--bg)',borderRadius:7}}>
              <span style={{fontFamily:'JetBrains Mono,monospace',fontSize:'1rem',fontWeight:700,color:'var(--amber)',width:24,textAlign:'center'}}>{r.sayi}</span>
              <div style={{flex:1}}>
                <div style={{fontSize:'.82rem',fontWeight:500}}>{r.konu}</div>
                <div style={{fontSize:'.72rem',color:'var(--text3)'}}>{r.birim}</div>
              </div>
              <span style={{fontSize:'1rem',color:r.trend===''?'var(--red)':r.trend===''?'var(--green)':'var(--text3)'}}>{r.trend}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Kanal yoğunluk analizi */}
      <div className="card">
        <div style={{fontWeight:600,fontSize:'.88rem',marginBottom:4}}>Kanal Yoğunluk Analizi</div>
        <p style={{fontSize:'.75rem',color:'var(--text3)',marginBottom:12}}>Son 30 günün kanal bazlı dağılımı</p>
        <div style={{background:'#eff6ff',border:'1px solid #bfdbfe',borderRadius:7,padding:'10px 12px',fontSize:'.8rem',color:'var(--blue)',marginBottom:12}}>
          Analiz: En yoğun kanal <strong>E-Posta ({KANAL_DATA.find(k=>k.label==='E-Posta').sayi})</strong>. Bu kanala yönelik kaynak planlaması yapılması önerilir.
        </div>
        {KANAL_DATA.map(d=>{
          const max = Math.max(...KANAL_DATA.map(k=>k.sayi));
          return (
            <div key={d.label} style={{display:'flex',alignItems:'center',gap:10,marginBottom:8}}>
              <div style={{width:80,fontSize:'.78rem',color:'var(--text2)'}}>{d.label}</div>
              <div style={{flex:1,height:6,background:'var(--bg)',borderRadius:3}}>
                <div style={{height:'100%',width:`${(d.sayi/max)*100}%`,background:d.renk,borderRadius:3}}/>
              </div>
              <div style={{width:30,textAlign:'right',fontSize:'.78rem',fontFamily:'JetBrains Mono,monospace'}}>{d.sayi}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── VIEW: ANALİTİK ───────────────────────────────────────────────────────────
function ViewAnalitik() {
  return (
    <div style={{display:'flex',flexDirection:'column',gap:14}}>
      <h2 style={{fontWeight:700,fontSize:'1.2rem'}}>Analitik</h2>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12}}>
        <div className="card">
          <div style={{fontWeight:600,fontSize:'.88rem',marginBottom:14}}>Birim Performansı</div>
          {BIRIMLER.map(b=>(
            <div key={b.id} style={{marginBottom:10}}>
              <div style={{display:'flex',justifyContent:'space-between',marginBottom:4}}>
                <span style={{fontSize:'.78rem',color:'var(--text2)'}}>{b.ad}</span>
                <span style={{fontSize:'.78rem',fontWeight:600,color: b.slaBasari>=90?'var(--green)':b.slaBasari>=75?'var(--amber)':'var(--red)'}}>{b.slaBasari}%</span>
              </div>
              <div className="sla-bar">
                <div className="sla-fill" style={{width:`${b.slaBasari}%`,background: b.slaBasari>=90?'var(--green)':b.slaBasari>=75?'var(--amber)':'var(--red)'}}/>
              </div>
            </div>
          ))}
        </div>
        <div className="card">
          <div style={{fontWeight:600,fontSize:'.88rem',marginBottom:14}}>Kanal Trend (30g)</div>
          <TrendChart data={TREND_DATA}/>
          <div style={{display:'flex',gap:12,fontSize:'.72rem',marginTop:8,justifyContent:'center'}}>
            <span style={{display:'flex',alignItems:'center',gap:4}}><span className="dot" style={{background:'#3b82f6'}}/> Açılan</span>
            <span style={{display:'flex',alignItems:'center',gap:4}}><span className="dot" style={{background:'#16a34a'}}/> Kapatılan</span>
            <span style={{display:'flex',alignItems:'center',gap:4}}><span className="dot" style={{background:'#dc2626'}}/> SLA İhlali</span>
          </div>
        </div>
      </div>
      <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:10}}>
        <StatCard label="Bu Ay Açılan" value="184" sub="Geçen ay: 162 (+14%)" accent="blue"/>
        <StatCard label="Bu Ay Kapatılan" value="171" sub="Geçen ay: 155 (+10%)" accent="green"/>
        <StatCard label="Ort. Çözüm Süresi" value="1.4g" sub="Geçen ay: 1.9g" accent="green"/>
        <StatCard label="SLA Başarı Oranı" value="%91" sub="Hedef: %90" accent="green"/>
      </div>
    </div>
  );
}

// ── VIEW: RAPORLAR ───────────────────────────────────────────────────────────
function ViewRaporlar() {
  return (
    <div style={{display:'flex',flexDirection:'column',gap:14}}>
      <div>
        <h2 style={{fontWeight:700,fontSize:'1.2rem'}}>Raporlar</h2>
        <p style={{fontSize:'.8rem',color:'var(--text3)',marginTop:2}}>Talep ve performans raporlarını görüntüleyin ve indirin</p>
      </div>
      <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:14}}>
        {[
          {label:'Günlük Rapor',icon:'',sub:'Son 24 saatin özet raporu'},
          {label:'Haftalık Rapor',icon:'',sub:'Son 7 günün özet raporu'},
          {label:'Aylık Rapor',icon:'',sub:'Son 30 günün özet raporu'},
        ].map(r=>(
          <div key={r.label} className="card" style={{display:'flex',flexDirection:'column',gap:12}}>
            <div style={{display:'flex',gap:10,alignItems:'center'}}>
              <span style={{fontSize:'1.3rem'}}>{r.icon}</span>
              <div>
                <div style={{fontWeight:700,fontSize:'.92rem'}}>{r.label}</div>
                <div style={{fontSize:'.75rem',color:'var(--text3)'}}>{r.sub}</div>
              </div>
            </div>
            <button className="btn btn-secondary" style={{width:'100%',justifyContent:'center'}}>Excel İndir (.xlsx)</button>
            <button className="btn btn-secondary" style={{width:'100%',justifyContent:'center'}}>PDF İndir (.pdf)</button>
          </div>
        ))}
      </div>
      <div className="card">
        <div style={{fontWeight:600,fontSize:'.9rem',marginBottom:12}}>Rapor Bilgileri</div>
        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:16}}>
          <div>
            <div style={{fontSize:'.78rem',fontWeight:600,color:'var(--text2)',marginBottom:8}}>Rapor İçeriği</div>
            {['Toplam talep sayısı','Açık/kapalı talep dağılımı','SLA ihlal sayısı ve başarı oranı','Kanal bazında dağılım','Öncelik bazında dağılım','Ortalama çözüm süresi'].map(i=>(
              <div key={i} style={{fontSize:'.8rem',color:'var(--text3)',padding:'3px 0',borderBottom:'1px solid var(--border)',display:'flex',gap:6}}>
                <span style={{color:'var(--green)'}}>•</span>{i}
              </div>
            ))}
          </div>
          <div>
            <div style={{fontSize:'.78rem',fontWeight:600,color:'var(--text2)',marginBottom:8}}>Rapor Formatları</div>
            <div style={{display:'flex',flexDirection:'column',gap:8}}>
              <div style={{background:'var(--green-dim)',border:'1px solid #bbf7d0',borderRadius:7,padding:'8px 12px'}}>
                <div style={{fontWeight:600,fontSize:'.8rem',color:'var(--green)'}}>Excel (.xlsx)</div>
                <div style={{fontSize:'.75rem',color:'var(--text3)'}}>Detaylı tablo formatında</div>
              </div>
              <div style={{background:'var(--red-dim)',border:'1px solid #fecaca',borderRadius:7,padding:'8px 12px'}}>
                <div style={{fontWeight:600,fontSize:'.8rem',color:'var(--red)'}}>PDF (.pdf)</div>
                <div style={{fontSize:'.75rem',color:'var(--text3)'}}>Özet metin formatında</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── VIEW: BİRİMLER ───────────────────────────────────────────────────────────
function ViewBirimler() {
  return (
    <div style={{display:'flex',flexDirection:'column',gap:14}}>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
        <div>
          <h2 style={{fontWeight:700,fontSize:'1.2rem'}}>Birimler</h2>
          <p style={{fontSize:'.8rem',color:'var(--text3)',marginTop:2}}>Birimleri ve performanslarını yönetin</p>
        </div>
        <button className="btn btn-primary btn-sm">Yeni Birim</button>
      </div>
      <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:10}}>
        <StatCard label="Toplam Birim" value={BIRIMLER.length}/>
        <StatCard label="Aktif Talepleri Olan" value={BIRIMLER.filter(b=>b.aktifTalep>0).length} accent="blue"/>
        <StatCard label="Ort. SLA Başarısı" value={`%${Math.round(BIRIMLER.reduce((s,b)=>s+b.slaBasari,0)/BIRIMLER.length)}`} accent="green"/>
      </div>
      <div className="card" style={{padding:0,overflow:'hidden'}}>
        <table>
          <thead>
            <tr>
              <th>Birim Adı</th><th>Sorumlu</th><th>Aktif Talep</th><th>Kapalı Talep</th><th>SLA Başarısı</th><th>Kanallar</th><th></th>
            </tr>
          </thead>
          <tbody>
            {BIRIMLER.map(b=>(
              <tr key={b.id}>
                <td style={{fontWeight:500}}>{b.ad}</td>
                <td style={{fontSize:'.8rem',color:'var(--text2)'}}>{b.sorumlu}</td>
                <td><span style={{fontFamily:'JetBrains Mono,monospace',fontWeight:600,color: b.aktifTalep>5?'var(--amber)':'var(--text1)'}}>{b.aktifTalep}</span></td>
                <td><span style={{fontFamily:'JetBrains Mono,monospace',color:'var(--text3)'}}>{b.kapaliTalep}</span></td>
                <td>
                  <div style={{display:'flex',alignItems:'center',gap:8}}>
                    <div style={{width:60,height:5,background:'var(--bg)',borderRadius:2,overflow:'hidden'}}>
                      <div style={{height:'100%',width:`${b.slaBasari}%`,background: b.slaBasari>=90?'var(--green)':b.slaBasari>=75?'var(--amber)':'var(--red)',borderRadius:2}}/>
                    </div>
                    <span style={{fontSize:'.78rem',fontWeight:600,color: b.slaBasari>=90?'var(--green)':b.slaBasari>=75?'var(--amber)':'var(--red)'}}>{b.slaBasari}%</span>
                  </div>
                </td>
                <td>
                  <div style={{display:'flex',gap:4,flexWrap:'wrap'}}>
                    {b.kanallar.map(k=><span key={k} style={{fontSize:'.65rem',background:'var(--blue-dim)',color:'var(--blue)',border:'1px solid #bfdbfe',borderRadius:4,padding:'1px 6px'}}>{k}</span>)}
                  </div>
                </td>
                <td><button className="btn btn-secondary btn-sm">Düzenle</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ── VIEW: AYARLAR / DECISION FLOW ────────────────────────────────────────────
function ViewAyarlar() {
  const [activeTab, setActiveTab] = useState('flow');
  const [kurallar, setKurallar] = useState(DECISION_FLOW[0].kurallar);
  const [editingId, setEditingId] = useState(null);
  const [saved, setSaved] = useState(false);

  function toggleKural(id) {
    setKurallar(ks=>ks.map(k=>k.id===id?{...k,aktif:!k.aktif}:k));
  }
  function saveFlow() {
    setSaved(true);
    setTimeout(()=>setSaved(false),2500);
  }

  const tabs = [
    {id:'flow',  label:'Decision Flow Editörü'},
    {id:'genel', label:'Genel Ayarlar'},
    {id:'enteg', label:'Entegrasyonlar'},
  ];

  return (
    <div style={{display:'flex',flexDirection:'column',gap:14}}>
      <div>
        <h2 style={{fontWeight:700,fontSize:'1.2rem'}}>Ayarlar</h2>
        <p style={{fontSize:'.8rem',color:'var(--text3)',marginTop:2}}>Sistem yapılandırması ve decision flow yönetimi</p>
      </div>
      {/* Tabs */}
      <div style={{display:'flex',gap:4,borderBottom:'2px solid var(--border)',paddingBottom:0}}>
        {tabs.map(t=>(
          <button key={t.id} onClick={()=>setActiveTab(t.id)} style={{
            padding:'8px 16px',border:'none',background:'none',cursor:'pointer',fontFamily:'inherit',
            fontSize:'.85rem',fontWeight: activeTab===t.id?600:400,
            color: activeTab===t.id?'var(--blue)':'var(--text2)',
            borderBottom: activeTab===t.id?'2px solid var(--blue)':'2px solid transparent',
            marginBottom:-2,
          }}>{t.label}</button>
        ))}
      </div>

      {activeTab==='flow' && (
        <div style={{display:'flex',flexDirection:'column',gap:12}}>
          {/* Explanation */}
          <div style={{background:'#f0fdf4',border:'1px solid #bbf7d0',borderRadius:9,padding:14,display:'flex',gap:10}}>
            <span style={{fontSize:'1.1rem'}}></span>
            <div>
              <div style={{fontWeight:600,fontSize:'.85rem',color:'var(--green)',marginBottom:4}}>Decision Flow Nasıl Çalışır?</div>
              <div style={{fontSize:'.8rem',color:'var(--text2)',lineHeight:1.6}}>
                Her gelen bildirim sırasıyla bu kurallara göre değerlendirilir. İlk eşleşen kural uygulanır. YZ bu kurallara dayanarak atama önerir, <strong>bir yetkili onaylayana kadar hiçbir atama gerçekleşmez</strong> (human-in-the-loop).
              </div>
            </div>
          </div>

          {/* Flow builder */}
          <div className="card">
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:14}}>
              <div style={{fontWeight:600,fontSize:'.9rem'}}>Yönlendirme Kuralları</div>
              <div style={{display:'flex',gap:8}}>
                <button className="btn btn-secondary btn-sm">Kural Ekle</button>
                <button className="btn btn-primary btn-sm" onClick={saveFlow}>
                  {saved?'Kaydedildi':'Kaydet'}
                </button>
              </div>
            </div>
            {/* Header */}
            <div style={{display:'grid',gridTemplateColumns:'28px 1fr 1fr auto auto auto',gap:12,padding:'0 0 8px',borderBottom:'1px solid var(--border)',marginBottom:8}}>
              {['#','Koşul','Eylem (Atama)','Öncelik','SLA','Aktif'].map((h,i)=>(
                <div key={i} style={{fontSize:'.68rem',fontWeight:600,color:'var(--text3)'}}>{h}</div>
              ))}
            </div>
            {kurallar.map((k,i)=>(
              <div key={k.id} className={`flow-rule${k.aktif?'':' inactive'}`}>
                <div style={{fontSize:'.72rem',fontWeight:700,color:'var(--text3)',textAlign:'center'}}>{k.sira}</div>
                <div>
                  {editingId===k.id ? (
                    <input defaultValue={k.kosul} style={{width:'100%',padding:'4px 8px',border:'1px solid var(--blue)',borderRadius:5,fontSize:'.8rem'}}
                      onBlur={e=>setKurallar(ks=>ks.map(r=>r.id===k.id?{...r,kosul:e.target.value}:r))}/>
                  ) : (
                    <div style={{fontSize:'.8rem',fontFamily:'JetBrains Mono,monospace',color:'var(--text1)',background:'var(--bg)',padding:'4px 8px',borderRadius:5,cursor:'pointer'}} onClick={()=>setEditingId(k.id)}>{k.kosul}</div>
                  )}
                </div>
                <div style={{fontSize:'.8rem',color:'var(--text2)'}}>{k.eylem}</div>
                <div>
                  {k.oncelikOvrd!=='—' ? (
                    <span className={`badge ${k.oncelikOvrd.toLowerCase()}`}>{k.oncelikOvrd}</span>
                  ) : <span style={{fontSize:'.75rem',color:'var(--text3)'}}>—</span>}
                </div>
                <div style={{fontSize:'.78rem',color:'var(--text2)',whiteSpace:'nowrap'}}>{k.slaOvrd}</div>
                <button className={`toggle ${k.aktif?'on':'off'}`} onClick={()=>toggleKural(k.id)}/>
              </div>
            ))}
          </div>

          {/* YZ test */}
          <div className="card">
            <div style={{fontWeight:600,fontSize:'.9rem',marginBottom:10}}>Kural Test Aracı</div>
            <p style={{fontSize:'.78rem',color:'var(--text3)',marginBottom:12}}>Bir bildirim simüle edin ve hangi kuralın tetikleneceğini görün.</p>
            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr 1fr',gap:10,marginBottom:12}}>
              {[
                {l:'Kanal',opts:['CİMER','EBYS','E-Posta','Santral']},
                {l:'Kategori',opts:['Ruhsat & İzin','İş Güvenliği','Teşvik & Destek','KOBİ & Destek']},
                {l:'Öncelik',opts:['Kritik','Yüksek','Orta','Düşük']},
              ].map(f=>(
                <div key={f.l}>
                  <div style={{fontSize:'.72rem',color:'var(--text3)',marginBottom:4}}>{f.l}</div>
                  <select className="filter-select" style={{width:'100%'}}>
                    {f.opts.map(o=><option key={o}>{o}</option>)}
                  </select>
                </div>
              ))}
            </div>
            <button className="btn btn-secondary" style={{marginBottom:12}}>Testi Çalıştır</button>
            <div style={{background:'#f0fdf4',border:'1px solid #bbf7d0',borderRadius:7,padding:'10px 12px'}}>
              <div style={{fontWeight:600,fontSize:'.8rem',color:'var(--green)',marginBottom:4}}>Sonuç: Kural #1 tetiklendi</div>
              <div style={{fontSize:'.78rem',color:'var(--text2)'}}>Sanayi Sicil Müdürlüğü'ne atanacak · SLA: 48 saat · Öncelik değişmeyecek</div>
            </div>
          </div>
        </div>
      )}

      {activeTab==='genel' && (
        <div className="card">
          <div style={{fontWeight:600,fontSize:'.9rem',marginBottom:14}}>Genel Sistem Ayarları</div>
          <div style={{display:'flex',flexDirection:'column',gap:14}}>
            {[
              {l:'Varsayılan SLA Süresi',v:'5 gün',t:'input'},
              {l:'YZ Güven Eşiği (otomatik öneri için)',v:'%80',t:'input'},
              {l:'SLA İhlali Bildirim Kanalı',v:'E-Posta + SMS',t:'select'},
              {l:'Otomatik Yenileme Süresi',v:'30 saniye',t:'select'},
            ].map(s=>(
              <div key={s.l} style={{display:'flex',justifyContent:'space-between',alignItems:'center',paddingBottom:12,borderBottom:'1px solid var(--border)'}}>
                <div style={{fontSize:'.85rem',fontWeight:500}}>{s.l}</div>
                <div style={{fontSize:'.85rem',color:'var(--blue)',fontWeight:500}}>{s.v}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab==='enteg' && (
        <div style={{display:'flex',flexDirection:'column',gap:10}}>
          {[
            {l:'EBYS',p:'REST API',d:'aktif',sync:'2 dk önce'},
            {l:'CİMER',p:'REST API',d:'aktif',sync:'5 dk önce'},
            {l:'E-Posta (IMAP)',p:'IMAP',d:'aktif',sync:'1 dk önce'},
            {l:'Santral',p:'SIP/VoIP',d:'uyari',sync:'45 dk önce'},
            {l:'Sosyal Medya',p:'Webhook',d:'beklemede',sync:'—'},
          ].map(e=>(
            <div key={e.l} className="card" style={{display:'flex',alignItems:'center',gap:16}}>
              <span className="dot" style={{background: e.d==='aktif'?'var(--green)':e.d==='uyari'?'var(--amber)':'var(--border2)',width:10,height:10}}/>
              <div style={{flex:1}}>
                <div style={{fontWeight:600,fontSize:'.88rem'}}>{e.l}</div>
                <div style={{fontSize:'.75rem',color:'var(--text3)'}}>{e.p} · Son sync: {e.sync}</div>
              </div>
              <span style={{fontSize:'.75rem',fontWeight:600,color: e.d==='aktif'?'var(--green)':e.d==='uyari'?'var(--amber)':'var(--text3)'}}>
                {e.d==='aktif'?'Aktif':e.d==='uyari'?'Uyarı':'Beklemede'}
              </span>
              <button className="btn btn-secondary btn-sm">{e.d==='beklemede'?'Kur':'Ayarlar'}</button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export {
  ViewDashboard, ViewTalepler, ViewSLA, ViewAI,
  ViewAnalitik, ViewRaporlar, ViewBirimler, ViewAyarlar,
  TalepModal, StatCard, BarChart, DonutChart, SLAChip,
};
