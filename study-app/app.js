"use strict";
{
/* ---------- helpers ---------- */
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const norm=s=>String(s).trim().toLowerCase().replace(/\s+/g," ");
const dstr=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
const today=()=>dstr(new Date());
const parse=s=>{const[y,m,d]=s.split("-").map(Number);return new Date(y,m-1,d)};
const addDays=(s,n)=>{const d=parse(s);d.setDate(d.getDate()+n);return dstr(d)};
const diff=(a,b)=>Math.round((parse(b)-parse(a))/864e5);
const I={home:'<path d="M4 11l8-7 8 7v8a1.500 1.500 0 0 1-1.500 1.500H15v-6H9v6H5.500A1.500 1.500 0 0 1 4 19z"/>',book:'<path d="M5 5a2 2 0 0 1 2-2h12v15H7a2 2 0 0 0-2 2z"/><path d="M5 20a2 2 0 0 0 2 1.500h12V18"/>',left:'<path d="M14.500 6l-6 6 6 6"/>',right:'<path d="M9.500 6l6 6-6 6"/>',down:'<path d="M6 9.500l6 6 6-6"/>',link:'<path d="M10 14a4 4 0 0 0 5.700 0l3-3A4 4 0 0 0 13 5.300l-1 1"/><path d="M14 10a4 4 0 0 0-5.700 0l-3 3A4 4 0 0 0 11 18.700l1-1"/>',file:'<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/>',cal:'<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M8 3v4M16 3v4"/>',find:'<circle cx="11" cy="11" r="7"/><path d="M16.500 16.500L21 21"/>',today:'<rect x="3.500" y="3.500" width="7" height="9" rx="2"/><rect x="13.500" y="3.500" width="7" height="5" rx="2"/><rect x="3.500" y="15.500" width="7" height="5" rx="2"/><rect x="13.500" y="11.500" width="7" height="9" rx="2"/>',back:'<path d="M20 12H5M11 5l-7 7 7 7"/>',play:'<path d="M8 5.500v13l11-6.500z" fill="currentColor"/>',plus:'<path d="M12 5v14M5 12h14"/>',check:'<path d="M5 12.500l4.500 4.500L19 7"/>',no:'<circle cx="12" cy="12" r="8"/><path d="M6.500 17.500l11-11"/>',map:'<circle cx="5" cy="12" r="2.5"/><circle cx="18" cy="5" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="M7.5 12h4M15.5 5.6C12 7 12 9 11.500 12c.5 3 .5 5 4 6.400"/>',library:'<path d="M5 4h5v16H5zM10 4h4v16h-4zM14.500 5l4-1 3 15.500-4 .8z"/>',practice:'<rect x="4" y="7" width="12" height="14" rx="3"/><path d="M8 7V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-2"/>',edit:'<path d="M4 20l1-4L16 5l3 3L8 19z"/>',del:'<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>',close:'<path d="M6 6l12 12M18 6L6 18"/>',undo:'<path d="M9 7L4 12l5 5M4.500 12H15a5 5 0 0 1 0 10h-3" transform="translate(0 -2)"/>',go:'<path d="M7 17L17 7M9 7h8v8"/>'};
const ico=n=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[n]}</svg>`;

/* ---------- content (from content/*.json, never from this file) ---------- */
let courses=[],models=[],cards=[],questions=[],cardById={},modelById={},courseById={},qById={},oById={},courseOf={},home={},order={},theories=[],theoryById={};
async function loadContent(){
  const get=async u=>{const r=await fetch(u);if(!r.ok)throw Error(u+" "+r.status);return r.json()};
  courses=await Promise.all((await get("content/courses.json")).map(get));
  for(const c of courses){courseById[c.id]=c;c.questions??=[];c.open??=[];
    c.boxes??=[{id:c.id+"-all",name:c.name,place:"outside",groups:[{theories:c.models.map(m=>({id:m.id,name:m.name}))}]}];
    for(const b of c.boxes)for(const g of b.groups)for(const t of g.theories){Object.assign(t,{box:b,group:g.name||"",course:c});theories.push(t);theoryById[t.id]=t}
    for(const m of c.models){m.box=theoryById[m.id].box.id;models.push(m);modelById[m.id]=m;courseOf[m.id]=c}
    c.cards.forEach((k,i)=>{cards.push(k);cardById[k.id]=k;home[k.id]=c;order[k.id]=i});
    for(const x of c.questions){questions.push(x);qById[x.id]=x}
    for(const x of c.open)oById[x.id]=x}
}

/* ---------- saved data: one small record per card, on this device and in the account ---------- */
const KEY="study-app-v1";
let ver=0,recs={};try{recs=JSON.parse(localStorage.getItem(KEY))||{}}catch{}
let coll=null,confirmed=false,localOk=true;const dirty=new Set();let flushing=false,saveState="wait";
const persist=()=>{try{localStorage.setItem(KEY,JSON.stringify(recs));localOk=true}catch{localOk=false}};
function put(id,patch){ver++;recs[id]={...recs[id],...patch,t:Math.max(Date.now(),(recs[id]?.t||0)+1)};persist();dirty.add(id);flush();showSave()}
async function flush(){
  if(!coll||!confirmed||flushing)return;flushing=true;
  let fails=0;
  while(dirty.size&&fails<3){const id=dirty.values().next().value,r=recs[id];dirty.delete(id);
    try{await coll.doc(id).set(JSON.parse(JSON.stringify(r)))}catch(e){dirty.add(id);fails++;if(e?.code==="invalid_argument"||e?.code==="revoked"){coll=null;break}await new Promise(r=>setTimeout(r,800*fails+Math.random()*400))}
    showSave()}
  flushing=false;showSave();if(dirty.size&&coll)setTimeout(flush,15000);
}
function showSave(){const on=coll&&confirmed,T=on?(dirty.size?["Đang lưu","vào tài khoản"]:["Đã lưu","vào tài khoản"]):localOk?["Đã lưu","trên máy này"]:["Chưa lưu được","tiến trình"];saveState=T.join(" ");for(const e of $$(".save")){$("b",e).textContent=T[0];$("small",e).textContent=T[1];e.classList.toggle("wait",!on||dirty.size>0);e.title=saveState}}
async function connect(){
  if(!window.claude?.use)return showSave();
  try{const[db,user]=await Promise.all([claude.use("db"),claude.use("user")]);const id=db&&user&&await user.id();if(!id)return showSave();
    coll=db.collection("data/users/"+id);
    coll.onSnapshot(snap=>{let changed=false;const seen={};
      for(const d of snap.docs){const v=d.data();seen[d.id]=v?.t||0;if(v&&(v.t||0)>(recs[d.id]?.t||0)){recs[d.id]=JSON.parse(JSON.stringify(v));changed=true}}
      if(!snap.metadata.fromCache){confirmed=true;for(const id in recs)if((recs[id].t||0)>(seen[id]||0))dirty.add(id);flush()}
      if(changed){ver++;persist();paint();if(idle())render(true)}
      showSave()},()=>{coll=null;showSave()});
  }catch{coll=null}showSave();
}

/* ---------- look: color theme (saved like progress) and the collapsed menu (this device only) ---------- */
const THEMES=[["blue","Xanh dương"],["green","Xanh lá"]];
const theme=()=>THEMES.find(x=>x[0]===recs["set:theme"]?.v)||THEMES[0];
function paint(){const[id,name]=theme();document.documentElement.dataset.pal=id;for(const b of $$(".pal")){b.title="Theme: "+name;b.setAttribute("aria-label",`Đổi màu theme, đang dùng ${name}`)}
  let m=false;try{m=localStorage.getItem("study-app-menu")==="mini"}catch{}setMini(m)}
function setMini(m){document.body.classList.toggle("mini-side",m);const f=$("#fold");f.setAttribute("aria-label",m?"Mở rộng menu":"Thu gọn menu");f.setAttribute("aria-expanded",!m);tips()}
function tips(){const m=document.body.classList.contains("mini-side");for(const a of $$("#nav a"))a.title=m?$("span:not(.glide)",a)?.textContent||"":""}
const calm=()=>matchMedia("(prefers-reduced-motion:reduce)").matches;
const move=(el,frames,o)=>el&&!calm()?el.animate(frames,{duration:220,easing:"cubic-bezier(.2,.8,.3,1)",...o}):null;

/* ---------- cards and the 1-3-7-14 schedule ---------- */
const STEPS=[1,3,7,14];
const rec=id=>recs["card:"+id]||{};
const card=id=>{const c=cardById[id],e=rec(id).edit;return e?{...c,...e,edited:true}:c};
const gone=id=>!!rec(id).del;
const active=()=>cards.filter(c=>!gone(c.id)).map(c=>card(c.id));
const ofModel=m=>active().filter(c=>c.model===m);
const isNew=id=>!rec(id).due;
/* The exam plan. New cards are spread so the last one comes in when 20% of the days are left.
   A card whose next turn would fall on or after the exam gets one final turn in the last 3 days before it. */
const lastDone=id=>{const r=rec(id);return r.due?addDays(r.due,-(r.s?STEPS[r.s-1]:1)):null};
function exams(){const o=[],old=recs["set:exam"]||{};for(const c of courses)if(old[c.id]&&!recs["exam:"+c.id])o.push({id:c.id,c:c.id,date:old[c.id]});
  for(const k in recs)if(k.startsWith("exam:")&&!recs[k].del&&recs[k].date)o.push({...recs[k],id:k.slice(5)});
  return o.sort((a,b)=>(a.date+(a.time||"")).localeCompare(b.date+(b.time||"")))}
const planMemo={};
function plan(c){const d=today(),k=ver+d,m=planMemo[c.id];if(m?.k===k)return m;
  const e=exams().find(x=>x.c===c.id&&x.date>=d),E=e?.date,p={k,E,e};
  if(E){const own=c.cards.filter(x=>!gone(x.id)),nw=own.filter(x=>isNew(x.id)).length,done=own.filter(x=>rec(x.id).fd===d).length,all=nw+done;
    p.left=diff(d,E);p.quota=Math.ceil(all/Math.max(1,Math.ceil(p.left*.8)));p.fresh=nw;p.more=Math.max(0,Math.min(nw,p.quota-done));p.until=p.quota?addDays(d,Math.ceil(all/p.quota)-1):d}
  return planMemo[c.id]=p}
function pull(id,due,done){const E=plan(home[id]).E;if(!E||due<E)return due;const D=addDays(E,-1-order[id]%3);return done<D?D:due}
const effDue=id=>rec(id).due?pull(id,rec(id).due,lastDone(id)):null;
const isDue=id=>isNew(id)||effDue(id)<=today();
const known=id=>rec(id).k===true;
function answer(id,ok,how){ // how: k = flashcard recall, m = matching, f = diagram
  const r=rec(id),d=today(),p={[how]:ok},fresh=isNew(id);
  if(!ok)Object.assign(p,{s:0,due:addDays(d,1),w:(r.w||0)+1,lw:Date.now(),k:false});
  else{p.r=(r.r||0)+1;if(how==="k"&&isDue(id)){const s=Math.min((r.s||0)+1,STEPS.length);p.s=s;p.due=addDays(d,STEPS[s-1])}}
  if(fresh&&p.due)p.fd=d; // first day of this card, so the plan counts it as learned today
  put("card:"+id,p);
}
const nextGap=id=>{if(!isDue(id))return null;const d=today(),n=STEPS[Math.min(rec(id).s||0,3)];return diff(d,pull(id,addDays(d,n),d))};
const orec=id=>recs["o:"+id]||{};
const oDue=id=>!orec(id).due||orec(id).due<=today();
const oGap=id=>oDue(id)?STEPS[Math.min(orec(id).s||0,3)]:null;
const ofCourse=c=>active().filter(x=>home[x.id]===c);
function dueOf(c){const p=plan(c),a=ofCourse(c),nw=a.filter(x=>isNew(x.id)),old=a.filter(x=>!isNew(x.id)&&isDue(x.id));return{old,nw:p.E?nw.slice(0,p.more):nw}}
const dueCards=c=>{const t=(c?[c]:courses).map(dueOf);return[...t.flatMap(x=>x.old).sort((a,b)=>effDue(a.id).localeCompare(effDue(b.id))),...t.flatMap(x=>x.nw)]};
const weakest=c=>ofCourse(c).filter(x=>rec(x.id).w).map(x=>{const r=rec(x.id);return{c:x,w:r.w,n:r.w+(r.r||0),lw:r.lw||0}}).sort((a,b)=>b.w/b.n-a.w/a.n||b.w-a.w||b.lw-a.lw).slice(0,3);
function week(c){const d0=today(),p=plan(c),a=ofCourse(c).filter(x=>!isNew(x.id));let nw=p.E?p.fresh-p.more:0;
  return[...Array(7)].map((_,i)=>{const d=addDays(d0,i);if(!i)return{d,n:dueCards(c).length};let n=a.filter(x=>effDue(x.id)===d).length;if(p.E&&d<p.E){const k=Math.min(nw,p.quota);nw-=k;n+=k}return{d,n}})}
/* Diagram types. network: boxes in rows with links; dir = one-way arrows, plain = no heads, an id "=Text" is a fixed box, "" an empty place.
   tree: root, groups of rows. chain: groups with an arrow from one to the next. steps: numbered rows. table: one row per card. formula: cards and signs. matrix, compare. */
const isCard=x=>!!x&&!"=×>".includes(x[0]);
const WIDE=new Set(["tree","chain","steps","table","formula"]);
const slotsOf=m=>{const d=m.diagram;return!d?[]:d.groups?d.groups.flatMap(g=>g.items):d.type==="table"?d.rows.map(r=>r.id):d.type==="formula"?d.items.filter(isCard):d.type==="network"?d.rows.flat().filter(isCard):d.type==="matrix"?[...d.cells.flat(),d.center].filter(Boolean):[...d.cols.map(c=>c.head),...d.rows.flatMap(r=>r.cards||[]),...d.last.cells.flatMap(c=>c.rows.flat())]};
const LEVELS=["Xem","Nối","Điền","Tự nhớ","Áp dụng"];
const levels=c=>{const a=ofCourse(c),n=k=>a.filter(x=>rec(x.id)[k]===true).length;return[a.filter(x=>recs["model:"+x.model]?.seen).length,n("m"),n("f"),n("k"),c.open.filter(x=>orec(x.id).ok).length].map((v,i)=>[LEVELS[i],v,i<4?a.length:c.open.length])};

/* ---------- shared bits ---------- */
// Sources stay in the content files (src fields) for checking the theory; the app does not show them.
const aiMark=src=>src==="AI"?' <span class="pill ai">AI thêm</span>':"";
const aiPill=t=>t?`<span class="pill ai">AI thêm: ${esc(t)}</span>`:"";
const kindName={component:"Thành phần",purpose:"Dùng để làm gì",confuse:"Dễ nhầm",trap:"Bẫy MCQ",case:"Case study"};
const cardTools=id=>`<button class="icon" data-act="edit" data-id="${esc(id)}" aria-label="Sửa thẻ">${ico("edit")}</button><button class="icon" data-act="del" data-id="${esc(id)}" aria-label="Xóa thẻ">${ico("del")}</button>`;
const MARK={ok:["Đã thuộc",'<path d="M7 12.500l3.500 3.500L17 9"/>'],bad:["Sai gần đây",'<path d="M12 7v6M12 16.800v.1"/>'],none:["Chưa thuộc",""]};
const mark=k=>`<span class="mark ${k}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${MARK[k][1]}</svg><span class="sr">${MARK[k][0]}</span></span>`;
const waves='<svg class="waves" viewBox="0 0 300 220" preserveAspectRatio="xMidYMid slice" aria-hidden="true">'+[...Array(15)].map((_,i)=>`<path d="M${-40+i*9} 230C${40+i*13} ${120-i*3} ${95+i*12} ${215-i*9} ${150+i*11} ${95-i*4}S${260+i*9} ${60-i*7} ${330+i*5} ${-20+i*3}" fill="none" stroke="var(--wave)" stroke-width="1.300" opacity="${.14+i*.035}"/>`).join("")+"</svg>";
const vday=(s,y)=>{const d=parse(s);return`${d.getDate()} tháng ${d.getMonth()+1}${y||d.getFullYear()!==new Date().getFullYear()&&Math.abs(diff(today(),s))>200?", "+d.getFullYear():""}`};
const leftTxt=n=>n<0?"đã thi":n===0?"hôm nay":n===1?"ngày mai":`còn ${n} ngày`;
const mono=s=>esc((s.match(/[\p{L}\d]+/gu)||["?"]).map(x=>x[0]).join("").slice(0,2).toUpperCase());
const meter=(a,b,cls="")=>`<div class="meter ${cls}" aria-hidden="true"><i style="width:${b?a/b*100:0}%"></i></div>`;
const seg=(name,items,cur,label)=>`<div class="seg" role="group" aria-label="${esc(label)}">${items.map(([id,n,href])=>href?`<a href="#${esc(href)}" ${id===cur?'aria-current="true"':""}>${esc(n)}</a>`:`<button data-act="${name}" data-id="${esc(id)}" aria-pressed="${id===cur}">${esc(n)}</button>`).join("")}</div>`;
const actsHtml=()=>`<button class="round pal" data-act="theme"></button><div class="save"><span class="round"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 18.500a4.500 4.500 0 0 1-.6-8.960 6 6 0 0 1 11.500 1.500A3.800 3.800 0 0 1 17.500 18.500z"/></svg><i></i></span><span class="who"><b></b><small></small></span></div>`;

