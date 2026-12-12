// ───────── 5d. 게스트도 온라인(익명 계정) + 프로필에서 구글 계정 연결 ─────────
// Claude 밖에서 게스트는 Firebase 익명 계정으로 서버에 붙는다 → 랭킹·우편·친구가 실제로 된다.
// 나중에 구글을 연결하면 같은 계정(uid)이 그대로 구글 계정이 되어 기록이 이어진다.
Object.assign(Net,{
  async anon(){await this.load();if(this.user)return this.user;const r=await this.auth.signInAnonymously();this.user=r.user;return r.user},
  isAnon(){return!!this.user?.isAnonymous},
});
{const B=Net.backend;Net.backend=async function(){if(!window.claude?.use&&this.on()&&Gate.slot==='guest'&&this.isAnon())return{db:this.db,uid:this.user.uid,fb:true};return B.call(this)}}
{const P=Net.push;Net.push=function(now){if(Gate.slot==='guest'&&this.isAnon()&&this.db&&Save.d){const s=Gate.slot;Gate.slot='g';try{P.call(this,now)}finally{Gate.slot=s}return}return P.call(this,now)}}
// 게스트로 들어가면 익명 계정에 조용히 로그인하고 우편·랭킹 연결
{const E=Gate.enter;Gate.enter=function(){const r=E.call(this);if(this.slot==='guest'&&Net.on()&&!Net.inApp()){Net.load().then(()=>Net.user?Net.user:Net.anon()).then(u=>{if(u?.isAnonymous&&Gate.slot==='guest'){Mail.start();Net.push(true)}}).catch(()=>{})}return r}}
// 다시 열었을 때 자동으로 구글 로그인 이어가기 (연결 직후)
{const L=Gate.login;Gate.login=function(){L.call(this);let a;try{a=sessionStorage.getItem('djgsAuto')}catch{}if(a==='g'){try{sessionStorage.removeItem('djgsAuto')}catch{}setTimeout(()=>App.act.gg(),300)}}}
// 프로필: 게스트면 '구글 계정 연결' 버튼
{const P=App.act.prof;App.act.prof=function(...a){const r=P.apply(this,a);if(Gate.slot==='guest'&&Net.on()){const x=$('#dyn .res');x?.insertAdjacentHTML('beforeend',`<div class="glk"><p>지금은 <b>게스트</b>예요. 구글 계정을 연결하면 폰을 바꿔도 기록이 이어져요</p><button class="btn red wide" data-a="glink"><span class="gg">G</span>구글 계정 연결</button></div>`)}return r}}
const Link={
  sum(o){return o?`${(o.max||0)+1}층 · Lv ${o.plv||1} · ${JOBS[Job.of(o.plv||1)][1]}`:'-'},
  done(){try{sessionStorage.setItem('djgsAuto','g');localStorage.setItem('djgsG','1')}catch{}Net.push(true);setTimeout(()=>location.reload(),1200)},
  async useGoogle(user,keepCloud){// keepCloud=true: 구글 기록 사용, false: 게스트 기록으로 덮어쓰기
    Net.user=user;const key=Gate.GUEST+'@g:'+user.uid;
    if(!keepCloud){const o={...Save.d,at:Date.now()};Save.raw(key,JSON.stringify(o));await Net.db.doc('saves/'+user.uid).set({j:JSON.stringify(o),at:Date.now(),name:String(o.name).slice(0,8),stage:o.max+1,lv:o.plv})}
    this.done()},
};
Object.assign(App.act,{
  async glink(){if(Net.inApp()){Pwa.help('앱 안 브라우저에서는 구글이 로그인을 막아요. 크롬에서 열어 주세요');return}
    $('#dyn').innerHTML=`<div class="modal dark"><div class="res"><h2>구글 계정 연결 중…</h2><p id="lkm">로그인 창이 뜨면 계정을 골라 주세요</p></div></div>`;
    const pv=()=>{const p=new firebase.auth.GoogleAuthProvider();p.setCustomParameters({prompt:'select_account'});return p};
    try{await Net.load();if(!Net.user)await Net.anon();
      if(Net.isAnon()){// 익명 → 구글로 '승격': 같은 uid라 랭킹·친구·우편이 그대로 이어진다
        try{const r=await Net.user.linkWithPopup(pv());Net.user=r.user;const key=Gate.GUEST+'@g:'+r.user.uid;Save.raw(key,JSON.stringify({...Save.d,at:Date.now()}));Gate.slot='g';Gate.id=r.user.uid;Save.open(key);
          $('#dyn').innerHTML=`<div class="modal dark"><div class="res">${ic('save','hero')}<h2>연결 완료!</h2><p>이제 어느 폰에서든 구글로 로그인하면 이어져요</p><button class="btn wide" data-a="lnkok">확인</button></div></div>`;return}
        catch(e){if(!/credential-already-in-use|email-already-in-use/.test(e?.code||''))throw e;const cred=e.credential;if(!cred)throw e;
          // 이미 그 구글 계정에 기록이 있다 → 무엇을 남길지 묻는다
          const r=await Net.auth.signInWithCredential(cred);Net.user=r.user;let cloud=null;try{cloud=await Net.pull()}catch{}
          App.act.lnkAsk(cloud);return}}
      const u=await Net.google();let cloud=null;try{cloud=await Net.pull()}catch{}if(!cloud){await Link.useGoogle(u,false);return}App.act.lnkAsk(cloud)}
    catch(e){$('#dyn').innerHTML=`<div class="modal dark" data-a="shut"><div class="res"><h2>연결하지 못했어요</h2><p class="er">${Net.err(e)}</p><button class="btn gray wide" data-a="shut">닫기</button></div></div>`}},
  lnkAsk(cloud){App.act.lnkCloud=cloud;$('#dyn').innerHTML=`<div class="modal dark"><div class="res lka"><h2>이미 기록이 있는 구글 계정이에요</h2>
    <div class="lkc"><span><b>구글 계정 기록</b><small>${Link.sum(cloud)}</small></span><span><b>지금 게스트 기록</b><small>${Link.sum(Save.d)}</small></span></div>
    <button class="btn wide" data-a="lnkg">구글 기록으로 계속 <small>게스트 기록은 이 폰에 남아요</small></button>
    <button class="btn red wide" data-a="lnkw">게스트 기록으로 덮어쓰기 <small>구글 기록은 사라져요</small></button>
    <button class="btn gray wide" data-a="lnkc">취소하고 게스트로 계속</button></div></div>`},
  lnkg(){Link.useGoogle(Net.user,true)},
  lnkw(){$('#dyn .lka').insertAdjacentHTML('beforeend','<p class="warn">정말 덮어쓸까요? 되돌릴 수 없어요</p><button class="btn red wide" data-a="lnkw2">네, 덮어쓰기</button>')},
  lnkw2(){Link.useGoogle(Net.user,false)},
  async lnkc(){await Net.out();try{await Net.anon()}catch{}$("#dyn").innerHTML="";Mail.begun=false;Mail.state='none';Mail.start()},
  lnkok(){Link.done()},
});
