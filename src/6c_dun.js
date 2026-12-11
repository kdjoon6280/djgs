// ───────── 6c. 요일 던전 · 업적 · 칭호 ─────────
UI_ICONS.door=c=>{ob(c,rr(-20,-26,40,52,4),'#8a5a3a','#6d442a');ob(c,rr(-14,-20,28,40,3),'#b5794a','#8f5a32',2.6);ob(c,el(8,2,3.4),'#ffcf5a',null,2);ob(c,rr(-24,-32,48,10,3),'#ffcf5a','#d9a23a',2.6);st(c,pa('M-8 -27H8'),INK,2.4)};
UI_ICONS.medalA=c=>{ob(c,pa('M-12 -26L-4 -6H4L12 -26H4L0 -16L-4 -26Z'),'#ef5350','#bf3440',2.6);ob(c,el(0,8,16),'#ffcf5a','#d9a23a');ob(c,pa('M0 -2L3 5H10L4 9L6 16L0 12L-6 16L-4 9L-10 5H-3Z'),'#fff',null,0)};

// ── 평생 기록: 미션에 쓰는 이벤트를 그대로 받아 쌓는다 ──
{const A=Q.add;Q.add=function(id,n=1){A.call(this,id,n);const d=Save.d;if(!d||!n)return;d.st??={};d.st[id]=(d.st[id]||0)+n}}
{const L=Save.load;Save.load=function(){L.call(this);const d=this.d;d.st??={};d.ach??={};d.titles??=[];d.title??='';d.dun??={day:'',used:0,ad:0,best:{}}}}