/* ---------- diagrams ---------- */
let obs=null;
// fill = {mask:Set, put:{slot:card}, cur, res:{slot:{ok,shown,given}}}
function nodeHtml(id,fill,extra="",still){
  if(!id)return"<span></span>";if(id[0]==="=")return`<div class="node stat" data-slot="${esc(id)}"><span>${esc(id.slice(1))}</span></div>`;
  const c=card(id),g=c.group||"",A=`class="node ${g} ${extra}`;
  if(fill?.mask.has(id)){const r=fill.res?.[id];
    if(r)return`<div ${A} ${r.ok?"good":"wrong"}" data-slot="${esc(id)}">${r.given&&!r.ok?`<s>${esc(card(r.given).front)}</s>`:""}<span>${esc(c.front)}</span></div>`;
    const v=fill.put[id];return`<button ${A} blank ${fill.cur===id?"cur":""} ${v?"set":""}" data-act="slot" data-slot="${esc(id)}" aria-label="${v?esc(card(v).front):"Ô trống"}">${v?esc(card(v).front):"?"}</button>`}
  return`<${fill||still?"div":`button data-act="node"`} ${A}" data-slot="${esc(id)}"><span class="e">${esc(c.icon||"")}</span><span>${esc(c.front)}</span></${fill||still?"div":"button"}>`;
}
// what stands beside a box: its meaning; in the exercise the name itself is left out of it
function meaning(id,fill){const c=card(id),rx=c.front.replace(/\s*\(.*?\)/g,"").replace(/[.*+?^${}()|[\]\\]/g,"\\$&");
  return fill?`<p class="mean">${esc(fill.mask.has(id)?c.back.replace(new RegExp(rx,"gi"),"…"):c.back)}</p>`:`<p class="mean">${c.keyword?`<b>${esc(c.keyword)}</b>`:""}${esc(c.back)}${aiMark(c.aiBack?"AI":"")}${c.examples?`<small>Example: ${esc(c.examples)}</small>`:""}</p>`}
function rowsOf(d,fill){
  const it=(id,no)=>`<div class="it">${no?`<span class="num" data-slot="n${no}">${no}</span>`:""}${nodeHtml(id,fill,"",true)}${meaning(id,fill)}</div>`;let k=0;
  if(d.type==="tree")return`<div class="tre ${d.groups.some(g=>g.name)?"":"one"}"><div class="croot" data-slot="root">${esc(d.root)}</div><div class="gs">${d.groups.map((g,i)=>`<div class="g">${g.name?`<div class="gh" data-slot="g${i}">${esc(g.name)}</div>`:""}<div class="its">${g.items.map(x=>it(x)).join("")}</div></div>`).join("")}</div></div>`;
  if(d.type==="chain")return`<div class="chn" style="--n:${d.groups.length}">${d.groups.map((g,i)=>`<div class="g" data-slot="g${i}"><h3>${esc(g.name)}</h3><div class="its">${g.items.map(x=>it(x)).join("")}</div></div>`).join("")}</div>`;
  if(d.type==="steps")return`<div class="stp">${d.groups.map(g=>`<div class="g ${g.name?"phs":""}">${g.name?`<h3>${esc(g.name)}</h3>`:""}<div class="its">${g.items.map(x=>it(x,++k)).join("")}</div></div>`).join("")}</div>`;
  if(d.type==="formula")return`<div class="frm">${d.items.map(x=>isCard(x)?it(x):`<span class="op">${esc(x)}</span>`).join("")}</div>`;
  return`<div class="tab" style="--n:${d.cols.length}"><div class="tr th"><span></span>${d.cols.map(c=>`<span>${esc(c)}</span>`).join("")}</div>${d.rows.map(r=>`<div class="tr">${nodeHtml(r.id,fill,"",true)}${r.cells.map((t,i)=>`<div class="td"><small>${esc(d.cols[i])}</small>${esc(t)}</div>`).join("")}</div>`).join("")}</div>`}
function diagram(m,fill){
  const d=m.diagram,n=(id,x)=>nodeHtml(id,fill,x),net=h=>`<div class="dia ${d.type}" data-net="${esc(m.id)}"><svg aria-hidden="true"></svg>${h}</div>`;
  if(WIDE.has(d.type))return net(rowsOf(d,fill));
  if(d.type==="network"){const row=r=>`<div class="r" style="--n:${r.length}">${r.map(x=>n(x)).join("")}</div>`,B=d.bands||[];
    return net(`<div class="net ${d.bands?"":"nb"}">${d.rows.map((r,i)=>{const b=B.find(b=>i>=b.from&&i<=b.to);return!b?row(r):i>b.from?"":`<div class="band ${esc(b.name)}"><span>${esc(b.name)}</span>${d.rows.slice(b.from,b.to+1).map(row).join("")}</div>`}).join("")}</div>`)}
  if(d.type==="matrix")return`<div class="matrix"><span></span>${d.cols.map(c=>`<span class="ax c">${esc(c)}</span>`).join("")}${d.rows.map((r,i)=>`${i===1&&d.center?`<span></span>${n(d.center,"mid")}`:""}<span class="ax">${esc(r)}</span>${d.cells[i].map(x=>n(x)).join("")}`).join("")}</div>`;
  const lab=t=>`<span class="cl">${esc(t)}</span>`;
  return net(`<div class="croot" data-slot="root">${esc(d.root)}</div><div class="cgrid"><span class="cl"></span>${d.cols.map(c=>n(c.head,"chd")).join("")}${d.rows.map(r=>lab(r.name)+d.cols.map((c,i)=>r.cards?`<div class="cw">${n(r.cards[i],c.tone)}</div>`:`<div class="cw"><div class="cc ${c.tone}">${esc(r.cells[i])}</div></div>`).join("")).join("")}<span class="cl last">${esc(d.last.name)}</span>${d.cols.map((c,i)=>`<div class="cw cp"><div class="cc ${c.tone}"><b class="cph">${esc(d.last.name)}, ${esc(c.tone.toLowerCase())}</b>${d.last.cells[i].rows.map(r=>`<div class="cr">${r.map(x=>n(x)).join("")}</div>`).join("")}${d.last.cells[i].note?`<p>${esc(d.last.cells[i].note)}</p>`:""}</div></div>`).join("")}</div>`);
}
/* Every line is straight. to and from are the sizes of the arrow heads at the two ends. */
function arrow(P,to,from=0,o={}){
  const w=o.w||2,col=o.col||"var(--g1)",head=(x,y,fx,fy,s)=>{const l=Math.hypot(x-fx,y-fy)||1,u=(x-fx)/l,v=(y-fy)/l;return`<polygon points="${x},${y} ${x-u*s-v*s*.48},${y-v*s+u*s*.48} ${x-u*s+v*s*.48},${y-v*s-u*s*.48}" fill="${col}"/>`};
  const Q=P.map(p=>[...p]),n=Q.length-1,back=(i,j,s)=>{if(!s)return;const l=Math.hypot(Q[i][0]-Q[j][0],Q[i][1]-Q[j][1])||1,k=Math.min(1,s*.8/l);Q[i]=[Q[i][0]+(Q[j][0]-Q[i][0])*k,Q[i][1]+(Q[j][1]-Q[i][1])*k]};
  back(n,n-1,to);back(0,1,from);
  return`<g opacity="${o.op??1}"><polyline points="${Q.map(p=>p.map(v=>v.toFixed(1)).join()).join(" ")}" fill="none" stroke="${col}" stroke-width="${w}" ${o.dash?'stroke-dasharray="6 5"':""}/>${to?head(...P[n],...P[n-1],to):""}${from?head(...P[0],...P[1],from):""}</g>`}
// from edge to edge along the line between two box centers, dx and dy move the line sideways
function between(A,B,dx=0,dy=0,gap=2){const a=[A.x+dx,A.y+dy],b=[B.x+dx,B.y+dy],u=b[0]-a[0],v=b[1]-a[1],
  out=(R,p,u,v)=>{const tx=u>0?(R.r-p[0])/u:u<0?(R.l-p[0])/u:9,ty=v>0?(R.b-p[1])/v:v<0?(R.t-p[1])/v:9,l=Math.hypot(u,v)||1,t=Math.min(tx,ty)+gap/l;return[p[0]+u*t,p[1]+v*t]};
  return[out(A,a,u,v),out(B,b,-u,-v)]}
// root to group to row. Beside each other: one straight line each. Under each other: down along the left side, then across.
function wideWires(d,el,R){let out="";const L={w:1.8,col:"var(--link)"},to=(A,B)=>{out+=B.l<A.r?arrow([[A.l+12,A.b],[A.l+12,B.y],[B.l,B.y]],0,0,L):arrow([[A.r,A.y],[B.l,B.y]],0,0,L)};
  if(d.type==="tree")d.groups.forEach((g,i)=>{let A=R("root");if(g.name){const H=R("g"+i);to(A,H);A=H}for(const x of g.items)to(A,R(x))});
  if(d.type==="chain")for(let i=1;i<d.groups.length;i++){const A=R("g"+(i-1)),B=R("g"+i);out+=B.t>=A.b?arrow([[A.x,A.b+3],[A.x,B.t-3]],11,0,{w:2.2}):arrow([[A.r+3,A.y],[B.l-3,A.y]],11,0,{w:2.2})}
  if(d.type==="steps"){const n=d.groups.flatMap(g=>g.items).length;for(let i=1;i<n;i++){const A=R("n"+i),B=R("n"+(i+1));out+=arrow([[A.x,A.b+3],[A.x,B.t-3]],10,0,{w:2.2})}}
  return out}
