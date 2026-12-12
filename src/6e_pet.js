// ───────── 6e. 펫: 하늘을 나는 동료. 편의 펫(자동 연격·자동 선택/반복 출근)과 전투 펫 ─────────
const wing=(c,k,x,y,s=1)=>ob(c,pa(`M${x} ${y}Q${x+k*16*s} ${y-16*s} ${x+k*22*s} ${y-4*s}Q${x+k*14*s} ${y+2*s} ${x} ${y+6*s}Z`),'#fff','#dfe3ea',2.6);
const PET_ART={
 owl:c=>{wing(c,-1,-12,-24);wing(c,1,12,-24);ob(c,el(0,-22,15,17),'#c98a4a','#a06a34');ob(c,el(0,-18,9,10),'#f2d6ae',null,0);
   for(const x of[-6,6]){ob(c,el(x,-27,6),'#fff',null,2.4);f(c,el(x+1,-27,3),INK)}ob(c,pa('M-3 -21L3 -21L0 -16Z'),'#ffb13a',null,2);ob(c,pa('M-12 -36L-8 -42L-4 -37M4 -37L8 -42L12 -36'),'#c98a4a',null,2.4)},
 drone:c=>{st(c,pa('M-18 -30H18'),INK,4);for(const x of[-18,18]){ob(c,el(x,-34,9,2.6),'#dfe6f0',null,2)}ob(c,rr(-14,-30,28,20,6),'#8fa3b8','#6d8199');ob(c,rr(-10,-27,20,12,3),'#2d2838',null,2);f(c,el(-4,-21,2.2),'#7ff5d6');f(c,el(4,-21,2.2),'#7ff5d6');st(c,pa('M0 -10V-4'),INK,3);f(c,el(0,-3,2.6),'#ff5a4d')},
 plane:c=>{ob(c,pa('M-22 -22L22 -34L-4 -10L-8 -18Z'),'#fff','#dfe3ea',3);ob(c,pa('M-8 -18L22 -34L-2 -22Z'),'#e8edf5',null,2);eyes(c,2,-25,4,2.4)},
 pig:c=>{wing(c,-1,-10,-26,.8);wing(c,1,10,-26,.8);ob(c,el(0,-20,17,14),'#ff9db5','#e8739a');ob(c,rr(-5,-35,10,4,2),'#3a3752',null,1.6);ob(c,el(-14,-18,5,4.4),'#ffb6c8',null,2.2);f(c,el(-15.5,-18,1.2),INK);f(c,el(-12.5,-18,1.2),INK);eyes(c,-4,-23,5,2.6);
   st(c,pa('M-10 -6V-2M8 -6V-2'),INK,4);ob(c,el(10,-34,5),'#ffcf5a','#d9a23a',2)},
 fairy:c=>{wing(c,-1,-10,-30,.8);wing(c,1,10,-30,.8);ob(c,pa('M-12 -32L-9 -8Q0 -4 9 -8L12 -32Z'),'#fff','#dfe3ea');ob(c,rr(-14,-36,28,6,3),'#b5794a',null,2.4);st(c,pa('M12 -26Q20 -26 18 -18Q16 -14 10 -15'),INK,3);
   eyes(c,-1,-22,5,2.8);st(c,pa('M-4 -15Q0 -12 4 -15'));st(c,el(0,-44,9,2.4),'#ffe27a',3)},
 cat:c=>{wing(c,-1,-10,-26,.8);wing(c,1,10,-26,.8);ob(c,el(0,-18,15,14),'#fff','#e6e9f0');ob(c,pa('M-13 -26L-12 -38L-4 -30ZM13 -26L12 -38L4 -30Z'),'#fff','#e6e9f0',2.6);f(c,el(-8,-30,3,2.4),'#ffb6c8');
   eyes(c,-3,-20,6,2.6);st(c,pa('M-6 -13Q-3 -11 0 -13Q3 -11 6 -13'),INK,2.2);ob(c,el(16,-26,5,6),'#fff','#e6e9f0',2.4);ob(c,el(-6,-6,6,2.4),'#ff5a4d',null,1.6);ob(c,el(-6,-3,3),'#ffcf5a',null,1.6)},
};
for(const[k,d]of Object.entries(PET_ART))GAME_SPRITES.push(['pet_'+k,30,48,d]);
for(const[k,d]of Object.entries(PET_ART))UI_ICONS['pet_'+k]=c=>{c.translate(0,22);c.scale(1.15,1.15);d(c)};
UI_ICONS.pawn=c=>{ob(c,el(0,6,14,12),'#ffb6c8','#e8739a');for(const[x,y]of[[-12,-10],[-4,-17],[4,-17],[12,-10]])ob(c,el(x,y,5.4,6),'#ffb6c8','#e8739a',2.4)};

