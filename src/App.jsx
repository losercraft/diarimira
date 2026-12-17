import {useEffect,useState,createContext,useContext,useCallback} from 'react';
import {Routes,Route,Link,NavLink,Navigate,useParams,useNavigate} from 'react-router-dom';
import {sb,idr} from './supabase.js';import {SECTIONS} from './sections.js';
const Ui=createContext();const useUi=()=>useContext(Ui);
const QUOTES=['Small steps still move you forward.','Bloom in your own time.','You are allowed to rest and still be proud of yourself.','Be gentle with yourself today.'];
const QUESTIONS=['What made you smile today?','What are you grateful for right now?','What did you learn this week?','What would you tell yourself a year ago?'];
const Flower=({className=''})=><svg className={'flower '+className} viewBox="0 0 100 100" aria-hidden="true"><g transform="translate(50 50)">{[0,1,2,3,4,5].map(i=><ellipse key={i} cx="0" cy="-26" rx="12" ry="25" fill="#f6bfcd" stroke="#d98aa0" strokeWidth="1.5" transform={`rotate(${i*60})`}/>)}<circle r="9" fill="#fff6e6" stroke="#d98aa0"/>{[0,1,2,3,4].map(i=><circle key={i} cx={Math.cos(i*1.26)*14} cy={Math.sin(i*1.26)*14} r="1.6" fill="#c9728a"/>)}</g></svg>;
const Cat=({className=''})=><svg className={'cat '+className} viewBox="0 0 100 80" aria-hidden="true" fill="#fff" stroke="#8a5a68" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M78 68C98 64 98 40 88 34" fill="none"/><ellipse cx="50" cy="62" rx="28" ry="16"/><circle cx="42" cy="38" r="20"/><path d="M26 26L28 6L41 19Z"/><path d="M58 26L56 6L43 19Z"/><path d="M34 38q3 3 6 0M46 38q3 3 6 0" fill="none"/><path d="M40 44h4l-2 2.5z" fill="#e79ab0" stroke="none"/><circle cx="31" cy="44" r="3" fill="#f9d9e1" stroke="none"/><circle cx="53" cy="44" r="3" fill="#f9d9e1" stroke="none"/><path d="M22 42l-9-2M22 46l-9 2M62 42l9-2M62 46l9 2" fill="none" strokeWidth="1.2"/></svg>;
const PageTitle=({t,i})=>{const w=t.toUpperCase().split(' ');return <h2 className="title"><span className="fill">{w[0]}</span>{w.length>1&&<><span className="star">/</span><span className="out">{w.slice(1).join(' ')}</span></>}</h2>};
const day=()=>Math.floor(Date.now()/864e5);

export default function App(){
 const [session,setSession]=useState(null),[ready,setReady]=useState(false),[toast,setToast]=useState(null),[ask,setAsk]=useState(null);
 useEffect(()=>{sb.auth.getSession().then(({data})=>{setSession(data.session);setReady(true)});const {data}=sb.auth.onAuthStateChange((_,s)=>setSession(s));return()=>data.subscription.unsubscribe()},[]);
 const say=useCallback(m=>{setToast(m);setTimeout(()=>setToast(null),2500)},[]);
 const confirm=m=>new Promise(r=>setAsk({m,r}));
 if(!ready)return <div className="load">Loading...</div>;
 return <Ui.Provider value={{session,say,confirm}}>
  <Flower className="f1"/><Flower className="f2"/>
  <header className="nav"><Link to="/" className="logo">My Little Diary</Link><nav>
   {Object.entries(SECTIONS).filter(([k])=>k!=='savings').map(([k,s])=><NavLink key={k} to={'/'+k}>{s.icon} {s.label}</NavLink>)}
   <NavLink to="/admin">{session?'Dashboard':'Admin'}</NavLink></nav></header>
  <main><Routes>
   <Route path="/" element={<Home/>}/>
   <Route path="/admin" element={session?<Navigate to="/admin/dashboard"/>:<Login/>}/>
   <Route path="/admin/dashboard" element={session?<Dash/>:<Navigate to="/admin"/>}/>
   <Route path="/admin/:key" element={session?<Manage/>:<Navigate to="/admin"/>}/>
   <Route path="/:key" element={<Section/>}/></Routes></main>
  {toast&&<div className="toast">{toast}</div>}
  {ask&&<div className="modal"><div className="box"><p>{ask.m}</p><button className="btn ghost" onClick={()=>{ask.r(false);setAsk(null)}}>Cancel</button> <button className="btn" onClick={()=>{ask.r(true);setAsk(null)}}>Yes</button></div></div>}
 </Ui.Provider>}

