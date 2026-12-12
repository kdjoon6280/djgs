// ───────── 6. 방치 보상 · 미션 · 도감 · 튜토리얼 · 진동/배경음 · 백업 · 앱 설치 ─────────
// 기존 객체는 고치지 않고 감싸서(데코레이터) 기능을 덧붙인다 → 개방-폐쇄 원칙

// 저장 데이터에 새 칸 채우기 (예전 저장도 그대로 열린다)
{const L=Save.load;Save.load=function(){L.call(this);const d=this.d;
  d.col??={m:{},g:CFG.slots.map(()=>-1),got:{}};d.q??={day:'',wid:'',d:{p:{},got:[],all:0},w:{p:{},got:[],all:0}};
  if(d.tut==null)d.tut=d.max>0||d.seen?99:0;d.idleAt??=d.at||Date.now();d.bgm??=true;d.vib??=true;d.adc.idle??=0}}

// ── 진동 ──
const Vib={last:0,P:{hurt:12,boss:[70,50,140],kill:110,win:[30,60,30],lose:220,ult:45,up:25,claim:18},
  go(k){const p=this.P[k];if(p==null||!Save.d||Save.d.vib===false||!navigator.vibrate)return;const n=Date.now();if(k==='hurt'&&n-this.last<300)return;this.last=n;try{navigator.vibrate(p)}catch{}}};
Object.assign(Snd.T,{boss:[70,35,.7,'sawtooth',.09],merge:[500,1500,.28,'triangle',.08],claim:[880,1760,.14,'sine',.06]});
{const P=Snd.play;Snd.play=function(k){P.call(this,k);Vib.go(k)}}

// ── 배경음: 오실레이터로 짧은 곡을 반복 (파일 없음) ──
const Bgm={timer:0,t:0,i:0,g:null,cur:'',
  S:{home:{bpm:92,m:[72,0,76,0,79,0,76,74,72,0,74,76,74,0,0,0,69,0,72,0,76,0,74,72,74,0,72,69,72,0,0,0],b:[48,48,55,55,45,45,52,52,41,41,48,48,43,43,50,50]},
     battle:{bpm:128,m:[76,79,81,79,76,74,76,0,72,74,76,74,72,69,72,0,76,79,84,81,79,76,79,0,81,79,76,74,76,74,72,0],b:[45,57,45,57,41,53,41,53,48,60,48,60,43,55,43,55]}},
  hz:m=>440*2**((m-69)/12),
  note(m,t,d,type,v){const ac=Snd.ac,o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.value=this.hz(m);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.02);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(this.g);o.start(t);o.stop(t+d+.05)},
  want(){return Snd.ac&&Save.d&&Save.d.bgm!==false&&!document.hidden},
  start(){if(this.timer||!this.want())return;const ac=Snd.ac;this.g=ac.createGain();this.g.gain.value=.045;this.g.connect(ac.destination);this.t=ac.currentTime+.15;this.i=0;this.timer=setInterval(()=>this.tick(),120)},
  stop(){clearInterval(this.timer);this.timer=0;try{this.g?.disconnect()}catch{}this.g=null},
  tick(){if(!this.want()){this.stop();return}const ac=Snd.ac,k=App.mode==='battle'?'battle':'home';if(k!==this.cur){this.cur=k;this.i=0}const s=this.S[k],dt=60/s.bpm/2;
    while(this.t<ac.currentTime+.4){const j=this.i%s.m.length;if(s.m[j])this.note(s.m[j],this.t,dt*1.6,'triangle',.5);if(j%2===0)this.note(s.b[(j/2)%s.b.length],this.t,dt*1.9,'sine',.6);this.t+=dt;this.i++}}};
document.addEventListener('pointerdown',()=>setTimeout(()=>Bgm.start(),0));
document.addEventListener('visibilitychange',()=>{if(document.hidden)Bgm.stop();else Bgm.start()});

