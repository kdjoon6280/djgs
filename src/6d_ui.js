// ───────── 6d. 편의 개선: 메달 위치 · 용병 순서 · 버튼 누름감 · 유물 더뽑기/일괄 레벨업 · 업적 모두 받기 · 직급표 · 발밑 전투력 ─────────

// 1) 랭킹 메달을 이름 옆이 아니라 프로필 사진 아래에 작게 → 아이디와 메달이 둘 다 보인다
{const D=App.draw;App.draw=function(){D.call(this);const pf=$('.top .pf'),md=pf?[...pf.querySelectorAll('.nr .md')]:[];if(md.length){const bar=document.createElement('span');bar.className='mdbar';md.forEach(m=>bar.appendChild(m));pf.appendChild(bar)}}}

// 2) 용병 순서: 해금이 가장 어려운 응원 용병을 맨 아래로 (저장 번호는 그대로)
const MERC_ORDER=[0,2,1];
App.page.merc=function(){const d=Save.d;return`<section class="sheet mercs">${MERC_ORDER.map(i=>{const m=MERCS[i],lv=d.merc[i],on=lv&&d.mout[i],c=Meta.mercCost(i),lk=Meta.mercLock(i);return`<div class="mc ${on?'on':''}" style="--c:${m.c}"><canvas class="mcv" data-m="${i}" width="260" height="300"></canvas><div class="mi"><b>${m.n}</b><em>${ic(m.ic)}${m.k}${lv?' · Lv'+lv:''}</em><small>${Meta.mercText(i,lv||1)}</small>${lv?`<small class="nx">다음 ${Meta.mercText(i,lv+1)}</small>`:''}<div class="mb">${lv?`<button class="btn ${on?'blue':'gray'}" data-a="msel:${i}">${on?'출전 중':'쉬는 중'}</button>`:''}${lk?`<span class="lkb">${ic('lock')}${lk}</span>`:`<button class="btn" data-a="mbuy:${i}" ${d.gold>=c?'':'disabled'} aria-label="${lv?'강화':'고용'}">${lv?ic('train'):'고용'}<span>${ic('gold')}${fmt(c)}</span></button>`}</div></div></div>`}).join('')}</section>`};

// 3) 버튼을 누르면 살짝 진동 (켜 둔 경우)
Vib.P.tap=8;document.addEventListener('pointerdown',e=>{const b=e.target.closest('button:not(:disabled)');if(b)Vib.go('tap')},{passive:true});

// 4) 유물 뽑기 결과 창에서 바로 '한 번 더'
{const R=App.act.ropen;App.act.ropen=function(n){R.call(this,n);const r=$('#dyn .res');if(!r||!r.querySelector('.ro'))return;const k=Save.d.key;
  r.insertAdjacentHTML('beforeend',`<div class="two ragain"><button class="btn" data-a="ropen:1" ${k>0?'':'disabled'}>1회 더<span>${ic('key')}1</span></button><button class="btn blue" data-a="ropen:10" ${k>9?'':'disabled'}>10회 더<span>${ic('key')}10</span></button></div><p class="kc">${ic('key')} 남은 열쇠 ${k}개</p>`)}}
// 5) 유물 일괄 레벨업
const relAll=()=>{let n=0;for(const x of RELICS){const q=Save.d.rel[x.id];while(q&&Meta.relUp(x)){q.c-=RELIC.need(q.l);q.l++;n++}}return n};
{const P=App.page.relics;App.page.relics=function(tb){const h=P.call(this,tb),any=RELICS.some(x=>Meta.relUp(x));return h.replace('<p class="odds">',`<button class="btn wide relall" data-a="relall" ${any?'':'disabled'}>${ic('train')}<span>모두 레벨업</span></button><p class="odds">`)}}
App.act.relall=function(){const n=relAll();if(!n)return;Save.put();Snd.play('up');this.draw();this.after();$('#stat')?.insertAdjacentHTML('beforeend',`<div class="qpop">유물 레벨업 ${n}회</div>`);setTimeout(()=>$('#stat .qpop')?.remove(),1200)};

// 7) 업적 모두 받기
{const S=Ach.show;Ach.show=function(tab){S.call(this,tab);if((this.tab||'a')!=='a')return;$('.achm')?.insertAdjacentHTML('beforeend',`<button class="btn wide" data-a="aall" ${this.dot()?'':'disabled'}>모두 받기</button>`)}}
App.act.aall=function(){let gem=0,t=[];for(let k=0;k<40&&Ach.dot();k++)for(const a of ACH)if(Ach.can(a)){const d=Save.d,i=Ach.tier(a.id);d.gem+=a.gem[i];gem+=a.gem[i];if(a.title[i]&&!d.titles.includes(a.title[i])){d.titles.push(a.title[i]);t.push(a.title[i])}d.ach[a.id]=i+1}
  if(!gem)return;Save.put();Snd.play('claim');Vib.go('claim');Ach.show('a');$('.achm')?.insertAdjacentHTML('beforeend',`<div class="qpop">${ic('gem')}<b>+${gem}</b>${t.length?` · 칭호 ${t.length}개`:''}</div>`)};

// 12) 직급표: 프로필과 승진 창에서 볼 수 있다
App.act.jobs=function(){const lv=Save.d.plv,cur=Job.of(lv);
  $('#dyn').innerHTML=`<div class="modal dark rankm"><div class="res jobm"><button class="rb x" data-a="prof" aria-label="닫기">✕</button><h2>직급표</h2><p class="qt">지금 Lv ${lv} · ${JOBS[cur][1]}</p><div class="jls">${JOBS.map(([l,n],i)=>`<div class="jl ${i<cur?'got':i===cur?'now':''}"><b>${n}</b><span>Lv ${l}</span><em>${i?`${ic('gem')}${JOB_GEM*i}`:'-'}</em>${i===cur+1?`<small>앞으로 ${l-lv}레벨</small>`:''}</div>`).join('')}</div></div></div>`;
  $('.jl.now')?.scrollIntoView({block:'center'})};
{const P=App.act.prof;App.act.prof=function(...a){const r=P.apply(this,a);const x=$('#dyn .res .nxj');if(x)x.insertAdjacentHTML('beforeend',' <button class="lnk" data-a="jobs">직급표</button>');return r}}

// 13) 홈 화면 캐릭터 발밑에 내 전투력
{const F=App.page.fight;App.page.fight=function(){return F.call(this)+`<div class="mypw" style="top:${Math.round(this.H*.61+24)}px">${ic('fight')}<b>${fmt(Meta.power())}</b></div>`}}