const rectIn=el=>{const o=el.getBoundingClientRect();return n=>{const r=n.getBoundingClientRect();return{l:r.left-o.left,r:r.right-o.left,t:r.top-o.top,b:r.bottom-o.top,x:(r.left+r.right)/2-o.left,y:(r.top+r.bottom)/2-o.top,w:r.width,h:r.height}}};
function wires(sel){
  for(const el of $$("[data-net]")){
    const d=modelById[el.dataset.net].diagram,rc=rectIn(el),R=id=>rc($(`[data-slot="${CSS.escape(id)}"]`,el)),on=sel||null,W=el.clientWidth;let out="";
    if(WIDE.has(d.type)){$(":scope>svg",el).innerHTML=wideWires(d,el,R);continue}
    const same=(l,m)=>l[0]===m[0]&&l[1]===m[1],draw=(l,extra)=>{let[a,b]=l;const hit=on&&l.includes(on);if(extra&&!hit)return;let A=R(a),B=R(b);if(d.dir||d.plain){out+=arrow(between(A,B),d.dir?9:0,0,{op:on?(hit?1:.1):1,w:hit?2.6:1.8,...(d.plain?{col:hit?"var(--g1)":"var(--link)"}:{})});return}if(A.y>B.y+8)[A,B]=[B,A];
      const row=Math.abs(A.y-B.y)<8,strong=!row||d.type==="compare"||(d.strong||[]).some(m=>same(m,l)),near=row&&Math.max(A.l,B.l)-Math.min(A.r,B.r)<30,s=near?8:10;
      const dx=extra&&Math.abs(A.x-B.x)<8?-A.w*.36:0,dy=extra&&row?A.h*.3:0;
      out+=arrow(between(A,B,dx,dy,near?1:2),strong?s:6,d.type==="compare"?0:near&&strong?0:6,{op:on?(hit?1:.1):1,w:hit?2.6:1.8})};
    for(const l of d.links)draw(l);for(const l of d.extra||[])draw(l,true);
    if(d.root){const A=R("root");for(const c of d.cols){const B=R(c.head);out+=arrow([[A.x+(B.x-A.x)*.5,A.b+2],[B.x,B.t-2]],10,0,{op:on?.1:1})}}
    if(d.feedback){const A=R(d.feedback[0]),B=R(d.feedback[1]),x=W-3,hit=on&&d.feedback.includes(on);out+=arrow([[A.r+2,A.y],[x,A.y],[x,B.y],[B.r+2,B.y]],8,8,{dash:1,col:"var(--g2)",op:on&&!hit?.12:1})}
    $(":scope>svg",el).innerHTML=out;
    const near=new Set([on]);if(on)for(const l of allLinks(d))if(l.includes(on))l.forEach(x=>near.add(x));
    el.classList.toggle("sel",!!on);for(const n of $$(".node",el)){n.classList.toggle("on",near.has(n.dataset.slot));n.classList.toggle("pick",n.dataset.slot===on)}
  }
  for(const el of $$("[data-map]")){const M=courseById[el.dataset.map].map,rc=rectIn(el),box=id=>rc($(`[data-box="${CSS.escape(id)}"]`,el));let out="";
    for(const n of $$("[data-of]",el)){const N=rc(n),B=box(n.dataset.of),o={w:1.6,col:"var(--link)"};out+=N.t>=B.b?arrow([[Math.max(B.l+14,Math.min(B.r-14,N.x)),B.b],[Math.max(B.l+14,Math.min(B.r-14,N.x)),N.t]],0,0,o):arrow([[N.x<B.x?N.r:N.l,B.y],[N.x<B.x?B.l:B.r,B.y]],0,0,o)}
    const under=$("[data-of]",el),stack=under&&rc(under).t>=box(under.dataset.of).b;
    for(const[a,b,dash]of M.links){const A=box(a),B=box(b),y=A.b+2,z=B.t-2,off=B.x-A.x;let P;
      if(Math.abs(off)<4)P=[[A.x,y],[B.x,z]];
      else if(A.w>B.w)P=stack?[[A.x,y],[A.x,z-14],[B.x,z]]:[[A.x+off*.7,y],[B.x,z]];
      else P=stack?[[off>0?A.r-14:A.l+14,y],[B.x,y+14],[B.x,z]]:[[A.x,y],[B.x-off*.7,z]];
      out+=arrow(P,11,0,{w:2.2,dash})}
    $(":scope>svg",el).innerHTML=out}
}
const allLinks=d=>[...d.links||[],...d.extra||[],...(d.feedback?[d.feedback]:[])];
let picked=null;
const diaCard=m=>{const d=m.diagram,x=!!d.feedback;if(WIDE.has(d.type))return`<div class="dgrid wide"><div class="dcard">${diagram(m)}${d.caption?`<p class="cap">${esc(d.caption)}</p>`:""}</div>${m.componentsNote&&d.type!=="table"?`<p class="cap">${esc(m.componentsNote)}</p>`:""}${d.type!=="table"?`<p>${aiPill("chữ xanh, icon")}</p>`:""}</div>`;return`<div class="dgrid ${d.type}"><div class="dcard">${diagram(m)}</div><div class="dside"><div class="nodeinfo" id="nodeinfo" aria-live="polite">${nodeHint(m)}</div>${d.read?`<div class="soft"><h3>${esc(d.read.title)}</h3><ol class="rd">${d.read.steps.map(s=>`<li>${esc(s)}</li>`).join("")}</ol></div>`:""}${d.caption?`<p class="cap">${esc(d.caption)}${x?` Đầu mũi tên lớn là chiều mạnh hơn, nét đứt là feedback loop.${d.extra?` Sơ đồ hiện ${d.links.length} liên kết chính, ${d.extra.length} liên kết còn lại hiện khi bấm vào ô liên quan.`:""}`:""}</p>`:""}</div></div>`};
const nodeHint=m=>`<p class="muted">Bấm vào một ô để xem ${m.diagram.type==="network"?"nghĩa và các ô nối với nó":"nghĩa của ô đó"}.</p>`;

/* ---------- views ---------- */
let q="",play=null,pick="all",calM=null,calNow=null,calOpen=false;const openDet=new Set(["case","confuse"]);
let route={v:"overview"};
const doneOf=a=>a.filter(x=>known(x.id)).length;

/* overview: today, progress per course, exams of all courses */
function overview(){
  const due=dueCards(),n=Math.min(12,due.length),per=courses.map(c=>{const x=dueOf(c);return{c,x,p:plan(c)}}),some=per.filter(y=>y.x.old.length+y.x.nw.length);
  const parts=x=>[x.old.length&&`${x.old.length} thẻ ôn lại`,x.nw.length&&`${x.nw.length} thẻ mới`].filter(Boolean).join(", ");
  const plans=per.filter(y=>y.p.E&&y.p.fresh).map(y=>`<li><b>${esc(y.c.name)}</b>: mỗi ngày ${y.p.quota} thẻ mới, học hết trước ngày ${vday(addDays(y.p.until,1))}. Thi ${vday(y.p.E)}, ${leftTxt(y.p.left)}.</li>`),none=per.filter(y=>!y.p.E);
  return`<div class="head"><div><h1>Tổng quan</h1><p>${new Date().toLocaleDateString("vi-VN",{weekday:"long",day:"numeric",month:"long"})}</p></div><div class="acts ph">${actsHtml()}</div></div>
  <section class="hero">${waves}<div><h2>${due.length?`Hôm nay có ${due.length} thẻ cần ôn`:"Hôm nay đã ôn xong"}</h2>${some.length?`<p>${some.map(y=>(courses.length>1?esc(y.c.name)+": ":"")+parts(y.x)).join(". ")}</p>`:"<p>Thẻ tiếp theo sẽ hiện ở đây đúng ngày cần ôn.</p>"}${plans.length?`<ul class="planl" aria-label="Lịch ôn theo ngày thi">${plans.join("")}</ul>`:""}${none.length?`<p class="planl">Thêm ngày thi ${courses.length>1?"của "+none.map(y=>esc(y.c.name)).join(", ")+" ":""}ở Lịch thi, app sẽ chia thẻ mới đều cho từng ngày.</p>`:""}</div>${due.length?`<button class="btn light" data-act="start-due">${ico("play")}${due.length>n?`Ôn lượt ${n} thẻ`:"Bắt đầu ôn"}</button>`:""}</section>
  <div class="two"><section class="card">${progressPick()}</section><section class="card cal ${calOpen?"open":""}">${calendar()}</section></div>`;
}
function courseRow(c){const a=ofCourse(c),k=doneOf(a),p=plan(c),n=dueCards(c).length;
  return`<li><h3>${esc(c.name)}</h3><a class="btn alt sm" href="#${esc(c.id)}" aria-label="Mở môn ${esc(c.name)}">Mở môn</a>${meter(k,a.length)}<p class="muted small">Thuộc ${k} trên ${a.length} thẻ, ${n?n+" thẻ cần ôn hôm nay":"hôm nay đã ôn xong"}<br>${p.E?`Thi ${vday(p.E)}, ${leftTxt(p.left)}`:"Chưa có ngày thi"}</p></li>`}
function progressPick(){
  const c=courseById[pick]||(courses.length===1?courses[0]:null),wk=c&&weakest(c),n=c&&ofCourse(c).length;
  return`<h2>Tiến độ theo môn</h2>${courses.length>1?seg("pickc",[["all","Tất cả"],...courses.map(x=>[x.id,x.short||x.name])],c?c.id:"all","Chọn môn muốn xem"):""}<ul class="crow">${(c?[c]:courses).map(courseRow).join("")}</ul>${c?`<div class="lv">${levels(c).map(([name,v,n])=>`<div class="${name==="Tự nhớ"?"key5":""}"><span>${name}</span>${meter(v,n)}<b>${v}</b></div>`).join("")}</div><p class="muted small">Số thẻ đã qua từng cấp, riêng Áp dụng tính theo open question. Qua cấp Tự nhớ mới tính là thuộc.</p>${wk.length?`<div class="soft"><h3>Yếu nhất</h3><p>${wk.map(x=>esc(x.c.front)).join(", ")}</p></div>`:""}`:""}`}
const eName=e=>courseById[e.c]?.name||e.name||"Lịch thi",eShort=e=>courseById[e.c]?.short||eName(e);
function calendar(){
  const d0=today(),ex=exams(),next=ex.filter(e=>e.date>=d0),m=calNow=calM||(next[0]?.date||d0).slice(0,7),[y,mm]=m.split("-").map(Number),off=(new Date(y,mm-1,1).getDay()+6)%7,len=new Date(y,mm,0).getDate();
  const cell=i=>{const d=`${m}-${String(i).padStart(2,"0")}`,on=ex.filter(e=>e.date===d);return`<button data-act="day" data-id="${d}" class="${on.length?"has":""} ${d===d0?"now":""} ${d<d0?"old":""}" aria-label="${vday(d,1)}${on.length?", thi "+on.map(e=>esc(eName(e))).join(", "):", thêm lịch thi"}"><span>${i}</span>${on.length?`<small>${on.length>1?on.length+" môn":esc(eShort(on[0]))}</small>`:""}</button>`};
  const row=e=>`<li><span class="dt"><b>${parse(e.date).getDate()}</b>thg ${parse(e.date).getMonth()+1}</span><div><h3>${esc(eName(e))}</h3><p class="muted small">${[leftTxt(diff(d0,e.date)),e.time&&esc(e.time),e.room&&"phòng "+esc(e.room)].filter(Boolean).join(", ")}</p></div>${/^https?:/.test(e.url||"")?`<a class="icon" href="${esc(e.url)}" target="_blank" rel="noopener noreferrer" aria-label="Mở link lịch thi ${esc(eName(e))}">${ico("link")}</a>`:""}<button class="icon" data-act="exam" data-id="${esc(e.id)}" aria-label="Sửa lịch thi ${esc(eName(e))}">${ico("edit")}</button></li>`;
  return`<div class="calh"><h2>Lịch thi</h2><div class="mon"><button class="icon" data-act="month" data-id="-1" aria-label="Tháng trước">${ico("left")}</button><b>Tháng ${mm}, ${y}</b><button class="icon" data-act="month" data-id="1" aria-label="Tháng sau">${ico("right")}</button></div></div>
  <div class="grid">${["T2","T3","T4","T5","T6","T7","CN"].map(x=>`<span aria-hidden="true">${x}</span>`).join("")}${"<i></i>".repeat(off)}${[...Array(len)].map((_,i)=>cell(i+1)).join("")}</div>
  ${next.length?`<ul class="exl">${next.slice(0,6).map(row).join("")}</ul>`:'<p class="muted noex">Chưa có lịch thi nào.</p>'}
  <button class="btn alt sm phb" data-act="calopen" aria-expanded="${calOpen}">${ico("cal")}${calOpen?"Ẩn tháng":"Xem cả tháng"}</button>
  <form class="soft quick" id="quick"><label for="xurl">Thêm lịch thi nhanh</label><div class="row"><input id="xurl" inputmode="url" placeholder="Dán link lịch thi" autocomplete="off"><button class="btn">Thêm</button></div><p class="msg bad" id="xmsg" role="alert"></p><label class="filebtn">${ico("file")}Hoặc chọn file lịch (.ics)<input type="file" id="xfile" accept=".ics,text/calendar"></label></form>`;
}