// ── 방치 보상 ──
const Idle={pend:null,
  cap(){return(Meta.passLeft()?IDLE.capPass:IDLE.cap)*60},
  mark(){if(Save.d&&App.mode!=='gate'){Save.d.idleAt=Date.now();Save.put()}},
  check(){const d=Save.d,m=(Date.now()-(d.idleAt||Date.now()))/6e4;d.idleAt=Date.now();if(m>=IDLE.min)this.pend={m:Math.min(m,this.cap())};Save.put()},
  calc(m){const h=m/60;return{gold:Math.max(1,Math.round(Meta.runGold()*IDLE.goldH*h)),n:Math.floor(h/IDLE.rollH)}},
  show(){const p=this.pend;if(!p)return;const r=this.calc(p.m),d=Save.d,left=IDLE.ad-(d.adc.idle||0),t=p.m>=60?`${p.m/60|0}시간 ${Math.round(p.m%60)}분`:`${Math.round(p.m)}분`;
    $('#dyn').innerHTML=`<div class="modal dark"><div class="res idl">${ic('idle','hero')}<h2>자리 비운 동안</h2><p>${t} 동안 팀원들이 일했어요${p.m>=this.cap()-1?`<br><small>최대 ${this.cap()/60}시간까지 쌓여요</small>`:''}</p><div class="rw pop">${ic('gold')}<b>+${fmt(r.gold)}</b>${r.n?`${ic('chest')}<b>장비 ${r.n}개</b>`:''}</div><div class="two"><button class="btn gray" data-a="idleget:1">받기</button><button class="btn" data-a="idleget:2" ${left>0?'':'disabled'}>${ic('ad')}<span>2배 <small>${left}/${IDLE.ad}</small></span></button></div></div></div>`},
  give(x){const p=this.pend;if(!p)return;const r=this.calc(p.m),d=Save.d;this.pend=null;d.gold+=r.gold*x;const it=[];for(let i=0;i<r.n;i++)it.push(Meta.roll());if(x>1)d.adc.idle=(d.adc.idle||0)+1;Save.put();Snd.play('win');
    Save.notes.push(`<h2>방치 보상</h2><div class="rw">${ic('gold')}<b>+${fmt(r.gold*x)}</b></div>${it.length?`<div class="drops">${it.map((q,i)=>`<span class="slot" style="--c:${CFG.grades[q.g].c};animation-delay:${.2+i*.12}s">${ic(slotIc(q.i))}</span>`).join('')}</div>`:''}`);App.draw();App.after()}};
setInterval(()=>{if(!document.hidden)Idle.mark()},20000);
addEventListener('pagehide',()=>Idle.mark());
document.addEventListener('visibilitychange',()=>{if(document.hidden){Idle.mark();return}if(App.mode==='home'||App.mode==='battle'){Idle.check();if(App.mode==='home'&&!$('#dyn').innerHTML)Idle.show()}});

