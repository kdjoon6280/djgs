// ───────── 6b. 직급 승진: 레벨이 오르면 사원 → … → 회장 ─────────
const Job={
  of(lv){let i=0;JOBS.forEach(([l],k)=>{if(lv>=l)i=k});return i},
  name(lv=Save.d.plv){return JOBS[this.of(lv)][1]},
  next(lv=Save.d.plv){const i=this.of(lv);return JOBS[i+1]||null},
};
// 예전 기록: 지금 레벨의 직급으로 조용히 맞춘다
{const L=Save.load;Save.load=function(){L.call(this);if(this.d.job==null||this.d.jobv!==2){this.d.job=Job.of(this.d.plv);this.d.jobv=2}}}
// 레벨이 올라 직급이 바뀌면 승진 축하 + 보석
{const G=Meta.gainXp;Meta.gainXp=function(v){const d=Save.d,up=G.call(this,v),j=Job.of(d.plv);if(j>(d.job??0)){let gem=0;for(let k=(d.job??0)+1;k<=j;k++)gem+=JOB_GEM*k;const from=JOBS[d.job??0][1],to=JOBS[j][1];d.job=j;d.gem+=gem;
  Save.notes.push(`<div class="promo"><small>인사 발령</small><h2>${to} 승진!</h2><p class="pj"><s>${from}</s> → <b>${to}</b></p><div class="rw">${ic('gem')}<b>+${gem}</b></div>${Job.next()?`<p class="nx">다음 승진: ${Job.next()[1]} (Lv ${Job.next()[0]})</p>`:'<p class="nx">최고 직급에 올랐어요!</p>'}</div>`);Save.put()}return up}}
// 화면에 직급 표시: 상단 레벨 막대 · 프로필
{const D=App.draw;App.draw=function(){D.call(this);const e=$('.top .xp em');if(e)e.textContent=`Lv ${Save.d.plv} · ${Job.name()}`}}
{const P=App.act.prof;App.act.prof=function(...a){const r=P.apply(this,a);const b=$('#dyn .res .lvr b');if(b){b.textContent=`Lv ${Save.d.plv} · ${Job.name()}`;const n=Job.next();if(n)b.closest('.lvr').insertAdjacentHTML('afterend',`<p class="nxj">다음 승진 <b>${n[1]}</b> · Lv ${n[0]}</p>`)}return r}}