/* course page = the map of the course (layer 1); a box (layer 2) and a theory (layer 3) open their own page */
const crumbs=(...a)=>`<nav class="crumbs" aria-label="Đang ở đâu">${a.map(([t,h],i)=>`<span>${i?'<i aria-hidden="true">/</i>':""}${h?`<a href="#${esc(h)}">${i?"":ico("left")}${esc(t)}</a>`:`<span aria-current="page">${esc(t)}</span>`}</span>`).join("")}</nav>`;
const boxThs=b=>b.groups.flatMap(g=>g.theories);
// A case study of a whole box is a model of kind "case" (items, no diagram). It is shown on the page of its box, not as a theory.
const isCase=t=>modelById[t.id]?.kind==="case",caseOf=b=>{const t=boxThs(b).find(isCase);return t&&modelById[t.id]};
const state=t=>{const m=modelById[t.id];if(!m)return"Chưa có nội dung";const a=ofModel(m.id);return`Thuộc ${doneOf(a)} trên ${a.length} thẻ`};
function coursePage(c){const p=plan(c),a=ofCourse(c),n=dueCards(c).length;
  return`<header class="card chead"><div><h1>${esc(c.name)}</h1><p class="muted">${p.E?`Thi ${vday(p.E)}, ${leftTxt(p.left)}. `:""}Đã thuộc ${doneOf(a)} trên ${a.length} thẻ.</p></div><div class="cbtn"><a class="btn alt" href="#${esc(c.id)}/progress">Tiến độ</a><a class="btn alt" href="#${esc(c.id)}/practice">Luyện tập</a>${n?`<button class="btn" data-act="course-due" data-id="${esc(c.id)}">${ico("play")}Ôn ${n} thẻ hôm nay</button>`:'<span class="pill">Hôm nay đã ôn xong</span>'}</div></header>
  <section class="card theory"><label class="search" for="q">${ico("find")}<input id="q" type="search" placeholder="Tìm theory, keyword" aria-label="Tìm trong môn này" autocomplete="off" value="${esc(q)}"></label><div id="mapbody" class="mapbody">${mapBody(c)}</div></section>`}
function mapBody(c){
  if(norm(q))return results(c);
  const M=c.map,by=Object.fromEntries(c.boxes.map(b=>[b.id,b])),above=c.boxes.filter(b=>b.place==="above"),rest=c.boxes.filter(b=>b.place==="outside");
  const bx=id=>`<a class="cbox" data-box="${esc(id)}" href="#${esc(c.id+"/"+id)}">${esc(by[id].name)}</a>`,nt=(b,n,s)=>n?`<a class="cnote ${s}" data-of="${esc(b.id)}" href="#${esc(c.id+"/"+b.id)}"><b>${esc(n.name)}</b><small>${esc(n.text)}</small></a>`:"";
  return`${above.map(b=>`<div class="frame"><h2>${esc(b.name)}</h2><div>${boxThs(b).map(t=>`<a href="#${esc(t.id)}">${esc(t.name)}${ico("right")}</a>`).join("")}</div></div>`).join("")}
  ${M?`<div><h2 class="mt">${esc(M.title)}</h2><p class="muted">${esc(M.note)}</p></div><div class="cm" data-map="${esc(c.id)}"><svg aria-hidden="true"></svg>${M.rows.map(r=>{const B=r.map(id=>by[id]);return`<div class="cmr">${r.length>1?nt(B[0],B[0].notes?.[0],"l"):nt(B[0],B[0].notes?.[0],"l")}<div class="mid">${r.map(bx).join("")}</div>${r.length>1?nt(B[1],B[1].notes?.[0],"r"):nt(B[0],B[0].notes?.[1],"r")}</div>`}).join("")}</div>`:""}
  ${rest.length?`<div class="outside">${M?'<p class="muted">Phần nằm ngoài chuỗi này</p>':""}${rest.map(b=>`<a href="#${esc(c.id+"/"+b.id)}">${esc(b.name)}</a>`).join("")}</div>`:""}`}
function results(c){const k=norm(q),has=(...a)=>norm(a.join(" ")).includes(k),out=[];
  for(const b of c.boxes){if(b.place!=="above"&&has(b.name))out.push([b.name,c.id+"/"+b.id,"Ô trên trang môn học"]);
    for(const t of boxThs(b)){const m=modelById[t.id];if(has(t.name,t.group,...(t.parts||[]),...(m?ofModel(m.id).map(x=>x.front+" "+(x.keyword||"")):[])))out.push([t.name,isCase(t)&&b.place!=="above"?c.id+"/"+b.id:t.id,b.name+(m?"":", chưa có nội dung")])}
    for(const x of b.terms||[])if(has(x.term))out.push([x.term,c.id+"/"+b.id,"Definition trong "+b.name])}
  return out.length?`<ul class="res">${out.map(([n,h,s])=>`<li><a href="#${esc(h)}"><b>${esc(n)}</b><small>${esc(s)}</small></a></li>`).join("")}</ul>`:'<p class="muted">Không tìm thấy. Thử một từ khác.</p>'}
const termList=a=>`<dl class="terms">${a.map(x=>`<div><dt>${esc(x.term)}</dt><dd>${esc(x.def)}</dd></div>`).join("")}</dl>`;
function boxPage(c,b){const cs=caseOf(b),gs=b.groups.filter(g=>!g.theories.some(isCase)),ths=gs.flatMap(g=>g.theories);
  return`${crumbs([c.name,c.id],[b.name])}<section class="card theory"><div><h1>${esc(b.name)}</h1>${b.lead?`<p class="lead">${esc(b.lead)}</p>`:""}</div>${b.notes?`<div class="bnotes">${b.notes.map(n=>`<div class="soft"><h3>${esc(n.name)}</h3><p>${esc(n.text)}</p></div>`).join("")}</div>`:""}${b.terms?`<div class="dets">${det("terms",`Definitions (${b.terms.length})`,termList(b.terms))}</div>`:""}</section>
  <section class="card theory"><h2>Theory trong mục này</h2>${ths.length?`<div class="tgs">${gs.map(g=>`<div class="tg" style="--k:${g.name?Math.min(3,g.theories.length):3}">${g.name?`<h3>${esc(g.name)}</h3>`:""}<ul>${g.theories.map(t=>`<li><a href="#${esc(t.id)}" class="${modelById[t.id]?"":"no0"}"><b>${esc(t.name)}</b><small>${state(t)}</small></a></li>`).join("")}</ul></div>`).join("")}</div>`:'<p class="muted">Ô này không có theory riêng.</p>'}</section>${cs?`<section class="card theory">${caseView(cs,"h2")}</section>`:""}`}
function theoryPage(c,t){const b=t.box,m=modelById[t.id],sib=boxThs(b).filter(x=>b.place==="above"||!isCase(x)),above=b.place==="above";
  return`${above?crumbs([c.name,c.id],[t.name]):crumbs([c.name,c.id],[b.name,c.id+"/"+b.id],[t.name])}<section class="card theory">${sib.length>1?`<nav class="ttabs" aria-label="Theory trong ${esc(b.name)}">${sib.map(x=>`<a href="#${esc(x.id)}" ${x===t?'aria-current="page"':""} class="${modelById[x.id]?"":"no0"}">${esc(x.name)}</a>`).join("")}</nav>`:""}${m?.kind==="case"?caseView(m,"h1"):m?modelView(m):`<div class="mh"><div><h1>${esc(t.name)}</h1></div><span class="pill off">Chưa có nội dung</span></div><div class="soft parts"><h3>Các phần của theory này</h3><ul>${t.parts.map(x=>`<li>${esc(x)}</li>`).join("")}</ul></div>`}</section>`}
const caseTag='<span class="pill">Case study</span>',outMark=x=>x?' <span class="pill ai">Ngoài report</span>':"";
const pointList=a=>`<dl class="cpts">${a.map(x=>`<div><dt>${esc(x.label)}${outMark(x.out)}</dt><dd>${esc(x.text)}</dd></div>`).join("")}</dl>`;
const stepList=a=>`<ol class="case">${a.map((s,i)=>`<li><b>${i+1}</b><div><h3>${esc(s.step||s.label)}${outMark(s.out)}</h3><p>${esc(s.text)}${aiMark(s.ai?"AI":s.src)}</p></div></li>`).join("")}</ol>`;
const quote=t=>`<div class="quote"><h3>Mẫu câu để bắt chước</h3><p>${esc(t)}</p><p style="margin-top:8px"><span class="pill ai">AI thêm</span></p></div>`;
const askLine=q=>`<p class="lead">${esc(q)}</p><p style="margin:8px 0 14px">${aiPill("câu hỏi")}</p>`;
function caseStudy(s){const two=s.steps.length&&s.points.length;
  return det("case",`<span>${esc(s.title)}</span>`,`<div class="cstudy ${two?"two2":""}">${s.steps.length?`<div>${s.question?askLine(s.question):""}<h3 class="ch">Bài mẫu${outMark(s.out)}</h3>${stepList(s.steps)}${s.template?quote(s.template):""}</div>`:""}${s.points.length?`<div class="soft"><h3 class="ch">Chi tiết trong report</h3>${pointList(s.points)}</div>`:""}</div>`).replace("</span><svg",`</span>${caseTag}<svg`)}
function caseView(m,h){return`<div class="mh"><div>${h==="h1"?`<h1>${esc(m.name)}</h1>`:`<h2 class="ch">${esc(m.name.replace("Case study: ",""))} ${caseTag}</h2>`}</div><button class="btn alt" data-act="practice-model" data-id="${esc(m.id)}">Luyện mục này</button></div>
  <div class="cgrid">${m.items.map(x=>`<div class="soft"><h3 class="ch"><span class="emo" aria-hidden="true">${esc(x.icon)}</span>${esc(x.name)}</h3>${pointList(x.points)}</div>`).join("")}</div>${ofModel(m.id).length||cards.some(c=>c.model===m.id)?`<div class="dets">${cardsDet(m)}</div>`:""}`}
function cardsDet(m){const cs=ofModel(m.id),dead=cards.filter(c=>c.model===m.id&&gone(c.id));
  return det("cards",`Thẻ của mục này (${cs.length})`,`<div class="cards" id="cards">${m.kind==="case"?`<p>${aiPill("câu hỏi trên thẻ, icon")}</p>`:""}<ul>${cs.map(c=>`<li><div><h3>${esc(c.front)}</h3><p>${esc(c.back)}</p><span class="small muted">${isNew(c.id)?"Thẻ mới":isDue(c.id)?"Cần ôn hôm nay":"Ôn lại "+vday(effDue(c.id))}${c.edited?", bạn đã sửa":""}</span></div>${cardTools(c.id)}</li>`).join("")}</ul>${dead.length?`<p style="margin-top:14px"><button class="btn alt" data-act="restore" data-id="${esc(m.id)}">Khôi phục ${dead.length} thẻ đã xóa</button></p>`:""}</div>`)}
const det=(k,t,html)=>`<details data-k="${k}" ${openDet.has(k)?"open":""}><summary>${t}${ico("down")}</summary><div>${html}</div></details>`;
function modelView(m){
  const comps=cards.filter(c=>c.model===m.id&&c.kind==="component").map(c=>card(c.id)),ex=m.example;
  const pts=(a,i,cls)=>`<ul class="points ${cls}">${a.map(x=>`<li><span class="emo">${ico(i)}</span><p>${esc(x.text)}${m.useAi?"":aiMark(x.src)}</p></li>`).join("")}</ul>`;
  return`<div class="mh"><div><h1>${esc(m.name)}</h1><p class="lead">${esc(m.purpose.text)}</p></div><button class="btn alt" data-act="practice-model" data-id="${esc(m.id)}">Luyện mục này</button></div>
  ${diaCard(m)}<div class="dets">
  ${m.caseStudy?caseStudy(m.caseStudy):""}
  ${det("confuse","Dễ nhầm với",`<div class="notes">${m.confuse.map(x=>`<div><h3>${esc(x.name)}</h3><p>${esc(x.diff)}${aiMark(x.src)}</p></div>`).join("")}<div class="trap"><h3>Bẫy MCQ</h3>${m.trap.q?`<p><b>${esc(m.trap.q)}</b></p>`:""}<p>${esc(m.trap.text)}</p></div></div>`)}
  ${m.terms?det("terms",`Definitions (${m.terms.length})`,termList(m.terms)):""}
  ${WIDE.has(m.diagram.type)&&m.diagram.type!=="table"?"":det("comps",`Tất cả thành phần (${comps.length})`,`<ul class="comps">${comps.map(c=>`<li><span class="emo">${esc(c.icon)}</span><div><h3>${esc(c.front)}</h3><span class="kw">${esc(c.keyword)}</span>${c.group?` <span class="small muted">${esc(c.group)}</span>`:""}<p>${esc(c.back)}${aiMark(c.aiBack?"AI":"")}</p>${c.examples?`<p class="small muted">Examples: ${esc(c.examples)}</p>`:""}</div></li>`).join("")}</ul>${m.componentsNote?`<p class="cap">${esc(m.componentsNote)}</p>`:""}<p class="row">${aiPill("keyword, icon")}${aiPill(m.diagram.ai)}</p>`)}
  ${det("use","Dùng khi, không dùng khi",`${m.useAi?`<p style="margin-bottom:12px">${aiPill("các tình huống")}</p>`:""}<div class="uses"><div><h3>Dùng khi</h3>${pts(m.use,"check","")}</div><div><h3>Không dùng khi</h3>${pts(m.avoid,"no","no")}</div></div>`)}
  ${ex?det("ex",`Bài mẫu: ${esc(ex.title)}`,askLine(ex.question)+stepList(ex.steps)+quote(ex.template)):""}
  ${cardsDet(m)}</div>`;
}
/* practice */
const qList=(c,mode)=>mode==="quiz"?c.questions:mode==="open"?c.open:null;
const qBox=s=>s[0]==="s"?s.slice(2):s[0]==="m"?modelById[s.slice(2)].box:"";
function qScopes(c,p,Q){const s=qBox(p.scope),o=(v,t,on)=>`<option value="${esc(v)}" ${on?"selected":""}>${esc(t)}</option>`,open=p.mode==="open";
  return(open?o("due",`Cần ôn hôm nay (${Q.filter(x=>oDue(x.id)).length} câu)`,p.scope==="due"):"")+o("all",`Cả môn (${Q.length} câu)`,p.scope==="all"||!open&&!s)+c.boxes.map(b=>{const n=Q.filter(x=>x.box===b.id).length;return n||s===b.id?o("s:"+b.id,`${b.name} (${n} câu)`,s===b.id):""}).join("")}