// ── 미션 ──
const Q={
  sync(){const d=Save.d,q=d.q,w=Rank.id();if(q.day!==d.day){q.day=d.day;q.d={p:{},got:[],all:0}}if(q.wid!==w){q.wid=w;q.w={p:{},got:[],all:0}}return q},
  add(id,n=1){if(!Save.d||!n)return;const q=this.sync();for(const s of['d','w']){const x=QUEST[s].find(o=>o.id===id);if(x)q[s].p[id]=Math.min(x.goal,(q[s].p[id]||0)+n)}},
  done(s,i){const x=QUEST[s][i],q=this.sync()[s];return(q.p[x.id]||0)>=x.goal},
  can(s,i){return this.done(s,i)&&!this.sync()[s].got.includes(i)},
  allCan(s){const q=this.sync()[s];return!q.all&&q.got.length===QUEST[s].length},
  dot(){return['d','w'].some(s=>this.allCan(s)||QUEST[s].some((_,i)=>this.can(s,i)))},
  give(r){const d=Save.d,o={};for(const k in r){const v=k==='gold'?Math.round(r[k]*Meta.runGold()):r[k];d[k]+=v;o[k]=v}return o},
  rw(r){return Object.entries(r).map(([k,v])=>`${ic(k)}<b>${k==='gold'?fmt(Math.round(v*Meta.runGold())):v}</b>`).join('')},
  show(s=this.tab||'d'){this.tab=s;const q=this.sync()[s],L=QUEST[s],all=s==='d'?QUEST.dAll:QUEST.wAll,left=s==='d'?Save.untilReset():Rank.left(),any=L.some((_,i)=>this.can(s,i))||this.allCan(s);
    $('#dyn').innerHTML=`<div class="modal dark rankm"><div class="res qst"><button class="rb x" data-a="shut" aria-label="닫기">✕</button><h2>미션</h2><div class="two tabs2"><button class="btn ${s==='d'?'blue':'gray'}" data-a="quest:d">일일${s!=='d'&&this.dotOf('d')?'<u></u>':''}</button><button class="btn ${s==='w'?'blue':'gray'}" data-a="quest:w">주간${s!=='w'&&this.dotOf('w')?'<u></u>':''}</button></div><p class="qt">초기화까지 ${s==='d'?hms(left):`${left/864e5|0}일 ${hms(left%864e5)}`}</p>
    <div class="qls">${L.map((x,i)=>{const p=q.p[x.id]||0,got=q.got.includes(i),ok=p>=x.goal;return`<div class="ql ${got?'got':ok?'ok':''}"><span class="qn"><b>${x.n} <small>${fmt(p)}/${fmt(x.goal)}</small></b><span class="qb"><i style="transform:scaleX(${p/x.goal})"></i></span></span><span class="qr">${this.rw(x.r)}</span><button class="btn ${ok&&!got?'':'gray'}" data-a="qget:${s}:${i}" ${ok&&!got?'':'disabled'}>${got?'완료':'받기'}</button></div>`}).join('')}
    <div class="ql all ${q.all?'got':this.allCan(s)?'ok':''}"><span class="qn"><b>모두 완료 <small>${q.got.length}/${L.length}</small></b><span class="qb"><i style="transform:scaleX(${q.got.length/L.length})"></i></span></span><span class="qr">${this.rw(all)}</span><button class="btn ${this.allCan(s)?'':'gray'}" data-a="qget:${s}:all" ${this.allCan(s)?'':'disabled'}>${q.all?'완료':'받기'}</button></div></div>
    <button class="btn wide" data-a="qget:${s}:each" ${any?'':'disabled'}>모두 받기</button></div></div>`},
  dotOf(s){return this.allCan(s)||QUEST[s].some((_,i)=>this.can(s,i))},
  get(s,i){const q=this.sync()[s],out={};const add=o=>{for(const k in o)out[k]=(out[k]||0)+o[k]};
    const one=j=>{if(!this.can(s,j))return;q.got.push(j);add(this.give(QUEST[s][j].r))};
    if(i==='each'){QUEST[s].forEach((_,j)=>one(j));if(this.allCan(s)){q.all=1;add(this.give(s==='d'?QUEST.dAll:QUEST.wAll))}}
    else if(i==='all'){if(!this.allCan(s))return;q.all=1;add(this.give(s==='d'?QUEST.dAll:QUEST.wAll))}else one(+i);
    if(!Object.keys(out).length)return;Save.put();Snd.play('claim');Vib.go('claim');this.show(s);const r=$('.qst');if(r)r.insertAdjacentHTML('beforeend',`<div class="qpop">${Object.entries(out).map(([k,v])=>ic(k)+'<b>+'+fmt(v)+'</b>').join('')}</div>`)},
};

