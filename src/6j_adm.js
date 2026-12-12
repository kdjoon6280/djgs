// ───────── 6j. 운영자 선물·기록 수정 받기 ─────────
// 운영자 페이지(admin.html)가 adm/<uid>/q/<id> 에 작업을 넣으면, 게임이 받아서 반영하고 지운다.
//  · gift: 선물 창을 띄우고 '받기'를 누르면 지급 (골드·보석·열쇠·장비·펫)
//  · edit: 운영자가 고친 값을 그대로 반영 (재화·레벨·층·장비·유물·펫)
// 저장 기록은 폰이 15초마다 서버에 덮어쓰므로, 운영자가 서버 저장을 직접 고치지 않고 이 방식으로 '폰에서' 바꾼다.
const Adm={uid:null,off:null,q:[],busy:false,
  start(){const u=Net.user,db=Net.db;if(!u||!db||!Save.d||!(Gate.slot==='g'||Gate.slot==='guest'))return;if(this.uid===u.uid)return;
    this.off?.();this.uid=u.uid;this.off=db.collection('adm/'+u.uid+'/q').onSnapshot(s=>{this.q=s.docs.map(x=>({...x.data(),id:x.id})).sort((a,b)=>(a.at||0)-(b.at||0));this.next()},()=>{})},
  done(){return Save.d.admDone??=[]},
  ref(id){return Net.db.doc('adm/'+this.uid+'/q/'+id)},
  next(){if(this.busy||!Save.d)return;const todo=this.q.filter(o=>!this.shown?.has(o.id)),x=todo.find(o=>o.k==='edit')||todo[0];if(!x){this.chip();return}
    if(this.done().includes(x.id)){this.ref(x.id).delete().catch(()=>{});return}
    // 수정은 언제든 바로 반영(전투 중이어도). 선물은 창이 필요해서, 전투 중·다른 창이 떠 있으면 화면 위 '선물 받기' 버튼으로 알린다
    if(x.k==='edit'){(this.shown??=new Set).add(x.id);this.edit(x);return}
    if(App.mode==='battle'||$('#dyn .modal')){this.chip();clearTimeout(this.t);this.t=setTimeout(()=>this.next(),3000);return}
    $('.admchip')?.remove();(this.shown??=new Set).add(x.id);this.giftBox(x)},
  chip(){const n=this.q.filter(o=>o.k!=='edit'&&!this.done().includes(o.id)).length;const c=$('.admchip');if(!n){c?.remove();return}
    if(c)c.querySelector('b').textContent=n;else document.body.insertAdjacentHTML('beforeend',`<button class="admchip" data-a="admall">${ic('mail')}운영자 선물 <b>${n}</b> 받기</button>`)},
  // ── 선물 ──
  label(it){const n=v=>fmt(v);return it.t==='gold'?`${ic('gold')}${n(it.n)}`:it.t==='gem'?`${ic('gem')}${n(it.n)}`:it.t==='key'?`${ic('key')}${n(it.n)}`:
    it.t==='gear'?`${ic(slotIc(it.i))}<span style="color:${CFG.grades[it.g]?.c}">${CFG.grades[it.g]?.n} ${CFG.slots[it.i]?.n}</span> ×${it.n}`:it.t==='pet'?`${ic('pet_'+it.id)}${PET.list.find(p=>p.id===it.id)?.n||'펫'}`:''},
  giftBox(x){this.busy=true;this.gifting=x.id;$('#dyn').innerHTML=`<div class="modal dark"><div class="res admg">${ic('mail','hero')}<h2>운영자 선물</h2>${x.msg?`<p>${esc(x.msg)}</p>`:''}
    <div class="admi">${(x.items||[]).map(it=>`<span>${this.label(it)}</span>`).join('')}</div><button class="btn wide" data-a="admget:${x.id}">받기</button></div></div>`},
  give(it){const d=Save.d,n=Math.max(0,+it.n||0);
    if(it.t==='gold')d.gold+=n;else if(it.t==='gem')d.gem+=n;else if(it.t==='key')d.key+=n;
    else if(it.t==='gear'&&CFG.slots[it.i]&&CFG.grades[it.g])d.inv[it.i][it.g]=(d.inv[it.i][it.g]||0)+n;
    else if(it.t==='pet'&&typeof Pet!=='undefined'&&Pet.def(it.id)){const p=Pet.d();if(!p.own[it.id]){p.own[it.id]=1;const k=p.eq.slice(0,Pet.slots()).indexOf(null);if(k>=0)p.eq[k]=it.id}}},
  // ── 기록 수정 ──
  edit(x){const d=Save.d,num=(v,mx=1e300)=>Math.max(0,Math.min(mx,+v||0));
    for(const[k,v]of Object.entries(x.set||{}))if(['gold','gem','key','plv','xp','max','chap','train','cdl'].includes(k))d[k]=['plv','max','chap','train','cdl'].includes(k)?Math.floor(num(v)):num(v);
    if('noAds'in(x.set||{}))d.noAds=!!x.set.noAds;
    if(x.set?.name!=null)d.name=String(x.set.name).slice(0,8)||d.name;
    // 바뀐 칸만 온다: {i:부위,g:등급,v:개수} / {i:부위,v:강화Lv} (Firestore는 배열 안의 배열을 못 저장한다)
    (x.invSet||[]).map(o=>Array.isArray(o)?o:[o.i,o.g,o.v]).forEach(([i,g,v])=>{if(d.inv[i]&&g>=0&&g<CFG.grades.length)d.inv[i][g]=Math.floor(num(v,99999))});
    (x.lvSet||[]).map(o=>Array.isArray(o)?o:[o.i,o.v]).forEach(([i,v])=>{if(i>=0&&i<d.lv.length)d.lv[i]=Math.max(1,Math.floor(num(v,99999)))});
    if(x.rel)for(const[id,l]of Object.entries(x.rel))if(RELICS.some(r=>r.id===id)){const L=Math.floor(num(l,RELIC.max));if(L<=0)delete d.rel[id];else d.rel[id]={l:L,c:d.rel[id]?.c||0}}
    if(x.pet&&typeof Pet!=='undefined'){const p=Pet.d();for(const[id,l]of Object.entries(x.pet))if(Pet.def(id)){const L=Math.floor(num(l,PET.max));if(L<=0){delete p.own[id];p.eq=p.eq.map(e=>e===id?null:e)}else p.own[id]=L}}
    // 밸런스 맞춤에서 오는 것: 용병·스킬 레벨, 컬렉션 추가
    if(Array.isArray(x.mercSet))x.mercSet.forEach((v,i)=>{if(i<d.merc.length)d.merc[i]=Math.floor(num(v,99999))});
    if(Array.isArray(x.sklSet))x.sklSet.forEach((v,i)=>{if(i<d.skl.length)d.skl[i]=Math.floor(num(v,99999))});
    if(Array.isArray(x.collSet)&&typeof Coll!=='undefined')Save.d.coll=Object.fromEntries(x.collSet.filter(k=>typeof k==='string'&&k.length<20).map(k=>[k,1]));
    if(Array.isArray(x.collAdd)&&typeof Coll!=='undefined'){const c=Coll.d();x.collAdd.forEach(k=>{if(typeof k==='string'&&k.length<20)c[k]=1})}
    if(x.addGem>0)d.gem+=Math.floor(num(x.addGem,1e6));
    // 경험치는 이번 레벨에서 모은 양: 새 레벨의 필요량을 넘지 않게
    if(d.xp>=GROW.xp(d.plv))d.xp=GROW.xp(d.plv)-1;
    if(d.chap>d.max)d.chap=d.max;if(typeof Job!=='undefined')d.job=Job.of(d.plv);
    this.finish(x);$('#stat')?.insertAdjacentHTML('beforeend',`<div class="qpop">${ic('mail')} 운영자가 기록을 고쳤어요${x.msg?': '+esc(x.msg).slice(0,30):''}</div>`);setTimeout(()=>$('#stat .qpop')?.remove(),2600)},
  finish(x){this.done().push(x.id);this.done().splice(0,Math.max(0,this.done().length-100));Save.put();Net.push(true);this.ref(x.id).delete().catch(()=>{});if(App.mode!=='battle')App.draw?.();this.busy=false;setTimeout(()=>this.next(),400)},
};
// 전투 중에도 버튼을 누르면 쌓인 선물을 한꺼번에 받는다
App.act.admall=function(){const xs=Adm.q.filter(o=>o.k!=='edit'&&!Adm.done().includes(o.id));if(!xs.length)return;const all=xs.flatMap(x=>x.items||[]);all.forEach(it=>Adm.give(it));xs.forEach(x=>{Adm.done().push(x.id);Adm.ref(x.id).delete().catch(()=>{})});Save.put();Net.push(true);Snd.play('win');$('.admchip')?.remove();if(App.mode!=='battle')App.draw?.();
  $('#stat')?.insertAdjacentHTML('beforeend',`<div class="qpop">${ic('mail')} 선물 받음: ${all.map(it=>Adm.label(it)).join(' ')}</div>`);setTimeout(()=>$('#stat .qpop')?.remove(),3000)};
App.act.admget=function(id){const x=Adm.q.find(o=>o.id===id);if(!x)return;(x.items||[]).forEach(it=>Adm.give(it));Snd.play('win');$('#dyn').innerHTML='';Adm.finish(x)};
setInterval(()=>{if(!document.hidden&&Net.on())Adm.start();if(Adm.busy&&Adm.gifting&&!$('#dyn .admg')){Adm.busy=false;Adm.shown?.delete(Adm.gifting);Adm.gifting=null}if(Adm.q.length&&!Adm.busy)Adm.next()},4000);
