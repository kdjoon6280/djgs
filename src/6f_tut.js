// ───────── 6f. 기능 해금 + 튜토리얼 개편 ─────────
// 해금: UNLOCK 표(층 기준). 홈 버튼은 잠기면 자물쇠 + '○층'.
const Unl={ok:k=>!UNLOCK[k]||Save.d.max>=UNLOCK[k].st||Gate.slot==='dev'};
const UNL_BTN=[['[data-a="spin"]','spin'],['[data-a="rank:stage"]','rank'],['.frb','friend'],['.misb','mission'],['.colb','col'],['.dunb','dun'],['.achb','ach'],['[data-a="raidpop"]','boss'],['[data-a="pvp"]','pvp'],['[data-a="guild:siege"]','guild']];
{const D=App.draw;App.draw=function(){D.call(this);if(this.mode!=='home'||this.tab!=='fight')return;for(const[s,k]of UNL_BTN){const b=$('#stat').querySelector(s);if(!b||Unl.ok(k))continue;b.classList.add('lockd');b.dataset.a='locked:'+k;b.querySelector('u')?.remove();b.insertAdjacentHTML('beforeend',`<i class="lkk">${ic('lock')}${UNLOCK[k].st}층</i>`)}}}
App.act.locked=function(k){const u=UNLOCK[k];if(!u)return;Snd.play('tap');$('#stat .qpop')?.remove();$('#stat').insertAdjacentHTML('beforeend',`<div class="qpop">${ic('lock')} ${u.n}은(는) ${u.st}층에 도달하면 열려요</div>`);setTimeout(()=>$('#stat .qpop')?.remove(),1400)};
Snd.T.tap??=[500,500,.04,'sine',.03];