function practice(c){
  const p=pracOf(c),opt=(v,t)=>`<option value="${esc(v)}" ${p.scope===v?"selected":""}>${esc(t)}</option>`,cnt=a=>a.length+" thẻ",modes=[["flash","Flashcard"],["match","Nối"],["fill","Điền sơ đồ"],...(c.questions.length?[["quiz","Trắc nghiệm"]]:[]),...(c.open.length?[["open","Open question"]]:[])],Q=qList(c,p.mode);
  if(!play||play.key!==keyOf(c))begin(c);
  return`${crumbs([c.name,c.id],["Luyện tập"])}<h1 class="sr">Luyện tập</h1><section class="card prac"><div class="pbar"><label for="scope">Ôn phần nào<select id="scope" data-course="${esc(c.id)}">${Q?qScopes(c,p,Q):`${opt("due",`Cần ôn hôm nay (${dueCards(c).length} thẻ)`)}${opt("all",`Cả môn (${cnt(ofCourse(c))})`)}${c.boxes.map(b=>{const a=inScope(c,"s:"+b.id);return a.length?`<optgroup label="${esc(b.name)}">${opt("s:"+b.id,`Cả ${b.name} (${cnt(a)})`)}${c.models.filter(m=>m.box===b.id).map(m=>opt("m:"+m.id,`${m.short} (${cnt(ofModel(m.id))})`)).join("")}</optgroup>`:""}).join("")}`}</select></label>${seg("mode",modes,p.mode,"Kiểu bài")}</div>${playView()}</section>`}

/* progress */
function progress(c){
  const a=ofCourse(c),wk=weakest(c),days=week(c),mx=Math.max(1,...days.map(x=>x.n));
  return`${crumbs([c.name,c.id],["Tiến độ"])}<h1 class="sr">Tiến độ</h1><section class="card"><h2>Số thẻ đã qua từng cấp</h2><ul class="five">${levels(c).map(([n,v,of])=>`<li class="${n==="Tự nhớ"?"key5":""}"><span>${n}</span><b>${v}</b><small>${of?`trên ${of}${n==="Áp dụng"?" câu":""}`:"chưa có bài"}</small></li>`).join("")}</ul><p class="muted small">Qua cấp Tự nhớ mới tính là thuộc.</p></section>
  <div class="two"><section class="card"><h2>Đã thuộc theo mục</h2><ul class="bysec">${c.boxes.map(b=>{const x=a.filter(k=>modelById[k.model].box===b.id),k=doneOf(x),n=boxThs(b).length;return`<li class="${x.length?"":"no0"}"><span>${esc(b.name)}</span><small>${x.length?`thuộc ${k} trên ${x.length}`:n?"chưa có nội dung":"không có theory riêng"}</small>${x.length?meter(k,x.length):""}</li>`}).join("")}</ul></section>
  <div class="stack"><section class="card weak"><h2>3 khái niệm yếu nhất</h2>${wk.length?`<ol>${wk.map(({c:x,w,n})=>`<li><div><h3>${esc(x.front)}</h3><p class="muted small">Sai ${w} trên ${n} lần, ${esc(modelById[x.model].short)}</p></div><button class="btn alt sm" data-act="practice-model" data-id="${esc(x.model)}">Ôn lại</button></li>`).join("")}</ol>`:'<p class="muted">Chưa có câu sai nào. Ôn vài thẻ, app sẽ xếp hạng ở đây.</p>'}</section>
  <section class="card"><h2>Số thẻ ôn 7 ngày tới</h2><ul class="bars">${days.map((x,i)=>`<li class="${x.n?"":"none"} ${i?"":"now"}"><div>${x.n?`<b>${x.n}</b>`:""}<span style="${x.n?`height:${Math.max(26,x.n/mx*100)}%`:""}"></span></div>${i?["CN","T2","T3","T4","T5","T6","T7"][parse(x.d).getDay()]:"Nay"}</li>`).join("")}</ul></section></div></div>`}

/* ---------- practice sessions ---------- */
const chunk=(a,n)=>{const k=Math.ceil(a.length/n),o=[];let i=0;for(let r=k;r>0;r--){const c=Math.ceil((a.length-i)/r);o.push(a.slice(i,i+c));i+=c}return o};
/* A session belongs to one place: key = course|scope|mode, or "review" for today's cards of every course. */
const prac={};
const pracOf=c=>prac[c.id]??={scope:dueCards(c).length?"due":"all",mode:"flash"};
function inScope(c,s){const a=ofCourse(c);return s==="due"?dueCards(c):s==="all"?a:s[0]==="s"?a.filter(x=>modelById[x.model].box===s.slice(2)):a.filter(x=>x.model===s.slice(2))}
function quizFor(c,s){const sec=qBox(s),score=x=>{const r=recs["q:"+x.id];return!r?1:r.ok?2:0};
  return shuffle(c.questions.filter(x=>!sec||x.box===sec)).sort((a,b)=>score(a)-score(b)).slice(0,10)}
/* Open questions, 3 in one go: unfinished first, then due, then new ones in the order of the file, then the rest. */
function openFor(c,s){const sec=qBox(s),t=x=>{const r=orec(x.id);return r.txt?0:!r.due?2:r.due<=today()?1:3};
  return c.open.filter(x=>(!sec||x.box===sec)&&(s!=="due"||t(x)<3)).sort((a,b)=>t(a)-t(b)||(orec(a.id).due||"").localeCompare(orec(b.id).due||"")).slice(0,3)}
function openRound(){const x=play.ids[play.i],r=orec(x);Object.assign(play,{step:0,txt:r.txt||"",old:r.old||"",tk:new Set()})}
let typed=0;
function saveTxt(){clearTimeout(typed);typed=0;const p=play;if(p?.mode!=="open"||p.step>2||ended(p))return;const id=p.ids[p.i];if((orec(id).txt||"")!==p.txt)put("o:"+id,{txt:p.txt})}
const keyOf=c=>{const p=pracOf(c);return`${c.id}|${p.scope}|${p.mode}`};
function begin(c){
  const{scope,mode}=c?pracOf(c):{scope:"due",mode:"flash"},base={key:c?keyOf(c):"review",mode,scope,course:c?.id,i:0,ok:0,bad:[],log:[]},all=c?inScope(c,scope):dueCards();
  if(mode==="flash"){const ids=scope==="due"?all.slice(0,12):[...shuffle(all.filter(x=>isDue(x.id))),...shuffle(all.filter(x=>!isDue(x.id)))];play={...base,ids:ids.map(x=>x.id),flip:false,hist:[]}}
  else if(mode==="quiz"){play={...base,ids:quizFor(c,scope).map(x=>x.id),ans:null};quizRound()}
  else if(mode==="open"){play={...base,ids:openFor(c,scope).map(x=>x.id),hist:[]};if(play.ids.length)openRound()}
  else if(mode==="match"){const comp=all.filter(x=>x.kind==="component"),rounds=[],alone=[];
    for(const m of models){const a=shuffle(comp.filter(x=>x.model===m.id));if(a.length===1)alone.push(a[0]);else if(a.length)rounds.push(...chunk(a,5))}
    if(alone.length>1)rounds.push(...chunk(alone,5));else if(alone.length&&rounds.length)rounds[rounds.length-1].push(alone[0]);
    play={...base,rounds:rounds.map(r=>r.map(x=>x.id))};if(rounds.length)matchRound()}
  else{const has=new Set(all.map(x=>x.id)),rounds=[];
    for(const m of c.models){const s=shuffle(slotsOf(m).filter(x=>has.has(x)));for(const x of s.length>6?chunk(s,6):[s])if(x.length)rounds.push({m:m.id,mask:x})}
    play={...base,rounds};if(rounds.length)fillRound()}
  play.empty=!(play.ids||play.rounds).length;
}
function matchRound(){const r=play.rounds[play.i];Object.assign(play,{L:shuffle(r),R:shuffle(r),pick:null,done:{},miss:new Set(),flashBad:null,msg:"",cls:""})}
function fillRound(){const r=play.rounds[play.i];Object.assign(play,{mask:new Set(r.mask),bank:shuffle(r.mask),put:{},res:null});const order=slotsOf(modelById[r.m]).filter(x=>play.mask.has(x));play.order=order;play.cur=order[0]}
function quizRound(){const x=qById[play.ids[play.i]];play.ans=null;play.opts=x?shuffle(x.options.map((_,i)=>i)):[]}
const total=p=>(p.ids||p.rounds).length;
const ended=p=>!p||p.empty||p.i>=total(p);
const pairOk=(a,b)=>a===b||norm(card(a).back)===norm(card(b).back);
function tapMatch(side,id){
  const p=play;p.flashBad=null;p.msg="";p.cls="";
  if(!p.pick||p.pick.side===side){p.pick=p.pick?.side===side&&p.pick.id===id?null:{side,id};return render(true)}
  const t=side==="L"?id:p.pick.id,d=side==="R"?id:p.pick.id;p.pick=null;
  if(pairOk(t,d)){p.done[t]=d;if(!p.miss.has(t)){p.ok++;p.log.push(true);answer(t,true,"m")}p.msg="Đúng";p.cls="ok"}
  else{p.flashBad=[t,d];p.msg=`Chưa đúng: ${card(t).front}`;p.cls="bad";if(!p.miss.has(t)){p.miss.add(t);p.bad.push(t);p.log.push(false);answer(t,false,"m")}}
  render(true);
}
function swapGroup(m,slot){const d=m.diagram;return d.swap?.find(g=>g.includes(slot))||[slot]}
// Labels in the same row or group may swap places: their position there carries no meaning.
function gradeFill(m,mask,put){
  const res={},seen=new Set();
  for(const s of mask){if(seen.has(s))continue;const g=swapGroup(m,s).filter(x=>mask.has(x));g.forEach(x=>seen.add(x));
    let left=[...g];const wrong=[];
    for(const x of g){const i=left.findIndex(e=>e===put[x]||norm(card(e).front)===norm(card(put[x]).front));if(i>=0)res[left.splice(i,1)[0]]={ok:true,given:put[x]};else wrong.push(put[x])}
    left.forEach((e,i)=>res[e]={ok:false,given:wrong[i]})}
  return res;
}
const undoBtn=`<button class="undo" data-act="ungrade">${ico("undo")}Hoàn tác</button>`;
// one segment per question; a wider gap starts each part
function segs(p){const parts=p.ids?[p.ids.length]:p.rounds.map(r=>(r.mask||r).length),n=parts.reduce((a,b)=>a+b,0);let k=0;
  return`<ol class="segs" role="img" aria-label="Đã trả lời ${p.log.length} trên ${n} câu, sai ${p.log.filter(x=>!x).length}">${parts.map((c,i)=>[...Array(c)].map((_,j)=>{const v=p.log[k],now=k++===p.log.length;return`<li class="${v===true?"ok":v===false?"bad":now?"now":""}${i&&!j?" g":""}"></li>`}).join("")).join("")}</ol>`}
const verdict=(ok,msg,list="")=>`<div class="verdict ${ok?"ok":"bad"}">${mark(ok?"ok":"bad").replace(/<span class="sr">.*?<\/span>/,"")}<div><span class="msg ${ok?"ok":"bad"}" role="status">${msg}</span>${list}</div></div>`;
function endView(p){
  const c=courseById[p.course],bad=[...new Set(p.bad)],left=dueCards(c).length,due=p.scope==="due",quiz=p.mode==="quiz",open=p.mode==="open";
  if(p.empty)return`<div class="end">${open&&due?`<h2>Đã làm hết open question cần ôn hôm nay</h2><p class="muted">Luyện thêm không làm đổi lịch nếu đạt.</p>`:quiz||open?`<h2>Phần này chưa có câu nào cho kiểu bài này</h2><p class="muted">Chọn phần khác hoặc kiểu bài khác.</p>`:due&&!left?`<h2>Đã ôn hết thẻ hôm nay</h2><p class="muted">Luyện thêm không làm đổi lịch nếu trả lời đúng.</p>`:`<h2>Không có câu nào cho kiểu bài này</h2><p class="muted">Phần này chưa đủ thẻ. Chọn phần khác hoặc kiểu bài khác.</p>`}<div class="row">${due&&c?'<button class="btn" data-act="more">Luyện thêm cả môn</button>':c?"":'<a class="btn" href="#overview">Về Tổng quan</a>'}</div></div>`;
  return`<div class="end"><h2>Xong lượt này</h2><p class="big">${p.ok}/${p.ok+p.bad.length}</p><p>${open?"câu đạt":"câu đúng"}</p>${bad.length?`<div class="again"><h3>${quiz?"Câu đã sai":"Quay lại ngày mai"}</h3><ul>${bad.map(b=>quiz||open?`<li><span>${esc((qById[b]||oById[b]).q)}</span></li>`:`<li><span>${esc(card(b).icon||modelById[card(b).model].icon)}</span><span>${esc(card(b).front)}</span></li>`).join("")}</ul></div>`:""}<div class="row">${due&&!quiz&&!open?left?`<button class="btn" data-act="again">Ôn tiếp ${Math.min(12,left)} thẻ</button>`:c?'<button class="btn" data-act="more">Luyện thêm cả môn</button>':'<a class="btn" href="#overview">Về Tổng quan</a>':'<button class="btn" data-act="again">Làm lượt nữa</button>'}${c?`<a class="btn alt" href="#${esc(c.id)}/progress">Xem tiến độ</a>`:left?'<a class="btn alt" href="#overview">Về Tổng quan</a>':""}${p.hist?.length?undoBtn.replace("undo","btn alt").replace("Hoàn tác",open?"Hoàn tác câu cuối":"Hoàn tác thẻ cuối"):""}</div></div>`}