// ── 요일 던전 ──
const Dun={
  st(){const d=Save.d,s=d.dun;if(s.day!==d.day){s.day=d.day;s.used=0;s.ad=0}return s},
  list(){const w=new Date().getDay();return w===0||w===6?DUN.list:DUN.list.filter(x=>x.d===w)},
  left(){const s=this.st();return DUN.free+s.ad-s.used},
  top(k){return Math.min(Save.d.max+1,(this.st().best[k]||0)+1)},
  lv(k){App.dunLv??={};const t=this.top(k);return Math.max(1,Math.min(t,App.dunLv[k]??t))},
  reward(k,lv,give){const c=lv-1,R=Meta.relic(),o={};
    if(k==='gold')o.gold=Math.round(420*R.gold*CFG.goldChap**c*4);
    if(k==='key')o.key=2+Math.floor(c/3);
    if(k==='gem')o.gem=15+3*c;
    if(k==='xp')o.xp=Math.round(R.xp*(20+8*c)*5);
    if(k==='gear')o.gear=3;
    if(!give)return o;const d=Save.d,it=[];
    for(const q of['gold','key','gem'])if(o[q])d[q]+=o[q];
    if(o.gear)for(let i=0;i<o.gear;i++)it.push(Meta.roll(.1+Math.min(.3,.02*c)));
    if(o.xp)Meta.gainXp(o.xp);
    return{o,it}},
  text(o){return Object.entries(o).map(([k,v])=>k==='gear'?`${ic('chest')}<b>장비 ${v}개</b>`:k==='xp'?`<b>경험치 ${fmt(v)}</b>`:`${ic(k)}<b>${fmt(v)}</b>`).join('')},
  show(){const s=this.st(),left=this.left(),w=new Date().getDay(),days='일월화수목금토';
    $('#dyn').innerHTML=`<div class="modal dark rankm"><div class="res dunm"><button class="rb x" data-a="shut" aria-label="닫기">✕</button><h2>요일 던전</h2><p class="qt">오늘은 ${days[w]}요일 · ${w===0||w===6?'주말 특근: 모든 던전 열림':'요일마다 다른 던전이 열려요'}</p>
      <div class="dnh"><span>남은 입장 <b>${left}</b>/${DUN.free+s.ad}</span>${left<=0&&s.ad<DUN.ad?`<button class="btn" data-a="dunad">${ic('ad')}<span>+1</span></button>`:''}<small>자정에 초기화</small></div>
      <div class="dns">${this.list().map(x=>{const lv=this.lv(x.k),t=this.top(x.k),best=s.best[x.k]||0,c=lv-1;return`<div class="dn" style="--c:${['#ffcf5a','#c9a8ff','#ffd84a','#7ff5d6','#59c8ff'][DUN.list.indexOf(x)]}">
        <div class="dnt"><span class="dni">${ic(x.ic,'xl')}</span><span><b>${x.n}</b><small>${x.t} · 최고 Lv ${best||'-'}</small></span></div>
        <div class="dnl"><button class="btn gray" data-a="dlv:${x.k}:-1" ${lv>1?'':'disabled'}>◀</button><b>Lv ${lv}</b><button class="btn gray" data-a="dlv:${x.k}:1" ${lv<t?'':'disabled'}>▶</button><em class="${Meta.power()>=Meta.rec(c)?'ok':''}">${ic('fight')}권장 ${fmt(Meta.rec(c))}</em></div>
        <p class="dnr">${this.text(this.reward(x.k,lv))}</p>
        <div class="two"><button class="btn gray" data-a="dsw:${x.k}" ${left>0&&lv<=best?'':'disabled'}>소탕</button><button class="btn" data-a="dgo:${x.k}" ${left>0?'':'disabled'}>입장</button></div></div>`}).join('')}</div>
      <p class="test">소탕: 깬 적 있는 단계는 전투 없이 바로 보상을 받아요</p></div></div>`},
  go(k){if(this.left()<=0)return;const lv=this.lv(k);this.st().used++;Save.put();App.close();App.begin({base:Meta.base(),chapter:lv-1,mode:'run',dun:k,lv,waves:DUN.waves})},
  sweep(k){const s=this.st(),lv=this.lv(k);if(this.left()<=0||lv>(s.best[k]||0))return;s.used++;const r=this.reward(k,lv,true);Q.add('dun');Save.put();Snd.play('win');
    this.show();$('.dunm')?.insertAdjacentHTML('beforeend',`<div class="qpop">${this.text(r.o)}</div>`)},
};
{const R=App.result;App.result=function(win){const o=this.b.o;if(!o.dun)return R.call(this,win);const s=Dun.st(),x=DUN.list.find(q=>q.k===o.dun);let h='';
  Q.add('kill',this.b.kills);Q.add('dun');Save.d.key+=this.b.keys;
  if(win){s.best[o.dun]=Math.max(s.best[o.dun]||0,o.lv);const r=Dun.reward(o.dun,o.lv,true);h=`<div class="rw">${Dun.text(r.o)}</div>${r.it.length?`<div class="drops">${r.it.map((q,i)=>`<span class="slot" style="--c:${CFG.grades[q.g].c};animation-delay:${.2+i*.15}s">${ic(slotIc(q.i))}</span>`).join('')}</div>`:''}`}
  else h='<p>아쉬워요. 단계를 낮추거나 더 강해져서 다시 도전해요</p>';
  Save.put();Snd.play(win?'win':'lose');
  this.modal(`<div class="res ${win?'win':''}">${ic(win?'cup':'boss','hero')}<h2>${x.n} Lv ${o.lv}</h2><p>${win?'클리어!':'실패'}</p>${h}<button class="btn wide" data-a="quit" aria-label="홈으로">${ic('home')}</button></div>`,'dark')}}
{const Qt=App.act.quit;App.act.quit=function(...a){const dn=this.opts?.dun;const r=Qt.apply(this,a);if(dn&&!$('#dyn').innerHTML)Dun.show();return r}}

