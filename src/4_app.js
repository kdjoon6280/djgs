// ───────── 4. 저장·소리·화면 ─────────
const Save={
  notes:[],
  KEY:'inkknight1',d:null,
  open(key){this.KEY=key;this.load()},
  peek(key){try{const s=JSON.parse(localStorage.getItem(key));return s&&s.v===1?s:null}catch{return null}},
  raw(key,v){try{v==null?localStorage.removeItem(key):localStorage.setItem(key,v);return true}catch{return false}},
  fresh:()=>({v:1,num:2,bal:3,at:0,merc:[0,0,0],mout:[1,1,1],plv:1,xp:0,name:'기사',skl:[0,0,0,0,0],cdl:0,key:3,rel:{},raid:3,wk:null,noAds:false,gold:120,gem:30,chap:0,max:0,best:{},inv:CFG.slots.map(()=>[0,0,0,0,0]),lv:CFG.slots.map(()=>1),train:0,char:-1,chars:[],pts:1000,foes:null,flog:[],sh:null,devSh:0,devSiege:0,kp:[],defAt:Date.now(),adc:{duel:0,raid:0},mgot:[],msent:0,av:'helm',avs:[],photo:null,adspin:0,due:{gold:0,gem:0,key:0},taxp:{gold:0,gem:0,key:0},tick:5,day:'',patrol:Date.now(),mute:false,speed:1,seen:false}),
  load(){const f=this.fresh();f.inv[0][0]=1;try{const s=JSON.parse(localStorage.getItem(this.KEY));this.d=s&&s.v===1?{...f,...s}:f;this.d.inv.forEach(a=>{while(a.length<CFG.grades.length)a.push(0)});if(s&&s.bal!==3){this.catchUp();this.d.bal=3;this.put()}if(s&&s.plv==null){this.d.plv=Math.min(30,1+Math.round(1.45*this.d.max));this.put()}setHero(this.d.char);if(s&&s.num!==2&&this.d.wk){this.d.wk.boss=0;this.d.wk.b=Meta.base().atk*RAID.ref}this.d.num=2}catch{this.d=f}
    this.daily()},
  untilReset(){const t=new Date,n=new Date(t.getFullYear(),t.getMonth(),t.getDate()+1);return Math.max(0,n-t)},
  daily(){const t=new Date,day=`${t.getFullYear()}-${t.getMonth()+1}-${t.getDate()}`;if(this.d.day!==day){if(this.d.wk&&/^\d+-\d+-\d+$/.test(this.d.day))Tax.settle(this.d.day);this.d.taxp={gold:0,gem:0,key:0};this.d.adspin=0;this.d.adc={duel:0,raid:0,ally:0};this.d.msent=0;this.d.fpay=0;this.d.day=day;this.d.tick=5;this.d.raid=RAID.day;this.put();return true}return false},
  // 예전 밸런스에서 온 기록: 도달 챕터에 맞게 성장치를 채워 준다(줄이지는 않는다)
  catchUp(){const d=this.d,c=d.max;d.train=Math.max(d.train,Math.round(5.8*c));d.lv=d.lv.map(l=>Math.max(l,1+Math.round(3.4*c)));if(c>0)d.inv.forEach(a=>{const g=Math.min(3,c>>1);if(!a.slice(g).some(n=>n))a[g]=1})},
  put(){try{localStorage.setItem(this.KEY,JSON.stringify(Object.assign(this.d,{at:Date.now()})))}catch{}},
};
const Snd={
  ac:null,last:{},
  wake(){try{this.ac??=new(window.AudioContext||window.webkitAudioContext)();this.ac.resume()}catch{}},
  T:{hit:[220,90,.07,'square',.04],crit:[520,120,.12,'square',.06],swing:[900,300,.06,'triangle',.03],hurt:[140,60,.12,'sawtooth',.05],die:[300,50,.18,'triangle',.07],coin:[1200,1800,.07,'sine',.03],cast:[500,900,.1,'sine',.03],boom:[110,30,.28,'sawtooth',.07],ult:[90,900,.5,'sawtooth',.08],tap:[500,760,.06,'triangle',.06],up:[520,1040,.2,'triangle',.08],win:[440,1320,.5,'triangle',.09],lose:[330,80,.6,'triangle',.08]},
  play(k){if(!this.ac||Save.d.mute)return;const n=this.ac.currentTime;if(n-(this.last[k]||0)<.05)return;this.last[k]=n;const[a,b,d,w,g]=this.T[k],o=this.ac.createOscillator(),v=this.ac.createGain();o.type=w;o.frequency.setValueAtTime(a,n);o.frequency.exponentialRampToValueAtTime(b,n+d);v.gain.setValueAtTime(g,n);v.gain.exponentialRampToValueAtTime(.0001,n+d);o.connect(v).connect(this.ac.destination);o.start();o.stop(n+d)},
};
// 성장 계산
const Meta={
  grade:i=>{const a=Save.d.inv[i];for(let g=a.length-1;g>=0;g--)if(a[g])return g;return -1},
  slot(i,lv=Save.d.lv[i],g=this.grade(i)){const s=CFG.slots[i];if(g<0)return null;const m=k=>s[k]?(s.crit||s.dodge?1:CFG.gradeMul[g])*s[k]**(lv-1):1;return{hp:m('hp'),atk:m('atk'),dodge:(s.dodge||0)*(g+1)*(1+.02*(lv-1)),crit:(s.crit||0)*(g+1)*(1+.02*(lv-1))}},
  slotText(i,lv,g){const s=this.slot(i,lv,g);if(!s)return'—';const o=[];if(s.dodge)o.push(`회피 +${(s.dodge*100).toFixed(1)}%`);if(s.crit)o.push(`치명타 +${(s.crit*100).toFixed(1)}%`);if(s.hp>1)o.push('체력 ×'+(s.hp<100?s.hp.toFixed(2):fmt(s.hp)));if(s.atk>1)o.push('공격 ×'+(s.atk<100?s.atk.toFixed(2):fmt(s.atk)));return o.join('<br>')},
  node(n){const k=n%5;return k===4?{i:'fight',t:'공격·체력 +14%',atk:1.14,hp:1.14}:k===3?{i:'guard',t:'방어 +0.6%',def:.006}:k===1?{i:'heart',t:'체력 +13%',hp:1.13}:{i:'sword',t:'공격 +10%',atk:1.1}},
  trainCost:()=>Math.round(28*1.085**Save.d.train),
  lvCost:i=>Math.round(40*1.14**(Save.d.lv[i]-1)),
  base(){const b={hp:CFG.knight.hp,atk:CFG.knight.atk,crit:CFG.knight.crit,critDmg:CFG.knight.critDmg,dodge:0,def:0,grade:Math.max(0,this.grade(0))};
    for(let n=0;n<Save.d.train;n++){const x=this.node(n);b.hp*=x.hp||1;b.atk*=x.atk||1;b.def+=x.def||0}
    CFG.slots.forEach((_,i)=>{const s=this.slot(i);if(s){b.hp*=s.hp;b.atk*=s.atk;b.dodge+=s.dodge;b.crit+=s.crit}});
    const R=this.relic();b.hp*=R.hp;b.atk*=R.atk;b.crit+=R.crit;b.def+=R.def;b.spd=R.spd;b.char=Math.max(0,Save.d.char);b.hp*=CLASSES[b.char].hp;
    const L=GROW.perLv**(Save.d.plv-1);b.hp*=L;b.atk*=L;b.def=Math.min(.4,b.def);b.dodge=Math.min(.4,b.dodge);b.crit=Math.min(.6,b.crit);return b},
  power(){const b=this.base();return Math.round((b.hp*.5+b.atk*8)*(1+b.crit+b.dodge+b.def))},
  rec:c=>REC0*RECG**c,
  canMerge:i=>Save.d.inv[i].some((n,g)=>g<CFG.grades.length-1&&n>=3),
  merge(){const m=[];Save.d.inv.forEach((a,i)=>{for(let g=0;g<CFG.grades.length-1;g++){let n=0;while(a[g]>=3){a[g]-=3;a[g+1]++;n++}if(n)m.push({i,g:g+1,n})}});return m},
  noRelic:Object.freeze({atk:1,hp:1,gold:1,xp:1,spd:1,merc:1,hero:1,boss:1,crit:0,def:0,revive:0}),
  relic(){const r={...this.noRelic};for(const x of RELICS){const q=Save.d.rel[x.id];if(!q)continue;const v=this.relV(x,q.l);if(x.k==='atk')r.atk*=1+v;else r[x.k]+=v}return r},
  relV:(x,l)=>x.k==='revive'?.15+x.v*l:x.v*l,
  relText(x,l){return`${x.t} ${x.k==='revive'?'':'+'}${Math.round(this.relV(x,l)*100)}%`},
  relUp(x){const q=Save.d.rel[x.id];return!!q&&q.l<RELIC.max&&q.c>=RELIC.need(q.l)},
  relOpen(n){const d=Save.d,out=[];if(d.key<n)return null;d.key-=n;for(let i=0;i<n;i++){let r=Math.random(),g=0;while(g<2&&r>=RELIC.g[g].p){r-=RELIC.g[g].p;g++}const L=RELICS.filter(x=>x.g===g),x=L[Math.random()*L.length|0],q=d.rel[x.id];const isNew=!q;if(q)q.c++;else d.rel[x.id]={l:1,c:0};out.push({x,isNew})}return out},
  support(){let s=0;const r=this.relic();for(const m of this.mercOut()){const M=MERCS[m.i],t=M.ratio+M.up*(m.lv-1);s+=M.id==='buff'?t*2:t*r.merc/M.itv}for(const h of this.heroOut()){const H=HERO[h.i];s+=H.m*(1+GROW.heroUp*(h.lv-1))*r.hero/(H.cd*this.cdr())}return 1+s/2.2},
  runGold:()=>Math.round(420*Meta.relic().gold*CFG.goldChap**Save.d.max),
  passLeft(){const d=Save.d;return d.passEnd?Math.max(0,Math.ceil((d.passEnd-Date.now())/864e5)):0},
  passDay(){const d=Save.d,p=PACKS.find(x=>x.id==='pass');if(!this.passLeft())return;d.passDay=d.day;const g=p.dGold*this.runGold();d.gem+=p.dGem;d.gold+=g;Save.notes.push(`<h2>출근 패스</h2><div class="rw">${ic('gem')}<b>+${p.dGem}</b>${ic('gold')}<b>+${fmt(g)}</b></div><p>${this.passLeft()}일 남았어요</p>`)},
  attDay(i){const w=i/7|0,b=ATT.week[i%7],m=ATT.mul[w];if(b.k==='big')return{gold:Math.round(ATT.big.gold*m),gem:Math.round(ATT.big.gem*m),key:Math.round(ATT.big.key*m)};return{[b.k]:Math.round(b.n*m)}},
  attCan(){const d=Save.d;return(d.att?.last)!==d.day},
  attGive(r){const d=Save.d,o={};for(const k in r){const v=k==='gold'?Math.round(r[k]*this.runGold()):r[k];d[k]+=v;o[k]=v}return o},
  mercCost:i=>Save.d.merc[i]?Math.round(MERCS[i].cost*.25*1.2**(Save.d.merc[i]-1)):MERCS[i].cost,
  mercLock(i){const m=MERCS[i],d=Save.d;if(d.merc[i])return d.merc[i]>=d.plv?'레벨 한도':'';return d.plv<m.lvReq||d.max<m.stReq?`Lv${m.lvReq} · ${m.stReq}장 클리어`:''},
  mercOut(){return MERCS.map((_,i)=>({i,lv:Save.d.merc[i]})).filter(m=>m.lv&&Save.d.mout[m.i])},
  heroOut(){return HERO.map((_,i)=>({i,lv:Save.d.skl[i]})).filter(h=>h.lv)},
  heroCost:i=>Save.d.skl[i]?Math.round(HERO[i].cost*.3*1.18**(Save.d.skl[i]-1)):HERO[i].cost,
  heroLock(i){const d=Save.d;return d.plv<HERO[i].lvReq&&!d.skl[i]},
  heroText(i,lv){const h=HERO[i];return`피해 ${Math.round(h.m*(1+GROW.heroUp*(lv-1))*100)}% · ${(h.cd*this.cdr()).toFixed(1)}초`},
  cdr:()=>1-.01*Save.d.cdl, cdCost:()=>Math.round(250*1.24**Save.d.cdl),
  gainXp(v){const d=Save.d;let up=0;d.xp+=Math.round(v);while(d.xp>=GROW.xp(d.plv)){d.xp-=GROW.xp(d.plv);d.plv++;d.gem+=5;up++}return up},
  mercText(i,lv){const m=MERCS[i],r=((m.ratio+m.up*(lv-1))*100);return m.id==='buff'?`내 공격 +${r.toFixed(0)}% · 회복 ${((m.heal+m.healUp*(lv-1))*100).toFixed(1)}%`:`내 공격의 ${r.toFixed(0)}%${m.id==='atk'?' 광역':' 관통'}`},
  roll(bonus=0){let r=Math.random()-bonus,g=0;for(const o of CFG.chestOdds){if(r<o)break;r-=o;g++}g=Math.max(0,Math.min(3,g));const i=Math.random()*6|0;Save.d.inv[i][g]++;return{i,g}},
  patrol(){const m=Math.min(480,(Date.now()-Save.d.patrol)/6e4);return Math.floor(Math.max(SPIN.min,m)*5*CFG.goldChap**Save.d.max)},
};
// 랭킹 창구. 지금은 가상 기사와 겨루고, 온라인 순위로 갈 때 rows()만 서버 조회로 바꾼다
const Rank={
  start(){const t=new Date;t.setHours(0,0,0,0);t.setDate(t.getDate()-(t.getDay()+6)%7);return t},
  id(){const t=this.start();return`${t.getFullYear()}-${t.getMonth()+1}-${t.getDate()}`},
  left(){const t=this.start();t.setDate(t.getDate()+7);return Math.max(0,t-Date.now())},
  frac(){return Math.min(1,Math.max(0,1-this.left()/6048e5))},
  score(){const d=Save.d;return d.max*10+(d.best[d.max]||0)},
  bossKind(){return BIOMES[Math.floor(this.start()/6048e5)%5].boss},
  sync(){const d=Save.d,id=this.id(),w=d.wk;if(w&&w.id===id)return null;let out=null;
    if(w){out=[];for(const k of['stage','boss','pvp']){if((k==='boss'&&!w.boss)||(k==='pvp'&&!w.pn))continue;const r=this.mine(k,1,w);const g=RANK.gem[r-1]||0;if(g){d.gem+=g;out.push({k,r,g})}}}
    d.wk={id,s:this.score(),b:Meta.base().atk*RAID.ref,boss:0,p:d.pts,pn:0,seed:Math.random()*1e4|0};Save.put();return out&&out.length?out:null},
  rows(kind,fr=this.frac(),w=Save.d.wk){const A=['용감한','졸린','번개','새벽','고독한','강철','초코','달빛','무적','은하','폭풍','느긋한','붉은','심야','전설의'],N=['기사','감자','늑대','호빵','검객','만두','여우','방패','고래','두부'],o=[],sd=kind==='boss'?4:kind==='pvp'?8:0;
    for(let r=0;r<RANK.bots;r++){const j=.97+((w.seed*7+r*53)%61)/1000,v=kind==='stage'?Math.max(1+((w.seed+r*13)%6),Math.round(w.s+(26-r*2.1+fr*Math.max(2,14-r*.6))*j)):kind==='pvp'?Math.max(400,Math.round((w.p??1000)+240-r*26+fr*Math.max(0,110-r*7)+(w.seed*3+r*17)%13)):w.b*2.4*.93**r*(.6+.4*fr)*j;o.push({n:A[(r*7+w.seed+sd)%15]+' '+N[(r+w.seed+sd)%10],v})}
    o.push({n:Save.d.name,me:true,v:kind==='stage'?this.score():kind==='pvp'?Save.d.pts:w.boss});o.sort((a,b)=>b.v-a.v||(b.me?1:0)-(a.me?1:0));o.forEach((x,i)=>x.r=i+1);return o},
  mine(k,fr,w){return this.rows(k,fr,w).find(x=>x.me).r},
  // 1~3위 메달: 보스전·PvP는 이번 주에 참가해야 표시
  medals(){const w=Save.d.wk;if(!w)return[];return['stage','boss','pvp'].filter(k=>k==='stage'||(k==='boss'?w.boss:w.pn)).map(k=>({k,r:this.mine(k)})).filter(x=>x.r<4)},
  text(k,v){return k==='pvp'?v.toLocaleString()+'점':k==='stage'?`${Math.floor(v/10)+1}장 ${v%10}웨이브`:v?fmt(v):'기록 없음'},
};
// 세금: 룰렛 보상의 10%를 모아 자정 순위대로 나눈다. 다른 유저 몫은 가상 기사분으로 채운다
const Tax={
  day(){const n=Save.untilReset();return 1-n/864e5},
  pool(k,fr=this.day()){const d=Save.d,m=k==='gold'?TAX.pool.gold*CFG.goldChap**d.max:TAX.pool[k];return m*(.2+.8*fr)+d.taxp[k]},
  share(kind,r,fr){const k=TAX.kind[kind],s=TAX.share[r-1];return s?Math.max(1,Math.floor(this.pool(k,fr)*s/100)):0},
  // 작은 수량은 세금이 1이 될 때까지 쌓아 두었다가 뗀다
  take(k,n){const d=Save.d;d.due[k]+=n*TAX.rate;const t=Math.min(n,Math.floor(d.due[k]+1e-9));d.due[k]-=t;d.taxp[k]+=t;return t},
  settle(day){const d=Save.d,[y,m,q]=day.split('-').map(Number),end=new Date(y,m-1,q+1),[a,b,c]=d.wk.id.split('-').map(Number),fr=Math.min(1,(end-new Date(a,b-1,c))/6048e5),out=[];
    for(const kind of['stage','boss','pvp']){if((kind==='boss'&&!d.wk.boss)||(kind==='pvp'&&!d.wk.pn))continue;const r=Rank.mine(kind,fr,d.wk),g=this.share(kind,r,1);if(g){const k=TAX.kind[kind];d[k]+=g;out.push({kind,r,k,g})}}
    const sh=Guild.title();if(sh){const g={};for(const k of['gold','gem','key']){g[k]=Math.max(1,Math.floor(this.pool(k,1)*GUILD.pay[sh]));d[k]+=g[k]}Save.notes.push(`<h2>${GUILD.title[sh]} 배당</h2><div class="rw">${ic('gold')}<b>+${fmt(g.gold)}</b></div><div class="rw">${ic('gem')}<b>+${g.gem}</b>${ic('key')}<b>+${g.key}</b></div>`)}
    if(out.length)Save.notes.push(`<h2>자정 세금 배당</h2>${out.map(x=>`<div class="rw">${x.r<4?ic('medal'+x.r,'xl'):ic('rank','xl')}<b>${TAX.name[x.kind]} ${x.r}위</b>${ic(x.k)}<b>+${fmt(x.g)}</b></div>`).join('')}`)},
};
const Spin={
  wait(){return Math.max(0,Save.d.patrol+SPIN.min*6e4-Date.now())},
  roll(){let r=Math.random()*100,i=0;for(;i<SPIN.s.length-1;i++){r-=SPIN.s[i].p;if(r<0)break}const s=SPIN.s[i],gross=s.k==='gold'?Meta.patrol()*s.n:s.n,tax=s.k==='none'?0:Tax.take(s.k,gross);if(s.k!=='none')Save.d[s.k]+=gross-tax;return{i,s,gross,tax}},
  label:s=>s.k==='none'?'꽝':s.k==='gold'?'×'+s.n:'+'+s.n,
  draw(cv){const c=cv.getContext('2d'),N=SPIN.s.length,R=290,A=Math.PI*2/N,C=['#ffd06b','#8a84a3','#6ff0d8','#ffb347','#e6c8ff','#ff8a5c','#59c8ff','#c07bff'];c.setTransform(1,0,0,1,300,300);
    SPIN.s.forEach((s,i)=>{c.save();c.rotate(i*A-Math.PI/2);c.beginPath();c.moveTo(0,0);c.arc(0,0,R,-A/2,A/2);c.closePath();c.fillStyle=C[i];c.fill();c.lineWidth=7;c.strokeStyle=INK;c.stroke();c.rotate(Math.PI/2);c.translate(0,-R*.74);c.save();c.scale(1.5,1.5);if(s.k==='none')st(c,pa('M-14 -14L14 14M14 -14L-14 14'),INK,8);else UI_ICONS[s.k](c);c.restore();c.fillStyle=INK;c.textAlign='center';c.font='46px Jua,sans-serif';c.fillText(this.label(s),0,84);c.font='26px Jua,sans-serif';c.fillText(s.p+'%',0,116);c.restore()});
    c.lineWidth=12;c.strokeStyle=INK;c.beginPath();c.arc(0,0,R,0,7);c.stroke()},
};
// 캐릭터 얼굴 그림(한 번만 그려 재사용)
const faces={};
const charFace=i=>faces[i]??=(()=>{const q=document.createElement('canvas');q.width=q.height=144;const c=q.getContext('2d'),k=CLASSES[i],hat=i===2;const z=hat?1.12:i===0?1.3:1.42;c.translate(hat?76:72,72+(hat?74:i===0?60:56)*z);c.scale(z,z);Atlas.draw(c,k.body,0,0,1);return q.toDataURL()})();
const avIc=(k,cls='')=>k==='photo'&&Save.d.photo?`<img class="ph" src="${esc(Save.d.photo)}" alt="">`:k==='helm'||!UI_ICONS[k]?`<img class="ph" src="${charFace(Math.max(0,Save.d.char))}" alt="">`:ic(k,cls);
const medalRow=()=>Rank.medals().map(x=>`<span class="md" title="${TAX.name[x.k]} ${x.r}위">${ic('medal'+x.r)}${ic({stage:'fight',boss:'boss',pvp:'pvp'}[x.k])}</span>`).join('');
// 누르고 있으면 반복되는 버튼(구매·강화·합성·뽑기)
const REPEAT=new Set(['train','slotup','mbuy','sbuy','cdbuy','merge','chest','relup','ropen','bkey','devdo','spin_','gsub_']);
const pkUsed=p=>{const t=Save.d.pkl?.[p.id];if(!t)return false;const a=new Date(t);return p.lim==='d'?a.toDateString()===new Date().toDateString():t>=+Rank.start()};
const shc=(r=Guild.title())=>r?'sh'+r:'';
const gemNote=g=>{const n=Save.d.gem,ok=n>=g;return`<p class="gn">지금 키우는 캐릭터의 보석에서<br><b>${ic('gem')}${g.toLocaleString()}개</b>가 빠져나가요</p><p class="gn2">${ic('gem')} ${n.toLocaleString()} → <b class="${ok?'':'er'}">${ok?(n-g).toLocaleString():(g-n).toLocaleString()+'개 부족'}</b></p>`};
const makeFoes=()=>{const A=['용감한','졸린','번개','새벽','고독한','강철','초코','달빛','무적','은하'],N=['기사','감자','늑대','호빵','검객','만두','여우','방패','고래','두부'],sh=a=>a.map(x=>[Math.random(),x]).sort((p,q)=>p[0]-q[0]).map(x=>x[1]),a=sh(A),n=sh(N);
  return Array.from({length:PVP.foes},(_,i)=>({n:a[i]+' '+n[i],av:AVATARS[(i*4+Save.d.plv)%AVATARS.length].k,lv:Math.max(1,Save.d.plv+Math.round((Math.random()-.5)*4)),z:.82+i*.045+Math.random()*.03,cls:Math.random()*CLASSES.length|0,m:foeMercs(Math.max(1,Save.d.plv)),win:false}))};