const TICK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 12.500l4 4L18.500 8"/></svg>';
function openView(p,top){
  const x=oById[p.ids[p.i]],s=p.step,ok=p.log[p.i],g=oGap(x.id),box=modelBox(x);
  const mine=s?`<section class="soft mine"><h3>Bạn đã viết</h3>${p.txt.trim()?`<p class="pre">${esc(p.txt.trim())}</p>`:'<p class="muted">Bạn chưa viết gì.</p>'}${p.old?`<h3>Lần trước bạn viết</h3><p class="pre muted">${esc(p.old)}</p>`:""}</section>`:`<div class="write"><label for="otxt">Ý chính của bạn</label><textarea id="otxt" maxlength="4000" placeholder="Mỗi dòng một ý, viết tiếng Anh như lúc thi">${esc(p.txt)}</textarea><p class="muted small">App tự lưu phần bạn viết.</p></div>`;
  return`<div class="play oq">${top}<div><p class="pills">${caseTag}<span class="pill off">${esc(box)}</span></p><h2 class="lead">${esc(x.q)}</h2></div>
  ${s?`<div class="oq2" id="o1">${mine}<section><div class="oqh"><h3>Key points</h3><span class="muted small" id="tkn">${tkTxt(p,x)}</span></div><ul class="ticks">${x.points.map((t,i)=>`<li><button role="checkbox" aria-checked="${p.tk.has(i)}" data-act="tick" data-id="${i}"><i>${TICK}</i><span>${esc(t)}</span></button></li>`).join("")}</ul></section></div>${x.weak?`<section class="weakans"><h3>Câu trả lời yếu, nên tránh</h3><p>${esc(x.weak)}</p></section>`:""}`:mine+'<button class="btn" data-act="ostep">Xem key points</button>'}
  ${s===1?'<button class="btn" data-act="ostep">Xem câu trả lời mẫu</button>':""}
  ${s>1?`<section class="oans" id="o2"><h3 class="mt">Câu trả lời mẫu</h3>${x.answer.map(a=>`<div>${a.part?`<h4>${esc(a.part)}</h4>`:""}<p>${esc(a.text)}</p></div>`).join("")}<p class="muted small">${x.theory?`<b>Theory:</b> ${esc(x.theory)}<br>`:""}<b>Mở trong report:</b> ${esc(x.use)}</p>${x.ai?`<p>${aiPill(x.ai)}</p>`:""}</section>`:""}
  ${s===2?`<div class="grade"><button class="btn danger" data-act="ograde" data-ok="0">Chưa đạt<small>quay lại ngày mai</small></button><button class="btn" data-act="ograde" data-ok="1">Đạt<small>${g?`gặp lại sau ${g} ngày`:"giữ nguyên lịch"}</small></button></div>`:""}
  ${s===3?`<div class="after" id="o3">${verdict(ok,ok?"Đạt":"Chưa đạt, câu này quay lại ngày mai")}${x.follow?`<section class="soft"><h3>Giám khảo hỏi tiếp</h3><p class="fq">${esc(x.follow)}</p><p class="muted small">Tự trả lời thành tiếng rồi bấm tiếp tục.</p></section>`:""}<button class="btn" data-act="next">Tiếp tục</button></div>`:""}</div>`}
const modelBox=x=>courseById[play.course].boxes.find(b=>b.id===x.box).name;
const tkTxt=(p,x)=>`${p.tk.size?`Bạn có ${p.tk.size}/${x.points.length} ý`:"Bấm vào ý bạn đã có"}`;
function reveal(id){const e=$("#"+id);if(!e)return;e.tabIndex=-1;e.focus({preventScroll:true});e.scrollIntoView({block:id==="o3"?"nearest":"start",behavior:calm()?"auto":"smooth"})}
function playView(){
  const p=play,n=total(p);
  if(ended(p))return endView(p);
  const top=`<div class="bar">${p.course?"":`<button class="icon" data-act="quit" aria-label="Thoát">${ico("close")}</button>`}${segs(p)}<span>${p.ids?"":"Phần "}${p.i+1}/${n}</span>${p.hist?.length?undoBtn:""}</div>`;
  if(p.mode==="quiz"){const x=qById[p.ids[p.i]],did=p.ans!==null,ok=p.ans===0;
    return`<div class="play quiz">${top}${x.type==="advice"?`<p>${caseTag}</p>`:""}<h2 class="lead">${esc(x.q)}</h2><ul class="opts">${p.opts.map((o,i)=>`<li><button class="tile ${did?o===0?"good":o===p.ans?"wrong":"":""}" data-act="opt" data-id="${o}" ${did?"disabled":""}><b>${"ABCDEF"[i]}</b><span>${esc(x.options[o])}</span></button></li>`).join("")}</ul>${did?`${verdict(ok,ok?"Đúng":"Chưa đúng",`<p>${esc(x.why)}</p>`)}${x.ai?`<p>${aiPill(x.ai)}</p>`:""}<button class="btn" data-act="next">Tiếp tục</button>`:""}</div>`}
  if(p.mode==="open")return openView(p,top);
  if(p.mode==="flash"){const c=card(p.ids[p.i]),m=modelById[c.model],g=nextGap(c.id);
    const rest=p.ids.length-p.i-1;
    return`<div class="play">${top}<div class="deck">${rest>1?'<span class="under u2"></span>':""}${rest>0?'<span class="under u1"></span>':""}<section class="flash ${p.flip?"back":"front"}" ${p.flip?"":'data-act="flip"'}>${p.flip?'<span class="stamp y" aria-hidden="true">Nhớ rồi</span><span class="stamp n" aria-hidden="true">Chưa nhớ</span>':""}<div class="row"><span class="pills"><span class="pill">${esc(m.kind==="case"?m.short.split(":")[0]:m.short)}</span><span class="pill off">${kindName[c.kind]}</span></span><span class="tools">${cardTools(c.id)}</span></div>
    <div class="mid">${c.icon?`<span class="e">${esc(c.icon)}</span>`:""}<p class="q">${esc(c.front)}</p>${p.flip?`${c.keyword?`<span class="kw">${esc(c.keyword)}</span>`:""}${c.kind==="case"?`<div class="a cback">${c.back.split("\n").map(l=>{const i=l.indexOf(": ");return`<p>${i>0&&i<44?`<b>${esc(l.slice(0,i))}:</b> ${esc(l.slice(i+2))}`:esc(l)}</p>`}).join("")}</div>`:`<p class="a">${esc(c.back)}</p>`}`:'<p class="muted">Tự nói câu trả lời trước khi lật.</p>'}</div>
    <div>${p.flip?`<p class="row" style="justify-content:center">${aiPill(c.ai)}${c.edited?'<span class="pill off">Bạn đã sửa</span>':""}</p>`:""}</div></section></div>
    ${p.flip?`<div class="grade"><button class="btn danger" data-act="grade" data-ok="0">Chưa nhớ<small>quay lại ngày mai</small></button><button class="btn" data-act="grade" data-ok="1">Nhớ rồi<small>${g?`gặp lại sau ${g} ngày`:"giữ nguyên lịch"}</small></button></div><p class="hint">Vuốt phải là nhớ rồi, vuốt trái là chưa nhớ</p>`:'<button class="btn" data-act="flip" style="min-height:58px">Lật thẻ</button>'}</div>`}
  if(p.mode==="match"){const used=new Set(Object.values(p.done)),fin=Object.keys(p.done).length===p.L.length;
    const tile=(side,id)=>{const c=card(id),ok=side==="L"?id in p.done:used.has(id),bad=p.flashBad&&p.flashBad[side==="L"?0:1]===id;return`<li><button class="tile ${ok?"good":bad?"wrong":""}" data-act="tile" data-side="${side}" data-id="${esc(id)}" ${ok?"disabled":""} aria-pressed="${p.pick?.side===side&&p.pick.id===id}">${side==="L"?`${esc(c.icon||"")} ${esc(c.front)}`:esc(c.back)}</button></li>`};
    return`<div class="play">${top}<div><h2>${esc(new Set(p.L.map(x=>card(x).model)).size>1?"Nhiều mục":modelById[card(p.L[0]).model].name)}</h2><p class="muted">Bấm một khái niệm, rồi bấm nghĩa của nó.</p></div><div class="match"><ul class="t">${p.L.map(x=>tile("L",x)).join("")}</ul><ul>${p.R.map(x=>tile("R",x)).join("")}</ul></div>${fin?verdict(!p.miss.size,p.miss.size?`Đúng ${p.L.length-p.miss.size}/${p.L.length} ngay lần đầu`:`Đúng cả ${p.L.length} cặp`,p.miss.size?`<p>Đáp án đúng của cặp đã nhầm:</p><ul>${[...p.miss].map(x=>`<li><b>${esc(card(x).front)}</b>: ${esc(card(x).back)}</li>`).join("")}</ul>`:""):p.msg?verdict(p.cls==="ok",esc(p.msg)):'<div class="verdict none"><span class="msg" role="status"></span></div>'}${fin?'<button class="btn" data-act="next">Tiếp tục</button>':""}</div>`}
  const m=modelById[p.rounds[p.i].m],used=new Set(Object.values(p.put)),full=used.size===p.bank.length,ok=p.res&&Object.values(p.res).filter(r=>r.ok).length;
  return`<div class="play filling">${top}<div class="fh"><h2>${esc(m.name)}</h2><p class="muted">Bấm ô trống, rồi bấm nhãn đúng.${m.diagram.swap?" Nhãn cùng nhóm đổi chỗ cho nhau vẫn tính đúng.":""}</p></div><section class="dcard">${diagram(m,p)}</section>
  <div class="bank ${p.res?`done ${ok===p.bank.length?"ok":"bad"}`:""}">${p.res?`${verdict(ok===p.bank.length,`Đúng ${ok}/${p.bank.length}`,ok===p.bank.length?"":`<p class="slim">Đáp án đúng nằm trong các ô đỏ.</p><p class="wide">Đáp án đúng của ô sai:</p><ul class="wide">${Object.entries(p.res).filter(([,r])=>!r.ok).map(([id,r])=>`<li><s>${esc(card(r.given).front)}</s> <b>${esc(card(id).front)}</b></li>`).join("")}</ul>`)}<button class="btn" data-act="next">Tiếp tục</button>`:`<div class="labels">${p.bank.filter(b=>!used.has(b)).map(b=>`<button class="chip" data-act="label" data-id="${esc(b)}">${esc(card(b).front)}</button>`).join("")}</div>${full?'<span class="muted small">Bấm vào ô để đổi nhãn.</span><button class="btn" data-act="check">Kiểm tra</button>':""}`}</div></div>`;
}
function nextRound(){play.i++;if(play.i<total(play))({match:matchRound,fill:fillRound,quiz:quizRound,open:openRound})[play.mode]();render()}
/* ---------- dialogs ---------- */
let editing=null,lastFocus=null;
function dialog(html){lastFocus=document.activeElement;$("#layer").innerHTML=`<div class="veil"><div class="dlg" role="dialog" aria-modal="true" aria-labelledby="dt">${html}</div></div>`;$("#layer input,#layer textarea,#layer button")?.focus()}
function closeDlg(){$("#layer").innerHTML="";editing=null;lastFocus?.isConnected&&lastFocus.focus()}
function editDlg(id,vals){const c={...card(id),...vals};editing=id;dialog(`<div class="top"><h2 id="dt">Sửa thẻ</h2><button class="icon" data-act="close" aria-label="Đóng">${ico("close")}</button></div><label for="e-front">Mặt trước<textarea id="e-front" style="min-height:70px">${esc(c.front)}</textarea></label>${c.kind==="component"?`<label for="e-kw">Keyword<input id="e-kw" value="${esc(c.keyword)}"></label>`:""}<label for="e-back">Mặt sau<textarea id="e-back">${esc(c.back)}</textarea></label><p class="msg bad" id="e-msg" role="alert"></p><div class="row"><button class="btn" data-act="save">Lưu thẻ</button>${c.edited?'<button class="btn alt" data-act="revert">Về bản gốc</button>':""}</div>`)}
let tt;function toast(msg,undo){const el=$("#toast");el.innerHTML=`<div><span>${esc(msg)}</span>${undo?'<button data-act="undo">Hoàn tác</button>':'<span></span>'}</div>`;toast.undo=undo;clearTimeout(tt);tt=setTimeout(()=>el.innerHTML="",undo?8000:3000)}

/* ---------- exams: add by link, by .ics file or by hand ---------- */
// The page cannot load other sites, so a link is read only for the date written inside it.
const okDate=(y,m,d)=>{const x=new Date(+y,m-1,+d);return x.getMonth()===m-1&&x.getDate()===+d&&Math.abs(+y-new Date().getFullYear())<3};
function stamp(s){const m=/(?<!\d)(20\d\d)-?(\d\d)-?(\d\d)(?:T(\d\d):?(\d\d)(?::?\d\d)?(Z)?)?(?!\d)/.exec(s||"");if(!m||!okDate(m[1],m[2],m[3]))return null;
  if(m[4]&&m[6]){const x=new Date(Date.UTC(+m[1],m[2]-1,+m[3],+m[4],+m[5]));return{date:dstr(x),time:`${String(x.getHours()).padStart(2,"0")}:${String(x.getMinutes()).padStart(2,"0")}`}}
  return{date:`${m[1]}-${m[2]}-${m[3]}`,time:m[4]&&+m[4]<24&&+m[5]<60?`${m[4]}:${m[5]}`:""}}