// ── 도감 ──
const Col={
  syncG(){const d=Save.d;if(!d?.col)return;CFG.slots.forEach((_,i)=>{let g=Meta.grade(i);for(let k=CFG.grades.length-1;k>g;k--)if(d.inv[i][k]>0){g=k;break}d.col.g[i]=Math.max(d.col.g[i]??-1,g)})},
  list(t){const d=Save.d.col;
    if(t==='m')return[...COL.mobs.map(([k,n])=>({id:'m:'+k,k,n,seen:(d.m[k]||0)>0,c:d.m[k]||0,gem:COL.gem.mob})),...COL.bosses.map(([k,n])=>({id:'m:'+k,k,n,boss:1,seen:(d.m[k]||0)>0,c:d.m[k]||0,gem:COL.gem.boss}))];
    if(t==='g'){const o=[];CFG.slots.forEach((_,i)=>CFG.grades.forEach((g,j)=>o.push({id:`g:${i}:${j}`,i,j,n:`${g.n} ${slotN(i)}`,seen:d.g[i]>=j,gem:COL.gem.gear[j]})));return o}
    return RELICS.map(x=>({id:'r:'+x.id,x,n:x.n,seen:!!Save.d.rel[x.id],gem:COL.gem.relic[x.g]}))},
  all(){return['m','g','r'].flatMap(t=>this.list(t))},
  count(){return Object.keys(Save.d.col.got).length},
  bonus(){return 1+COL.bonus*this.count()},
  can(t){return this.list(t).some(x=>x.seen&&!Save.d.col.got[x.id])},
  dot(){return['m','g','r'].some(t=>this.can(t))},
  show(t=this.tab||'m'){this.tab=t;this.syncG();const L=this.list(t),got=Save.d.col.got,N=this.all().length,n=this.count();
    const cell=x=>{const g=got[x.id],ok=x.seen&&!g;let pic;
      if(t==='m')pic=`<canvas class="cmv ${x.seen?'':'unk'}" data-k="${x.k}" width="120" height="120"></canvas>`;
      else if(t==='g')pic=`<span class="slot" style="--c:${x.seen?CFG.grades[x.j].c:'#57506e'}">${ic(slotIc(x.i),x.seen?'':'off')}</span>`;
      else pic=`<span class="slot rl" style="--c:${x.seen?RELIC.g[x.x.g].c:'#57506e'}">${ic(x.x.id,x.seen?'':'off')}</span>`;
      return`<button class="cc ${g?'got':ok?'ok':''} ${x.boss?'bs':''}" data-a="cget:${x.id}" ${ok?'':'disabled'}>${pic}<b>${x.seen?x.n:'???'}</b><small>${g?'등록됨':ok?`${ic('gem')}${x.gem}`:t==='m'&&x.seen?'':'미발견'}</small>${t==='m'&&x.seen?`<em>${fmt(x.c)}</em>`:''}</button>`};
    $('#dyn').innerHTML=`<div class="modal dark rankm"><div class="res colm"><button class="rb x" data-a="shut" aria-label="닫기">✕</button><h2>도감 <small>${n}/${N}</small></h2><p class="cbn">${ic('sword')}${ic('heart')} 등록 보너스 <b>+${(COL.bonus*n*100).toFixed(1)}%</b><small>한 칸마다 +${(COL.bonus*100).toFixed(1)}%</small></p>
      <div class="two tabs2 three">${[['m','몬스터'],['g','장비'],['r','유물']].map(([k,s])=>`<button class="btn ${t===k?'blue':'gray'}" data-a="col:${k}">${s}${t!==k&&this.can(k)?'<u></u>':''}</button>`).join('')}</div>
      <div class="cgrid ${t}">${L.map(cell).join('')}</div><button class="btn wide" data-a="cget:*${t}" ${this.can(t)?'':'disabled'}>모두 등록</button></div></div>`;
    document.querySelectorAll('.cmv').forEach(cv=>{const c=cv.getContext('2d'),k=cv.dataset.k,h=KINDS[k].h,s=Math.min(1.25,82/h);if(k==='warlord')drawKnight(c,60,112,.62,{t:.4,grade:4,body:'warlord',hand:'handW',face:-1});else Atlas.draw(c,k,60,108,s)})},
  get(id){const got=Save.d.col.got;let gem=0;const go=x=>{if(x.seen&&!got[x.id]){got[x.id]=1;gem+=x.gem}};
    if(id[0]==='*')this.list(id.slice(1)).forEach(go);else{const x=this.all().find(q=>q.id===id);if(x)go(x)}
    if(!gem)return;Save.d.gem+=gem;Save.put();Snd.play('claim');Vib.go('claim');this.show();$('.colm')?.insertAdjacentHTML('beforeend',`<div class="qpop">${ic('gem')}<b>+${gem}</b></div>`)},
};
{const B=Meta.base;Meta.base=function(){const b=B.call(this);if(Save.d?.col){const m=Col.bonus();b.hp*=m;b.atk*=m}return b}}
{const K=Battle.prototype.onKill;Battle.prototype.onKill=function(e){const m=Save.d?.col?.m;if(m&&KINDS[e.kind]&&e.kind!=='rival'&&e.kind!=='company')m[e.kind]=(m[e.kind]||0)+1;if(e.boss&&this.o.mode==='run')Vib.go('kill');return K.call(this,e)}}

// ── 진행 기록 연결 (기존 동작은 그대로) ──
{const M=Meta.merge;Meta.merge=function(){const m=M.call(this);const n=m.reduce((a,x)=>a+x.n,0);if(n){Q.add('merge',n);Snd.play('merge')}Col.syncG();return m}}
{const R=Meta.roll;Meta.roll=function(b){const r=R.call(this,b);Col.syncG();return r}}
{const S=Spin.roll;Spin.roll=function(){const r=S.call(this);Q.add('spin');return r}}
{const A=Meta.attGive;Meta.attGive=function(r){Q.add('att');return A.call(this,r)}}
for(const a of['train','slotup','mbuy','sbuy','cdbuy']){const f=App.act[a];if(f)App.act[a]=function(...r){const g=Save.d.gold;const o=f.apply(this,r);if(Save.d.gold<g)Q.add('up');return o}}
{const R=App.result;App.result=function(win){const o=this.b.o,k=this.b.kills;Q.add('kill',k);if(o.siege)Q.add('guild');else if(o.mode==='raid')Q.add('boss');else if(o.mode==='arena'&&!o.friend)Q.add('pvp');else if(o.mode==='run'){Q.add('run');if(win)Q.add('win')}R.call(this,win)}}