// 상대 용병: 레벨이 높을수록 여러 명을 데리고 온다
const foeMercs=lv=>MERCS.map((m,i)=>({i,lv:Math.max(1,Math.round(lv*(.5+Math.random()*.4))),ok:lv>=m.lvReq&&Math.random()<.75})).filter(m=>m.ok).map(({i,lv})=>({i,lv}));
const ago=t=>{const m=Math.max(0,(Date.now()-t)/6e4);return m<1?'방금':m<60?(m|0)+'분 전':m<1440?(m/60|0)+'시간 전':(m/1440|0)+'일 전'};
const Foes={
  beat(f,def){const d=Save.d;d.flog=[{...f,win:false,def:!!def,at:Date.now()},...d.flog.filter(q=>q.n!==f.n)].slice(0,PVP.log)},
  // 자리를 비운 동안 상대가 쳐들어온 기록(점수는 잃지 않는다)
  defend(){const d=Save.d;let n=Math.min(3,Math.floor((Date.now()-d.defAt)/(PVP.defHour*36e5)));if(n<=0)return;d.defAt=Date.now();while(n--)if(Math.random()<.5)this.beat(makeFoes()[Math.random()*10|0],true)},
};
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const dhms=t=>{const d=Math.floor(t/864e5);return(d?d+'일 ':'')+hms(t%864e5)};
const REC0=320,RECG=2.08;
const hms=t=>{t=Math.ceil(t/1000);const p=n=>String(n).padStart(2,'0');return`${p(t/3600|0)}:${p((t/60|0)%60)}:${p(t%60)}`};
// 광고·결제 창구. 지금은 테스트용이고, 앱 출시 때 이 두 객체만 실제 SDK(AdMob·인앱결제)로 바꾼다
const Ads={live:false,show(done){if(Save.d.noAds){done();return}
  let n=SHOP.adSec;$('#dyn').innerHTML=`<div class="modal adv"><div>${ic('ad','hero')}<h2>광고 자리</h2><p>테스트 광고예요</p><b id="adn">${n}</b><button class="btn wide" id="adb" disabled>${ic('gem')}<span>보상 받기</span></button></div></div>`;$('#adb').innerHTML='<span>'+n+'초</span>';
  const h=setInterval(()=>{const b=$('#adb');if(!b){clearInterval(h);return}n--;$('#adn').textContent=Math.max(0,n);b.innerHTML=`<span>${n>0?n+'초':'보상 받기'}</span>`;if(n<=0){clearInterval(h);b.disabled=false;b.onclick=()=>{b.onclick=null;$('#dyn').innerHTML='';done()}}},1000)}};