function readLink(s){s=s.trim().replace(/^webcal:/i,"https:");if(!/^[a-z][\w+.-]*:/i.test(s)&&/^[^\s/]+\.[^\s]+$/.test(s))s="https://"+s;let u;try{u=new URL(s)}catch{return null}if(!/^https?:$/.test(u.protocol))return null;
  const g=(...k)=>{for(const x of k)if(u.searchParams.get(x))return u.searchParams.get(x);return""};let all=u.href;try{all=decodeURIComponent(all)}catch{}
  return{url:u.href,name:g("text","subject","title"),room:g("location"),...(stamp(g("dates","startdt","start","date"))||stamp(all)||{})}}
const plain=s=>norm(String(s||"").replace(/&/g," and ").replace(/[^\p{L}\p{N}]+/gu," "));
const guess=name=>courses.find(c=>plain(name).includes(plain(c.name))||c.short&&norm(name).includes(norm(c.short)))?.id;
function readIcs(txt){const out=[],un=s=>s.replace(/\\n/gi," ").replace(/\\([,;\\])/g,"$1").trim();
  for(const b of txt.replace(/\r?\n[ \t]/g,"").split(/BEGIN:VEVENT/i).slice(1)){const f={};for(const l of b.split(/END:VEVENT/i)[0].split(/\r?\n/)){const m=/^([A-Z-]+)(?:;(?:"[^"]*"|[^":])*)?:(.*)$/i.exec(l);if(m)f[m[1].toUpperCase()]??=m[2]}
    const t=stamp(f.DTSTART);if(!t||/^CANCELLED/i.test(f.STATUS||""))continue;const name=un(f.SUMMARY||""),l=f.URL&&readLink(un(f.URL));out.push({...t,name,room:un(f.LOCATION||""),url:l?.url||"",uid:f.UID||name})}
  return out.filter(e=>e.date>=today()).sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time)).slice(0,200)}
const uidKey=e=>{let h=5381;for(const ch of e.uid+e.date)h=(h*33^ch.codePointAt(0))>>>0;return"i"+h.toString(36)};
let exId=null,found=[];
function examDlg(e={},msg=""){exId=e.id||null;const c=e.c||(!e.id&&guess(e.name))||(e.name||e.id?"":courses[0].id),old=e.id;
  dialog(`<form id="exform"><div class="top"><h2 id="dt">${old?"Sửa lịch thi":msg?"Kiểm tra rồi lưu":"Thêm lịch thi"}</h2><button type="button" class="icon" data-act="close" aria-label="Đóng">${ico("close")}</button></div>${msg?`<p class="soft">${esc(msg)}</p>`:""}
  <div class="f2"><label for="x-c" class="w2">Môn<select id="x-c">${courses.map(x=>`<option value="${esc(x.id)}" ${x.id===c?"selected":""}>${esc(x.name)}</option>`).join("")}<option value="" ${c?"":"selected"}>Môn khác</option></select></label><label for="x-n" id="x-nl" class="w2" ${c?"hidden":""}>Tên môn<input id="x-n" value="${esc(e.name||"")}"></label><label for="x-d">Ngày thi<input type="date" id="x-d" value="${esc(e.date||"")}"></label><label for="x-t">Giờ<input type="time" id="x-t" value="${esc(e.time||"")}"></label><label for="x-r">Phòng<input id="x-r" value="${esc(e.room||"")}" placeholder="Nếu có"></label><label for="x-u" class="w2">Link<input id="x-u" value="${esc(e.url||"")}" placeholder="Nếu có"></label></div><p class="msg bad" id="x-m" role="alert"></p><div class="row"><button class="btn">Lưu</button>${old?'<button type="button" class="btn danger" data-act="exam-del">Xóa lịch này</button>':""}</div></form>`)}
function saveExam(){const v=k=>$("#x-"+k).value.trim(),c=v("c"),name=v("n"),l=v("u")?readLink(v("u")):null,err=!c&&!name?"Bạn điền tên môn.":!v("d")?"Bạn chọn ngày thi.":v("u")&&!l?"Link cần bắt đầu bằng https://":"";
  if(err)return void($("#x-m").textContent=err);
  put("exam:"+(exId||"x"+Date.now().toString(36)),{c:c||null,name:c?"":name,date:v("d"),time:v("t"),room:v("r"),url:l?l.url:"",del:false});calM=v("d").slice(0,7);closeDlg();render(true);toast("Đã lưu lịch thi")}
function pickDlg(list){found=list;const re=/exam|klausur|prüfung|resit|midterm|final|\btest\b|\bthi\b/i,pre=list.filter(e=>re.test(e.name)||guess(e.name)),on=pre.length?pre:list.length<6?list:[];
  dialog(`<form id="icsform"><div class="top"><h2 id="dt">Chọn lịch thi trong file</h2><button type="button" class="icon" data-act="close" aria-label="Đóng">${ico("close")}</button></div><p class="muted">File có ${list.length} lịch từ hôm nay trở đi.${pre.length?" App đã chọn sẵn các lịch giống lịch thi.":""}</p><ul class="picks">${list.map((e,i)=>`<li><label><input type="checkbox" value="${i}" ${on.includes(e)?"checked":""}><span><b>${esc(e.name||"Không có tên")}</b><small>${[vday(e.date,1),esc(e.time),esc(e.room)].filter(Boolean).join(", ")}</small></span></label></li>`).join("")}</ul><p class="msg bad" id="x-m" role="alert"></p><div class="row"><button class="btn">Thêm lịch đã chọn</button></div></form>`)}
function savePicks(){const a=$$("#icsform input:checked").map(x=>found[+x.value]);if(!a.length)return void($("#x-m").textContent="Bạn chọn ít nhất một lịch.");
  for(const e of a){const c=guess(e.name);put("exam:"+uidKey(e),{c:c||null,name:c?"":e.name,date:e.date,time:e.time,room:e.room,url:e.url,del:false})}
  calM=a[0].date.slice(0,7);closeDlg();render(true);toast(`Đã thêm ${a.length} lịch thi`)}
async function takeFile(f){if(!f)return;const say=t=>{const m=$("#xmsg");if(m)m.textContent=t};if(f.size>5e6)return say("File quá lớn. Chọn file .ics dưới 5 MB.");const t=await f.text();if(!/BEGIN:VCALENDAR/i.test(t))return say("File này không phải file lịch .ics.");
  const l=readIcs(t);if(!l.length)return say("File này không có lịch nào từ hôm nay trở đi.");
  if(l.length>1)return pickDlg(l);const e=l[0];examDlg({...e,id:undefined},"Đã đọc lịch từ file.")}
function takeLink(){const i=$("#xurl"),s=i.value;if(!s.trim())return examDlg();const e=readLink(s);if(!e)return void($("#xmsg").textContent="Link chưa đúng. Link cần bắt đầu bằng https://");i.value="";
  examDlg(e,e.date?"Đã đọc được ngày từ link. Bạn kiểm tra lại rồi lưu.":/\.ics|\/ical|webcal|calendar/i.test(s)?"App không tự tải được lịch từ link này. Bạn điền ngày thi, link sẽ được lưu cùng. Nếu tải được file .ics từ link, bạn có thể chọn file đó để app tự điền.":"Link này không ghi sẵn ngày thi. Bạn điền ngày, link sẽ được lưu cùng.")}

/* ---------- actions ---------- */
// the boxes that a picked box is linked to, in words
function joined(b,s){const id=b.closest("[data-net]")?.dataset.net,d=id&&modelById[id].diagram;if(d?.type!=="network")return"";
  return`<p class="small">Nối với: ${[...new Set(allLinks(d).filter(l=>l.includes(s)).map(l=>l[0]===s?l[1]:l[0]).map(x=>x[0]==="="?x.slice(1):card(x).front))].map(esc).join(", ")}</p>`}
