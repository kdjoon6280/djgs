// ───────── 6g. 컬렉션: 시계 · 옷 · 자동차 · 집을 사 모으면 능력이 오른다 ─────────
UI_ICONS.cl_watch=c=>{ob(c,rr(-7,-28,14,56,4),'#3a3752',null,2.4);ob(c,el(0,0,17),'#d8dee8','#9aa6bb');ob(c,el(0,0,12),'#fff',null,2);st(c,pa('M0 0V-8M0 0L6 3'),INK,2.6)};
UI_ICONS.cl_suit=c=>{ob(c,pa('M-20 -18L-8 -26L0 -14L8 -26L20 -18L22 26H-22Z'),'#463d60','#2d2838');ob(c,pa('M-6 -24L0 -12L6 -24Z'),'#fff',null,2);ob(c,pa('M-2 -14H2L4 8L0 12L-4 8Z'),'#d9534f',null,2)};
UI_ICONS.cl_car=c=>{ob(c,pa('M-26 8V-4Q-24 -10 -16 -11L-9 -20H10L18 -11Q26 -10 27 -3V8Z'),'#59c8ff','#3a8fd0');ob(c,pa('M-6 -17H8L13 -11H-10Z'),'#dff4ff',null,2);ob(c,el(-14,9,6),INK,null,1);ob(c,el(15,9,6),INK,null,1);f(c,el(-14,9,2.4),'#c9d1df');f(c,el(15,9,2.4),'#c9d1df')};
UI_ICONS.cl_house=c=>{ob(c,pa('M-22 -2L0 -24L22 -2Z'),'#ef5350','#bf3440');ob(c,rr(-17,-4,34,28,2),'#fff3dc','#e0c9a0');ob(c,rr(-5,8,10,16,2),'#b5794a',null,2.2);ob(c,rr(-14,1,8,7,1),'#bfe3f7',null,2);ob(c,rr(6,1,8,7,1),'#bfe3f7',null,2)};
const Coll={
  d(){return Save.d.coll??={}},
  has(c,t){return!!this.d()[c+t]},
  cost(t){return Math.round(420*CFG.goldChap**COLL.at[t]*COLL.runs)},
  can(t){return Save.d.max>=COLL.at[t]},
  count(){return Object.keys(this.d()).length},
  full(c){return[0,1,2,3,4].every(t=>this.has(c,t))},
  bonus(st){let v=0;for(const x of COLL.list)if(x.st===st){for(let t=0;t<5;t++)if(this.has(x.id,t))v+=x.v;if(this.full(x.id))v+=COLL.set}return v},
  all(){return this.count()>=20},
};
{const B=Meta.base;Meta.base=function(){const b=B.call(this);if(Save.d){const a=Coll.all()?COLL.all:0;b.atk*=1+Coll.bonus('atk')+a;b.hp*=1+Coll.bonus('hp')+a}return b}}
{const R=Meta.relic;Meta.relic=function(){const r=R.call(this);if(Save.d){r.gold*=1+Coll.bonus('gold');r.xp*=1+Coll.bonus('xp')}return r}}
{const C=Idle.calc;Idle.calc=function(m){const r=C.call(this,m);r.gold=Math.round(r.gold*(1+Coll.bonus('xp')*2));return r}}
Coll.page=function(tb){const d=Save.d;
  return`<section class="sheet colls">${tb}<p class="cbn">컬렉션 <b>${this.count()}/20</b><small>한 종류 5개를 다 모으면 +${COLL.set*100}%, 20개를 다 모으면 공격·체력 +${COLL.all*100}%</small></p>
   ${COLL.list.map(x=>`<div class="crow"><div class="crh"><b>${ic('cl_'+x.id)}${x.n}</b><small>${x.t} +${Math.round(this.bonus(x.st)*100)}%${this.full(x.id)?' · 세트 완성!':''}</small></div><div class="ccs">${x.items.map((n,t)=>{const own=this.has(x.id,t),ok=this.can(t),c=this.cost(t);
     return`<button class="cci ${own?'own':''}" style="--c:${COLL.col[t]}" data-a="cbuy:${x.id}:${t}" ${own||!ok?'disabled':''}><span class="cic">${ic('cl_'+x.id,own?'':'off')}</span><b>${n}</b><small>${own?'보유':ok?`${ic('gold')}${fmt(c)}`:`${COLL.at[t]}층`}</small></button>`}).join('')}</div></div>`).join('')}
   <p class="test">하나당 ${COLL.list.map(x=>`${x.n} ${x.t} +${Math.round(x.v*100)}%`).join(' · ')}</p></section>`};
App.act.cbuy=function(id,t){t=+t;const x=COLL.list.find(q=>q.id===id),c=Coll.cost(t);if(!x||Coll.has(id,t)||!Coll.can(t))return;
  if(Save.d.gold<c){$('#stat').insertAdjacentHTML('beforeend','<div class="qpop">골드가 부족해요</div>');setTimeout(()=>$('#stat .qpop')?.remove(),1000);return}
  $('#dyn').innerHTML=`<div class="modal dark"><div class="res">${ic('cl_'+id,'hero')}<h2>${x.items[t]}</h2><p>${x.t} +${Math.round(x.v*100)}%</p><div class="rw">${ic('gold')}<b>${fmt(c)}</b></div><div class="two"><button class="btn gray" data-a="shut">취소</button><button class="btn" data-a="cbuyok:${id}:${t}">구매</button></div></div></div>`};
App.act.cbuyok=function(id,t){t=+t;const c=Coll.cost(t),d=Save.d;if(d.gold<c||Coll.has(id,t))return;d.gold-=c;Coll.d()[id+t]=1;Save.put();Snd.play('win');Vib.go('win');this.close();this.draw();this.after();
  if(Coll.full(id)||Coll.all())$('#stat').insertAdjacentHTML('beforeend',`<div class="qpop">${Coll.all()?'컬렉션 전부 완성!':'세트 완성!'}</div>`),setTimeout(()=>$('#stat .qpop')?.remove(),1500)};
// 장비 탭: 장비 · 유물 · 펫 · 컬렉션
{const G=App.page.gear;App.page.gear=function(){const g=this.gs||'',U=k=>Save.d.max>=UNLOCK[k].st;if(g==='p'&&!U('pet')||g==='c'&&!U('coll')||g==='r'&&!U('relic'))this.gs='';
  const tabs=[['','장비'],['r','유물','relic',Save.d.key||RELICS.some(x=>Meta.relUp(x))],['p','펫','pet'],['c','컬렉션','coll']].map(([k,n,u,dot])=>{const lk=u&&!U(u);return`<button class="btn ${(this.gs||'')===k?'blue':'gray'} ${lk?'lkt':''}" data-a="${lk?'locked:'+u:'gsub:'+k}">${lk?ic('lock'):''}${n}${dot&&!lk?'<u></u>':''}</button>`}).join('');
  const tb=`<div class="two tabs2 four">${tabs}</div>`;if(this.gs==='p')return Pet.page(tb);if(this.gs==='c')return Coll.page(tb);
  return G.call(this).replace(/<div class="two tabs2">[\s\S]*?<\/div>/,tb)}}