const Pet={
  d(){const d=Save.d;d.pet??={own:{},eq:[null,null],opt:{ultBoss:true,auto:false}};if(!d.pet.optv){d.pet.optv=1;d.pet.opt.auto=false}return d.pet},
  def:id=>PET.list.find(p=>p.id===id),
  open(){return Save.d.max>=PET.unlock},
  slots(){return Save.d.max>=PET.slot2?2:1},
  on(){const p=this.d();return p.eq.slice(0,this.slots()).filter(id=>id&&p.own[id])},
  has(id){return this.on().includes(id)},
  val(id){const x=this.def(id),lv=this.d().own[id]||1;return x.v+x.up*(lv-1)},
  cost(id){const x=this.def(id),lv=this.d().own[id]||0;return Math.round(x.gold*PET.costUp**Math.max(0,lv-1))},
  text(id,lv){const x=this.def(id),v=x.v+x.up*(lv-1),p=n=>(n*100).toFixed(n<.1?1:0)+'%';
    return{atk:`공격 +${p(v)}`,hp:`체력 +${p(v)}`,plane:`팀 피해의 ${p(v)}만큼 추가`,gold:`골드 +${p(v)}`,heal:`초당 체력 ${p(v)} 회복`,crit:`치명타 +${p(v)}`}[x.st]},
};
// 능력치 반영
{const B=Meta.base;Meta.base=function(){const b=B.call(this);if(Save.d?.pet)for(const id of Pet.on()){const x=Pet.def(id),v=Pet.val(id);if(x.st==='atk')b.atk*=1+v;if(x.st==='hp')b.hp*=1+v;if(x.st==='crit')b.crit=Math.min(.6,b.crit+v)}return b}}
{const R=Meta.relic;Meta.relic=function(){const r=R.call(this);if(Save.d?.pet&&Pet.has('pig'))r.gold*=1+Pet.val('pig');return r}}
// 전투: 종이비행기 · 커피 요정
{const T=Battle.prototype.tick;Battle.prototype.tick=function(dt){T.call(this,dt);if(this.state!=='fight'||!Save.d?.pet)return;const k=this.knight;
  if(Pet.has('plane')&&(this.petP=(this.petP||0)+dt)>1.2){this.petP=0;// 지난 1.2초 동안 팀이 준 피해(비행기 몫 제외)의 v%만큼 → 후반에도 같은 비율로 강해진다
    const got=Math.max(0,this.dealt-(this.petM??this.dealt)-(this.petL||0)),want=got*Pet.val('plane'),m=Math.max(.3,want/Math.max(1,k.st.atk*(1+k.st.crit*(k.st.cdm-1))));this.petM=this.dealt;const tg=this.rand();this.petL=tg?want:0;if(tg)this.bullet({x:k.x-10,y:this.G-96,vx:360,r:14,mult:m,spr:'pet_plane',s:.7})}
  if(Pet.has('fairy')&&(this.petH=(this.petH||0)+dt)>1){this.petH=0;if(k.alive&&k.hp<k.maxHp)k.heal(k.maxHp*Pet.val('fairy'))}}}
// 그리기: 기사 뒤 하늘에서 둥실둥실
const drawPets=(c,x,y,t,s=1)=>Pet.on().forEach((id,i)=>Atlas.draw(c,'pet_'+id,x-30-i*34,y-92*s-i*8+Math.sin(t*3+i*1.7)*6,.9*s));
{const D=Battle.prototype.drawActors;Battle.prototype.drawActors=function(c){D.call(this,c);if(Save.d?.pet&&this.knight.alive&&this.o.mode!=='arena')drawPets(c,this.knight.x,this.G,this.time)}}
{const R=App.render;App.render=function(){R.call(this);if(this.mode==='home'&&this.tab==='fight'&&Save.d?.pet)drawPets(this.cx.act,195,this.b.G+16,this.ht||0,this.H<700?1:1.15)}}

// 편의 펫 1: 알림 부엉이 → 연격이 차면 대신 누른다 (기본: 보스가 있을 때만)
setInterval(()=>{const b=App.b;if(App.mode!=='battle'||App.paused||!b||b.state!=='fight'||b.ult<100||!Save.d?.pet||!Pet.has('owl'))return;
  if(Pet.d().opt.ultBoss&&!b.bosses.live.some(e=>e.alive))return;App.act.ult.call(App)},300);