const act={
"start-due"(){play=null;go("review")},
"course-due"(b){prac[b.dataset.id]={scope:"due",mode:"flash"};play=null;go(b.dataset.id+"/practice")},
"practice-model"(b){const c=courseOf[b.dataset.id];prac[c.id]={scope:"m:"+b.dataset.id,mode:"flash"};play=null;go(c.id+"/practice")},
mode(b){saveTxt();pracOf(route.c).mode=b.dataset.id;render(true)},
again(){begin(courseById[play.course]);render(true)},
more(){Object.assign(pracOf(route.c),{scope:"all"});play=null;render(true)},
opt(b){const p=play,id=p.ids[p.i],o=+b.dataset.id,ok=o===0,r=recs["q:"+id]||{};if(p.ans!==null)return;p.ans=o;p.log.push(ok);ok?p.ok++:p.bad.push(id);put("q:"+id,{ok,r:(r.r||0)+ok,w:(r.w||0)+!ok});render(true);$(".quiz .btn")?.focus({preventScroll:true})},
ostep(){const p=play;saveTxt();p.step++;render(true);reveal("o"+p.step)},
tick(b){const p=play,i=+b.dataset.id;p.tk.has(i)?p.tk.delete(i):p.tk.add(i);b.setAttribute("aria-checked",p.tk.has(i));$("#tkn").textContent=tkTxt(p,oById[p.ids[p.i]])},
ograde(b){const p=play,id=p.ids[p.i],ok=b.dataset.ok==="1",r=orec(id),d=today(),e={ok,txt:"",old:p.txt.trim()||r.old||"",r:(r.r||0)+ok,w:(r.w||0)+!ok};if(p.step!==2)return;
  p.hist.push({id,prev:{...r},ok,txt:p.txt,old:p.old,tk:[...p.tk]});
  if(!ok)Object.assign(e,{s:0,due:addDays(d,1)});else if(oDue(id)){e.s=Math.min((r.s||0)+1,STEPS.length);e.due=addDays(d,STEPS[e.s-1])}
  put("o:"+id,e);p.log.push(ok);ok?p.ok++:p.bad.push(id);p.step=3;render(true);reveal("o3")},
pickc(b){pick=b.dataset.id;render(true)},
month(b){const[y,m]=calNow.split("-").map(Number);calM=dstr(new Date(y,m-1+ +b.dataset.id,1)).slice(0,7);render(true);$(`[data-act=month][data-id="${b.dataset.id}"]`)?.focus({preventScroll:true})},
calopen(){calOpen=!calOpen;render(true)},
day(b){const d=b.dataset.id,on=exams().filter(e=>e.date===d);if(!on.length)return examDlg({date:d});if(on.length===1)return examDlg(on[0]);
  dialog(`<div class="top"><h2 id="dt">Lịch thi ${vday(d,1)}</h2><button class="icon" data-act="close" aria-label="Đóng">${ico("close")}</button></div>${on.map(e=>`<button class="btn alt" data-act="exam" data-id="${esc(e.id)}">${esc(eName(e))}${e.time?", "+esc(e.time):""}</button>`).join("")}`)},
exam(b){const e=exams().find(x=>x.id===b.dataset.id);if(e)examDlg(e)},
"exam-del"(){const id=exId;put("exam:"+id,{del:true});closeDlg();render(true);toast("Đã xóa lịch thi",()=>{const e=recs["exam:"+id];if(e.date)put("exam:"+id,{del:false});else{delete recs["exam:"+id];put("exam:"+id,{c:id,date:recs["set:exam"]?.[id],del:false})}render(true)})},
flip(){const old=$(".flash")?.cloneNode(true);play.flip=true;render(true);
  if(old&&!calm()){old.classList.add("ghost");old.removeAttribute("data-act");old.inert=true;$(".deck").append(old);move(old,[{transform:"rotateY(0)"},{transform:"rotateY(90deg)"}],{duration:150,easing:"ease-in",fill:"forwards"}).onfinish=()=>old.remove();move($(".flash"),[{transform:"rotateY(-90deg)"},{transform:"rotateY(0)"}],{duration:240,delay:150,fill:"backwards"})}},
grade(b){const p=play,id=p.ids[p.i],ok=b.dataset.ok==="1",old=$(".flash")?.cloneNode(true),from=old?.style.transform||"none";(p.hist??=[]).push({id,prev:recs["card:"+id]?{...recs["card:"+id]}:null,ok});answer(id,ok,"k");p.log.push(ok);ok?p.ok++:p.bad.push(id);p.i++;p.flip=false;render();
  if(old&&!calm()&&$(".deck")){old.classList.add("ghost");old.inert=true;$(".deck").append(old);move(old,[{transform:from,opacity:1},{transform:`translateX(${ok?115:-115}%) rotate(${ok?14:-14}deg)`,opacity:0}],{duration:280,easing:"ease-in",fill:"forwards"}).onfinish=()=>old.remove();move($(".flash"),[{transform:"translateY(9px) scale(.972)"},{transform:"none"}],{duration:260})}},
ungrade(){if(play?.mode==="open")saveTxt();const p=play,h=p?.hist?.pop();if(!h)return;
  if(p.mode==="open"){const k="o:"+h.id,t=(recs[k]?.t||0)+1;recs[k]={...h.prev,t:t-1};put(k,{});p.log.pop();h.ok?p.ok--:p.bad.pop();Object.assign(p,{i:p.ids.indexOf(h.id),step:2,txt:h.txt,old:h.old,tk:new Set(h.tk)});render(true);return reveal("o2")}const k="card:"+h.id;recs[k]={...h.prev,...(recs[k]?.edit!==undefined&&{edit:recs[k].edit}),t:Math.max(Date.now(),(recs[k]?.t||0)+1)};persist();dirty.add(k);flush();p.log.pop();h.ok?p.ok--:p.bad.pop();p.i=p.ids.lastIndexOf(h.id,p.i);if(p.i<0){p.ids.unshift(h.id);p.i=0}p.flip=true;render(true);move($(".flash"),[{transform:`translateX(${h.ok?60:-60}%) rotate(${h.ok?8:-8}deg)`,opacity:0},{transform:"none",opacity:1}])},
theme(){const i=THEMES.indexOf(theme()),n=THEMES[(i+1)%THEMES.length];put("set:theme",{v:n[0]});paint();toast("Theme "+n[1].toLowerCase())},
side(){document.body.classList.toggle("slide",!calm());const m=!document.body.classList.contains("mini-side");setMini(m);try{localStorage.setItem("study-app-menu",m?"mini":"full")}catch{}},
quit(){play=null;location.hash="overview"},
tile(b){tapMatch(b.dataset.side,b.dataset.id)},
next(){nextRound()},
slot(b){const s=b.dataset.slot;delete play.put[s];play.cur=s;render(true)},
label(b){const p=play,from=b.getBoundingClientRect(),chip=b.cloneNode(true),slot0=p.cur&&!p.put[p.cur]?p.cur:p.order.find(x=>!p.put[x]);if(!p.cur||p.put[p.cur])p.cur=p.order.find(x=>!p.put[x]);p.put[p.cur]=b.dataset.id;p.cur=p.order.find(x=>!p.put[x])||null;render(true);const n=$(".node.cur"),k=$(".bank");if(n){const a=n.getBoundingClientRect();const lim=getComputedStyle(k).position==="sticky"?k.getBoundingClientRect().top:innerHeight;if(a.top<10||a.bottom>lim-10)n.scrollIntoView({block:"center"})}
  const to=$(`[data-slot="${CSS.escape(slot0)}"]`)?.getBoundingClientRect();if(to&&!calm()){chip.className="chip fly";chip.inert=true;chip.removeAttribute("data-act");Object.assign(chip.style,{left:from.left+"px",top:from.top+"px",width:from.width+"px",height:from.height+"px",background:"var(--tint)",color:"var(--gtext)"});document.body.append(chip);move(chip,[{transform:"none",opacity:1},{transform:`translate(${to.left+to.width/2-from.left-from.width/2}px,${to.top+to.height/2-from.top-from.height/2}px)`,opacity:.3}],{duration:260}).onfinish=()=>chip.remove()}},
check(){const p=play,m=modelById[p.rounds[p.i].m];p.res=gradeFill(m,p.mask,p.put);for(const[id,r]of Object.entries(p.res)){answer(id,r.ok,"f");p.log.push(r.ok);r.ok?p.ok++:p.bad.push(id)}render(true)},
node(b){const s=b.dataset.slot,c=card(s);picked=picked===s?null:s;const i=$("#nodeinfo");if(i)i.innerHTML=picked?`<p><b>${esc(c.front)}</b>${c.group?` <span class="kw">${esc(c.group)}</span>`:""}</p><p>${c.keyword?`<b>${esc(c.keyword)}:</b> `:""}${esc(c.back)}</p>${joined(b,s)}`:nodeHint(modelById[c.model]);if(b.closest("[data-net]"))wires(picked);else{for(const n of $$(".node"))n.classList.toggle("pick",n.dataset.slot===picked)}},
edit(b){editDlg(b.dataset.id)},
save(){const f=$("#e-front").value.trim(),k=$("#e-back").value.trim(),w=$("#e-kw");if(!f||!k){$("#e-msg").textContent="Mặt trước và mặt sau không được để trống.";return}const e={front:f,back:k};if(w)e.keyword=w.value.trim();put("card:"+editing,{edit:e});closeDlg();render(true);toast("Đã lưu thẻ")},
revert(){put("card:"+editing,{edit:null});closeDlg();render(true);toast("Đã về bản gốc")},
del(b){const id=b.dataset.id,at=play&&play.mode==="flash"?play.i:-1;put("card:"+id,{del:true});if(at>=0){play.ids.splice(at,1);play.flip=false}render(true);toast("Đã xóa thẻ",()=>{put("card:"+id,{del:false});if(at>=0&&play?.mode==="flash")play.ids.splice(at,0,id);render(true)})},
restore(b){for(const c of cards)if(c.model===b.dataset.id&&gone(c.id))put("card:"+c.id,{del:false});render(true)},
undo(){const f=toast.undo;$("#toast").innerHTML="";f?.()},
close(){closeDlg()}
};
const go=h=>{if(location.hash==="#"+h)render();else location.hash=h};
const idle=()=>!$("#layer").firstChild&&!(["practice","review"].includes(route.v)&&!ended(play))&&!["INPUT","TEXTAREA","SELECT"].includes(document.activeElement?.tagName);
document.addEventListener("click",e=>{if(e.target.classList.contains("veil"))return closeDlg();const b=e.target.closest("[data-act]");if(b&&!b.disabled)act[b.dataset.act]?.(b);else if(e.target.closest("#layer a"))closeDlg()});
document.addEventListener("submit",e=>{e.preventDefault();({quick:takeLink,exform:saveExam,icsform:savePicks})[e.target.id]?.()});
document.addEventListener("toggle",e=>{const k=e.target.dataset?.k;if(k)e.target.open?openDet.add(k):openDet.delete(k)},true);
let sw=null;
addEventListener("pointerdown",e=>{const el=e.target.closest?.(".flash.back:not(.ghost)");if(!el||!e.isPrimary||e.button||e.target.closest("button"))return;sw={el,x:e.clientX,y:e.clientY,id:e.pointerId,on:false}});
addEventListener("pointermove",e=>{if(!sw||e.pointerId!==sw.id)return;const dx=e.clientX-sw.x,dy=e.clientY-sw.y;if(!sw.on){if(Math.abs(dx)<10||Math.abs(dx)<Math.abs(dy))return;sw.on=true;sw.el.classList.add("drag");getSelection()?.removeAllRanges();try{sw.el.setPointerCapture(sw.id)}catch{}}
  sw.dx=dx;sw.el.style.transform=`translateX(${dx}px) rotate(${dx/28}deg)`;$(".stamp.y",sw.el).style.opacity=Math.max(0,Math.min(1,dx/90));$(".stamp.n",sw.el).style.opacity=Math.max(0,Math.min(1,-dx/90))});
const swEnd=ok=>e=>{if(!sw||e.pointerId!==sw.id)return;const{el,on,dx}=sw;sw=null;if(!on)return;el.classList.remove("drag");if(ok&&Math.abs(dx)>=90&&el.isConnected&&play?.flip)return act.grade({dataset:{ok:dx>0?"1":"0"}});move(el,[{transform:el.style.transform},{transform:"none"}]);el.style.transform="";$$(".stamp",el).forEach(x=>x.style.opacity="")};
addEventListener("pointerup",swEnd(true));addEventListener("pointercancel",swEnd(false));
document.addEventListener("change",e=>{const t=e.target;if(t.id==="scope"){saveTxt();pracOf(courseById[t.dataset.course]).scope=t.value;render(true);$("#scope").focus({preventScroll:true})}
  else if(t.id==="x-c")$("#x-nl").hidden=!!t.value;else if(t.id==="xfile"){takeFile(t.files[0]);t.value=""}});
document.addEventListener("input",e=>{if(e.target.id==="otxt"){play.txt=e.target.value;clearTimeout(typed);typed=setTimeout(saveTxt,700);return}if(e.target.id!=="q")return;q=e.target.value;$("#mapbody").innerHTML=mapBody(route.c);wires(picked)});
document.addEventListener("keydown",e=>{
  if($("#layer").firstChild){if(e.key==="Escape")closeDlg();if(e.key==="Tab"){const f=$$("#layer :is(button,input,select,textarea,a)").filter(x=>x.offsetParent),i=f.indexOf(document.activeElement);if(e.shiftKey?i<=0:i===f.length-1){e.preventDefault();f[e.shiftKey?f.length-1:0].focus()}}return}
  if(!["practice","review"].includes(route.v)||play?.mode!=="flash"||ended(play)||e.target.closest("button,a,input,select,summary"))return;
  if(!play.flip&&(e.key===" "||e.key==="Enter")){e.preventDefault();act.flip()}else if(play.flip&&(e.key==="1"||e.key==="2"))act.grade({dataset:{ok:e.key==="2"?"1":"0"}})});


/* ---------- router: #overview, #review, #<course>, #<course>/<box>|practice|progress, #<theory> ---------- */
const GL='<span class="glide"></span>';
function where(){
  let h=decodeURIComponent(location.hash.slice(1));const c0=courses[0];
  h={today:"overview",map:c0.id,library:c0.id,practice:c0.id+"/practice"}[h]||h; // links from the first version
  if(h==="review")return{v:"review"};
  const t=theoryById[h];if(t)return isCase(t)&&t.box.place!=="above"?{v:"box",c:t.course,b:t.box,m:modelById[h]}:{v:"theory",c:t.course,t,m:modelById[h]};
  const[id,s]=h.split("/"),c=courseById[id];if(!c)return{v:"overview"};
  if(["practice","progress"].includes(s))return{v:s,c};
  const b=c.boxes.find(x=>x.id===s);return b?.place==="above"||!b?{v:"course",c}:{v:"box",c,b,m:caseOf(b)};
}
function render(keep){
  const r=route=where(),c=r.c,y=scrollY;picked=null;if(c)current=c;
  if(r.v==="review"&&play?.key!=="review"){begin();if(play.empty){play=null;location.replace("#overview");return}}
  if(r.m&&!recs["model:"+r.m.id]?.seen)put("model:"+r.m.id,{seen:true});
  const g0=$("#nav .glide")?.getBoundingClientRect(),left=dueCards().length,ov=r.v==="overview"||r.v==="review",cc=current||courses[0];
  $("#nav").innerHTML=`<a href="#overview" ${ov?'aria-current="page"':""}>${ov?GL:""}${ico("home")}<span>Tổng quan</span>${left&&!ov?`<i aria-label="thẻ cần ôn">${left}</i>`:""}</a><a class="ph" href="#${esc(cc.id)}" ${c?'aria-current="page"':""}>${ico("book")}<span>Môn học</span></a><p class="lg">Môn học</p>${courses.map(x=>{const n=dueCards(x).length;return`<a class="lg" href="#${esc(x.id)}" ${x===c?'aria-current="page"':""}>${x===c?GL:""}<b class="mono">${mono(x.name)}</b><span>${esc(x.name)}</span>${n&&x!==c?`<i aria-label="thẻ cần ôn">${n}</i>`:""}</a>`}).join("")}`;
  const g=$("#nav .glide"),g1=g?.getBoundingClientRect();if(g0?.width&&g1?.width&&(g0.top!==g1.top||g0.left!==g1.left))move(g,[{transform:`translate(${g0.left-g1.left}px,${g0.top-g1.top}px)`},{transform:"none"}],{duration:260});
  document.body.classList.toggle("focus",r.v==="review");
  $("#main").innerHTML=r.v==="overview"?overview():r.v==="review"?`<h1 class="sr">Ôn thẻ hôm nay</h1><section class="card prac">${playView()}</section>`:r.v==="course"?coursePage(c):r.v==="box"?boxPage(c,r.b):r.v==="theory"?theoryPage(c,r.t):r.v==="practice"?practice(c):progress(c);
  if(!keep){scrollTo(0,0);$("#main").focus({preventScroll:true})}else scrollTo(0,y);
  paint();showSave();wires();obs?.disconnect();obs=new ResizeObserver(()=>wires(picked));$$(".dia,.cm").forEach(x=>obs.observe(x));{const n=$(".ttabs"),a=n&&$("[aria-current]",n);if(a&&n.scrollWidth>n.clientWidth)n.scrollLeft=a.offsetLeft-(n.clientWidth-a.offsetWidth)/2}
}
let current=null;
addEventListener("pagehide",()=>{if(typed)saveTxt()});
addEventListener("hashchange",()=>{if(typed)saveTxt();if(ended(play))play=null;$("#layer").innerHTML="";editing=null;q="";render()});
document.addEventListener("visibilitychange",()=>{if(document.hidden&&typed)saveTxt();if(!document.hidden&&courses.length&&idle())render(true)});

/* a republish reloads open pages: keep what was being typed or practised */
const hot=window.claude?.hot;
hot?.snapshot?.(()=>(typed&&saveTxt(),{q,prac,play:play&&JSON.parse(JSON.stringify(play,(k,v)=>v instanceof Set?{__set:[...v]}:v)),edit:editing&&{id:editing,front:$("#e-front")?.value,back:$("#e-back")?.value,keyword:$("#e-kw")?.value}}));
function restoreHot(d){if(!d?.prac)return;q=d.q||"";for(const k in d.prac){const s=d.prac[k].scope;if(courseById[k]&&(s[0]==="m"?modelById[s.slice(2)]:s[0]!=="s"||courseById[k].boxes.some(b=>b.id===s.slice(2))))prac[k]=d.prac[k]}
  if(d.play){const p=JSON.parse(JSON.stringify(d.play),(k,v)=>v&&v.__set?new Set(v.__set):v),ids=p.ids||p.rounds?.flatMap(r=>r.mask||r)||[];if(p.key&&ids.every(i=>p.mode==="quiz"?qById[i]:p.mode==="open"?oById[i]:cardById[i]))play=p}
  render();if(d.edit&&cardById[d.edit.id]){const{id,...v}=d.edit;if(v.keyword===undefined)delete v.keyword;editDlg(id,v)}}

paint();
loadContent().then(()=>{render();connect();hot?.ready?hot.ready(restoreHot):restoreHot(hot?.data)}).catch(e=>{console.error(e);$("#main").innerHTML='<h1>Chưa mở được nội dung</h1><p class="muted" style="margin-top:10px">Tải lại trang để thử lại. Tiến trình đã lưu không bị ảnh hưởng.</p>'});
}