// ── 튜토리얼: 화면을 막지 않고 손가락으로 가리킨다 ──
const TUT=[
  {tab:'fight',sel:'.go',act:'start',t:'출근 버튼을 눌러 첫 전투를 시작해요!'},
  {tab:'fight',sel:'.tab[data-a="tab:gear"]',act:'tab:gear',t:'얻은 장비는 장비 탭에서 봐요'},
  {tab:'gear',sel:'.slot[data-a="slot:0"]',act:'slot',t:'장비를 누르면 골드로 강화해요.<br>같은 등급 3개면 합성!'},
  {tab:'gear',sel:'.tab[data-a="tab:train"]',act:'tab:train',t:'단련 탭으로 가 볼까요?'},
  {tab:'train',sel:'.sheet.train [data-a="train"]',act:'train',t:'골드로 기본 능력을 올려요.<br>길게 누르면 연속으로 돼요'},
  {tab:'train',sel:'.tab[data-a="tab:fight"]',act:'tab:fight',t:'전투 탭으로 돌아가요'},
  {tab:'fight',sel:'.misb',act:'quest',t:'미션을 깨면 보석과 열쇠를 받아요'},
  {tab:'fight',sel:'.colb',act:'col',t:'만난 몬스터와 장비는 도감에 모여요.<br>등록할수록 강해져요!'},
];
const Tut={el:null,
  on(){const d=Save.d;return d&&d.tut<TUT.length&&App.mode==='home'&&Gate.slot},
  step(){return TUT[Save.d.tut]},
  render(){if(!this.el){this.el=document.createElement('div');this.el.id='tut';$('#ui').appendChild(this.el)}const E=this.el;
    if(!this.on()||$('#dyn').innerHTML||$('#gate').innerHTML){E.innerHTML='';return}let s=this.step();if(App.tab!==s.tab&&!s.act.startsWith('tab:'))s={sel:`.tab[data-a="tab:${s.tab}"]`,t:'이쪽으로 가요'};
    const t=$('#stat').querySelector(s.sel);if(!t){E.innerHTML='';return}const u=$('#ui').getBoundingClientRect(),k=u.width/App.W,r=t.getBoundingClientRect(),x=(r.left-u.left)/k,y=(r.top-u.top)/k,w=r.width/k,h=r.height/k;
    const below=y<App.H*.55,bx=Math.max(12,Math.min(App.W-252,x+w/2-120)),by=below?y+h+44:0;
    E.innerHTML=`<i class="tring" style="left:${x-6}px;top:${y-6}px;width:${w+12}px;height:${h+12}px"></i><i class="tfin ${below?'':'up'}" style="left:${x+w/2-18}px;top:${below?y+h-4:y-46}px">${below?'👆':'👇'}</i><div class="tbub" style="left:${bx}px;${below?`top:${by}px`:`bottom:${App.H-y+50}px`}"><p>${s.t}</p><div><small>${Save.d.tut+1}/${TUT.length}</small>${t.disabled?'<button data-t="next">다음</button>':''}<button data-t="skip">건너뛰기</button></div></div>`},
  next(){const d=Save.d;d.tut++;if(d.tut>=TUT.length){d.tut=99;d.gem+=TUT_GEM;Save.notes.push(`<h2>신입 교육 완료!</h2><div class="rw">${ic('gem')}<b>+${TUT_GEM}</b></div><p>이제 혼자서도 잘할 수 있어요</p>`);Save.put();setTimeout(()=>{if(App.mode==='home'&&!$('#dyn').innerHTML){App.draw();App.after()}},50)}Save.put();this.render()},
  init(){document.addEventListener('click',e=>{const b=e.target.closest('[data-t]');if(b){e.stopPropagation();if(b.dataset.t==='skip'){if(this.skip)this.skip();else{Save.d.tut=99;Save.put();this.render()}}else this.next();return}
      if(!this.on())return;const t=e.target.closest('[data-a]'),s=this.step();if(!t||t.disabled)return;const a=t.dataset.a;if(a===s.act||a.split(':')[0]===s.act)this.next()},true);
    new MutationObserver(()=>requestAnimationFrame(()=>this.render())).observe($('#ui'),{childList:true,subtree:false});
    for(const id of['#stat','#dyn','#gate'])new MutationObserver(()=>requestAnimationFrame(()=>this.render())).observe($(id),{childList:true});
    addEventListener('resize',()=>this.render())}};