// 편의 펫 2: 비서 드론 → 선택지 3개 중 하나를 대신 고르고, 이벤트도 고른다
{const P=App.pick;App.pick=function(){P.call(this);if(Save.d?.pet&&Pet.has('drone'))setTimeout(()=>{const cs=[...document.querySelectorAll('#dyn .cards .card')];if(App.mode==='battle'&&cs.length)cs[Math.random()*cs.length|0].click()},900)}}
{const E=App.event;App.event=function(){E.call(this);if(Save.d?.pet&&Pet.has('drone'))setTimeout(()=>{const cs=[...document.querySelectorAll('#dyn .evs .ev')];if(App.mode==='battle'&&cs.length)cs[Math.random()*cs.length|0].click()},900)}}
// 비서 드론: 기본은 '선택지 자동'만. '자동 반복 출근'을 직접 켰을 때만 전투가 끝나면 다시 출근 (요일 던전·보스전·PvP는 제외)
// 기다리는 동안 화면을 한 번이라도 누르면 취소된다
addEventListener('pointerdown',()=>{if(App.autoT){clearTimeout(App.autoT);App.autoT=0}},true);
{const R=App.result;App.result=function(win){const o=this.b?.o;R.call(this,win);if(!Save.d?.pet||!Pet.has('drone')||!Pet.d().opt.auto||o?.mode!=='run'||o.dun)return;
  clearTimeout(this.autoT);this.autoT=setTimeout(()=>{if(!$('#dyn [data-a=quit]'))return;App.act.quit.call(App);let n=0;const go=()=>{if(App.mode!=='home'||++n>20)return;const m=$('#dyn .modal');if(m){m.click();setTimeout(go,400);return}App.act.start.call(App)};setTimeout(go,600)},2500)}}

// 화면: 장비 탭 안의 '펫'
Pet.page=function(tb){const p=Pet.d(),sl=Pet.slots();
  return`<section class="sheet pets">${tb}<div class="psl">${[0,1].map(i=>{const id=p.eq[i],x=id&&Pet.def(id),lk=i>=sl;return`<div class="ps ${lk?'lk':''}">${lk?`${ic('lock')}<small>${PET.slot2}층 해금</small>`:x?`<span class="pa">${ic('pet_'+id,'xl')}</span><b>${x.n}</b><button class="lnk" data-a="pout:${i}">빼기</button>`:'<small>빈 자리</small>'}</div>`}).join('')}</div>
   <div class="pls">${PET.list.map(x=>{const lv=p.own[x.id]||0,eq=p.eq.slice(0,sl).includes(x.id),c=Pet.cost(x.id),cap=lv>=Math.min(Save.d.plv,PET.max);return`<div class="pc ${eq?'on':''}" style="--c:${x.c}"><span class="pa">${ic('pet_'+x.id,'xl')}</span><span class="pt"><b>${x.n} <em>${x.k}${lv?' · Lv'+lv:''}</em></b><small>${x.t}</small><small class="pv">${Pet.text(x.id,lv||1)}${lv?` → ${Pet.text(x.id,lv+1).replace(/^[^+0-9]*/,'')}`:''}</small></span>
     <span class="pb">${lv?`<button class="btn ${eq?'blue':'gray'}" data-a="pequip:${x.id}">${eq?'함께하는 중':'데려가기'}</button><button class="btn" data-a="pup:${x.id}" ${Save.d.gold>=c&&!cap?'':'disabled'}>${cap?'레벨 한도':`${ic('train')}<span>${ic('gold')}${fmt(c)}</span>`}</button>`:`<button class="btn" data-a="pbuy:${x.id}" ${Save.d.gem>=x.gem?'':'disabled'}>${ic('gem')}${x.gem}</button>`}</span></div>`}).join('')}</div>
   <div class="popt"><button class="setb ${p.opt.ultBoss?'on':''}" data-a="popt:ultBoss">${ic('pet_owl')}<b>부엉이: 보스 때만 연격</b><em>${p.opt.ultBoss?'켜짐':'꺼짐 (준비되면 바로)'}</em></button><button class="setb ${p.opt.auto?'on':''}" data-a="popt:auto">${ic('pet_drone')}<b>드론: 끝나면 자동 재출근</b><em>${p.opt.auto?'켜짐':'꺼짐'}</em></button></div>
   <p class="test">편의 펫은 능력이 약해요. 편하게 방치할지, 전투 펫으로 강해질지 골라 보세요</p></section>`};
Object.assign(App.act,{
  pbuy(id){const x=Pet.def(id),p=Pet.d(),d=Save.d;if(p.own[id]||d.gem<x.gem)return;d.gem-=x.gem;p.own[id]=1;const i=p.eq.slice(0,Pet.slots()).indexOf(null);if(i>=0)p.eq[i]=id;Save.put();Snd.play('win');this.draw();this.after()},
  pup(id){const p=Pet.d(),d=Save.d,c=Pet.cost(id);if(!p.own[id]||d.gold<c||p.own[id]>=Math.min(d.plv,PET.max))return;d.gold-=c;p.own[id]++;Q.add('up');Save.put();Snd.play('up');this.draw();this.after()},
  pequip(id){const p=Pet.d(),sl=Pet.slots(),i=p.eq.indexOf(id);if(i>=0&&i<sl){p.eq[i]=null}else{let j=p.eq.slice(0,sl).indexOf(null);if(j<0)j=sl-1;p.eq[j]=id}Save.put();this.draw();this.after()},
  pout(i){Pet.d().eq[+i]=null;Save.put();this.draw();this.after()},
  popt(k){const o=Pet.d().opt;o[k]=!o[k];Save.put();this.draw();this.after()},
});
REPEAT.add('pup');