// ── 처음 배우기: 전투 → (선택지 안내) → 장비 상자 구매 → 합성 → 강화 → 단련 → 다시 출근 ──
const TUT2=[
  {tab:'fight',sel:'.go',act:'start',t:'출근 버튼을 눌러 첫 전투를 시작해요!'},
  {tab:'fight',sel:'.tab[data-a="tab:gear"]',act:'tab:gear',t:'전투에서 얻은 장비는 장비 탭에 있어요'},
  {tab:'gear',sel:'[data-a="chest"]',act:'chest',t:'보석으로 장비 상자를 열어 새 장비를 얻어요'},
  {tab:'gear',sel:'[data-a="merge"]',act:'merge',t:'같은 등급 장비 3개가 모이면<br>합성해서 한 단계 높은 등급으로!'},
  {tab:'gear',sel:'.slot[data-a="slot:0"]',act:'slot',t:'장비를 누르면 골드로 강화할 수 있어요'},
  {tab:'gear',sel:'.tab[data-a="tab:train"]',act:'tab:train',t:'단련 탭으로 가 볼까요?'},
  {tab:'train',sel:'.sheet.train [data-a="train"]',act:'train',t:'골드로 기본 능력을 올려요.<br>길게 누르면 연속으로 돼요'},
  {tab:'train',sel:'.tab[data-a="tab:fight"]',act:'tab:fight',t:'강해졌으니 다시 출근해요!'},
];
// ── 기능이 열릴 때 한 번씩 보여 주는 안내 (조건이 맞을 때만) ──
const TIPS=[
  {k:'mission',when:()=>Q.dot(),s:[{sel:'.misb',act:'quest',t:'미션 하나를 완료했어요!<br>눌러서 보상을 받아 봐요'},{sel:'#dyn [data-a$=":each"]',act:'qget',dyn:1,t:'모두 받기로 완료한 미션 보상을 한 번에!'}]},
  {k:'col',when:()=>Col.dot(),s:[{sel:'.colb',act:'col',t:'도감이 열렸어요! 만난 몬스터와 장비가 모여요'},{sel:'#dyn [data-a^="cget:*"]',act:'cget',dyn:1,t:"'모두 등록'을 눌러야<br>보석과 능력 보너스를 받아요"}]},
  {k:'spin',s:[{sel:'[data-a="spin"]',act:'spin',t:'룰렛이 열렸어요! 시간이 차면 무료로 돌려요'}]},
  {k:'rank',s:[{sel:'[data-a="rank:stage"]',act:'rank',t:'랭킹이 열렸어요! 주간 순위로 매주 보상을 받아요'}]},
  {k:'ach',s:[{sel:'.achb',act:'ach',t:'업적이 열렸어요! 목표를 이루면 보석과 칭호를 받아요'}]},
  {k:'boss',s:[{sel:'[data-a="raidpop"]',act:'raidpop',t:'보스전이 열렸어요! 하루 3번, 시간 안에 최대한 피해를 줘요'}]},
  {k:'relic',s:[{sel:'.tab[data-a="tab:gear"]',act:'tab:gear',t:'유물이 열렸어요! 장비 탭으로 가요'},{sel:'[data-a="gsub:r"]',act:'gsub',tab:'gear',t:'열쇠로 유물을 뽑아 능력을 올려요'}]},
  {k:'dun',s:[{sel:'.dunb',act:'dun',t:'요일 던전이 열렸어요!<br>요일마다 보상이 달라지는 하루 숙제예요'}]},
  {k:'friend',s:[{sel:'.frb',act:'fr',t:'친구가 열렸어요! 친구와 결투하고,<br>쓰러질 때 도움을 받아요'}]},
  {k:'pvp',s:[{sel:'[data-a="pvp"]',act:'pvp',t:'PvP가 열렸어요! 비슷한 실력의 직원과 겨뤄요'}]},
  {k:'guild',s:[{sel:'[data-a="guild:siege"]',act:'guild',t:'길드전이 열렸어요! 길드에 들어가 회사를 차지해요'}]},
  {k:'pet',s:[{sel:'.tab[data-a="tab:gear"]',act:'tab:gear',t:'펫이 열렸어요! 장비 탭으로 가요'},{sel:'[data-a="gsub:p"]',act:'gsub',tab:'gear',t:'펫은 하늘을 날며 도와줘요.<br>편의 펫은 방치 플레이를 도와줘요'}]},
  {k:'coll',s:[{sel:'.tab[data-a="tab:gear"]',act:'tab:gear',t:'컬렉션이 열렸어요! 장비 탭으로 가요'},{sel:'[data-a="gsub:c"]',act:'gsub',tab:'gear',t:'시계·옷·자동차·집을 모으면 능력이 올라요'}]},
  {k:'market',s:[{sel:'.tab[data-a="tab:shop"]',act:'tab:shop',t:'거래소가 열렸어요! 상점 탭으로 가요'},{sel:'.mktb',act:'market',tab:'shop',t:'고급 장비를 다른 직원과 사고팔 수 있어요'}]},
];
{const L=Save.load;Save.load=function(){L.call(this);const d=this.d;if(!d.tips){d.tips={};if(d.tut>=99)for(const x of TIPS)if(Save.d.max>=(UNLOCK[x.k]?.st??0)&&!x.when)d.tips[x.k]=99}if(d.tut>=99&&d.tutv!==2){d.tutv=2}if(d.tut<99&&d.tut>TUT2.length)d.tut=99}}
Object.assign(Tut,{
  cur(){const d=Save.d;if(!d||App.mode!=='home'||!Gate.slot)return null;
    if(d.tut<TUT2.length)return{s:TUT2[d.tut],main:1};
    for(const x of TIPS){const i=d.tips?.[x.k]||0;if(i>=99||!Unl.ok(x.k)||(x.when&&!i&&!x.when()))continue;if(i>=x.s.length){d.tips[x.k]=99;continue}return{s:x.s[i],x}}return null},
  on(){return!!this.cur()},
  step(){return this.cur()?.s},
  render(){if(!this.el){this.el=document.createElement('div');this.el.id='tut';$('#ui').appendChild(this.el)}const E=this.el,cu=this.cur();
    if(!cu||$('#gate').innerHTML){E.innerHTML='';return}let s=cu.s;const dyn=$('#dyn').innerHTML;
    if(dyn&&!s.dyn){E.innerHTML='';return}
    if(!s.dyn&&s.tab&&App.tab!==s.tab&&!s.act.startsWith('tab:'))s={sel:`.tab[data-a="tab:${s.tab}"]`,t:'이쪽으로 가요'};
    const t=document.querySelector(s.dyn?s.sel:'#stat '+s.sel);if(!t||!t.getClientRects().length){E.innerHTML='';return}
    const u=$('#ui').getBoundingClientRect(),k=u.width/App.W,r=t.getBoundingClientRect(),x=(r.left-u.left)/k,y=(r.top-u.top)/k,w=r.width/k,h=r.height/k;
    const below=y<App.H*.55,bx=Math.max(12,Math.min(App.W-252,x+w/2-120)),by=below?y+h+44:0;
    E.innerHTML=`<i class="tring" style="left:${x-6}px;top:${y-6}px;width:${w+12}px;height:${h+12}px"></i><i class="tfin ${below?'':'up'}" style="left:${x+w/2-18}px;top:${below?y+h-4:y-46}px">${below?'👆':'👇'}</i><div class="tbub" style="left:${bx}px;${below?`top:${by}px`:`bottom:${App.H-y+50}px`}"><p>${s.t}</p><div><small>${cu.main?`${Save.d.tut+1}/${TUT2.length}`:'새 기능'}</small>${t.disabled?'<button data-t="next">다음</button>':''}<button data-t="skip">${cu.main?'건너뛰기':'닫기'}</button></div></div>`},
  next(){const d=Save.d,cu=this.cur();if(!cu)return;
    if(cu.main){d.tut++;if(d.tut>=TUT2.length){d.tut=99;d.gem+=TUT_GEM;Save.notes.push(`<h2>신입 교육 완료!</h2><div class="rw">${ic('gem')}<b>+${TUT_GEM}</b></div><p>층을 올라가면 새 기능이 하나씩 열려요</p>`);setTimeout(()=>{if(App.mode==='home'&&!$('#dyn').innerHTML){App.draw();App.after()}},50)}}
    else{d.tips??={};d.tips[cu.x.k]=(d.tips[cu.x.k]||0)+1;if(d.tips[cu.x.k]>=cu.x.s.length)d.tips[cu.x.k]=99}
    Save.put();setTimeout(()=>this.render(),30)},
  skip(){const d=Save.d,cu=this.cur();if(!cu)return;if(cu.main)d.tut=99;else{d.tips??={};d.tips[cu.x.k]=99}Save.put();this.render()},
});
// 미션 완료·도감 발견처럼 '조건'이 생기면 안내가 뜨도록 가끔 다시 그린다
setInterval(()=>{if(App.mode==='home')Tut.render()},1500);

// 전투 중 첫 선택지 · 첫 이벤트 안내
{const P=App.pick;App.pick=function(){P.call(this);const d=Save.d;if(d.tipPick||(d.pet&&Pet.has('drone')))return;$('#dyn .cards')?.insertAdjacentHTML('afterbegin','<p class="tipb">👇 마음에 드는 능력을 <b>하나</b> 골라요!<br><small>고른 능력은 이번 전투 동안 계속 쌓여요</small></p>')}}
{const E=App.event;App.event=function(){E.call(this);const d=Save.d;if(d.tipEv||(d.pet&&Pet.has('drone')))return;$('#dyn .evs')?.insertAdjacentHTML('afterbegin','<p class="tipb">길목 이벤트! 둘 중 <b>하나</b>를 골라요</p>')}}
document.addEventListener('click',e=>{const a=e.target.closest('[data-a]')?.dataset.a||'';const d=Save.d;if(!d)return;if(a.startsWith('learn:')&&!d.tipPick){d.tipPick=1;Save.put()}if(a.startsWith('ev:')&&!d.tipEv){d.tipEv=1;Save.put()}},true);