// ── 홈 화면에 버튼 · 다음에 띄울 창 ──
{const F=App.page.fight;App.page.fight=function(){return F.call(this)+`<button class="rankb misb" data-a="quest" aria-label="미션">${ic('quest','xl')}<b>미션</b>${Q.dot()?'<u></u>':''}</button><button class="rankb colb" data-a="col" aria-label="도감">${ic('book','xl')}<b>도감</b>${Col.dot()?'<u></u>':''}</button>`}}
App.nextPop=function(){if(this.mode!=='home'||$('#dyn').innerHTML)return;if(Save.notes.length){this.draw();this.after();return}if(Idle.pend)Idle.show()};
{const D=App.draw;App.draw=function(){Col.syncG();D.call(this);if(!$('#dyn').innerHTML&&Idle.pend)Idle.show()}}
{const E=Gate.enter;Gate.enter=function(){Idle.check();return E.call(this)}}

// ── 백업 ──
const Bk={
  sum(s){let h=2166136261;s='djgs|'+s;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return(h>>>0).toString(16).padStart(8,'0')},
  async enc(o){let b=new TextEncoder().encode(JSON.stringify(o)),z=0;if(window.CompressionStream){try{b=new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer());z=1}catch{}}
    let s='';for(let i=0;i<b.length;i+=8192)s+=String.fromCharCode(...b.subarray(i,i+8192));const body=btoa(s);return`DJGS${z}.${this.sum(body)}.${body}`},
  async dec(code){const m=/^DJGS([01])\.([0-9a-f]{8})\.([A-Za-z0-9+/=]+)$/.exec(code.replace(/\s+/g,''));if(!m)throw'형식이 맞지 않아요';if(this.sum(m[3])!==m[2])throw'코드가 손상되었거나 바뀌었어요';
    let b=Uint8Array.from(atob(m[3]),c=>c.charCodeAt(0));if(m[1]==='1'){if(!window.DecompressionStream)throw'이 브라우저는 압축을 풀 수 없어요';b=new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())}
    const o=JSON.parse(new TextDecoder().decode(b));if(!o||o.v!==1||!Array.isArray(o.inv))throw'게임 저장 데이터가 아니에요';return o},
  async out(){Save.put();const code=await this.enc(Save.d),day=new Date().toISOString().slice(0,10).replace(/-/g,'');this.code=code;
    $('#dyn').innerHTML=`<div class="modal dark"><div class="res bk"><button class="rb x" data-a="set" aria-label="닫기">✕</button>${ic('save','hero')}<h2>백업 코드</h2><p>이 코드를 메모장이나 카톡 나에게 보내기에 저장해 두세요. 새 폰에서 불러오면 그대로 이어져요</p><textarea id="bkc" readonly>${code}</textarea><div class="two"><button class="btn blue" data-a="bkcopy">복사</button><button class="btn" data-a="bkfile:${day}">파일 저장</button></div><p class="rl" id="bkm"></p></div></div>`},
  copy(){const t=$('#bkc');if(!t)return;const ok=()=>{$('#bkm').textContent='복사했어요!'};const fb=()=>{t.select();try{document.execCommand('copy');ok()}catch{$('#bkm').textContent='길게 눌러 직접 복사해 주세요'}};navigator.clipboard?.writeText(t.value).then(ok,fb)??fb()},
  file(day){if(window.claude||window.top!==window){$('#bkm').textContent='여기서는 파일 저장이 막혀 있어요. 복사를 써 주세요';return}try{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([this.code],{type:'text/plain'}));a.download=`대기업총무팀_백업_${day}.txt`;document.body.appendChild(a);a.click();a.remove();$('#bkm').textContent='파일을 저장했어요 (안 되면 복사를 써 주세요)'}catch{$('#bkm').textContent='여기서는 파일 저장이 막혀 있어요. 복사를 써 주세요'}},
  inp(){$('#dyn').innerHTML=`<div class="modal dark"><div class="res bk"><button class="rb x" data-a="set" aria-label="닫기">✕</button>${ic('save','hero')}<h2>백업 불러오기</h2><p class="warn">지금 진행 상황이 백업 내용으로 바뀌어요</p><textarea id="bki" placeholder="백업 코드를 붙여 넣으세요"></textarea><label class="btn gray wide">파일 열기<input type="file" id="bkf" accept=".txt,text/plain" hidden></label><button class="btn red wide" data-a="bkload">불러오기</button><p class="rl" id="bkm"></p></div></div>`;
    $('#bkf').onchange=e=>{const f=e.target.files[0];if(f)f.text().then(t=>{$('#bki').value=t.trim()})}},
  async load(){const v=($('#bki')?.value||'').trim();if(!v){$('#bkm').textContent='코드를 넣어 주세요';return}try{const o=await this.dec(v);this.pend=o;
    $('#dyn').innerHTML=`<div class="modal dark"><div class="res bk">${ic('save','hero')}<h2>정말 불러올까요?</h2><div class="stats"><span>${ic('boss')}${o.max+1}장</span><span>Lv ${o.plv}</span><span>${ic('gem')}${fmt(o.gem)}</span></div><p class="warn">지금 기록은 지워지고 되돌릴 수 없어요</p><div class="two"><button class="btn gray" data-a="bkin">취소</button><button class="btn red" data-a="bkok">불러오기</button></div></div></div>`}catch(e){$('#bkm').textContent=typeof e==='string'?e:'코드를 읽지 못했어요'}},
  ok(){const o=this.pend;if(!o)return;this.pend=null;o.idleAt=Date.now();Save.raw(Save.KEY,JSON.stringify(o));Save.open(Save.KEY);setHero(Math.max(0,Save.d.char));Snd.play('win');App.close();Gate.enter()},
};