function useRows(key,opts={}){const [rows,setRows]=useState(null);
 const load=useCallback(async()=>{const c=SECTIONS[key]?.cols.find(x=>x[0].match(/date|month/))?.[0]||'created_at';
  let q=sb.from(key).select('*').order(c,{ascending:false,nullsFirst:false});if(opts.limit)q=q.limit(opts.limit);
  const {data}=await q;setRows(data||[])},[key]);useEffect(()=>{load()},[load]);return [rows,load]}

function Home(){const [now,setNow]=useState(new Date());useEffect(()=>{const t=setInterval(()=>setNow(new Date()),1000);return()=>clearInterval(t)},[]);
 const [d]=useRows('diary',{limit:1}),[m]=useRows('memories',{limit:6}),[b]=useRows('bucket'),[w]=useRows('wishlist',{limit:4}),nav=useNavigate();
 const [mood,setMood]=useState(localStorage.mood||'');const pick=x=>{localStorage.mood=x;setMood(x)};
 const done=b?.filter(x=>x.done).length||0,pct=b?.length?Math.round(done/b.length*100):0;
 const first=new Date(now.getFullYear(),now.getMonth(),1).getDay(),dim=new Date(now.getFullYear(),now.getMonth()+1,0).getDate();
 return <div className="home">
  <section className="hero card"><Cat className="hero-cat"/><span className="stamp">my diary</span><h1>Welcome to my little world</h1><p className="hand">{now.toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric'})} · {now.toLocaleTimeString()}</p>
   <p className="quote">“{QUOTES[day()%QUOTES.length]}”</p><p className="hand">{QUESTIONS[day()%QUESTIONS.length]}</p>
   <button className="btn" onClick={()=>nav('/memories?random=1')}>Random memory</button></section>
  <section className="card"><h3>Today's mood</h3><div className="moods">{SECTIONS.diary.cols[2][2].map(x=><button key={x} className={mood===x?'on':''} onClick={()=>pick(x)}>{x}</button>)}</div>
   <h3>{now.toLocaleString('en',{month:'long'})}</h3><div className="cal">{['S','M','T','W','T','F','S'].map((x,i)=><b key={i}>{x}</b>)}{Array(first).fill(0).map((_,i)=><i key={'e'+i}/>)}{Array.from({length:dim},(_,i)=><span key={i} className={i+1===now.getDate()?'today':''}>{i+1}</span>)}</div></section>
  <section className="card"><h3>Latest diary entry</h3>{d?.[0]?<><h4>{d[0].title}</h4>{d[0].images?.[0]&&<img className="mini" src={d[0].images[0]}/>}<p>{(d[0].content||'').slice(0,200)}…</p><Link to="/diary">Read more</Link></>:<Empty/>}</section>
  <section className="card"><h3>Bucket list · {pct}%</h3><Bar v={pct}/><p>{done} of {b?.length||0} dreams done</p></section>
  <section className="card wide"><h3>Recent memories</h3><div className="grid">{m?.length?m.map(x=><Cell key={x.id} k="memories" s={SECTIONS.memories} r={x}/>):<Empty/>}</div></section>
  <section className="card wide"><h3>Wishlist</h3><div className="grid">{w?.length?w.map(x=><Cell key={x.id} k="wishlist" s={SECTIONS.wishlist} r={x}/>):<Empty/>}</div></section></div>}
const Empty=()=><div className="empty"><Cat className="cat-sm"/><p>Nothing here yet…</p></div>;
const Bar=({v})=><div className="bar"><div style={{width:v+'%'}}/></div>;

function Cell({s,r,onClick,k}){const [open,setOpen]=useState(false);const {session,say}=useUi();const [chk,setChk]=useState(s.done?r[s.done]:false);
 const tog=async e=>{const v=e.target.checked;setChk(v);const {error}=await sb.from(k).update({[s.done]:v}).eq('id',r.id);if(error){setChk(!v);return say('Failed: '+error.message)}say(v?'Checked':'Unchecked');if(v&&k==='bucket')burst()};const now=new Date().toISOString().slice(0,10);
 const locked=s.letter&&r.open_date&&r.open_date>now;
 if(s.letter)return <div className={'card env '+(locked?'locked':'')} onClick={()=>!locked&&setOpen(!open)}><span className="seal"/><h4>{r.title}</h4>
  <small>{locked?'Opens on '+r.open_date:open?'':'Tap to open'}</small>{open&&<p className="pre">{r.content}</p>}</div>;
 return <div className={'cell '+(s.polaroid?'polaroid':'card')} onClick={onClick}>{r.image_url&&<img loading="lazy" src={r.image_url} alt=""/>}{r.images?.length>0&&<div className="photos">{r.images.map(u=><img key={u} loading="lazy" src={u} alt=""/>)}</div>}
  <div className="ttl">{s.done&&<input type="checkbox" checked={!!chk} disabled={!session} title={session?'':'Only the owner can tick this'} onChange={tog}/>}<h4 className={chk?'done':''}>{r.title}</h4></div>
  <small>{s.money?(s.money===1?idr(r[s.sub]):idr(r[s.money])):r[s.sub]}{s.stars&&r.rating?' · '+r.rating+'/5':''}{s.tag&&r[s.tag]?' · '+r[s.tag]:''}</small>
  {s.body&&r[s.body]&&<p className="pre">{r[s.body]}</p>}
  {r.maps_url&&<a href={r.maps_url} target="_blank" rel="noreferrer">Map</a>}
  {r.target!=null&&<><Bar v={Math.min(100,Math.round(r.saved/r.target*100))}/><small>{idr(r.saved)} / {idr(r.target)}</small></>}</div>}

function Section(){const {key}=useParams();const s=SECTIONS[key];const [rows]=useRows(key);const [q,setQ]=useState(''),[f,setF]=useState(''),[n,setN]=useState(12),[lb,setLb]=useState(null);
 useEffect(()=>{if(key==='memories'&&rows?.length&&location.search.includes('random'))setLb(rows[Math.floor(Math.random()*rows.length)])},[rows]);
 if(!s)return <Navigate to="/"/>;
 const tagOpts=s.tag?[...new Set((rows||[]).map(r=>r[s.tag]).filter(Boolean))]:[];
 const list=(rows||[]).filter(r=>(!q||(r.title+' '+(r[s.sub]||'')).toLowerCase().includes(q.toLowerCase()))&&(!f||r[s.tag]===f));
 return <div><PageTitle t={s.label} i={s.icon}/><div className="tools"><input placeholder="Search title or date…" value={q} onChange={e=>setQ(e.target.value)}/>
  {s.tag&&<select value={f} onChange={e=>setF(e.target.value)}><option value="">All</option>{tagOpts.map(o=><option key={o}>{o}</option>)}</select>}</div>
  {key==='finance'&&rows&&<Chart rows={rows}/>}
  {!rows?<div className="load">Loading...</div>:!list.length?<Empty/>:<div className="grid">{list.slice(0,n).map(r=><Cell key={r.id} k={key} s={s} r={r} onClick={()=>s.polaroid&&setLb(r)}/>)}</div>}
  {list.length>n&&<button className="btn" onClick={()=>setN(n+12)}>Load more</button>}
  {lb&&<div className="modal" onClick={()=>setLb(null)}><div className="polaroid big"><img src={lb.image_url}/><h4>{lb.title}</h4><p>{lb.caption}</p></div></div>}</div>}

function Chart({rows}){const g={};rows.forEach(r=>{const m=(r.tx_date||'').slice(0,7);g[m]=g[m]||{Income:0,Expense:0,Saving:0};g[m][r.kind]+=+r.amount||0});
 const ms=Object.keys(g).sort().slice(-6),mx=Math.max(1,...ms.flatMap(m=>[g[m].Income,g[m].Expense]));
 return <div className="card chart">{ms.map(m=><div key={m}><div className="cols"><i style={{height:g[m].Income/mx*90+'%'}} title={idr(g[m].Income)}/><i className="ex" style={{height:g[m].Expense/mx*90+'%'}} title={idr(g[m].Expense)}/></div><small>{m}</small></div>)}<small>pink = income · rose = expense · saved: {idr(rows.filter(r=>r.kind==='Saving').reduce((a,r)=>a+(+r.amount||0),0))}</small></div>}

function Login(){const [e,setE]=useState(''),[p,setP]=useState(''),{say}=useUi();
 const go=async ev=>{ev.preventDefault();const {error}=await sb.auth.signInWithPassword({email:e,password:p});if(error)say(''+error.message)};
 return <form className="card login" onSubmit={go}><Cat className="cat-sm"/><h2>Owner login </h2><input type="email" placeholder="Email" value={e} onChange={x=>setE(x.target.value)} required/><input type="password" placeholder="Password" value={p} onChange={x=>setP(x.target.value)} required/><button className="btn">Log in</button></form>}

function Dash(){const keys=Object.keys(SECTIONS),[c,setC]=useState({}),{say}=useUi();
 useEffect(()=>{keys.forEach(async k=>{const {count}=await sb.from(k).select('*',{count:'exact',head:true});setC(o=>({...o,[k]:count}))})},[]);
 const [b]=useRows('bucket');const done=b?.filter(x=>x.done).length||0;
 return <div><PageTitle t="Dashboard" i=""/><button className="btn ghost" onClick={()=>sb.auth.signOut().then(()=>say('Logged out'))}>Log out</button>
  <div className="grid">{keys.map(k=><div key={k} className="card"><h3>{SECTIONS[k].icon} {SECTIONS[k].label}</h3><p className="big">{c[k]??'…'}</p><Link className="btn" to={'/admin/'+k}>+ Add / Manage</Link></div>)}</div>
  <div className="card"><h3>Bucket list completion</h3><Bar v={b?.length?done/b.length*100:0}/></div></div>}

function Manage(){const {key}=useParams(),s=SECTIONS[key],{say,confirm}=useUi(),[rows,load]=useRows(key),[ed,setEd]=useState(null),[dr,setDr]=useState(null);
 const dk=e=>'draft:'+key+':'+(e?.id||'new');
 const has=e=>!!e&&Object.keys(e).some(k=>k!=='published'&&e[k]!==''&&e[k]!=null&&!(Array.isArray(e[k])&&!e[k].length));
 const findDraft=()=>{try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k.startsWith('draft:'+key+':'))return JSON.parse(localStorage.getItem(k))}}catch{}return null};
 const clr=e=>{try{localStorage.removeItem(dk(e))}catch{}setDr(null)};
 useEffect(()=>{setDr(findDraft())},[key]);
 useEffect(()=>{document.body.classList.toggle('modal-open',!!ed);return()=>document.body.classList.remove('modal-open')},[ed]);
 useEffect(()=>{if(!has(ed))return;const t=setTimeout(()=>{try{localStorage.setItem(dk(ed),JSON.stringify(ed))}catch{}},400);return()=>clearTimeout(t)},[ed]);
 if(!s)return <Navigate to="/admin/dashboard"/>;
 const blank={published:!s.draft};
 const save=async ev=>{ev.preventDefault();const {id,created_at,updated_at,...v}=ed;Object.keys(v).forEach(k=>v[k]===''&&(v[k]=null));
  const was=(rows||[]).find(r=>r.id===id)?.[s.done];
  const {error}=id?await sb.from(key).update(v).eq('id',id):await sb.from(key).insert(v);
  if(error)return say(''+error.message);
  if(s.done&&v[s.done]&&!was){say('Yay, completed!');burst()}else say('Saved');clr(ed);setEd(null);load()};
 const del=async r=>{if(await confirm('Delete "'+r.title+'"?')){const {error}=await sb.from(key).delete().eq('id',r.id);say(error?''+error.message:'Deleted');load()}};
 const up=async(k,file)=>{if(!file)return;const p=Date.now()+'-'+file.name.replace(/[^\w.]/g,'_');const {error}=await sb.storage.from('diary').upload(p,file);
  if(error)return say(''+error.message);setEd(o=>({...o,[k]:sb.storage.from('diary').getPublicUrl(p).data.publicUrl}))};

 const upm=async(k,files)=>{const urls=[];for(const file of files){const p=Date.now()+'-'+file.name.replace(/[^\w.]/g,'_');const {error}=await sb.storage.from('diary').upload(p,file);if(error)return say(''+error.message);urls.push(sb.storage.from('diary').getPublicUrl(p).data.publicUrl)}setEd(o=>({...o,[k]:[...(o[k]||[]),...urls]}));say('Photos added')};
 return <div><Link to="/admin/dashboard">Back to dashboard</Link><PageTitle t={s.label} i={s.icon}/><button className="btn" onClick={()=>setEd({...blank})}>+ New</button>
  {dr&&!ed&&<div className="card" style={{margin:'14px 0'}}>Unsaved draft found: <b>{dr.title||'(no title)'}</b> <button className="btn" onClick={()=>{setEd(dr);setDr(null)}}>Continue</button> <button className="btn ghost" onClick={()=>clr(dr)}>Discard</button></div>}
  <div className="list">{rows?.map(r=><div className="card row" key={r.id}>{(r.image_url||r.images?.[0])&&<img src={r.image_url||r.images[0]}/>}<b>{r.title}</b>{!r.published&&<em> (draft)</em>}<span><button className="btn ghost" onClick={()=>setEd(r)}>Edit</button> <button className="btn ghost" onClick={()=>del(r)}>Delete</button></span></div>)}</div>
  {ed&&<div className="modal"><form className="box form" onSubmit={save}><h3>{ed.id?'Edit':'New'} {s.label}</h3>
   {s.cols.map(([k,l,t])=><label key={k}>{l}{t==='text'&&<input value={ed[k]??''} onChange={e=>setEd({...ed,[k]:e.target.value})} required={k==='title'}/>}
    {t==='area'&&<textarea rows="6" value={ed[k]??''} onChange={e=>setEd({...ed,[k]:e.target.value})}/>}
    {t==='date'&&<input type="date" value={ed[k]??''} onChange={e=>setEd({...ed,[k]:e.target.value})}/>}
    {t==='number'&&<input type="number" step="any" min={k==='rating'?0:undefined} max={k==='rating'?5:undefined} value={ed[k]??''} onChange={e=>setEd({...ed,[k]:e.target.value})}/>}
    {t==='bool'&&<input type="checkbox" checked={!!ed[k]} onChange={e=>setEd({...ed,[k]:e.target.checked})}/>}
    {Array.isArray(t)&&<select value={ed[k]??''} onChange={e=>setEd({...ed,[k]:e.target.value})}><option value="">—</option>{t.map(o=><option key={o}>{o}</option>)}</select>}
    {t==='images'&&<><input type="file" accept="image/*" multiple onChange={e=>{upm(k,[...e.target.files]);e.target.value=''}}/><div className="previews">{(ed[k]||[]).map(u=><span key={u}><img className="prev" src={u}/><button type="button" onClick={()=>setEd({...ed,[k]:ed[k].filter(x=>x!==u)})}>x</button></span>)}</div></>}
    {t==='image'&&<><input type="file" accept="image/*" onChange={e=>up(k,e.target.files[0])}/>{ed[k]&&<img className="prev" src={ed[k]}/>}</>}</label>)}
   <label><input type="checkbox" checked={!!ed.published} onChange={e=>setEd({...ed,published:e.target.checked})}/> Published (visible to everyone)</label>
   <button type="button" className="btn ghost" onClick={async()=>{if(has(ed)&&!(await confirm('Discard what you wrote?')))return;clr(ed);setEd(null)}}>Cancel</button> <button className="btn">Save</button></form></div>}</div>}
function burst(){for(let i=0;i<30;i++){const e=document.createElement('span');e.className='conf';e.style.background=['#c9728a','#f7cfd9','#d9a1ae'][i%3];e.style.left=Math.random()*100+'vw';e.style.animationDelay=Math.random()*.6+'s';document.body.append(e);setTimeout(()=>e.remove(),3000)}}