const Store={live:false,pay(p,done){$('#dyn').innerHTML=`<div class="modal dark"><div class="res">${ic(p.ic||(p.gem?'gem':p.key?'key':'noad'),'hero')}<h2>${p.n||(p.gem?'보석 '+p.gem:p.key?'유물 열쇠 '+p.key+'개':'광고 제거')}</h2>${p.t?`<p>${p.t}</p>`:''}<p class="won">${p.won.toLocaleString()}원</p><p class="test">테스트 결제예요. 실제 돈은 나가지 않아요.</p><div class="two"><button class="btn gray" data-a="shut">취소</button><button class="btn" id="payb">테스트 구매</button></div></div></div>`;
  $('#payb').onclick=e=>{e.currentTarget.onclick=null;done()}}};
const slotIc=i=>i?CFG.slots[i].id:WEAPON[Math.max(0,Save.d.char)].ic,slotN=i=>i?CFG.slots[i].n:WEAPON[Math.max(0,Save.d.char)].n;
const look=()=>heroLook(Save.d.char,Math.max(0,Meta.grade(0)));
const chapName=c=>BIOMES[c%5].n+(c>=5?' '+(1+(c/5|0)):'');
const $=s=>document.querySelector(s);
const App={
  tab:'fight',paused:true,acc:0,last:0,ms:16,bgKey:'',layered:true,W:390,H:780,
  init(){
    Save.d=Save.fresh();Atlas.bake();
    this.cv={bg:$('#c-bg'),act:$('#c-act'),fx:$('#c-fx')};this.cx=Object.fromEntries(Object.entries(this.cv).map(([k,v])=>[k,v.getContext('2d')]));
    this.b=new Battle(e=>this.on(e));this.mode='gate';
    new ResizeObserver(()=>this.size()).observe($('#app'));this.size();
    document.addEventListener('pointerdown',()=>Snd.wake());
    document.addEventListener('click',e=>{const t=e.target.closest('[data-a]');if(!t||t.disabled)return;if(this.held&&Date.now()-this.held<400){this.held=0;return}Snd.play('tap');const[a,...r]=t.dataset.a.split(':');this.act[a]?.call(this,...r)});
    // 길게 누르면 반복
    let hT,hI;const hS=()=>{clearTimeout(hT);clearInterval(hI);hT=hI=0};document.addEventListener('pointerdown',e=>{const t=e.target.closest('[data-a]');if(!t||t.disabled)return;const[a,...r]=t.dataset.a.split(':');if(!t.hasAttribute('data-hold')&&!REPEAT.has(a))return;hS();this.held=0;const id=e.pointerId;for(const n of['pointerup','pointercancel','lostpointercapture','touchend','touchcancel','mouseup'])t.addEventListener(n,hS,{once:true});const up=q=>{if(q.pointerId===id)hS()};document.addEventListener('pointerup',up,{capture:true,once:true});hT=setTimeout(()=>{hI=setInterval(()=>{this.held=Date.now();this.act[a]?.call(this,...r)},90)},380)});
    for(const n of['touchend','touchcancel','mouseup','pointercancel','visibilitychange'])document.addEventListener(n,hS,{capture:true});for(const n of['pointerup','pointercancel','blur'])addEventListener(n,hS);document.addEventListener('contextmenu',e=>{if(e.target.closest('#app')&&!e.target.closest('input,textarea'))e.preventDefault()});
    addEventListener('keydown',e=>{if(e.code==='Space'&&this.mode==='battle'&&!this.paused){e.preventDefault();this.act.ult.call(this)}});
    document.addEventListener('visibilitychange',()=>{if(document.hidden&&this.mode==='battle'&&!this.paused)this.act.pause.call(this)});
    setInterval(()=>{if(this.mode!=='home')return;if(!$('#dyn').innerHTML&&(Save.daily()||Save.notes.length)){this.draw();this.after();return}document.querySelectorAll('[data-cdn]').forEach(e=>e.textContent=hms(Save.untilReset()));const sp=$('#spw');if(sp&&!sp.dataset.busy){const w=Spin.wait(),b=$('#spgo');b.disabled=w>0;b.innerHTML=w>0?hms(w):'돌리기'}const p=$('#pt');if(p)p.textContent=Spin.wait()>0?hms(Spin.wait()).slice(3):'돌리기!'},500);
    requestAnimationFrame(t=>this.loop(t));
  },
  size(){const a=$('#app'),w=a.clientWidth,h=a.clientHeight;if(!w||!h)return;const s=w/this.W;this.H=h/s;const d=Math.min(this.lowRes?1.5:2.5,(window.devicePixelRatio||1))*s;
    for(const k in this.cv){const q=k==='bg'?Math.min(d,2):d;this.cv[k].width=Math.round(this.W*q);this.cv[k].height=Math.round(this.H*q);this.cx[k].setTransform(q,0,0,q,0,0)}
    $('#ui').style.cssText=`width:${this.W}px;height:${this.H}px;transform:scale(${s})`;this.bgKey='';this.ground()},
  ground(){this.b.G=this.mode==='battle'?this.H-260:this.mode==='gate'?this.H*.56:this.H*.61;this.b.knight.y=this.b.G},
  loop(t){
    requestAnimationFrame(q=>this.loop(q));let dt=Math.min(.05,(t-this.last)/1000);this.last=t;if(!(dt>0))return;
    this.ms+=(dt*1000-this.ms)*.05;this.b.lod=this.ms>26;
    const c0=performance.now();
    if(this.mode==='battle'&&!this.paused){const b=this.b;if(b.stop>0){b.stop-=dt;dt*=.15}dt*=Save.d.speed;for(let n=Math.ceil(dt/.02),i=0;i<n&&!this.paused;i++)this.b.tick(dt/n);this.hudFast()}
    else if(this.mode==='gate'){this.ht=(this.ht||0)+dt;this.b.scroll+=dt*70}
    else if(this.mode==='home'){this.ht=(this.ht||0)+dt}
    else this.b.tickFx(dt);
    this.render();this.cpu=(this.cpu||0)*.95+(performance.now()-c0)*.05;
  },
  render(){
    const b=this.b,bi=this.mode==='battle'?b.bi:this.mode==='gate'?0:Save.d.chap%5,key=bi+'|'+Math.round(b.scroll*2)+'|'+this.mode+this.H;
    if(key!==this.bgKey||!this.layered){this.bgKey=key;Scenery.draw(this.cx.bg,bi,b.scroll,this.W,this.H,b.G)}
    const c=this.cx.act,x=this.cx.fx;c.clearRect(0,0,this.W,this.H);x.clearRect(0,0,this.W,this.H);
    if(this.mode==='gate'){if(Gate.parade)[[3,52],[2,140],[1,228],[0,320]].forEach(([i,q],n)=>drawKnight(c,q,b.G+16,.82,{...heroLook(i,0),t:(this.ht||0)+n,wp:((this.ht||0)+n)*11,walk:1}));return}
    if(this.mode==='home'){if(this.tab==='fight'){const s=this.H<700?1:1.15,mo=Meta.mercOut();mo.forEach((m,n)=>drawMerc(c,m.i,[140,112,86][n],b.G+[22,10,18][n],s*GROW.merc,{t:this.ht+n,grade:Math.min(5,m.lv/10|0)}));drawKnight(c,195,b.G+16,s,{...look(),t:this.ht})}
      return}
    c.save();x.save();if(b.shake>0){const q=()=>(Math.random()-.5)*b.shake;const i=q(),j=q();c.translate(i,j);x.translate(i,j)}
    if(b.zoom>0&&this.mode==='battle'){const z=1+.035*b.zoom;for(const q of[c,x]){q.translate(190,b.G);q.scale(z,z);q.translate(-190,-b.G)}}
    b.drawActors(c);b.drawFx(x);c.restore();x.restore();
  },
  // ── 고정 UI(가끔 갱신) ──
  home(){$('#gate').innerHTML='';this.mode='home';this.b.scroll=0;this.paused=true;Mail.hello();this.ground();this.bgKey='';this.draw()},
  draw(){
    Save.daily();const won=Rank.sync();const d=Save.d,top=`<div class="top"><button class="pf" data-a="prof" aria-label="프로필"><span class="av ${shc()}">${avIc(d.av)}</span><span class="pn"><span class="nr"><b class="${shc()&&'nm'+shc()}">${esc(d.name)}</b>${Guild.title()?`<em class="tt ${shc()}">${GUILD.title[Guild.title()]}</em>`:medalRow()}</span><span class="xp"><i style="transform:scaleX(${d.xp/GROW.xp(d.plv)})"></i><em>Lv ${d.plv}</em></span></span></button><span class="pill">${ic('gold')}<b>${fmt(d.gold)}</b></span><span class="pill">${ic('gem')}<b>${fmt(d.gem)}</b></span><span class="pill">${ic('key')}<b>${fmt(d.key)}</b></span></div>`;
    const dot={shop:false,merc:MERCS.some((m,i)=>!Meta.mercLock(i)&&d.gold>=Meta.mercCost(i)),armor:d.key>0||RELICS.some(x=>Meta.relUp(x))||CFG.slots.some((_,i)=>Meta.canMerge(i))||d.gem>=CFG.chestGem,fight:false,train:d.gold>=Meta.trainCost()||HERO.some((h,i)=>!Meta.heroLock(i)&&d.gold>=Meta.heroCost(i))};
    const tabs=[['shop','shop','상점'],['gear','armor','장비'],['fight','fight','전투'],['merc','merc','용병'],['train','train','단련']].map(([k,i,n])=>`<button class="tab ${this.tab===k?'on':''}" data-a="tab:${k}" aria-label="${n}">${ic(i)}<span>${n}</span>${dot[i]?'<u></u>':''}</button>`).join('');
    $('#stat').innerHTML=top+this.page[this.tab].call(this)+`<nav>${tabs}</nav>`;$('#dyn').innerHTML='';
    if(won)Save.notes.push(`<h2>주간 랭킹 보상</h2>${won.map(x=>`<div class="rw">${x.r<4?ic('medal'+x.r,'xl'):ic('rank','xl')}<b>${TAX.name[x.k]} ${x.r}위</b>${ic('gem')}<b>+${x.g}</b></div>`).join('')}`);
    if(Save.notes.length){const h=Save.notes.shift();Save.put();Snd.play('win');$('#dyn').innerHTML=`<div class="modal dark" data-a="shut"><div class="res">${h}</div></div>`}
  },
  page:{
    fight(){const d=Save.d,c=d.chap,lock=c>d.max,best=d.best[c]||0,pt=Meta.patrol();
      return`<h1 class="chap"><small>${c+1}</small>${chapName(c)}</h1>
      <div class="pips">${Array.from({length:10},(_,i)=>`<i class="${i<best?'on':''} ${i===4||i===9?'big':''}">${i===9?ic('boss'):''}</i>`).join('')}</div>
      <div class="rec ${Meta.power()>=Meta.rec(c)?'ok':''}">${ic('fight')}${fmt(Meta.power())} / 권장 ${fmt(Meta.rec(c))}</div>
      <button class="arr l" data-a="chap:-1" ${c?'':'disabled'} aria-label="이전 챕터">${ic('play')}</button><button class="arr r" data-a="chap:1" aria-label="다음 챕터" ${c>d.max?'disabled':''}>${ic('play')}</button>
      <button class="patrol" data-a="spin" aria-label="룰렛">${ic('wheel')}<b id="pt">${Spin.wait()>0?hms(Spin.wait()).slice(3):'돌리기!'}</b>${Spin.wait()>0?'':'<u></u>'}</button>
      <button class="raid pvp" data-a="pvp" aria-label="PvP">${ic('pvp','xl')}<b>PvP</b>${d.tick?`<u class="n">${d.tick}</u>`:''}</button>
      <button class="go ${lock?'lock':''}" data-a="start" ${lock?'disabled':''} aria-label="출전">${ic(lock?'lock':'fight','xl')}${d.seen?'':'<em class="tapme"></em>'}</button>
      <button class="raid gw" data-a="guild:siege" aria-label="길드전">${ic('corp','xl')}<b>길드전</b><u class="n" id="gn" ${Guild.alert()?'':'hidden'}>!</u></button>
      <button class="raid" data-a="raidpop" aria-label="보스전">${ic('boss','xl')}<b>보스전</b>${d.raid?`<u class="n">${d.raid}</u>`:''}</button>
      <button class="rankb frb" data-a="fr:list" aria-label="친구">${ic('friend','xl')}<b>친구</b><u class="n" id="fn" ${Fr.inc().length?'':'hidden'}>${Fr.inc().length}</u></button>
      <button class="rankb attb" data-a="att" aria-label="출석">${ic('cal','xl')}<b>출석</b>${Meta.attCan()?'<u></u>':''}</button>
      <button class="rankb mailb" data-a="mail:in" aria-label="우편함">${ic('mail','xl')}<b>우편</b><u class="n" id="mn" ${Mail.unread()?'':'hidden'}>${Mail.unread()}</u></button>
      <button class="rankb" data-a="rank:stage" aria-label="랭킹">${ic('rank','xl')}<b>랭킹</b></button>${Gate.slot==='dev'?`<button class="devb" data-a="dev">DEV</button>`:''}`},
    merc(){const d=Save.d;return`<section class="sheet mercs">${MERCS.map((m,i)=>{const lv=d.merc[i],on=lv&&d.mout[i],c=Meta.mercCost(i),lk=Meta.mercLock(i);return`<div class="mc ${on?'on':''}" style="--c:${m.c}"><canvas class="mcv" data-m="${i}" width="260" height="300"></canvas><div class="mi"><b>${m.n}</b><em>${ic(m.ic)}${m.k}${lv?' · Lv'+lv:''}</em><small>${Meta.mercText(i,lv||1)}</small>${lv?`<small class="nx">다음 ${Meta.mercText(i,lv+1)}</small>`:''}<div class="mb">${lv?`<button class="btn ${on?'blue':'gray'}" data-a="msel:${i}">${on?'출전 중':'쉬는 중'}</button>`:''}${lk?`<span class="lkb">${ic('lock')}${lk}</span>`:`<button class="btn" data-a="mbuy:${i}" ${d.gold>=c?'':'disabled'} aria-label="${lv?'강화':'고용'}">${lv?ic('train'):'고용'}<span>${ic('gold')}${fmt(c)}</span></button>`}</div></div></div>`}).join('')}</section>`},
    gear(){const tb=`<div class="two tabs2"><button class="btn ${this.gs?'gray':'blue'}" data-a="gsub:">장비</button><button class="btn ${this.gs?'blue':'gray'}" data-a="gsub:r">유물${Save.d.key||RELICS.some(x=>Meta.relUp(x))?'<u></u>':''}</button></div>`;if(this.gs)return this.page.relics.call(this,tb);const d=Save.d,b=Meta.base(),any=CFG.slots.some((_,i)=>Meta.canMerge(i));
      const cell=i=>{const g=Meta.grade(i),s=CFG.slots[i],n=g>=0&&g<CFG.grades.length-1?d.inv[i][g]:0;return`<button class="slot" style="--c:${g<0?'#57506e':CFG.grades[g].c}" data-a="slot:${i}" aria-label="${slotN(i)}">${ic(slotIc(i),g<0?'off':'')}<small>${g<0?'':'Lv'+d.lv[i]}</small><span class="mg">${g<0||g>3?'':[0,1,2].map(k=>`<i class="${k<n?'on':''}"></i>`).join('')}</span>${Meta.canMerge(i)?'<u></u>':''}</button>`};
      return`<section class="sheet gear">${tb}<div class="doll"><div>${[1,2,4].map(cell).join('')}</div><div class="dw"><canvas id="doll" width="390" height="660"></canvas><button class="chsw" data-a="chars">${CLASSES[Math.max(0,d.char)].n} <i>교체</i></button></div><div>${[0,3,5].map(cell).join('')}</div></div>
      <div class="stats"><span>${ic('heart')}${fmt(b.hp)}</span><span>${ic('sword')}${fmt(b.atk)}</span><span>${ic('crit')}${(b.crit*100).toFixed(0)}%</span><span>${ic('guard')}${(b.def*100).toFixed(0)}%</span></div>
      <div class="two"><button class="btn blue" data-a="merge" ${any?'':'disabled'}>${ic('merge')}<span>합성<small class="pct">성공률 100%</small></span></button><button class="btn" data-a="chest" ${d.gem>=CFG.chestGem?'':'disabled'}>${ic('chest')}<span>${ic('gem')}${CFG.chestGem}</span></button></div></section>`},
    relics(tb){const d=Save.d;return`<section class="sheet relics">${tb}<div class="rgrid">${RELICS.map((x,i)=>{const q=d.rel[x.id],c=RELIC.g[x.g].c,nd=q?RELIC.need(q.l):1,mx=q&&q.l>=RELIC.max;return`<button class="slot rl" style="--c:${q?c:'#57506e'}" data-a="relic:${i}" aria-label="${x.n}">${ic(x.id,q?'':'off')}<small>${q?'Lv'+q.l:''}</small><span class="rp"><i style="transform:scaleX(${q?mx?1:Math.min(1,q.c/nd):0})"></i><em>${q?mx?'최대':q.c+'/'+nd:'미획득'}</em></span>${Meta.relUp(x)?'<u></u>':''}</button>`}).join('')}</div>
      <p class="odds">${RELIC.g.map(g=>`<span style="color:${g.c}">${g.n} ${Math.round(g.p*100)}%</span>`).join('')}</p><div class="two"><button class="btn" data-a="ropen:1" ${d.key>0?'':'disabled'}>${ic('relic')}<span>${ic('key')}1</span></button><button class="btn blue" data-a="ropen:10" ${d.key>9?'':'disabled'}>${ic('relic')}<span>${ic('key')}10</span></button></div><p class="kc">${ic('key')} 보유 ${d.key}개 <button class="lnk" data-a="tab:shop">열쇠 구매</button></p></section>`},
    train(){const tb=`<div class="two tabs2"><button class="btn ${this.sub?'gray':'blue'}" data-a="sub:">능력</button><button class="btn ${this.sub?'blue':'gray'}" data-a="sub:s">스킬</button></div>`;if(this.sub)return this.page.skills.call(this,tb);const n=Save.d.train,cost=Meta.trainCost(),L=[];for(let k=n+4;k>=n;k--){const x=Meta.node(k);L.push(`<div class="node ${k===n?'now':''} ${k%5===4?'big':''}" style="margin-left:${(k%2?64:-64)}px">${ic(x.i)}<b>${k===n||k%5===4?x.t:''}</b></div>`)}
      return`<section class="sheet train">${tb}<h2>단련 <small>${n}단계</small></h2><div class="stats"><span>${ic('sword')}${fmt(Meta.base().atk)}</span><span>${ic('heart')}${fmt(Meta.base().hp)}</span></div><div class="path">${L.join('')}</div><button class="btn wide" data-a="train" ${Save.d.gold>=cost?'':'disabled'}>${ic('train')}<span>${ic('gold')}${fmt(cost)}</span></button></section>`},
    shop(){const d=Save.d,w=n=>n.toLocaleString()+'원';return`<section class="sheet shop"><p class="test">테스트 상점 · 실제 결제 없음</p>
      <div class="packs">${PACKS.map((p,i)=>{const own=p.once&&d.bought?.includes(p.id)||p.lim&&pkUsed(p),pl=p.id==='pass'&&Meta.passLeft();return`<button class="pk" data-a="buypk:${i}" ${own?'disabled':''}>${p.tag&&!own?`<i class="plus">${p.tag}</i>`:''}${ic(p.ic,'xl')}<span><b>${p.n}</b><small>${p.gold&&!p.days?`${ic('gold')}${fmt(p.gold*Meta.runGold()*(p.id==='gold_l'?1.15:1))} `:''}${p.t}${pl?` · ${pl}일 남음`:''}</small></span><em>${own?p.lim?(p.lim==='d'?'내일 다시':'다음 주에'):'구매 완료':w(p.won)}</em></button>`}).join('')}</div>
      <button class="noads" data-a="buyads" ${d.noAds?'disabled':''}>${ic('noad','xl')}<span><b>광고 제거</b><small>광고 없이 바로 보상 · 하루 횟수는 같아요</small></span><em>${d.noAds?'구매 완료':w(SHOP.noAds.won)}</em></button>
      <div class="keys">${[[1,RELIC.gem1],[10,RELIC.gem10]].map(([n,g])=>`<button class="keyc" data-a="bkey:${n}" ${d.gem>=g?'':'disabled'}>${ic('key')}<b>×${n}</b><em>${ic('gem')}${g}</em></button>`).join('')}<button class="keyc" data-a="cashkey">${ic('key')}<b>×${RELIC.cash.key}</b><em>${w(RELIC.cash.won)}</em></button></div>
      <div class="gems">${SHOP.gems.map((g,i)=>`<button class="gemc" data-a="buygem:${i}">${g.plus?`<i class="plus">+${g.plus}%</i>`:''}${ic('gem','xl')}<b>${g.gem.toLocaleString()}</b><em>${w(g.won)}</em></button>`).join('')}</div></section>`},
    skills(tb){const d=Save.d,cm=d.cdl>=GROW.cdMax,cc=Meta.cdCost();return`<section class="sheet train">${tb}<div class="srs">${HERO.map((h,i)=>{const lv=d.skl[i],lk=Meta.heroLock(i),c=Meta.heroCost(i);return`<div class="sr ${lk?'lk':''}" style="--c:${h.c}"><span class="si2">${ic(h.id,lk?'off':'')}</span><span class="sn"><b>${h.n}${lv?` <em>Lv${lv}</em>`:''}</b><small>${Meta.heroText(i,lv||1)}</small><small class="nx">${lv?'다음 '+Meta.heroText(i,lv+1):h.t}</small></span>${lk?`<span class="lkb">${ic('lock')}Lv ${h.lvReq}</span>`:`<button class="btn" data-a="sbuy:${i}" ${d.gold>=c?'':'disabled'}>${lv?ic('train'):'해금'}<span>${ic('gold')}${fmt(c)}</span></button>`}</div>`}).join('')}
      <div class="sr cd" style="--c:#4fd8b4"><span class="si2">${ic('spd')}</span><span class="sn"><b>쿨타임 감소 <em>Lv${d.cdl}</em></b><small>모든 스킬 -${d.cdl}%${cm?' (최대)':` → -${d.cdl+1}%`}</small></span><button class="btn" data-a="cdbuy" ${!cm&&d.gold>=cc?'':'disabled'}>${ic('train')}<span>${cm?'최대':ic('gold')+fmt(cc)}</span></button></div></div></section>`},
  },
  after(){document.querySelectorAll('.mcv').forEach(q=>{const i=+q.dataset.m,c=q.getContext('2d');c.scale(2.6,2.6);drawMerc(c,i,44,104,1.05,{t:.4,grade:Math.min(5,Save.d.merc[i]/10|0)})});const k=$('#doll');if(k){const c=k.getContext('2d');c.scale(2.6,2.6);drawKnight(c,66,205,1.5,{...look(),t:.4})}},
  // 사진은 이 기기 안에서만 160px로 줄여 저장한다
  photo(file){if(!file)return;const u=URL.createObjectURL(file),im=new Image,bad=()=>{URL.revokeObjectURL(u);const m=$('#avm');if(m)m.textContent='이 사진은 열 수 없어요. JPG나 PNG로 골라 주세요'};im.onerror=bad;
    im.onload=()=>{try{const n=160,q=document.createElement('canvas'),s=Math.min(im.naturalWidth,im.naturalHeight);q.width=q.height=n;q.getContext('2d').drawImage(im,(im.naturalWidth-s)/2,(im.naturalHeight-s)/2,s,s,0,0,n,n);Save.d.photo=q.toDataURL('image/jpeg',.82);Save.d.av='photo';URL.revokeObjectURL(u);Save.put();Snd.play('up');this.draw();this.after();this.act.avs.call(this)}catch{bad()}};im.src=u},
  // ── 전투 UI ──
  begin(o){o.mercs=Meta.mercOut();o.hero=Meta.heroOut();o.cdr=Meta.cdr();o.rl=Meta.relic();Save.d.seen=true;Save.put();this.mode='battle';this.ground();this.b.scroll=0;this.b.start(o);this.paused=false;this.opts=o;this.hud();this.pickN=o.mode==='run'?0:3;if(this.pickN)this.pick()},
  hud(){
    const b=this.b,run=b.o.mode==='run';
    $('#stat').innerHTML=`<div class="top bt"><button class="rb" data-a="pause" aria-label="일시정지">${ic('pause')}</button><button class="rb sp2" data-a="speed" aria-label="배속">x${Save.d.speed}</button>${run?`<div class="wv">${Array.from({length:b.W()},(_,i)=>`<i class="${i+1<b.wave?'on':i+1===b.wave?'cur':''}">${i===b.W()-1?ic('boss'):''}</i>`).join('')}</div>`:b.o.mode==='raid'?`<div class="raidh"><div class="tm"><i id="rt"></i><span id="rs"></span></div><b id="rd">0</b></div>`:`<div class="wv vs">${ic('pvp')}<b>${esc(b.o.foe.n)}</b></div>`}<span class="pill">${ic('gold')}<b id="hgold">0</b></span></div>
     <div class="panel"><div class="rage" ${run?"":"hidden"}><i id="rg"></i>${ic('cdm')}</div><div class="sk" id="sk"></div><div class="bot"><button class="ult" id="ult" data-a="ult" aria-label="필살기"><i id="uf"></i>${ic('combo','xl')}</button><div class="hs">${HERO.map((h,i)=>{const on=b.hero.find(x=>x.i===i);return`<span class="si hk ${on?'':'emp'}" style="--c:${h.c}">${on?`${ic(h.id)}<i class="cdm" data-h="${i}"></i>`:''}</span>`}).join('')}</div></div></div>`;
    this.skillRow();this._g=-1;this.hudFast();
  },
  skillRow(){const k=this.b.knight,ids=Object.keys(k.skills),act=SYN.filter(s=>k.has(s));
    $('#sk').innerHTML=ids.map(id=>`<button class="si" style="--c:${SKILLS[id].c}" data-a="info:${id}" aria-label="${SKILLS[id].n}">${ic(id)}<i class="cdm" data-cd="${CASTS[id]?id:''}"></i><b>${k.lv(id)}</b>${act.some(s=>s.a===id||s.b===id)?'<u></u>':''}</button>`).join('')||Array(6).fill('<span class="si emp"></span>').join('');
    this.cdEls=[...document.querySelectorAll('[data-cd]')].filter(e=>e.dataset.cd)},
  hudFast(){ // 자주 변하는 값만: transform 변경이라 고정 UI는 다시 그려지지 않는다
    const b=this.b,g=$('#rg');if(!g)return;g.style.transform=`scaleX(${Math.min(1,b.rage/b.needRage())})`;$('#uf').style.transform=`scaleY(${b.ult/100})`;$('#ult').classList.toggle('rdy',b.ult>=100);
    if($('#rt')){$('#rt').style.transform=`scaleX(${b.left/RAID.sec})`;$('#rs').textContent=b.left.toFixed(1);$('#rd').textContent=fmt(b.dealt)}
    for(const e of document.querySelectorAll('[data-h]')){const h=b.hero.find(x=>x.i===+e.dataset.h);e.style.transform=`scaleY(${Math.max(0,Math.min(1,h.cd/(HERO[h.i].cd*b.cdr)))})`}
    if(this._g!==b.gold){this._g=b.gold;$('#hgold').textContent=fmt(b.gold)}
    for(const e of this.cdEls){const id=e.dataset.cd;e.style.transform=`scaleY(${Math.max(0,Math.min(1,(b.cds[id]??0)/(SKILLS[id].cd*b.cdr)))})`}
  },
  on(e){({wave:()=>this.mode==='battle'&&$('#rg')&&this.hud(),hud(){},pick:()=>this.pick(),event:()=>this.event(),win:()=>setTimeout(()=>this.result(true),900),lose:()=>setTimeout(()=>this.lost(),900)})[e]?.()},
  modal(h,cls=''){this.paused=true;$('#dyn').innerHTML=`<div class="modal ${cls}">${h}</div>`},
  close(){$('#dyn').innerHTML='';this.paused=this.mode!=='battle';this._info=false},
  pick(){
    const k=this.b.knight,pool=Object.keys(SKILLS).filter(i=>k.lv(i)<SKILL_MAX),out=[],act=Object.keys(k.skills).filter(i=>SKILLS[i].cd).length;
    while(out.length<3&&pool.length){const w=pool.map(i=>(k.lv(i)?1.7:1)*(act<1&&SKILLS[i].cd?2.5:1)*(SYN.some(s=>(s.a===i&&k.lv(s.b))||(s.b===i&&k.lv(s.a)))?1.4:1));let r=Math.random()*w.reduce((a,b)=>a+b),j=0;while((r-=w[j])>0)j++;out.push(pool.splice(Math.min(j,pool.length-1),1)[0])}
    if(!out.length){this.close();return}
    Snd.play('up');
    this.modal(`<div class="cards">${out.map((id,i)=>{const s=SKILLS[id],l=k.lv(id),sy=!l&&SYN.find(q=>(q.a===id&&k.lv(q.b))||(q.b===id&&k.lv(q.a)));return`<button class="card" style="--c:${s.c};--i:${i}" data-a="learn:${id}"><span class="ci">${ic(id,'xl')}</span><span class="cb"><b>${s.n}</b><small>${s.t}</small>${sy?`<span class="syn">${ic(sy.a)}${ic(sy.b)}<em>${sy.n}</em></span>`:''}</span><span class="st">${[0,1,2,3,4].map(n=>`<i class="${n<l?'on':n===l?'nx':''}"></i>`).join('')}</span></button>`}).join('')}</div>`,'dark');
  },
  event(){const t=this.b.wave===3?[['well','heart','체력 +45%','heal'],['train','sword','공격 +10%','pow']]:[['altar','cdm','체력 -25% · 스킬 2개','pact'],['well','heart','체력 +45%','heal']];
    this.modal(`<div class="evs">${t.map(([a,b,n,k])=>`<button class="ev" data-a="ev:${k}">${ic(a,'hero')}<b>${ic(b)}${n}</b></button>`).join('')}</div>`,'dark')},
  lost(){const b=this.b;if(b.o.mode==='run'&&Fr.canSummon())this.act.ally.call(this,'dead');else this.result(false)},
  result(win){
    const b=this.b,d=Save.d;let h='';
    if(b.o.siege)h=Guild.after(b.dealt);
    else if(b.o.mode==='raid'){d.raid--;const best=b.dealt>d.wk.boss;if(best)d.wk.boss=b.dealt;const gold=Math.round(50*CFG.goldChap**d.max);d.gold+=gold;d.gem+=RAID.gem;d.key+=win?1:0;
      h=`<p>${best?'이번 주 최고 기록!':'최고 '+fmt(d.wk.boss)}</p><b class="bigd">${fmt(b.dealt)}</b><div class="rw">${ic('rank')}<b>${Rank.mine('boss')}위</b></div><div class="rw">${ic('gold')}<b>+${fmt(gold)}</b>${ic('gem')}<b>+${RAID.gem}</b>${win?ic('key')+'<b>+1</b>':''}</div>`}
    else if(b.o.friend){const pay=(d.fpay||0)<FRIEND.rewards;b.pay=pay;if(pay){d.fpay=(d.fpay||0)+1;const g=Math.round(FRIEND.gold*CFG.goldChap**d.max*(win?1:.5));d.gold+=g;if(win)d.gem+=FRIEND.gem;h=`<div class="rw">${ic('gold')}<b>+${fmt(g)}</b>${win?ic('gem')+`<b>+${FRIEND.gem}</b>`:''}</div><p>오늘 친구 대결 보상 ${d.fpay}/${FRIEND.rewards}</p>`}else h='<p>오늘 친구 대결 보상은 다 받았어요</p>'}
    else if(b.o.mode==='arena'){d.tick--;const fo=b.o.foe,rv=b.o.rev,gm=rv?PVP.revGem:PVP.gem,dl=win?Math.round(22*fo.z**2*(rv?PVP.revenge:1)):-10;d.pts=Math.max(0,d.pts+dl);d.wk.pn=(d.wk.pn||0)+1;if(win){d.gem+=gm;if(rv)d.flog=d.flog.filter(q=>q!==fo);else{fo.win=true;if(d.foes&&d.foes.every(q=>q.win))d.foes=null}}else Foes.beat(fo)
      h=`<div class="rw">${ic('pvp')}<b>${d.pts}점 (${dl>0?'+':''}${dl})</b></div><div class="rw">${ic('rank')}<b>${Rank.mine('pvp')}위</b>${win?ic('gem')+`<b>+${gm}</b>`:''}</div>${win?rv?'<p>복수 성공!</p>':'':'<p>복수 목록에 기록했어요</p>'}`}
    else{if(b.o.mode==='raid'){}const c=b.o.chapter,w=win?10:b.wave-1,first=win&&c>=d.max;d.key+=b.keys;const bonus=Math.round(Meta.relic().gold*60*CFG.goldChap**c*w/10*(win?2:1)),gold=b.gold+bonus,gem=Math.ceil(w/2)+(win?5:0)+(first?20:0);d.gold+=gold;d.gem+=gem;d.best[c]=Math.max(d.best[c]||0,w);
      const it=[];if(w>=3)it.push(Meta.roll());if(win){it.push(Meta.roll(.1));if(first)it.push(Meta.roll(.3))}if(first)d.max=c+1;if(win&&d.chap===c&&first)d.chap=c+1;
      h=`<div class="rw">${ic('gold')}<b>+${fmt(gold)}</b>${ic('gem')}<b>+${gem}</b>${b.keys?`${ic('key')}<b>+${b.keys}</b>`:''}</div><div class="drops">${it.map((x,i)=>`<span class="slot" style="--c:${CFG.grades[x.g].c};animation-delay:${.2+i*.15}s">${ic(slotIc(x.i))}</span>`).join('')}</div>`}
    const xp=Meta.relic().xp*(b.o.friend?(b.pay?5+2*d.max:0):b.o.mode==='run'?b.xp:(20+8*d.max)*(win?1:.5)),up=Meta.gainXp(xp);h+=`<div class="lvr"><b>Lv ${d.plv}</b><span class="xp"><i style="transform:scaleX(${d.xp/GROW.xp(d.plv)})"></i><em>+${fmt(xp)}</em></span></div>${up?`<p class="lup">레벨 업! ${ic('gem')}+${up*5}</p>`:''}`;
    Save.put();Snd.play(win?'win':'lose');
    this.modal(`<div class="res ${win?'win':''}">${ic(win&&b.o.mode!=='raid'?'cup':'boss','hero')}<h2>${b.o.mode==='raid'?(win?'총 피해':'중단'):win?'승리!':'아쉬워요'}</h2>${h}<button class="btn wide" data-a="quit" aria-label="홈으로">${ic('home')}</button></div>`,'dark');
  },
  act:{
    tab(k){this.tab=k;this.draw();this.after()},
    mute(){Save.d.mute=!Save.d.mute;Save.put();if(this.mode==='home'){this.act.prof.call(this)}else this.act.pause.call(this)},
    chap(n){const d=Save.d;d.chap=Math.max(0,Math.min(d.max+1,d.chap+ +n));Save.put();this.draw()},
    spin(){const d=Save.d,w=Spin.wait(),left=SPIN.ad-d.adspin;$('#dyn').innerHTML=`<div class="modal dark"><div class="res spn"><button class="rb x" data-a="shut" aria-label="닫기">✕</button><h2>행운 룰렛</h2><p class="pz">${ic('gold')} 이번 판 ${fmt(Meta.patrol())} <small>×1 기준</small></p><div class="whl"><canvas id="spw" width="600" height="600"></canvas><i class="ptr"></i></div><div class="two"><button class="btn red" id="spgo" data-a="dospin" ${w>0?'disabled':''}>${w>0?hms(w):'돌리기'}</button><button class="btn blue" id="spad" data-a="adspin" ${left>0?'':'disabled'}>${ic(d.noAds?'noad':'ad')}<span>${left} / ${SPIN.ad}</span></button></div><p class="rl">당첨되면 세금 10% · 자정에 랭커에게 배당</p></div></div>`;Spin.draw($('#spw'))},
    dospin(free){const cv=$('#spw');if(!cv||cv.dataset.busy||(free!==true&&Spin.wait()>0))return;cv.dataset.busy=1;$('#spgo').disabled=$('#spad').disabled=true;document.querySelector('.spn .x').disabled=true;
      const o=Spin.roll();if(free!==true)Save.d.patrol=Date.now();Save.put();const N=SPIN.s.length,t0=performance.now(),D=matchMedia('(prefers-reduced-motion:reduce)').matches?300:3800,end=360*6-o.i*360/N+(Math.random()-.5)*30;let lt=-1;
      const go=t=>{if(!cv.isConnected)return;const q=Math.max(0,Math.min(1,(t-t0)/D)),a=end*(1-(1-q)**3.2);cv.style.transform=`rotate(${a}deg)`;const k=a/(360/N)|0;if(k!==lt){lt=k;Snd.play('tap')}if(q<1)requestAnimationFrame(go);else setTimeout(()=>this.act.spinEnd.call(this,o),350)};requestAnimationFrame(go)},
    spinEnd(o){const no=o.s.k==='none';Snd.play(no?'lose':'win');this.draw();$('#dyn').innerHTML=`<div class="modal dark" data-a="shut"><div class="res">${no?`<h2>꽝!</h2><p>다음엔 꼭 당첨될 거예요</p>`:`<h2>${o.s.k==='gold'&&o.s.n>1?`골드 ${o.s.n}배!`:'당첨!'}</h2><div class="rw pop">${ic(o.s.k,'xl')}<b>+${fmt(o.gross-o.tax)}</b></div><p class="tx">당첨 ${fmt(o.gross)} · 세금 ${o.tax?'-'+fmt(o.tax):'이월 (다음에 합산)'}</p>`}<button class="btn wide" data-a="spin">${ic('wheel')}</button></div></div>`},
    adspin(){if(Save.d.adspin>=SPIN.ad)return;Ads.show(()=>{Save.d.adspin++;Save.put();this.act.spin.call(this);this.act.dospin.call(this,true)})},
    pvp(tab){Save.daily();if(tab)this.ptab=tab;const d=Save.d,T=this.ptab||'list';if(!d.foes||!d.foes[0]||!d.foes[0].m)d.foes=makeFoes();Foes.defend();Save.put();const pw=Meta.power(),adl=ADMAX.duel-d.adc.duel,L=T==='rev'?d.flog:d.foes,key=T==='rev'?'r':'f';
      const row=(q,i)=>`<li class="foe ${q.win?'won':''}"><span class="av">${ic(q.av)}</span><b>${esc(q.n)}<small>${T==='rev'?ago(q.at)+(q.def?' 쳐들어옴':' 나를 이김'):'Lv'+(+q.lv)} · ${ic('fight')}${fmt(pw*q.z)}${q.m.length?`${ic('merc')}${q.m.length}`:''}</small></b><button class="btn ${T==='rev'?'rev':'red'}" data-a="duel:${key}:${i}" ${d.tick&&!q.win?'':'disabled'}>${q.win?'승리':T==='rev'?'복수':'전투'}</button></li>`;
      $('#dyn').innerHTML=`<div class="modal dark rankm"><div class="res"><button class="rb x" data-a="shut" aria-label="닫기">✕</button><h2>PvP</h2><div class="pvh"><span>${ic('pvp')}${d.pts}점 · ${Rank.mine('pvp')}위</span>${T==='list'?'<button class="btn blue" data-a="refoe">상대 바꾸기</button>':''}</div><div class="two tabs2"><button class="btn ${T==='list'?'blue':'gray'}" data-a="pvp:list">상대</button><button class="btn ${T==='rev'?'blue':'gray'}" data-a="pvp:rev">복수 ${d.flog.length||''}</button></div>${L.length?`<ol>${L.map(row).join('')}</ol>`:`<div class="empty">${ic('guard','hero')}<p>아직 나를 이긴 상대가 없어요</p></div>`}<div class="pvf"><p>남은 횟수 <b>${d.tick} / 5</b><br><small>${T==='rev'?`복수 성공: 점수 1.5배 · ${ic('gem')}${PVP.revGem}`:`${d.tick<5?'충전까지 ':'매일 자정 충전 '}<span data-cdn>${hms(Save.untilReset())}</span>`}</small></p><button class="btn blue" data-a="adduel" ${d.tick<SHOP.duelMax&&adl>0?'':'disabled'}>${ic(d.noAds?'noad':'ad')}<span>+1회 <small>${adl}/${ADMAX.duel}</small></span></button></div></div></div>`},
    refoe(){Save.d.foes=makeFoes();this.act.pvp.call(this)},
    start(){this.begin({base:Meta.base(),chapter:Save.d.chap,mode:'run'})},
    duel(src,i){Save.daily();const rev=src==='r',foe=(rev?Save.d.flog:Save.d.foes)?.[+i];if(Save.d.tick<1||!foe||foe.win)return;const b=Meta.base(),z=foe.z;const at=b.hp/18*z*(1+.08*Meta.mercOut().length+.03*Meta.heroOut().length+.003*Meta.heroOut().reduce((a,h)=>a+Math.min(h.lv,40),0));this.begin({foe,rev,base:b,chapter:Save.d.chap,mode:'arena',rival:{atk0:at,hp:b.atk*64*z*Meta.support()*(b.spd||1),atk:at*(1-.15*foe.m.length),grade:Math.min(4,b.grade+(z>1.1))}})},
    speed(){const d=Save.d,m=d.bought?.includes('speed3')?3:2;d.speed=d.speed>=m?1:d.speed+1;Save.put();this.hud()},
    ult(){if(this.b.useUlt())$('#ult').classList.remove('rdy')},
    pause(){if(this.b.state==='over')return;if(this._picking)return;this.modal(`<div class="res">${ic('pause','hero')}<div class="two"><button class="btn red" data-a="giveup" aria-label="포기">${ic('home')}</button><button class="btn blue" data-a="mute" aria-label="소리">${ic(Save.d.mute?'mute':'snd')}</button><button class="btn" data-a="resume" aria-label="계속">${ic('play')}</button></div>${this.b.o.mode==='run'&&Fr.canSummon()?`<button class="btn wide blue" data-a="ally:pause">${ic('friend')}<span>친구 소환</span></button>`:''}</div>`,'dark')},
    resume(){this.close()},
    giveup(){this.b.state='over';this.result(false)},
    quit(){const sg=this.opts?.siege,fr=this.opts?.friend,ar=this.opts?.mode==='arena'&&!fr;this.close();this.tab='fight';this.home();if(!$('#dyn').innerHTML){if(ar)this.act.pvp.call(this);else if(fr)this.act.fr.call(this,'list');else if(sg)this.act.guild.call(this,'siege')}},
    learn(id){const k=this.b.knight,had=SYN.filter(s=>k.has(s)).length;k.learn(id);Snd.play('up');this.close();this.skillRow();const n=SYN.filter(s=>k.has(s));if(n.length>had){const s=n.find(q=>q.a===id||q.b===id);this.b.num(195,this.b.G-190,s.n+'!','#ffe27a',30,true);this.b.ring(k.x,k.y-40,'#ffe27a',90)}
      if(this.pickN>1){this.pickN--;this.pick()}else this.pickN=0},
    ev(k){const n=this.b.knight;this.close();if(k==='heal'){n.heal(n.maxHp*.45);this.b.num(n.x,n.y-110,'회복','#8ff07a',20)}else if(k==='pow'){n.base.atk*=1.1;n.recalc();this.b.num(n.x,n.y-110,'공격 ↑','#ffd84a',20)}else{n._lose(Math.min(n.hp-1,n.maxHp*.25));this.pickN=2;this.pick()}},
    info(id){if(this._info){this.close();return}const s=SKILLS[id],k=this.b.knight,sy=SYN.filter(q=>q.a===id||q.b===id);this._info=true;this.modal(`<button class="tip" style="--c:${s.c}" data-a="resume">${ic(id,'xl')}<span><b>${s.n} ${k.lv(id)}</b><small>${s.t}</small>${sy.map(q=>`<span class="syn ${k.has(q)?'':'dim'}">${ic(q.a)}${ic(q.b)}<em>${q.n} · ${q.t}</em></span>`).join('')}</span></button>`)},
    slot(i){i=+i;const g=Meta.grade(i),s=CFG.slots[i],c=Meta.lvCost(i),d=Save.d;if(g<0)return;this._slot=i;
      $('#dyn').innerHTML=`<div class="modal dark" data-a="shut"><div class="res" data-a="nop"><span class="slot big" style="--c:${CFG.grades[g].c}">${ic(slotIc(i))}</span><h2 style="color:${CFG.grades[g].c}">${CFG.grades[g].n} ${slotN(i)}</h2><div class="cnt">${CFG.grades.map((q,k)=>`<span class="${d.inv[i][k]?'':'no'}" style="--c:${q.c}">${q.n}<b>${k<CFG.grades.length-1?d.inv[i][k]+'/3':d.inv[i][k]}</b></span>`).join('')}</div><p class="cmp"><span>Lv${d.lv[i]}<br>${Meta.slotText(i)}</span>${ic('play')}<span class="nxt">Lv${d.lv[i]+1}<br>${Meta.slotText(i,d.lv[i]+1)}</span></p><button class="btn wide" data-a="slotup:${i}" ${d.gold>=c?'':'disabled'}>${ic('train')}<span>${ic('gold')}${fmt(c)}</span></button></div></div>`},
    adduel(){if(Save.d.tick>=SHOP.duelMax||Save.d.adc.duel>=ADMAX.duel)return;Ads.show(()=>{Save.daily();Save.d.adc.duel++;Save.d.tick=Math.min(SHOP.duelMax,Save.d.tick+1);Save.put();Snd.play('up');this.draw();this.act.pvp.call(this)})},
    buypk(i){const p=PACKS[+i],d=Save.d;d.bought??=[];if(p.once&&d.bought.includes(p.id))return;if(p.lim&&pkUsed(p))return;Store.pay(p,()=>{if(p.once)d.bought.push(p.id);if(p.lim)(d.pkl??={})[p.id]=Date.now();if(p.gem)d.gem+=p.gem;if(p.key)d.key+=p.key;let g=0;if(p.gold&&!p.days){g=Math.round(p.gold*Meta.runGold()*(p.id==='gold_l'?1.15:1));d.gold+=g}if(p.days){d.passEnd=Math.max(Date.now(),d.passEnd||0)+p.days*864e5;d.passDay=d.day;Meta.passDay()}if(p.speed)d.speed=p.speed;Save.put();Snd.play('win');this.draw();if(!Save.notes.length)$('#dyn').innerHTML=`<div class="modal dark" data-a="shut"><div class="res"><h2>구매 완료</h2><div class="rw pop">${p.gem?ic('gem')+'<b>+'+p.gem+'</b>':''}${p.key?ic('key')+'<b>+'+p.key+'</b>':''}${g?ic('gold')+'<b>+'+fmt(g)+'</b>':''}${p.speed?ic('fast')+'<b>x3 해금</b>':''}</div></div></div>`})},
    att(){const d=Save.d,a=d.att??={n:0,last:''},can=Meta.attCan(),i=a.n%28,wk=i/7|0,pl=Meta.passLeft(),pd=pl&&d.passDay!==d.day,cell=(r,j)=>{const k=Object.keys(r),big=k.length>1;return`<span class="ac ${j<i||(j===i&&!can)?'got':''} ${j===i&&can?'now':''} ${big?'big':''}"><small>${j%7+1}일</small>${big?ic('chest'):ic(k[0])}<b>${big?'선물':k[0]==='gold'?r.gold+'판':r[k[0]]}</b></span>`};
      $('#dyn').innerHTML=`<div class="modal dark rankm"><div class="res attm"><button class="rb x" data-a="shut" aria-label="닫기">✕</button><h2>출석 체크</h2><p class="rl">${a.n}일째 출근 · 주차가 오를수록 보상 ${ATT.mul.map(m=>'×'+m).join(' → ')}</p>${[0,1,2,3].map(w=>`<div class="aw ${w===wk?'on':''}"><em>${w+1}주</em><div>${[0,1,2,3,4,5,6].map(x=>cell(Meta.attDay(w*7+x),w*7+x)).join('')}</div></div>`).join('')}
      <div class="ap ${pl?'on':''}">${ic('mail','xl')}<span><b>출근 패스 ${pl?pl+'일 남음':''}</b><small>매일 보석 ${PACKS[1].dGem} + 골드 ${PACKS[1].dGold}판어치 추가</small></span>${pl?`<em>${pd?'오늘 받을 수 있어요':'오늘 받음'}</em>`:`<button class="btn" data-a="tab:shop">${PACKS[1].won.toLocaleString()}원</button>`}</div>
      <button class="btn wide" data-a="attok" ${can||pd?'':'disabled'}>${can||pd?'오늘 보상 받기':'내일 다시 와 주세요'}</button><p class="rl">골드는 지금 챕터 기준 'N판어치'로 들어와요</p></div></div>`},
    attok(){const d=Save.d,a=d.att??={n:0,last:''};let h='';if(Meta.attCan()){const o=Meta.attGive(Meta.attDay(a.n%28));a.n++;a.last=d.day;h+=`<div class="rw pop">${Object.entries(o).map(([k,v])=>ic(k)+'<b>+'+fmt(v)+'</b>').join('')}</div>`}
      if(Meta.passLeft()&&d.passDay!==d.day){d.passDay=d.day;const p=PACKS[1],g=p.dGold*Meta.runGold();d.gem+=p.dGem;d.gold+=g;h+=`<p>출근 패스 보너스</p><div class="rw pop">${ic('gem')}<b>+${p.dGem}</b>${ic('gold')}<b>+${fmt(g)}</b></div>`}
      if(!h)return;Save.put();Snd.play('win');this.draw();$('#dyn').innerHTML=`<div class="modal dark" data-a="att"><div class="res"><h2>출근 완료!</h2>${h}<button class="btn wide" data-a="att">확인</button></div></div>`},
    buyads(){if(Save.d.noAds)return;Store.pay(SHOP.noAds,()=>{Save.d.noAds=true;Save.put();Snd.play('win');this.draw()})},
    buygem(i){const g=SHOP.gems[i];Store.pay(g,()=>{Save.d.gem+=g.gem;Save.put();Snd.play('win');this.draw();$('#dyn').innerHTML=`<div class="modal dark" data-a="shut"><div class="res"><h2>구매 완료</h2><div class="rw pop">${ic('gem','xl')}<b>+${g.gem.toLocaleString()}</b></div></div></div>`})},
    raidpop(){const d=Save.d,n=d.raid;$('#dyn').innerHTML=`<div class="modal dark" data-a="shut"><div class="res" data-a="nop"><canvas id="rb" width="400" height="300"></canvas><h2>주간 보스전</h2><p>${RAID.sec}초 동안 최대한 많은 피해!</p><div class="rw">${ic('rank')}<b>${d.wk.boss?Rank.mine('boss')+'위 · '+fmt(d.wk.boss):'기록 없음'}</b></div><button class="btn wide red" data-a="raid" ${n?'':'disabled'}>${ic('boss')}<span>${n} / ${RAID.day}</span></button><button class="btn wide blue" data-a="adraid" ${n<RAID.day&&d.adc.raid<ADMAX.raid?'':'disabled'}>${ic(d.noAds?'noad':'ad')}<span>도전 +1 <small>${ADMAX.raid-d.adc.raid}/${ADMAX.raid}</small></span></button></div></div>`;
      const c=$('#rb').getContext('2d');c.scale(2.4,2.4);const k=Rank.bossKind();if(k==='warlord')drawKnight(c,83,112,1.1,{body:k,hand:'handW',grade:4,face:-1,t:1});else Atlas.draw(c,k,83,112,1.25)},
    raid(){const d=Save.d;if(d.raid<1)return;this.begin({base:Meta.base(),chapter:d.chap,mode:'raid',kind:Rank.bossKind()})},
    adraid(){if(Save.d.raid>=RAID.day||Save.d.adc.raid>=ADMAX.raid)return;Ads.show(()=>{Save.daily();Save.d.adc.raid++;Save.d.raid=Math.min(RAID.day,Save.d.raid+1);Save.put();Snd.play('up');this.draw();this.act.raidpop.call(this)})},
    rank(k){if(k==='guild'){Guild.rankView();return}const R=Rank.rows(k),me=R.find(x=>x.me),row=x=>`<li class="${x.me?'me':''}"><span class="rk">${x.r<4?ic('medal'+x.r):x.r}</span><b>${esc(x.n)}</b><em>${Rank.text(k,x.v)}</em><span class="rg">${x.r<11?`<span>${ic(TAX.kind[k])}${fmt(Tax.share(k,x.r))}</span><span class="wk">${ic('gem')}${RANK.gem[x.r-1]}</span>`:''}</span></li>`;
      $('#dyn').innerHTML=`<div class="modal dark rankm"><div class="res"><button class="rb x" data-a="shut" aria-label="닫기">✕</button><h2>주간 랭킹</h2><div class="two tabs2"><button class="btn ${k==='stage'?'blue':'gray'}" data-a="rank:stage">스테이지</button><button class="btn ${k==='boss'?'blue':'gray'}" data-a="rank:boss">보스전</button><button class="btn ${k==='pvp'?'blue':'gray'}" data-a="rank:pvp">PvP</button><button class="btn gray" data-a="rank:guild">길드전</button></div><p class="rl tl"><span>${ic(TAX.kind[k])}자정 세금 배당 <b data-cdn>${hms(Save.untilReset())}</b></span><span>${ic('gem')}주간 ${Math.ceil(Rank.left()/864e5)}일 뒤</span></p><ol>${R.slice(0,10).map(row).join('')}</ol>${me.r>10?`<ol class="mine">${row(me)}</ol>`:''}<p class="test">${Rank.live()?'실제 유저 순위예요 · 비정상 기록은 빠져요':'가상 유저와 겨루는 순위예요'}</p></div></div>`},
    msel(i){i=+i;const d=Save.d;if(!d.merc[i])return;d.mout[i]=d.mout[i]?0:1;Save.put();this.draw();this.after()},
    mbuy(i){i=+i;const d=Save.d,c=Meta.mercCost(i);if(d.gold<c||Meta.mercLock(i))return;d.gold-=c;d.merc[i]++;Save.put();Snd.play('up');this.draw();this.after()},
    gsub(k){this.gs=k;this.draw();this.after()},
    ropen(n){const o=Meta.relOpen(+n);if(!o)return;Save.put();Snd.play('win');this.draw();$('#dyn').innerHTML=`<div class="modal dark" data-a="shut"><div class="res"><h2>유물 획득</h2><div class="ro ${o.length>1?'':'one'}">${o.map(({x,isNew},k)=>`<span class="rr" style="animation-delay:${k*.09}s"><span class="slot" style="--c:${RELIC.g[x.g].c}">${ic(x.id)}${isNew?'<em>NEW</em>':''}</span><b style="color:${RELIC.g[x.g].c}">${x.n}</b></span>`).join('')}</div></div></div>`},
    relic(i){const x=RELICS[+i],q=Save.d.rel[x.id],g=RELIC.g[x.g],l=q?q.l:1,mx=l>=RELIC.max,nd=RELIC.need(l);$('#dyn').innerHTML=`<div class="modal dark" data-a="shut"><div class="res" data-a="nop"><span class="slot big" style="--c:${g.c}">${ic(x.id,q?'':'off')}</span><h2 style="color:${g.c}">${x.n}</h2><p>${g.n} ${q?'· Lv'+q.l:'· 아직 없어요'}</p><p class="cmp"><span>${Meta.relText(x,l)}</span>${q&&!mx?ic('play')+`<span class="nxt">${Meta.relText(x,l+1)}</span>`:''}</p>${q?`<button class="btn wide" data-a="relup:${i}" ${Meta.relUp(x)?'':'disabled'}>${ic('train')}<span>${mx?'최대 레벨':`${ic(x.id)}${q.c} / ${nd}`}</span></button>`:''}</div></div>`},
    relup(i){const x=RELICS[+i],q=Save.d.rel[x.id];if(!Meta.relUp(x))return;q.c-=RELIC.need(q.l);q.l++;Save.put();Snd.play('up');this.draw();this.act.relic.call(this,i)},
    bkey(n){n=+n;const g=n>1?RELIC.gem10:RELIC.gem1,d=Save.d;if(d.gem<g)return;d.gem-=g;d.key+=n;Save.put();Snd.play('up');this.draw()},
    cashkey(){Store.pay(RELIC.cash,()=>{Save.d.key+=RELIC.cash.key;Save.put();Snd.play('win');this.draw();$('#dyn').innerHTML=`<div class="modal dark" data-a="shut"><div class="res"><h2>구매 완료</h2><div class="rw pop">${ic('key','xl')}<b>+${RELIC.cash.key}</b></div></div></div>`})},
    sub(k){this.sub=k;this.draw()},
    sbuy(i){i=+i;const d=Save.d,c=Meta.heroCost(i);if(d.gold<c||Meta.heroLock(i))return;d.gold-=c;d.skl[i]++;Save.put();Snd.play('up');this.draw()},
    cdbuy(){const d=Save.d,c=Meta.cdCost();if(d.gold<c||d.cdl>=GROW.cdMax)return;d.gold-=c;d.cdl++;Save.put();Snd.play('up');this.draw()},
    prof(){const d=Save.d;$('#dyn').innerHTML=`<div class="modal dark" data-a="shut"><div class="res" data-a="nop"><button class="rb x snd" data-a="set" aria-label="설정">${ic('cog')}</button>${Guild.title()?`<em class="tt big ${shc()}">${GUILD.title[Guild.title()]}</em>`:''}<button class="av big ${shc()}" data-a="avs" aria-label="프로필 그림 변경">${avIc(d.av)}<i class="ed">${ic('pen')}</i></button>${Rank.medals().length?`<p class="mds">${Rank.medals().map(x=>`<span>${ic('medal'+x.r)}${TAX.name[x.k]}</span>`).join('')}</p>`:''}<label class="nm"><input id="nm" maxlength="8" value="${esc(d.name)}" aria-label="아이디">${ic('pen')}</label><div class="lvr"><b>Lv ${d.plv}</b><span class="xp"><i style="transform:scaleX(${d.xp/GROW.xp(d.plv)})"></i><em>${fmt(d.xp)} / ${fmt(GROW.xp(d.plv))}</em></span></div><div class="stats"><span>${ic('fight')}${fmt(Meta.power())}</span><span>${ic('boss')}${d.max+1}장</span><span>${ic('pvp')}${d.pts}점</span></div><div class="two"><button class="btn gray" data-a="logout">로그인 화면</button><button class="btn" data-a="savename">저장</button></div></div></div>`},
    avs(){const d=Save.d;$('#dyn').innerHTML=`<div class="modal dark" data-a="shut"><div class="res" data-a="nop"><h2>프로필 그림</h2><div class="avg"><label class="avc ${d.av==='photo'?'on':''}"><span class="av mid">${d.photo?avIc('photo'):ic('cam')}</span><b>내 사진</b><input type="file" id="phf" accept="image/*"></label>${AVATARS.map((a,i)=>{const own=!a.gem||d.avs.includes(a.k);return`<button class="avc ${d.av===a.k?'on':''}" data-a="avpick:${i}"><span class="av mid">${avIc(a.k)}</span><b>${own?a.n:ic('gem')+a.gem}</b></button>`}).join('')}</div><p class="rl" id="avm">${d.photo&&d.av!=='photo'?'내 사진을 다시 고르면 바뀌어요':'사진은 이 기기에만 저장돼요'}</p><button class="btn wide" data-a="prof">완료</button></div></div>`;
      $('#phf').onchange=e=>this.photo(e.target.files[0])},
    avpick(i){const a=AVATARS[+i],d=Save.d;if(!a.gem||d.avs.includes(a.k)){d.av=a.k;Save.put();this.draw();this.after();this.act.avs.call(this);return}
      $('#dyn').innerHTML=`<div class="modal dark"><div class="res"><span class="av big">${ic(a.k)}</span><h2>${a.n}</h2><div class="rw">${ic('gem')}<b>${a.gem}</b></div><div class="two"><button class="btn gray" data-a="avs">취소</button><button class="btn" data-a="avbuy:${i}" ${d.gem>=a.gem?'':'disabled'}>${d.gem>=a.gem?'구매':'보석 부족'}</button></div></div></div>`},
    avbuy(i){const a=AVATARS[+i],d=Save.d;if(d.gem<a.gem||d.avs.includes(a.k))return;d.gem-=a.gem;d.avs.push(a.k);d.av=a.k;Save.put();Snd.play('win');this.draw();this.act.avs.call(this)},
    mail(tab){this.mtab=tab||'in';Mail.selMode=false;Mail.sel.clear();Mail.render()},
    mget(i){Mail.claim(i)},mall(){Mail.claimAll()},
    msend(){Mail.ask()},msendok(){Mail.send()},mckx(){$('#mck')?.remove()},mokx(){$('#mok')?.remove()},mpick(){Mail.keep();Mail.pick()},mpx(){$('#mpk')?.remove()},mamt(){Mail.confirmAmt()},msel(k){Mail.toggle(k)},mselall(){const L=Mail.list();Mail.sel=Mail.sel.size===L.length?new Set:new Set(L.map(m=>m.key));Mail.render()},mselx(){Mail.selMode=false;Mail.sel.clear();Mail.render()},mdel(){Mail.delAsk()},mdelok(){Mail.del()},mto(id){Mail.form.to=id;$('#mpk')?.remove();Mail.render()},mkind(k){Mail.keep();Mail.form.k=k;Mail.form.ok=0;Mail.render()},mmax(r){Mail.keep();Mail.form.ok=0;Mail.form.n=String(Math.min(Math.floor(Save.d[Mail.form.k]*r),MAILCFG.cap[Mail.form.k]));Mail.render()},
    savename(){const v=$('#nm').value.trim().slice(0,8);if(v)Save.d.name=v;Save.put();Mail.hello();this.draw();this.after()},
    logout(){Save.put();Gate.login()},
    chars(){const d=Save.d,own=d.chars.length;$('#dyn').innerHTML=`<div class="modal dark rankm"><div class="res chm"><button class="rb x" data-a="shut" aria-label="닫기">✕</button><h2>캐릭터</h2>${charCards(i=>d.char===i?['출전 중','',false]:d.chars.includes(i)?['선택','chuse:'+i,true]:[ic('gem')+CLASS_GEM[own].toLocaleString(),'chbuy:'+i,d.gem>=CLASS_GEM[own]],d.char)}<p class="rl">장비·레벨·스킬 단계는 모든 캐릭터가 함께 써요</p></div></div>`;drawCards()},
    chuse(i){i=+i;if(!Save.d.chars.includes(i))return;Save.d.char=i;setHero(i);Save.put();this.draw();this.after();this.act.chars.call(this)},
    chbuy(i){i=+i;const d=Save.d,g=CLASS_GEM[d.chars.length];if(d.chars.includes(i)||d.gem<g)return;$('#dyn').innerHTML=`<div class="modal dark"><div class="res"><h2>${CLASSES[i].n} 영입</h2>${gemNote(g)}<div class="two"><button class="btn gray" data-a="chars">취소</button><button class="btn" data-a="chok:${i}">구매</button></div></div></div>`},
    chok(i){i=+i;const d=Save.d,g=CLASS_GEM[d.chars.length];if(d.chars.includes(i)||d.gem<g)return;d.gem-=g;d.chars.push(i);Snd.play('win');this.act.chuse.call(this,i)},
    dev(){if(Gate.slot!=='dev')return;$('#dyn').innerHTML=`<div class="modal dark"><div class="res devm"><button class="rb x" data-a="devx" aria-label="닫기">✕</button><h2>개발자 도구</h2><p class="rl">누르고 있으면 계속 올라가요</p><div class="dvs" id="dvs"></div><div class="dg">${[['gold','골드 추가',1],['gem','보석 +5천',1],['key','열쇠 +50',1],['lv','레벨 +5',1],['chap','챕터 +1',1],['tick','횟수 충전'],['spin','룰렛 충전'],['char','캐릭터 전부'],['tf','테스트 친구'],['sh1','최대주주'],['sh2','2대주주'],['sh3','3대주주'],['sh0','주주 해제'],['max','최대 레벨'],['tax','세금 받기']].map(([k,n,h])=>`<button class="btn ${k[0]==='s'&&k[1]==='h'?'sh':'blue'}" data-a="devdo:${k}" ${h?'data-hold':''}>${n}</button>`).join('')}</div></div></div>`;this.act.devs.call(this)},
    devs(){const e=$('#dvs'),d=Save.d;if(e)e.innerHTML=`<span>${ic('gold')}${fmt(d.gold)}</span><span>${ic('gem')}${fmt(d.gem)}</span><span>${ic('key')}${fmt(d.key)}</span><span>Lv ${d.plv}</span><span>${d.max+1}장</span><span>${GUILD.title[d.devSh||0]||'일반'}</span><span>서버 ${{on:'연결됨',wait:'연결 중',none:'끊김'}[Mail.state]}</span>`},
    devx(){this.draw();this.after()},
    devdo(k){if(Gate.slot!=='dev')return;const d=Save.d;({gold(){d.gold+=Math.round(2000*CFG.goldChap**d.max)},gem(){d.gem+=5000},key(){d.key+=50},lv(){d.plv+=5},chap(){d.max++;d.chap=d.max},tick(){d.tick=5;d.raid=RAID.day;d.adspin=0;d.adc={duel:0,raid:0,ally:0};d.fpay=0;d.msent=0;d.devFree={[Guild.today()]:(Guild.rec(Guild.uid,Rank.id())?.d[Guild.today()]?.n||0)}},spin(){d.patrol=0},char(){d.chars=CLASSES.map((_,i)=>i)},tf(){d.tf=true},max(){d.inv.forEach(a=>{a[5]=Math.max(1,a[5]||0)});for(const x of RELICS)d.rel[x.id]={l:RELIC.max,c:Math.max(0,d.rel[x.id]?.c||0)};d.cdl=GROW.cdMax;d.skl=d.skl.map(l=>Math.max(1,l));d.merc=d.merc.map(l=>Math.max(1,l));d.mout=[1,1,1];d.chars=CLASSES.map((_,i)=>i);d.avs=AVATARS.filter(a=>a.gem).map(a=>a.k);if(d.char<0)d.char=0},sh0(){d.devSh=0},sh1(){d.devSh=1},sh2(){d.devSh=2},sh3(){d.devSh=3},tax(){Tax.settle(d.day)}})[k]();Save.put();Snd.play('up');if(k==='tax'){this.draw();return}this.act.devs.call(this)},
    nop(){},shut(){$('#dyn').innerHTML=''},
    slotup(i){const c=Meta.lvCost(i),d=Save.d;if(d.gold<c)return;d.gold-=c;d.lv[i]++;Save.put();Snd.play('up');this.draw();this.after();this.act.slot.call(this,i)},
    merge(){const m=Meta.merge();if(!m.length)return;Save.put();Snd.play('win');this.draw();this.after();
      $('#dyn').innerHTML=`<div class="modal dark" data-a="shut"><div class="res"><h2>합성 성공!</h2><div class="drops wrap">${m.map((x,k)=>`<span class="mgr" style="animation-delay:${k*.12}s"><span class="slot" style="--c:${CFG.grades[x.g].c}">${ic(slotIc(x.i))}</span><b style="color:${CFG.grades[x.g].c}">${CFG.grades[x.g].n}${x.n>1?' ×'+x.n:''}</b></span>`).join('')}</div></div></div>`},
    chest(){const d=Save.d;if(d.gem<CFG.chestGem)return;d.gem-=CFG.chestGem;const x=Meta.roll();Save.put();Snd.play('win');this.draw();this.after();
      $('#dyn').innerHTML=`<div class="modal dark" data-a="shut"><div class="res">${'<span class="slot big pop" style="--c:'+CFG.grades[x.g].c+'">'+ic(slotIc(x.i))+'</span>'}<h2 style="color:${CFG.grades[x.g].c}">${CFG.grades[x.g].n} ${slotN(x.i)}</h2><button class="btn wide" data-a="chest" ${d.gem>=CFG.chestGem?'':'disabled'}>${ic('chest')}<span>${ic('gem')}${CFG.chestGem}</span></button></div></div>`},
    train(){const c=Meta.trainCost(),d=Save.d;if(d.gold<c)return;d.gold-=c;d.train++;Save.put();Snd.play('up');this.draw()},
  },
};