// ── 업적 · 칭호 ──
const Ach={
  val(id){const d=Save.d;return id==='stage'?d.max:id==='job'?(d.job||0):id==='col'?Col.count():(d.st[id]||0)},
  tier(id){return Save.d.ach[id]||0},
  can(a){const t=this.tier(a.id);return t<a.goal.length&&this.val(a.id)>=a.goal[t]},
  dot(){return ACH.some(a=>this.can(a))},
  all(){return ACH.flatMap(a=>a.title.filter(Boolean))},
  show(tab=this.tab||'a'){this.tab=tab;const d=Save.d;
    const body=tab==='a'?`<div class="qls">${ACH.map(a=>{const t=this.tier(a.id),done=t>=a.goal.length,g=a.goal[Math.min(t,a.goal.length-1)],v=this.val(a.id),ok=this.can(a),ti=a.title[Math.min(t,a.goal.length-1)];
        return`<div class="ql ach ${done?'got':ok?'ok':''}"><span class="qn"><b>${a.n} <small>${'★'.repeat(t)}${'☆'.repeat(a.goal.length-t)}</small></b><span class="qb"><i style="transform:scaleX(${Math.min(1,v/g)})"></i></span><small class="av2">${fmt(Math.min(v,g))}/${fmt(g)}${ti&&!done?` · 칭호 「${ti}」`:''}</small></span><span class="qr">${done?'':`${ic('gem')}<b>${a.gem[t]}</b>`}</span><button class="btn ${ok?'':'gray'}" data-a="aget:${a.id}" ${ok?'':'disabled'}>${done?'완료':'받기'}</button></div>`}).join('')}</div>`
      :`<p class="qt">칭호를 누르면 이름 옆에 달려요</p><div class="tls">${this.all().map(t=>{const own=d.titles.includes(t),on=d.title===t;return`<button class="tlc ${own?'':'no'} ${on?'on':''}" data-a="atit:${esc(t)}" ${own?'':'disabled'}>${own?'':ic('lock')}${esc(t)}${on?' ✓':''}</button>`}).join('')}</div>${d.title?'<button class="btn gray wide" data-a="atit:">칭호 떼기</button>':''}`;
    $('#dyn').innerHTML=`<div class="modal dark rankm"><div class="res qst achm"><button class="rb x" data-a="shut" aria-label="닫기">✕</button><h2>업적</h2><div class="two tabs2"><button class="btn ${tab==='a'?'blue':'gray'}" data-a="ach:a">업적${tab!=='a'&&this.dot()?'<u></u>':''}</button><button class="btn ${tab==='t'?'blue':'gray'}" data-a="ach:t">칭호 <small>${d.titles.length}/${this.all().length}</small></button></div>${body}</div></div>`},
  get(id){const a=ACH.find(q=>q.id===id);if(!a||!this.can(a))return;const d=Save.d,t=this.tier(id);d.gem+=a.gem[t];const ti=a.title[t];if(ti&&!d.titles.includes(ti))d.titles.push(ti);d.ach[id]=t+1;Save.put();Snd.play('claim');Vib.go('claim');
    this.show();$('.achm')?.insertAdjacentHTML('beforeend',`<div class="qpop">${ic('gem')}<b>+${a.gem[t]}</b>${ti?` · 칭호 「${esc(ti)}」`:''}</div>`)},
  wear(t){const d=Save.d;if(t&&!d.titles.includes(t))return;d.title=t;Save.put();this.show('t');Mail.last=null;Mail.hello()},
};
// 화면: 홈 2줄째 왼쪽에 던전·업적 버튼, 이름 옆에 칭호
{const F=App.page.fight;App.page.fight=function(){return F.call(this)+`<button class="rankb dunb" data-a="dun" aria-label="요일 던전">${ic('door','xl')}<b>던전</b>${Dun.left()>0?'<u></u>':''}</button><button class="rankb achb" data-a="ach" aria-label="업적">${ic('medalA','xl')}<b>업적</b>${Ach.dot()?'<u></u>':''}</button>`}}
{const D=App.draw;App.draw=function(){D.call(this);const t=Save.d.title,n=$('.top .nr');if(t&&n&&!Guild.title()){n.querySelector('.mds2')?.remove();n.insertAdjacentHTML('beforeend',`<em class="tt achT">${esc(t)}</em>`)}}}
{const P=App.act.prof;App.act.prof=function(...a){const r=P.apply(this,a);const x=$('#dyn .res .nxj')||$('#dyn .res .lvr');if(x)x.insertAdjacentHTML('afterend',`<button class="lnk tlk" data-a="ach:t">${Save.d.title?`칭호 「${esc(Save.d.title)}」 바꾸기`:'칭호 달기'}</button>`);return r}}
Object.assign(App.act,{dun(){Dun.show()},dlv(k,dv){App.dunLv??={};App.dunLv[k]=Math.max(1,Math.min(Dun.top(k),Dun.lv(k)+(+dv)));Dun.show()},dgo(k){Dun.go(k)},dsw(k){Dun.sweep(k)},
  dunad(){const s=Dun.st();if(s.ad>=DUN.ad)return;Ads.show(()=>{s.ad++;Save.put();Dun.show()})},
  ach(t){Ach.show(t||undefined)},aget(id){Ach.get(id)},atit(t){Ach.wear(t||'')}});