// ── 앱처럼 설치 (PWA) ──
const Pwa={ev:null,
  solo(){return matchMedia('(display-mode: standalone)').matches||navigator.standalone===true},
  init(){addEventListener('beforeinstallprompt',e=>{e.preventDefault();this.ev=e});addEventListener('appinstalled',()=>{this.ev=null});
    if('serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='localhost')&&window.top===window)navigator.serviceWorker.register('sw.js').catch(()=>{})},
  async install(){if(this.solo()){this.help('이미 앱으로 실행 중이에요');return}if(this.ev){this.ev.prompt();const r=await this.ev.userChoice.catch(()=>null);this.ev=null;if(r?.outcome==='accepted')this.help('설치했어요! 홈 화면에서 열어 보세요');return}
    const ua=navigator.userAgent,ios=/iPhone|iPad/.test(ua),sam=/SamsungBrowser/.test(ua),inapp=window.top!==window||/KAKAOTALK|NAVER|Instagram|FBAN/.test(ua);
    this.help(inapp?'지금 화면은 다른 앱 안이라 설치가 안 돼요.<br>주소를 크롬이나 사파리에서 열어 주세요':ios?'사파리 아래 <b>공유 버튼</b> → <b>홈 화면에 추가</b>':sam?'삼성 인터넷으로 설치하면 다크 모드 때문에 색이 바뀌어요.<br><b>크롬으로 열어서</b> 설치하는 걸 추천해요<br><br><a class="btn wide" href="'+chromeUrl()+'">크롬으로 열기</a>':'오른쪽 위 <b>⋮ 메뉴</b> → <b>홈 화면에 추가</b> 또는 <b>앱 설치</b>')},
  help(t){$('#dyn').innerHTML=`<div class="modal dark" data-a="set"><div class="res">${ic('inst','hero')}<h2>앱처럼 설치</h2><p>${t}</p><button class="btn wide" data-a="set">확인</button></div></div>`}};

// ── 설정 창 ──
Object.assign(App.act,{
  quest(s){Q.show(s||undefined)},qget(s,i){Q.get(s,i)},
  col(t){Col.show(t||undefined)},cget(...a){Col.get(a.join(':'))},
  idleget(x){x=+x;if(x>1){const d=Save.d;if((d.adc.idle||0)>=IDLE.ad)return;Ads.show(()=>Idle.give(2))}else Idle.give(1)},
  set(){const d=Save.d,tg=(k,on,i,n)=>`<button class="setb ${on?'on':''}" data-a="${k}">${ic(i)}<b>${n}</b><em>${on?'켜짐':'꺼짐'}</em></button>`;
    $('#dyn').innerHTML=`<div class="modal dark" data-a="shut"><div class="res setm" data-a="nop"><button class="rb x" data-a="shut" aria-label="닫기">✕</button><h2>설정</h2><div class="sets">${tg('mute',!d.mute,d.mute?'mute':'snd','효과음')}${tg('bgm',d.bgm!==false,'music','배경음')}${tg('vib',d.vib!==false,'vib','진동')}</div>
      <div class="two"><button class="btn blue" data-a="bkout">${ic('save')}<span>백업하기</span></button><button class="btn gray" data-a="bkin">불러오기</button></div><button class="btn wide" data-a="pwa">${ic('inst')}<span>앱처럼 설치</span></button><div class="two"><button class="btn gray" data-a="tutre">튜토리얼 다시</button><button class="btn gray" data-a="prof">프로필</button></div></div></div>`},
  bgm(){Save.d.bgm=Save.d.bgm===false;Save.put();if(Save.d.bgm){Snd.wake();Bgm.start()}else Bgm.stop();this.act.set.call(this)},
  vib(){Save.d.vib=Save.d.vib===false;Save.put();if(Save.d.vib)Vib.go('win');this.act.set.call(this)},
  bkout(){Bk.out()},bkin(){Bk.inp()},bkload(){Bk.load()},bkok(){Bk.ok()},bkcopy(){Bk.copy()},bkfile(d){Bk.file(d)},
  pwa(){Pwa.install()},
  tutre(){Save.d.tut=0;Save.put();this.tab='fight';this.close();this.draw();this.after()},
});
// 설정 창 안에서 소리 끄기 → 설정 창으로 돌아오기
{const M=App.act.mute;App.act.mute=function(){if($('.setm')){Save.d.mute=!Save.d.mute;Save.put();this.act.set.call(this);return}return M.call(this)}}
{const S=App.act.shut;App.act.shut=function(){S.call(this);App.nextPop()}}
// 보스 등장 알림
{const W=Battle.prototype.spawn;if(W)Battle.prototype.spawn=function(...a){const r=W.apply(this,a);if(this.o.mode==='run'&&this.wave===CFG.waves)Snd.play('boss');return r}}
Pwa.init();Tut.init();
// 저사양 폰: 전투 중 프레임이 계속 떨어지면 화면 해상도를 낮춘다 (한 번 낮추면 이 접속 동안 유지)
{let bad=0;setInterval(()=>{if(App.mode!=='battle'||App.paused||App.lowRes){bad=0;return}bad=App.ms>30?bad+1:0;if(bad>=3){App.lowRes=true;App.size()}},1000)}
// 삼성 인터넷 다크 모드 안내: 사이트에서 끌 수 없어서, 처음 한 번 해결 방법을 알려 준다
{const L=Gate.login;Gate.login=function(){L.call(this);let seen;try{seen=localStorage.getItem('djgsSam')}catch{}
  if(seen||!/SamsungBrowser/.test(navigator.userAgent)||!matchMedia('(prefers-color-scheme: dark)').matches)return;
  $('.gate').insertAdjacentHTML('beforeend',`<div class="modal dark samm"><div class="res sam"><h2>색이 이상하게 보이나요?</h2><p>삼성 인터넷의 <b>다크 모드</b>가 게임 색을 바꾸고 있어요. 아래 중 하나를 해 주세요</p><ol><li>삼성 인터넷 <b>메뉴(≡) → 설정 → Labs → 웹사이트 다크 테마 사용</b> 켜기</li><li>또는 메뉴(≡)에서 <b>다크 모드 끄기</b></li><li>또는 <b>크롬</b>으로 열기 (앱 설치도 크롬으로!)</li></ol><a class="btn wide blue" href="${chromeUrl()}">크롬으로 열기</a><button class="btn wide" data-a="samok">확인</button></div></div>`)}}
App.act.samok=function(){try{localStorage.setItem('djgsSam','1')}catch{}$('.samm')?.remove()};
// 안드로이드에서 지금 주소를 크롬으로 여는 링크
const chromeUrl=()=>/Android/.test(navigator.userAgent)?`intent://${location.host}${location.pathname}#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=${encodeURIComponent('https://play.google.com/store/apps/details?id=com.android.chrome')};end`:location.href;
