// ───────── 3. 전투 ─────────
// 오브젝트 풀: 탄·적·파티클·숫자·동전을 재사용한다
class Pool{
  constructor(make){this.make=make;this.free=[];this.live=[];this.made=0}
  get(){let o=this.free.pop();if(!o){o=this.make();this.made++}o.dead=false;this.live.push(o);return o}
  sweep(){const a=this.live;for(let i=a.length-1;i>=0;i--)if(a[i].dead){this.free.push(a[i]);a[i]=a[a.length-1];a.pop()}}
  clear(){this.free.push(...this.live);this.live.length=0}
}
// 추상 전투원: 체력은 밖에서 직접 못 바꾸고 damage/heal로만 바뀐다(캡슐화)
class Combatant{
  #hp=1;#max=1;
  layer=LAYER.PLAYER;x=0;y=0;h=60;flash=0;atkP=-1;hitDone=false;t=0;
  get hp(){return this.#hp} get maxHp(){return this.#max} get alive(){return this.#hp>0}
  setMax(v,fill){const d=v-this.#max;this.#max=v;this.#hp=fill?v:Math.min(v,Math.max(1,this.#hp+Math.max(0,d)))}
  heal(v){const b=this.#hp;this.#hp=Math.min(this.#max,b+v);return this.#hp-b}
  _lose(v){this.#hp=Math.max(0,this.#hp-v)}
  get cx(){return this.x} get cy(){return this.y-this.h/2}
  takeDamage(){throw Error('구현 필요')} draw(){throw Error('구현 필요')}
}
class Knight extends Combatant{
  walk=0;wp=0;shield=0;dash=0;combo=0;castT=0;
  init(base){this.base=base;this.char=base.char||0;this.cls=CLASSES[this.char];this.skills={};this.recalc();this.setMax(this.st.hp,true);this.x=CFG.knight.x;this.h=72;this.cd=.3;this.atkP=-1;this.shield=0;this.flash=0;this.grade=base.grade}
  lv(id){return this.skills[id]||0}
  has(s){return this.lv(s.a)&&this.lv(s.b)}
  syn(a){return SYN.some(s=>s.a===a&&this.has(s))}
  recalc(){const b=this.base,l=i=>this.lv(i);this.st={hp:b.hp*(1+.2*l('vigor')),atk:b.atk*(1+.2*l('atk')),itv:CFG.knight.interval*this.cls.itv/((1+.15*l('spd'))*(b.spd||1)),crit:b.crit+.1*l('crit'),cdm:b.critDmg+.45*l('cdm'),red:(1-b.def)*Math.pow(.9,l('guard')),dodge:b.dodge,vamp:.02*l('vamp')*(this.syn('vamp')?2:1),combo:.18*l('combo'),regen:.006*l('regen'),thorn:.6*l('thorn')*(this.syn('thorn')?3:1)}}
  learn(id){this.skills[id]=this.lv(id)+1;this.recalc();this.setMax(this.st.hp);if(id==='vigor')this.heal(this.st.hp*.2)}
  takeDamage(v,b,kind='mob'){if(this.shield>0||!this.alive)return 0;if(Math.random()<this.st.dodge){b.num(this.x,this.y-100,'회피','#bfe9ff',15);return 0}
    v=Math.max(1,Math.min(v,this.maxHp*CFG.knight.hitCap[kind])*this.st.red);this._lose(v); // 어떤 공격도 한 방에 죽이지 못한다
    this.flash=1;b.num(this.x-8,this.y-74,fmt(v),'#ff7d74',17);b.shake=Math.max(b.shake,2.5);Snd.play('hurt');return v}
  tick(dt,b){
    this.t+=dt;this.castT=Math.max(0,this.castT-dt*4);this.flash=Math.max(0,this.flash-dt*5);this.shield=Math.max(0,this.shield-dt);
    if(this.st.regen&&b.state==='fight')this.heal(this.st.hp*this.st.regen*dt);
    if(this.atkP>=0){this.atkP+=dt/Math.min(this.combo===2?.56:.4,this.st.itv*(this.combo===2?.95:.8));if(!this.hitDone&&this.atkP>=(this.combo===2?.46:.4)){this.hitDone=true;this.strike(b)}if(this.atkP>=1)this.atkP=-1}
    this.cd-=dt;const tg=this.cd<=0&&this.atkP<0&&b.alive().find(e=>this.inReach(e));if(tg){this.combo=(this.combo+1)%3;this.dash=this.cls.atk==='sword'?Math.max(14,tg.x-tg.reach-this.x-CFG.knight.range+16):0;this.cd=this.st.itv;this.atkP=0;this.hitDone=false}
  }
  // 일반 적·보스·결투 상대 모두 같은 기준. 원거리 적은 걸어가서 벤다
  inReach(e){return e.x-this.x<this.cls.range+e.reach}
  strike(b){ATTACKS[this.cls.atk](b,this);if(this.cls.atk!=='sword'&&Math.random()<this.st.combo){this.cd=Math.min(this.cd,.12);this.atkP=.2;this.combo=(this.combo+1)%3;this.hitDone=false}}
  slash(b){
    const slam=this.combo===2;b.arc(this.x+22+this.dash,this.y-22,this.grade,slam?1.35:1,this.combo===1);if(slam){b.shake=Math.max(b.shake,6);b.zoom=1;b.ring(this.x+48+this.dash,this.y,'#fff3c4',64);b.dust(this.x+48+this.dash,9)}Snd.play('swing');
    const t=b.alive().filter(e=>e.x-this.x-this.dash<CFG.knight.range+e.reach+14);
    t.forEach((e,i)=>b.hit(e,(i?CFG.knight.cleave:1)*(slam?1.6:1),{slam}));
    if(Math.random()<this.st.combo){this.cd=Math.min(this.cd,.12);this.atkP=.2;this.combo=(this.combo+1)%3;this.hitDone=false}
  }
  draw(c,b){const dx=this.atkP>=0?this.dash*Math.sin(Math.min(1,this.atkP)*Math.PI):0;const S=CFG.knight.scale,X=this.x+dx-this.flash*6,Y=this.y-(b.state==='over'?Math.abs(Math.sin(this.t*7))*18:this.castT>0?Math.sin(this.castT*Math.PI)*9:0);
    if(!b.lod&&this.atkP>.05&&this.atkP<.5&&this.cls.atk==='sword'&&(this.dash>30||this.combo===2))for(let i=1;i<3;i++)Atlas.draw(c,'knight',X-i*10,Y-(this.combo===2?Math.sin(Math.max(0,this.atkP-.06*i)/.5*Math.PI)*25:0),S,S,0,1,.22/i);
    drawKnight(c,X,Y,S,{...heroLook(this.char,this.grade),combo:this.combo,t:this.t,wp:this.wp,walk:this.walk,atk:this.atkP,hurt:this.flash*.8});
    if(this.shield>0){c.save();c.globalAlpha=.35;c.fillStyle='#fff3a8';c.beginPath();c.arc(this.x,this.y-22,31,0,7);c.fill();c.restore()}}
}
// 기본 공격 전략: 캐릭터마다 하나씩
const ATTACKS={
  sword:(b,k)=>k.slash(b),
  bow(b,k){const a=b.alive().filter(e=>k.inReach(e)),n=k.combo===2?3:1;Snd.play('swing');for(let i=0;i<n;i++){const e=a[Math.min(i,a.length-1)];if(!e)return;const x=k.x+18,y=b.G-24,d=Math.max(24,e.x-x),g=CFG.grades[k.grade].c;b.bullet({x,y,vx:640,vy:(e.cy-y)/(d/640)+(i-(n-1)/2)*26,r:12,mult:.8*k.cls.mul,pierce:2,spr:'b_arrow',s:.95,trail:g})}},
  magic(b,k){const e=b.alive().find(e=>k.inReach(e));if(!e)return;const x=k.x+20,y=b.G-34,d=Math.max(24,e.x-x),big=k.combo===2;Snd.play('cast');b.bullet({x,y,vx:430,vy:(e.cy-y)/(d/430),r:14,mult:(big?1.25:.82)*k.cls.mul,aoe:big?74:50,spr:'b_orb',s:big?1.35:.95,trail:'#c9a8ff',col3:'#c9a8ff'})},
  drone(b,k){const a=b.alive().filter(e=>k.inReach(e)),n=k.combo===2?4:2;for(let i=0;i<n;i++)b.later(i*.07,()=>{const e=a.filter(q=>q.alive)[i%Math.max(1,Math.min(3,a.length))]||b.rand();if(!e)return;const s=CFG.knight.scale;b.beam(k.x+(i%2?28:-24)*s,b.G-100*s,e.x,e.cy,CFG.grades[k.grade].c);b.hit(e,.62*k.cls.mul)});Snd.play('cast')},
};
// 용병: 종류마다 act만 다르게 구현한다(다형성). 크기는 기사의 80%
class Merc{
  static make(i,lv,n=0){const T={atk:AttackMerc,buff:BuffMerc,range:RangeMerc}[MERCS[i].id],m=new T;Object.assign(m,{i,lv,n,d:MERCS[i],t:0,wp:0,cd:.6,p:-1,hit:false,combo:0,dash:0});return m}
  ratio(){return this.d.ratio+this.d.up*(this.lv-1)} atkMul(){return 1}
  get off(){return[-24,-42,-60][this.n]}
  tick(dt,b){this.t+=dt;this.wp+=dt*11;const k=b.knight;this.x=k.x+this.off;
    if(this.p>=0){this.p+=dt/.42;if(!this.hit&&this.p>=.42){this.hit=true;this.act(b)}if(this.p>=1)this.p=-1}
    this.cd-=dt;if(b.state==='fight'&&this.cd<=0&&this.p<0&&this.ready(b)){this.cd=this.d.itv;this.p=0;this.hit=false;this.combo=(this.combo+1)%3}}
  draw(c,b){const dx=this.p>=0?this.dash*Math.sin(this.p*Math.PI):0;drawMerc(c,this.i,(this.x??60)+dx,b.G+[4,-5,3][this.n],CFG.knight.scale*GROW.merc,{t:this.t,wp:this.wp,walk:b.state==='over'?0:1,atk:this.p,combo:this.combo,grade:Math.min(4,this.lv/10|0)})}
}
class AttackMerc extends Merc{
  ready(b){const e=b.alive()[0];if(!e||e.x-b.knight.x>90+e.reach)return false;this.dash=Math.max(20,e.x-e.reach-this.x-24);return true}
  act(b){const x=this.x+this.dash;b.arc(x+12,b.G-10,0,.5,this.combo===1);b.alive().filter(e=>e.x-x<58+e.reach).slice(0,4).forEach(e=>b.hit(e,this.ratio()*b.rl.merc,{col2:'#ffd9a0'}))}
}
class RangeMerc extends Merc{
  ready(b){const a=b.alive().filter(e=>e.x<400);this.tg=a[Math.random()*a.length|0];return!!this.tg}
  act(b){const e=this.tg.alive?this.tg:b.rand();if(!e)return;const x=this.x+8,y=b.G-11,d=Math.max(30,e.x-x);b.bullet({x,y,vx:520,vy:(e.cy-y)/(d/520),r:9,mult:this.ratio()*b.rl.merc,pierce:2,spr:'b_arrow',s:.6,col2:'#bfe9ff'})}
}
class BuffMerc extends Merc{
  atkMul(){return 1+this.ratio()} ready(){return true}
  act(b){const k=b.knight,h=k.heal(k.maxHp*(this.d.heal+this.d.healUp*(this.lv-1)));b.ring(k.x-10,b.G-4,'#8ff07a',44);if(h>0)b.num(k.x,k.y-74,'+'+fmt(h),'#8ff07a',15)}
}
// 소환한 친구: 실제 친구의 직업과 공격력으로 싸운다
class Ally{
  constructor(f){Object.assign(this,{f,cls:CLASSES[f.ch],t:0,wp:0,cd:.4,sp:5,p:-1,hit:false,combo:0,dash:0})}
  mul(b){return Math.max(.5,Math.min(20,this.f.atk/b.knight.st.atk))}
  get C(){return{col2:'#9ff5e0'}}
  tick(dt,b){this.t+=dt;this.wp+=dt*10;const k=b.knight;this.x=k.x-34;
    if(this.p>=0){this.p+=dt/.42;if(!this.hit&&this.p>=.42){this.hit=true;this.act(b)}if(this.p>=1)this.p=-1}
    this.cd-=dt;this.sp-=dt;const near=b.alive()[0];if(b.state!=='fight'||!near)return;
    if(this.sp<=0){this.sp=8;b.shake=8;b.num(this.x+10,b.G-90,this.f.n+'!','#9ff5e0',22,true);b.alive().filter(e=>e.x<430).forEach(e=>{b.bolt(e);b.hit(e,1.6*this.mul(b),this.C)})}
    if(this.cd<=0&&this.p<0&&near.x-k.x<(this.f.ch?240:100)+near.reach){this.cd=.85;this.p=0;this.hit=false;this.combo=(this.combo+1)%3;this.dash=this.f.ch?0:Math.max(20,near.x-near.reach-this.x-38)}}
  act(b){const m=this.mul(b),x=this.x+this.dash,a=b.alive().filter(e=>e.x<400);if(!a[0])return;
    if(!this.f.ch){b.arc(x+22,b.G-22,0,1,this.combo===1);a.filter(e=>e.x-x<80+e.reach).slice(0,5).forEach(e=>b.hit(e,.9*m,this.C));return}
    if(this.f.ch===3){a.slice(0,3).forEach(e=>{b.beam(this.x+10,b.G-54,e.x,e.cy,'#ffcf5a');b.hit(e,.6*m,this.C)});return}
    const e=a[0],y=b.G-28,d=Math.max(24,e.x-this.x),v=this.f.ch===1?600:430;b.bullet({x:this.x+16,y,vx:v,vy:(e.cy-y)/(d/v),r:13,mult:(this.f.ch===1?.8:.75)*m,pierce:3,aoe:this.f.ch===2?56:0,spr:this.f.ch===1?'b_arrow':'b_orb',col2:'#9ff5e0',col3:'#c9a8ff'})}
  draw(c,b){const dx=this.p>=0?this.dash*Math.sin(this.p*Math.PI):0;drawKnight(c,(this.x??60)+dx,b.G+4,CFG.knight.scale,{...heroLook(this.f.ch,this.f.gr),t:this.t,wp:this.wp,walk:b.state==='over'?0:1,atk:this.p,combo:this.combo})}
}
// 상대 유저의 용병
class FoeMerc{
  constructor(m,n,atk){Object.assign(this,{i:m.i,lv:m.lv,n,atk,d:MERCS[m.i],t:n,wp:0,cd:1+n*.3,p:-1,hit:false,combo:0,x:460})}
  tick(dt,b,R){this.t+=dt;this.wp+=dt*11;this.x=R.x+[22,40,58][this.n];
    if(this.p>=0){this.p+=dt/.42;if(!this.hit&&this.p>=.42){this.hit=true;this.act(b,R)}if(this.p>=1)this.p=-1}
    this.cd-=dt;if(this.cd<=0&&this.p<0&&R.x<330){this.cd=this.d.id==='buff'?4:1.05;this.p=0;this.hit=false;this.combo=(this.combo+1)%3}}
  act(b,R){const k=b.knight;if(this.d.id==='buff'){const h=R.heal(R.maxHp*.015);b.ring(R.x,b.G-4,'#8ff07a',40);if(h>0)b.num(R.x,R.y-70,'+'+fmt(h),'#8ff07a',14)}
    else if(this.d.id==='range')b.bullet({x:this.x-8,y:b.G-14,vx:-440,r:8,foe:true,dmg:this.atk*.15,cap:'mob',spr:'b_arrow',s:.6});
    else k.takeDamage(this.atk*.15,b)}
  draw(c,b){const dx=this.p>=0&&this.d.id==='atk'?-(this.x-b.knight.x-30)*Math.sin(this.p*Math.PI):0;drawMerc(c,this.i,this.x+dx,b.G+[4,-5,3][this.n],CFG.knight.scale*GROW.merc,{t:this.t,wp:this.wp,walk:1,atk:this.p,combo:this.combo,face:-1,grade:Math.min(4,this.lv/10|0)})}
}
let UID=1;
class Enemy extends Combatant{
  layer=LAYER.ENEMY;
  init(kind,k,hp,atk,x,G){Object.assign(this,{kind,k,id:UID++,atk,x,G,y:G-(k.fly||0),h:k.h*.6,s:.6,vx:0,vy:0,rot:0,combo:0,cd:k.itv*(.5+Math.random()*.4),atkP:-1,t:Math.random()*9,burn:0,burnT:0,pois:0,poisT:0,frz:0,flash:0,fade:1,boss:false,reach:0,kb:0});this.setMax(hp,true);return this}
  get range(){return this.k.range||42}
  takeDamage(v,b){if(!this.alive)return 0;b.dealt+=Math.min(v,this.hp);this._lose(v);this.flash=1;this.kb=this.boss?Math.min(this.kb+.5,.8):Math.min(this.kb+3,6);if(!this.alive&&!this.boss){this.vx=150+Math.random()*120;this.vy=-230-Math.random()*120}if(!this.alive)b.onKill(this);return v}
  dot(v,b,col){if(!this.alive)return;b.dealt+=Math.min(v,this.hp);this._lose(v);b.num(this.x,this.y-this.k.h*this.s-4,fmt(v),col,12);if(!this.alive)b.onKill(this)}
  attack(b){ // 다형성: 종류에 따라 근접/원거리
    if(this.k.shot)b.shoot(this);else if(canHit(this.layer,b.knight.layer)){const d=b.knight.takeDamage(this.atk,b,this.boss?'boss':'mob');if(d)b.thorns(this)}
  }
  tick(dt,b,i){
    this.x-=b.ds; // 기사가 전진한 만큼 세상이 뒤로 밀린다
    this.flash=Math.max(0,this.flash-dt*7);
    if(!this.alive){this.fade-=dt*(this.boss?1.6:2);this.x+=this.vx*dt;this.y+=this.vy*dt;this.vy+=800*dt;this.rot+=this.vx*dt*.045;if(this.boss&&Math.random()<dt*22)b.puff(this.x+(Math.random()-.5)*60,this.cy+(Math.random()-.5)*50,'#ffe27a',5);if(this.fade<=0)this.dead=true;return}
    this.dotT=(this.dotT||0)+dt;if(this.dotT>=.5){this.dotT=0;if(this.burnT>0){this.burnT-=.5;this.dot(this.burn*.5,b,'#ff9d3c')}if(this.alive&&this.poisT>0){this.poisT-=.5;this.dot(this.pois*.5,b,'#a7e063')}if(!this.alive)return}
    const lo=b.knight.x+42+this.reach+(this.k.fly?0:Math.min(i,9)*12);if(this.x<lo)this.x=lo; // 밀리면 뒷걸음질
    if(this.kb>0){this.x+=this.kb*dt*30;this.kb-=dt*20}
    if(this.frz>0){this.frz-=dt;return}
    this.t+=dt;
    const kx=b.knight.x,stop=kx+this.range+this.reach+Math.min(i,9)*12;
    if(this.x>stop)this.x=Math.max(stop,this.x-this.k.spd*dt*(this.x>400?2.2:1.3));
    if(this.atkP>=0){this.atkP+=dt/.5;if(!this.hitDone&&this.atkP>=.45){this.hitDone=true;if(b.knight.alive)this.attack(b)}if(this.atkP>=1)this.atkP=-1}
    this.cd-=dt;if(this.cd<=0&&this.x<=stop+8&&(this.k.range||this.x<kx+42+this.reach+42)){this.cd=this.k.itv;this.atkP=0;this.hitDone=false;this.combo=(this.combo+1)%3}
  }
  draw(c,b){
    const p=this.atkP,lun=p>=0&&!this.k.shot&&!this.k.still?(p<.28?-Math.sin(p/.28*Math.PI)*9:Math.sin((p-.28)/.72*Math.PI)*26):0,s=this.s;let x=this.x-lun,y=this.y;
    const mv=this.frz>0||this.k.still?0:this.t*7,hop=this.k.fly?Math.sin(this.t*4)*5:Math.abs(Math.sin(mv))*(this.boss?2:4),sq=1+Math.sin(mv*2)*.05+(p>=0&&p<.4&&!this.k.still?-.12:0);
    const lowLod=b.lod&&!this.boss; // LOD: 프레임이 떨어지면 잡몹 그림자·흔들림 생략
    if(this.kind==='rival'||this.kind==='warlord'){drawKnight(c,x+this.flash*5,this.G,s,{combo:this.combo,t:this.t,walk:1,atk:p,hurt:this.flash,...(this.kind==='rival'&&b.o.foe.cls?heroLook(b.o.foe.cls,b.rivalGrade):{grade:this.kind==='rival'?b.rivalGrade:'X',body:this.kind,hand:this.kind==='rival'?'handR':'handW'}),face:-1,freeze:this.frz>0});return}
    if(!lowLod)Atlas.draw(c,'shadow',x,this.G+6,s*.9,s*.9,0,0,this.fade);
    Atlas.draw(c,this.kind,x,y-(lowLod?0:hop),s*(2-sq),s*sq*(this.alive?1:this.boss?Math.max(.1,this.fade):1),this.alive?this.k.still?Math.sin(this.flash*20)*.012:this.flash*.2-(p>=0&&p<.28?-.12:p>=.28&&p<.6?.14:0):this.rot,this.frz>0?.35:this.flash*.85,Math.max(0,this.fade));
    if(this.frz>0){c.save();c.globalAlpha=.5;c.fillStyle='#8fe6ff';c.fill(rr(x-26*s,y-this.k.h*s-4,52*s,this.k.h*s+6,10));c.restore()}
  }
}
class Boss extends Enemy{
  init(kind,k,hp,atk,x,G,s=.95){super.init(kind,k,hp,atk,x,G);this.boss=true;this.s=s;this.h=k.h*s;this.reach=kind==='rival'?22:kind==='company'?58:Math.max(8,(s-.56)*44);this.n=0;return this}
  attack(b){this.n++;if(this.n%3===0&&this.kind!=='rival'){b.shake=8;b.ring(b.knight.x,this.G,'#ff7d5e');const d=b.knight.takeDamage(this.atk*1.6,b,'slam');if(d)b.thorns(this)}else super.attack(b)}
}
// 능동 스킬: 새 스킬은 CASTS에 함수 하나만 추가하면 된다(개방-폐쇄)
const CASTS={
  wave(b,n){const go=()=>b.bullet({x:b.knight.x+30,y:b.G-34,vx:430,r:26,mult:.9+.35*n,pierce:99,spr:'b_wave',s:1.25});go();if(b.knight.syn('wave'))b.later(.18,go)},
  bolt(b,n){for(let i=0;i<Math.min(n,5);i++)b.later(i*.09,()=>{const e=b.rand();if(!e)return;b.bolt(e);b.hit(e,(1.2+.1*n)*(e.frz>0&&b.knight.syn('bolt')?2:1))})},
  fire(b,n){b.bullet({x:b.knight.x+24,y:b.G-44,vx:330,r:16,mult:1.3+.4*n,spr:'b_fire',s:1.2+n*.1,aoe:70,burn:.28+.08*n})},
  knife(b,n){const c=(1+n)*(b.knight.syn('knife')?2:1);for(let i=0;i<c;i++)b.later(i*.07,()=>b.bullet({x:b.knight.x+10,y:b.G-50-Math.random()*20,vx:360,vy:-160+Math.random()*120,r:10,mult:.5,spr:'b_knife',homing:true,s:.9}))},
  axe(b,n){b.bullet({x:b.knight.x+20,y:b.G-34,vx:440,r:24,mult:.75+.28*n,pierce:99,spr:'b_axe',spin:14,back:true,crit:b.knight.syn('axe'),s:1.1})},
  ice(b,n){for(let i=0;i<Math.min(n,4);i++)b.later(i*.12,()=>b.bullet({x:b.knight.x+20,y:b.G-40-i*6,vx:480,r:14,mult:.9+.2*n,pierce:1+n,spr:'b_ice',frz:.8+.15*n}))},
  meteor(b,n){const m=(1.7+.8*n)*(b.knight.syn('meteor')?1.8:1);b.alive().forEach((e,i)=>b.later(i*.08,()=>b.bullet({x:e.x+150,y:-60,vx:-420,vy:(b.G+20)/.36,r:10,mult:m,spr:'b_meteor',ground:e,aoe:46})))},
  poison(b,n){b.alive().forEach(e=>{e.pois=b.knight.st.atk*(.3+.28*n);e.poisT=4;b.puff(e.x,e.cy,'#8ed04a',6)})},
};
class Battle{
  constructor(bus){this.bus=bus;this.knight=new Knight;this.enemies=new Pool(()=>new Enemy);this.bosses=new Pool(()=>new Boss);
    this.bullets=new Pool(()=>({hit:[]}));this.parts=new Pool(()=>({}));this.nums=new Pool(()=>({}));this.coins=new Pool(()=>({}));this.G=420;this.scroll=0;this.shake=0;this.state='idle'}
  start(o){ // {base,chapter,mode:'run'|'arena',rival}
    Object.assign(this,{o,ds:0,stop:0,lastStop:-9,zoom:0,slash:0,shake:0,evt:0,busy:0,allyUsed:false,wave:0,rage:0,ult:20,cds:{},queue:[],gold:0,kills:0,picks:0,state:'walk',timer:0,time:0,rivalGrade:0});
    [this.enemies,this.bosses,this.bullets,this.parts,this.nums,this.coins].forEach(p=>p.clear());this.dealt=0;this.left=RAID.sec;this.xp=0;this.keys=0;this.ally=null;this.fmercs=[];this.rl=o.rl||Meta.noRelic;this.revived=false;this.cdr=o.cdr||1;this.hero=(o.hero||[]).map(h=>({...h,cd:HERO[h.i].cd*.35}));this.mercs=(o.mercs||[]).map((m,n)=>Merc.make(m.i,m.lv,n));this.knight.init({...o.base,atk:o.base.atk*this.mercs.reduce((a,m)=>a*m.atkMul(),1)});this.knight.y=this.G;this.bi=o.chapter%5;this.nextWave()}
  W(){return this.o?.waves||CFG.waves}
  alive(){const a=[...this.enemies.live,...this.bosses.live].filter(e=>e.alive);return a.sort((p,q)=>p.x-q.x)}
  rand(){const a=this.alive().filter(e=>e.x<420);return a[Math.random()*a.length|0]}
  later(t,fn){this.queue.push({t,fn})}
  nextWave(){this.wave++;this.state='walk';this.timer=this.wave===1?.5:.9;this.bus('wave')}
  spawn(){
    const{chapter:c,mode,rival}=this.o,E=CFG.enemy,w=this.wave;
    if(mode==='raid'){this.bosses.get().init(this.o.kind,KINDS[this.o.kind],1e250,this.o.base.hp*(this.o.siege?.002:.004),this.o.siege?410:430,this.G,this.o.siege?1.45:1.7);return}
    if(mode==='arena'){this.rivalGrade=rival.grade;const F=this.o.foe;this.fmercs=(F.m||[]).map((m,n)=>new FoeMerc(m,n,rival.atk0||rival.atk));this.bosses.get().init('rival',F.cls?{...KINDS.rival,range:170,shot:['','#ffe27a','#c9a8ff','#7ff5d6'][F.cls]}:KINDS.rival,rival.hp,rival.atk,430,this.G,CFG.knight.scale);return}
    const ez=c<5?[.7,.8,.86,.92,.96][c]:1,b=BIOMES[c%5],m=enemyMul(c),hp=ez*E.hp*m[0]*(1+E.hpWave*(w-1)),atk=ez*E.atk*m[1]*(1+E.atkWave*(w-1));
    if(w===this.W())this.bosses.get().init(b.boss,KINDS[b.boss],hp*26,atk*3,450,this.G,b.boss==='warlord'?1:1.05);
    const C=CFG.count,mini=w===5,n=w===this.W()||mini?C.base:Math.min(C.max,Math.round(C.base+C.perWave*(w-1)));
    if(mini){const k=b.mobs[c%3?1:0];this.bosses.get().init(k,KINDS[k],hp*11,atk*2.2,440,this.G,.95)}
    for(let i=0;i<n;i++){const k=b.mobs[(Math.random()*b.mobs.length)|0],K=KINDS[k];this.enemies.get().init(k,K,hp*K.hp,atk*K.atk,430+i*C.gap+Math.random()*18,this.G)}
  }
  hit(e,mult,o={}){
    if(!e||!e.alive)return;const s=this.knight.st;let v=s.atk*mult*(.92+Math.random()*.16);if(e.boss)v*=this.rl.boss;const cr=o.crit||Math.random()<s.crit;if(cr)v*=s.cdm;
    e.takeDamage(v,this);this.num(e.x+(Math.random()*56-20),e.y-e.k.h*e.s-4-Math.random()*34,fmt(v),o.col2||(cr?'#ffd84a':'#fff'),o.col2?13:cr?22:15,cr&&!o.col2);
    this.puff(e.x-8,e.cy,cr?'#ffe27a':'#fff',cr?6:3);if(cr||o.slam){this.shake=Math.max(this.shake,3);this.freeze(CFG.hitStop);this.spark(e.x-6,e.cy,cr?'#ffe27a':'#fff')}
    if(s.vamp){this.knight.heal(Math.min(v,this.knight.maxHp)*s.vamp)}
    this.ult=Math.min(100,this.ult+CFG.ult.perHit*.5);Snd.play(cr?'crit':'hit');
  }
  aoe(x,r,m,o={}){this.ring(x,this.G-20,o.col||'#ff9d3c',r);for(const e of this.alive())if(Math.abs(e.x-x)<r+e.reach){this.hit(e,m,o);if(o.burn){e.burn=this.knight.st.atk*o.burn;e.burnT=3}}}
  thorns(e){if(this.knight.st.thorn)this.hit(e,this.knight.st.thorn)}
  onKill(e){
    this.kills++;this.xp+=(2+this.o.chapter)*(e.boss?6:1);const R=CFG.rage;this.rage+=e.boss?(this.wave===this.W()?R.boss:R.mini):R.kill;Snd.play('die');this.puff(e.x,e.cy,'#fff',e.boss?22:9);if(e.boss){this.shake=12;this.zoom=1.6;this.freeze(.3,true)}
    if(this.o.mode==='run'){if(e.boss&&(this.wave===this.W()?!this.alive().some(q=>q.boss):Math.random()<RELIC.drop)){this.keys++;this.num(e.x,e.y-60,'열쇠 +1','#ffd84a',24,true);Snd.play('up')}
      const g=Math.ceil(this.rl.gold*3*CFG.goldChap**this.o.chapter*(e.boss?6:1)),n=e.boss?8:2;this.gold+=g;for(let i=0;i<n;i++)Object.assign(this.coins.get(),{x:e.x,y:e.cy,vx:(Math.random()-.3)*120,vy:-160-Math.random()*140,t:0,layer:LAYER.ITEM})}
    if(this.knight.syn('fire')){const x=e.x;this.later(.1,()=>this.aoe(x,70,.8,{col:'#a7e063'}))}
    this.bus('hud')
  }
  bullet(o){const b=this.bullets.get();b.hit.length=0;const h=b.hit;Object.assign(b,{layer:LAYER.BULLET,vy:0,r:12,pierce:1,s:1,spin:0,rot:0,life:3,homing:false,back:false,aoe:0,burn:0,frz:0,ground:null,crit:false,foe:false,col:null,col2:null,col3:null,trail:null,mult:1},o);b.hit=h;b.turned=false}
  shoot(e){this.bullet({x:e.x-14,y:e.cy,vx:-260,vy:(this.G-40-e.cy)/((e.x-this.knight.x)/260),r:9,foe:true,dmg:e.atk,cap:e.boss?'boss':'mob',spr:'b_shot',col:e.k.shot})}
  // 쓰러졌을 때 친구를 부르면 그 자리에서 다시 일어난다
  summon(f){const k=this.knight;this.ally=new Ally(f);this.allyUsed=true;k.heal(k.maxHp);k.shield=3;if(this.state==='over')this.state='fight';this.zoom=1.6;this.shake=10;this.ring(k.x-30,this.G-10,'#9ff5e0',110);this.num(k.x+10,k.y-100,f.n+' 등장!','#9ff5e0',24,true)}
  castHero({i,lv}){
    const h=HERO[i],k=this.knight,m=h.m*(1+GROW.heroUp*(lv-1))*this.rl.hero,C={col2:h.c};k.castT=1;this.zoom=1.3;this.num(k.x+30,k.y-96,h.n+'!',h.c,24,true);Snd.play('ult');
    const arrow=o=>this.bullet({x:k.x+18,y:this.G-26,vx:560,r:12,spr:'b_arrow',trail:h.c,col2:h.c,...o});
    const near=r=>this.alive().filter(e=>e.x-k.x<r+e.reach);
    ({quake:()=>{this.shake=12;for(let q=0;q<4;q++)this.later(q*.07,()=>{this.ring(k.x+50+q*60,this.G,h.c,50);this.dust(k.x+50+q*60,6)});this.later(.15,()=>near(270).forEach(e=>{this.hit(e,m,C);if(!e.boss)e.frz=Math.max(e.frz,.5)}))},
      whirl:()=>{for(let q=0;q<8;q++)this.later(q*.1,()=>{this.arc(k.x+(q%2?30:-12),this.G-22,q%5,1.5,q%2===0);near(150).forEach(e=>this.hit(e,m/6.5,C))})},
      breath:()=>{for(let q=0;q<12;q++)this.later(q*.06,()=>{for(let z=0;z<3;z++)Object.assign(this.parts.get(),{type:0,x:k.x+24,y:this.G-26,vx:260+Math.random()*320,vy:-50+Math.random()*70,r:7+Math.random()*9,col:['#ffb03c','#ff6a2f','#fff0a0'][z],t:0,l:.5});if(q%3===0)near(250).forEach(e=>{this.hit(e,m/4,C);e.burn=k.st.atk*m*.06;e.burnT=3})})},
      judge:()=>{for(let q=0;q<2;q++)this.later(q*.35,()=>{this.shake=9;this.alive().filter(e=>e.x<440).forEach(e=>{this.bolt(e);this.hit(e,m/2,C)})})},
      volley:()=>{for(let q=0;q<10;q++)this.later(q*.06,()=>arrow({vy:-120+Math.random()*160,homing:true,pierce:2,mult:m*.28}))},
      bigarrow:()=>{this.shake=8;arrow({vx:520,r:44,pierce:99,mult:m*.8,s:2.6})},
      bomb:()=>{for(let q=0;q<3;q++)this.later(q*.22,()=>arrow({vx:430,vy:-20+q*18,mult:m*.34,aoe:88,burn:m*.05,s:1.4,col3:h.c}))},
      arain:()=>{for(let q=0;q<2;q++)this.later(q*.4,()=>this.alive().filter(e=>e.x<440).forEach((e,z)=>this.later(z*.03,()=>arrow({x:e.x+110,y:-60,vx:-300,vy:(this.G+50)/.36,ground:e,aoe:12,mult:m/2.6}))))},
      storm:()=>{for(let q=0;q<24;q++)this.later(q*.05,()=>arrow({vy:-260+Math.random()*330,vx:260,homing:true,pierce:2,mult:m*.07}))},
      frost:()=>{this.shake=8;for(let q=0;q<4;q++)this.later(q*.07,()=>this.ring(k.x+50+q*62,this.G-12,h.c,60));this.later(.15,()=>near(280).forEach(e=>{this.hit(e,m,C);e.frz=Math.max(e.frz,e.boss?.5:1.3)}))},
      chain:()=>{for(let q=0;q<8;q++)this.later(q*.1,()=>{const e=this.rand();if(e){this.bolt(e);this.hit(e,m*.36,C)}})},
      inferno:()=>arrow({y:this.G-40,vx:360,spr:'b_orb',s:2.2,r:26,aoe:130,mult:m*.95,burn:m*.06,col3:h.c}),
      hole:()=>{const t=this.rand(),x=Math.min(300,t?t.x:220);for(let q=0;q<8;q++)this.later(q*.15,()=>{this.ring(x,this.G-30,h.c,90-q*6);for(const e of this.alive())if(Math.abs(e.x-x)<170){if(!e.boss)e.x+=(x-e.x)*.3;this.hit(e,m/9.5,C)}})},
      turret:()=>{const p=this.prop('turret',k.x+46,.8,2.3);for(let q=0;q<10;q++)this.later(.2+q*.18,()=>{const e=this.rand();if(e){this.beam(p.x+14,this.G-24,e.x,e.cy,h.c);this.hit(e,m*.26,C)}})},
      mine:()=>{for(let q=0;q<3;q++)this.later(q*.2,()=>{const e=this.rand();if(e)this.bullet({x:e.x,y:this.G-150,vx:0,vy:420,ground:e,spr:'b_mine',s:1.1,r:10,aoe:90,mult:m*.34})})},
      emp:()=>{this.shake=10;for(let q=0;q<3;q++)this.later(q*.1,()=>this.ring(k.x+110,this.G-30,h.c,90+q*60));this.later(.15,()=>near(330).forEach(e=>{this.hit(e,m*.65,C);e.frz=Math.max(e.frz,e.boss?.5:1.2)}))},
      swarm:()=>{for(let q=0;q<20;q++)this.later(q*.07,()=>{const e=this.rand();if(e){this.beam(60+(q*53)%300,this.G-190-(q%3)*16,e.x,e.cy,h.c);this.hit(e,m*.11,C)}})},
      mech:()=>{const p=this.prop('mech',k.x+150,1.05,2.2);for(let q=0;q<4;q++)this.later(.2+q*.45,()=>{this.shake=14;this.zoom=1.2;this.ring(p.x+30,this.G,'#ffcf5a',120);this.dust(p.x+30,10);Snd.play('boom');near(330).forEach(e=>this.hit(e,m*.13,C))})},
      comet:()=>{for(let q=0;q<5;q++)this.later(q*.22,()=>{const e=this.rand();if(e)this.bullet({x:e.x+150,y:-60,vx:-420,vy:(this.G+20)/.36,r:10,mult:m*.16,spr:'b_meteor',s:2,ground:e,aoe:110})})},
      rain:()=>{for(let q=0;q<10;q++)this.later(q*.11,()=>{const e=this.rand();if(e)this.bullet({x:e.x+150,y:-60,vx:-420,vy:(this.G+20)/.36,r:10,mult:m/8,spr:'b_meteor',ground:e,aoe:60})})},
    })[h.id]();
  }
  needRage(){return CFG.rage.need+CFG.rage.grow*this.picks}
  useUlt(){if(this.ult<100||this.state!=='fight')return false;this.ult=0;this.knight.shield=2;this.shake=14;Snd.play('ult');this.slash=1;
    for(let i=0;i<3;i++)this.later(i*.16,()=>{this.alive().forEach(e=>this.hit(e,CFG.ult.mult*.5,{crit:i===2}))});return true}
  tick(dt){
    const k=this.knight;k.y=this.G;this.time+=dt;
    k.walk=this.state==='over'?0:1;this.ds=0;
    if(this.state==='fight'){const M=CFG.knight.march,near=this.alive().some(e=>k.inReach(e)&&(!this.o.siege||e.x<292)),v=!near?M.free:k.atkP>=0&&k.atkP<.55?M.swing:M.near;if(this.o.siege&&near){k.walk=0}this.ds=this.o.siege&&near?0:v*dt;this.scroll+=this.ds;k.wp+=dt*(near?9:13);for(const p of this.parts.live)p.x-=this.ds;for(const c of this.coins.live)c.x-=this.ds}else k.wp+=dt*13;
    this.zoom=Math.max(0,(this.zoom||0)-dt*4);if(k.walk&&(this.dt0=(this.dt0||0)+dt)>.13){this.dt0=0;this.dust(k.x-12,2)}
    if(this.state==='walk'){this.scroll+=dt*150;this.timer-=dt;if(this.timer<=0){this.spawn();this.state='fight'}}
    if(this.state==='fight'||this.state==='walk'){
      if(this.state==='fight')this.ult=Math.min(100,this.ult+CFG.ult.perSec*dt);
      k.tick(dt,this);for(const m of this.mercs)m.tick(dt,this);this.ally?.tick(dt,this);
      if(this.fmercs.length){const R=this.bosses.live[0];if(R&&R.alive)for(const m of this.fmercs)m.tick(dt,this,R)}
      if(this.o.mode==='raid'&&this.state==='fight'&&(this.left-=dt)<=0){this.left=0;this.state='over';this.bus('win')}
      if(this.state==='fight')for(const id in k.skills)if(CASTS[id]){const cd=this.cds[id]=(this.cds[id]??SKILLS[id].cd*.4)-dt;if(cd<=0&&this.rand()){this.cds[id]=SKILLS[id].cd*this.cdr;CASTS[id](this,k.lv(id));k.castT=1;Snd.play('cast')}}
    }
    if(this.state==='fight')for(const h of this.hero)if((h.cd-=dt)<=0){const e=this.rand();if(e&&(e.x<k.x+230||HERO[h.i].cd>18)&&!this.busy){h.cd=HERO[h.i].cd*this.cdr;this.busy=1;this.later(.9,()=>{this.busy=0});this.castHero(h)}}
    for(let i=0;i<this.queue.length;i++){const q=this.queue[i];q.t-=dt;if(q.t<=0){this.queue.splice(i--,1);q.fn()}}
    let mi=0;for(const e of[...this.enemies.live,...this.bosses.live].sort((a,b)=>a.x-b.x))e.tick(dt,this,e.alive&&!e.k.fly?mi++:0);
    this.tickBullets(dt);
    for(const c of this.coins.live){c.t+=dt;if(c.t<.7){c.vy+=700*dt;c.x+=c.vx*dt;c.y+=c.vy*dt;if(canHit(c.layer,LAYER.GROUND)&&c.y>this.G){c.y=this.G;c.vy*=-.5}}else{c.x+=(k.x-c.x)*dt*9;c.y+=(k.y-40-c.y)*dt*9;if(canHit(c.layer,k.layer)&&Math.abs(c.x-k.x)<16){c.dead=true;Snd.play('coin')}}}
    this.tickFx(dt);[this.enemies,this.bosses,this.bullets,this.coins].forEach(p=>p.sweep());
    if(!k.alive&&this.state!=='over'&&this.rl.revive>0&&!this.revived&&this.o.mode!=='raid'){this.revived=true;k.heal(k.maxHp*Math.min(1,this.rl.revive));k.shield=2;this.zoom=1.6;this.num(k.x+20,k.y-80,'부활!','#ff9d3c',28,true);this.ring(k.x,k.y-20,'#ff9d3c',120);this.shake=12}
    if(!k.alive&&this.state!=='over'){this.state='over';this.bus('lose')}
    else if(this.state==='fight'){
      if(this.o.mode==='run'&&this.rage>=this.needRage()&&!(this.wave>=this.W()&&!this.alive().length)){this.rage-=this.needRage();this.picks++;this.bus('pick')}
      else if(!this.alive().length&&!this.queue.length){
        if(this.o.mode==='arena'||this.wave>=this.W()){this.state='over';this.bus('win')}
        else if(CFG.eventWaves.includes(this.wave)&&this.evt!==this.wave){this.evt=this.wave;this.bus('event')}
        else{this.evt=0;this.nextWave()}}
    }
  }
  tickBullets(dt){
    const k=this.knight;
    for(const b of this.bullets.live){
      if((b.life-=dt)<=0){b.dead=true;continue}
      if(b.homing){const e=this.alive().find(e=>!b.hit.includes(e.id)&&e.x<430);if(e){const dx=e.x-b.x,dy=e.cy-b.y,d=Math.hypot(dx,dy)||1;b.vx+=(dx/d*520-b.vx)*dt*8;b.vy+=(dy/d*520-b.vy)*dt*8}}
      if(b.back){b.vx-=620*dt;if(b.vx<0&&!b.turned){b.turned=true;b.hit.length=0}if(b.vx<0&&b.x<k.x)b.dead=true}
      b.x+=b.vx*dt;b.y+=b.vy*dt;b.rot=b.spin?b.rot+b.spin*dt:b.spr==='b_wave'||b.spr==='b_meteor'||b.spr==='b_shot'||b.spr==='b_orb'||b.spr==='b_mine'?0:Math.atan2(b.vy,b.vx);
      if(b.trail&&!this.lod&&Math.random()<.5)Object.assign(this.parts.get(),{type:0,x:b.x,y:b.y,vx:-60,vy:0,r:3,col:b.trail,t:0,l:.22});
      if(b.x>460||b.x<-60)b.dead=true;
      if(b.ground){if(b.y>=this.G-14){b.dead=true;this.aoe(b.x,b.aoe,b.mult,{col:'#ff7a3c'});this.shake=Math.max(this.shake,6);Snd.play('boom')}continue}
      if(b.foe){if(canHit(b.layer,k.layer)&&Math.abs(b.x-k.x)<b.r+20&&Math.abs(b.y-k.cy)<60){b.dead=true;k.takeDamage(b.dmg,this,b.cap)}continue}
      if(!canHit(b.layer,LAYER.ENEMY))continue;
      for(const e of this.alive()){if(b.hit.includes(e.id))continue;const R=b.r+20*e.s;if(Math.abs(b.x-e.x)<R&&Math.abs(b.y-e.cy)<R+e.h*.4){b.hit.push(e.id);
        if(b.aoe){this.aoe(e.x,b.aoe,b.mult,{burn:b.burn,col:b.col3,col2:b.col2});Snd.play('boom');b.dead=true;break}
        this.hit(e,b.mult,{crit:b.crit,col2:b.col2});if(b.frz&&e.alive)e.frz=Math.max(e.frz,b.frz*(e.boss?.4:1));if(b.hit.length>=b.pierce){b.dead=true;break}}}
    }
  }
  // 이펙트
  num(x,y,s,col,size,pop){if(this.nums.live.length>(this.lod?14:34))return;Object.assign(this.nums.get(),{x:Math.min(370,Math.max(24,x)),y,s,col,size,t:0,pop})}
  puff(x,y,col,n){if(this.lod)n=Math.ceil(n/3);for(let i=0;i<n&&this.parts.live.length<140;i++){const a=Math.random()*6.28,v=50+Math.random()*130;Object.assign(this.parts.get(),{type:0,x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-50,r:2.5+Math.random()*4,col,t:0,l:.35+Math.random()*.25})}}
  freeze(t,force){if(force||this.time-(this.lastStop||-9)>.45||this.time<this.lastStop){this.lastStop=this.time;this.stop=t}}
  dust(x,n){if(this.lod)return;for(let i=0;i<n;i++)Object.assign(this.parts.get(),{type:0,x:x+(Math.random()-.5)*30,y:this.G-2,vx:(Math.random()-.7)*110,vy:-30-Math.random()*70,r:3+Math.random()*4,col:'#fff8e6',t:0,l:.3+Math.random()*.2})}
  spark(x,y,col){Object.assign(this.parts.get(),{type:4,x,y,col,t:0,l:.18,seed:Math.random()*3})}
  ring(x,y,col,r=50){Object.assign(this.parts.get(),{type:1,x,y,r,col,t:0,l:.35});this.puff(x,y,col,10)}
  beam(x,y,x2,y2,col){Object.assign(this.parts.get(),{type:5,x,y,x2,y2,col,t:0,l:.16});this.puff(x2,y2,col,2)}
  prop(spr,x,s,l){const p=this.parts.get();Object.assign(p,{type:6,spr,x,y:this.G,s,t:0,l,col:'#fff'});return p}
  arc(x,y,g,z=1,up=false){Object.assign(this.parts.get(),{type:2,up,x,y,r:28*z,col:CFG.grades[g].c,t:0,l:.2})}
  bolt(e){const p=this.parts.get();Object.assign(p,{type:3,x:e.x,y:this.G-e.h*.3,t:0,l:.22,seed:Math.random()*99});this.puff(e.x,e.cy,'#ffe46b',6)}
  tickFx(dt){
    this.shake=Math.max(0,this.shake-dt*30);if(this.slash>0)this.slash-=dt*2;
    for(const p of this.parts.live){p.t+=dt;if(p.t>=p.l){p.dead=true;continue}if(!p.type){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=300*dt}}
    for(const n of this.nums.live){n.t+=dt;if(n.t>.75)n.dead=true}
    this.parts.sweep();this.nums.sweep();
  }
  drawActors(c){
    const a=[...this.enemies.live,...this.bosses.live].sort((p,q)=>q.x-p.x);for(const e of a)if(e.x<470)e.draw(c,this);
    if(this.bosses.live[0]?.alive)for(const m of this.fmercs)m.draw(c,this);
    for(const m of this.mercs)m.draw(c,this);
    this.ally?.draw(c,this);
    if(this.knight.alive)this.knight.draw(c,this);else Atlas.draw(c,this.knight.cls.body,this.knight.x,this.G,.56,.56,-1.4,0,.8);
    for(const b of this.bullets.live){if(b.col){c.fillStyle=INK;c.beginPath();c.arc(b.x,b.y,9,0,7);c.fill();c.fillStyle=b.col;c.beginPath();c.arc(b.x,b.y,6.5,0,7);c.fill();continue}
      const cy={b_wave:22,b_fire:18,b_knife:10,b_axe:22,b_ice:12,b_meteor:20,b_arrow:10,b_orb:18,b_mine:14}[b.spr]||10;c.save();c.translate(b.x,b.y);c.rotate(b.rot);Atlas.draw(c,b.spr,0,cy*b.s,b.s);c.restore()}
    for(const k of this.coins.live)Atlas.draw(c,'coin',k.x,k.y,.95);
  }
  drawFx(c){
    const bar=(x,y,w,h,r,col)=>{c.fillStyle=INK;c.beginPath();c.roundRect(x-w/2-2,y-2,w+4,h+4,4);c.fill();c.fillStyle=col;if(r>0){c.beginPath();c.roundRect(x-w/2,y,w*r,h,2.5);c.fill()}};
    for(const e of this.enemies.live)if(e.alive&&e.hp<e.maxHp)bar(Math.min(365,e.x),e.y-e.k.h*e.s-12,34,4,e.hp/e.maxHp,'#ff6b5e');
    for(const e of this.bosses.live)if(e.alive&&this.o.mode!=='raid')bar(Math.min(330,e.x),e.y-(e.kind==='rival'||e.kind==='warlord'?96:e.k.h)*e.s-18,92,8,e.hp/e.maxHp,'#ff5a6e');
    const k=this.knight;bar(k.x,k.y-70,60,10,k.hp/k.maxHp,k.hp/k.maxHp<.3?'#ff6b5e':'#7ddc6a');
    c.font='11px Jua,sans-serif';c.textAlign='center';c.lineWidth=3;c.strokeStyle=INK;c.fillStyle='#fff';c.strokeText(fmt(k.hp),k.x,k.y-61);c.fillText(fmt(k.hp),k.x,k.y-61);
    for(const p of this.parts.live){const q=p.t/p.l;c.globalAlpha=1-q;
      if(p.type===0){c.fillStyle=p.col;c.beginPath();c.arc(p.x,p.y,p.r*(1-q*.6),0,7);c.fill()}
      else if(p.type===1){c.strokeStyle=p.col;c.lineWidth=9*(1-q);c.beginPath();c.ellipse(p.x,p.y,p.r*(.3+q*.8),p.r*(.2+q*.45),0,0,7);c.stroke()}
      else if(p.type===5){c.lineCap='round';for(const[w,q2]of[[7*(1-q),p.col],[3*(1-q),'#fff']]){c.strokeStyle=q2;c.lineWidth=w;c.beginPath();c.moveTo(p.x,p.y);c.lineTo(p.x2,p.y2);c.stroke()}}
      else if(p.type===6){c.globalAlpha=Math.min(1,(1-q)*5);Atlas.draw(c,p.spr,p.x,p.y-Math.max(0,.12-p.t)*900*(p.spr==='mech'?1:.2),p.s)}
      else if(p.type===4){c.save();c.translate(p.x,p.y);c.rotate(p.seed);c.fillStyle=p.col;const R=30*(.5+q),w=6*(1-q);c.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4,r=i%2?w:R;c.lineTo(Math.cos(a)*r,Math.sin(a)*r)}c.fill();c.restore()}
      else if(p.type===2){c.save();if(p.up){c.translate(0,2*p.y);c.scale(1,-1)}c.fillStyle=p.col;c.beginPath();c.arc(p.x-14,p.y,p.r,-1.3,1.2);c.arc(p.x-30,p.y,p.r+4,1,-1.1,true);c.fill();c.fillStyle='#fff';c.globalAlpha*=.7;c.beginPath();c.arc(p.x-14,p.y,p.r-3,-1,1);c.arc(p.x-26,p.y,p.r+2,.8,-.8,true);c.fill();c.restore()}
      else{let s=p.seed;const R=()=>((s=Math.sin(s*91.7)*43758.5)-Math.floor(s))-.5;c.lineJoin='round';for(const[w,col]of[[9,'#ffb52e'],[4,'#fffbe0']]){s=p.seed;c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(p.x+20,0);for(let i=1;i<7;i++)c.lineTo(p.x+R()*36,p.y*i/7);c.lineTo(p.x,p.y);c.stroke()}}
    }
    c.globalAlpha=1;
    if(this.slash>0){c.globalAlpha=Math.min(1,this.slash*1.6);c.fillStyle='#fff';const q=(1-this.slash)*60;c.beginPath();c.moveTo(40,this.G+10);c.quadraticCurveTo(230,this.G-70-q,420,this.G-190);c.quadraticCurveTo(260,this.G-40-q*.4,40,this.G+10);c.fill();c.beginPath();c.moveTo(60,this.G-190);c.quadraticCurveTo(240,this.G-100+q,420,this.G+10);c.quadraticCurveTo(230,this.G-60+q*.4,60,this.G-190);c.fill();c.globalAlpha=1}
    for(const n of this.nums.live){const q=n.t/.75;c.globalAlpha=q>.6?1-(q-.6)/.4:1;const z=n.pop?1+Math.max(0,.6-n.t*5):1;c.font=`${n.size*z}px Jua,sans-serif`;c.lineWidth=4;c.strokeStyle=INK;c.fillStyle=n.col;const y=n.y-34*(1-(1-q)**2);c.strokeText(n.s,n.x,y);c.fillText(n.s,n.x,y)}
    c.globalAlpha=1;
  }
}
const UNITS=['','만','억','조','경','해','자','양','구','간','정','재','극','항','아','나','불','무'];
// 층 c의 적 체력·공격 배율: CFG.enemy.seg 구간마다 곱해 간다
function enemyMul(c){const S=CFG.enemy.seg;let h=1,a=1;for(let i=0;i<S.length;i++){const n=Math.max(0,Math.min(c,S[i+1]?.[0]??Infinity)-S[i][0]);h*=S[i][1]**n;a*=S[i][2]**n}return[h,a]}
function fmt(v){v=Math.round(v);if(!Number.isFinite(v))return'∞';if(v<1e4)return String(v);let u=0;while(v>=9999.5&&u<UNITS.length-1){v/=1e4;u++}
  if(v>=9999.5)return'9999+'+UNITS[u];return(v<10?v.toFixed(2).replace(/\.?0+$/,''):v<100?v.toFixed(1).replace(/\.0$/,''):Math.round(v))+UNITS[u]}
