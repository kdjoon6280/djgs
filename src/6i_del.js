// ───────── 6i. 계정·기록 삭제 + 개인정보처리방침 (플레이스토어 필수) ─────────
// 설정 → '계정 삭제': 서버에 있는 내 기록(저장·랭킹·친구·길드·우편·거래소 매물)과 로그인 계정을 지우고, 이 기기 기록도 지운다.
// 웹에서도 같은 일을 할 수 있다: delete.html (앱을 지운 사람도 삭제할 수 있어야 해서)
// 냥멍 히어로즈는 같은 Firebase 프로젝트를 쓰는 '다른 게임'이다. 여기서는 그 게임 기록(nm_* 와 예전 저장 data/users/{uid}/nyangmeong)을 절대 지우지 않는다.
// 그 게임 기록이 남아 있으면 로그인 계정도 지우지 않고(지우면 그 게임에 로그인할 수 없음) 로그아웃만 한다.
const NM_KEEP=['nyangmeong'];
const Del={
  async otherGame(db,uid){for(const p of['nm_saves/'+uid,'data/users/'+uid+'/nyangmeong','nm_ranks/'+uid]){try{if((await db.doc(p).get()).exists)return true}catch{}}return false},
  // 서버 기록 지우기: 자기 문서만 지울 수 있게 규칙이 되어 있다. 입찰이 걸린 매물은 남는다(상대 보석이 걸려 있어서)
  async wipe(db,uid){const del=r=>r.delete().catch(()=>{});
    for(const c of['saves','players','friends','guilds','gm'])await del(db.doc(c+'/'+uid));
    for(const c of['mail/'+uid+'/in','data/users/'+uid]){try{const s=await db.collection(c).get();await Promise.all(s.docs.filter(x=>!NM_KEEP.includes(x.id)).map(x=>del(x.ref||db.doc(c+'/'+x.id))))}catch{}}
    try{const s=await db.collection('market').where('s','==',uid).get();await Promise.all(s.docs.filter(x=>!x.data().b).map(x=>del(db.doc('market/'+x.id))))}catch{}},
  local(){const ks=[];for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&(k===Gate.key()||(Net.user&&k.endsWith(':'+Net.user.uid))))ks.push(k)}
    ks.forEach(k=>localStorage.removeItem(k));try{if(Gate.slot==='g'||Net.isAnon())localStorage.removeItem('djgsG')}catch{}},
  async run(){const box=$('#dyn .res');box.innerHTML=`<h2>지우는 중…</h2><p>창을 닫지 말고 잠시만 기다려 주세요</p>`;
    let kept=false;try{let u=null;if(Net.on()&&(Gate.slot==='g'||Gate.slot==='guest')){await Net.load().catch(()=>{});u=Net.user}
      if(u){// 구글 계정은 보안상 다시 로그인해야 지울 수 있다 → 먼저 확인받고 시작
        if(!u.isAnonymous){const pv=new firebase.auth.GoogleAuthProvider();pv.setCustomParameters({prompt:'select_account'});const r=await u.reauthenticateWithPopup(pv);if(r.user.uid!==u.uid)throw{code:'다른 계정'}}
        await this.wipe(Net.db,u.uid);clearTimeout(Net.timer);Net.lastJ='\u0000';Net.push=()=>{};kept=!u.isAnonymous&&await this.otherGame(Net.db,u.uid);
        if(kept)await Net.out();else await u.delete().catch(async e=>{if(!/requires-recent-login/.test(e?.code||''))throw e})}
      Save.put=()=>{};Net.push=()=>{};this.local();box.innerHTML=`<h2>삭제했어요</h2><p>그동안 함께 출근해 주셔서 고마워요</p>${kept?'<p class="d">같은 구글 계정으로 하는 다른 게임(냥멍 히어로즈) 기록이 있어 구글 로그인 연결은 남겨 두었어요. 그 게임 기록은 지우지 않았어요</p>':''}<button class="btn wide" data-a="delbye">처음 화면으로</button>`}
    catch(e){box.innerHTML=`<h2>삭제하지 못했어요</h2><p class="er">${e?.code==='다른 계정'?'지금 계정과 다른 구글 계정을 골랐어요':Net.err(e)}</p><p>웹에서도 지울 수 있어요: <b>kdjoon6280.github.io/djgs/delete.html</b></p><button class="btn gray wide" data-a="shut">닫기</button>`}},
};
Object.assign(App.act,{
  delacc(){const g=Gate.slot==='g',on=Net.on()&&(g||Gate.slot==='guest');
    $('#dyn').innerHTML=`<div class="modal dark"><div class="res delm"><h2>계정 삭제</h2><p>${g?'구글 계정에 연결된':Gate.slot==='guest'?'게스트':'이 계정의'} 기록을 <b>모두</b> 지워요</p>
      <ul class="dell"><li>레벨·장비·보석 등 저장 기록</li>${on?'<li>랭킹·친구·길드·우편·거래소 매물</li><li>로그인 계정(서버) — 같은 구글 계정으로 하는 다른 게임(냥멍 히어로즈) 기록이 있으면 로그인 연결은 남겨요</li>':''}<li>이 기기에 남은 기록</li></ul>
      <p class="warn">되돌릴 수 없어요. 산 보석·상품도 사라져요</p><div class="two"><button class="btn gray" data-a="shut">취소</button><button class="btn red" data-a="delacc2">삭제</button></div></div></div>`},
  delacc2(){$('#dyn .delm').insertAdjacentHTML('beforeend',`<div class="delc"><p>정말 지울까요? 확인하려면 아래 버튼을 한 번 더 눌러 주세요</p><button class="btn red wide" data-a="delgo">네, 모두 삭제</button></div>`);$('[data-a=delacc2]').disabled=true},
  delgo(){Del.run()},
  delbye(){location.reload()},
  privacy(){window.open('privacy.html','_blank')},
});
// 설정 창 맨 아래에 '개인정보처리방침 · 계정 삭제'
{const S=App.act.set;App.act.set=function(...a){const r=S.apply(this,a);$('#dyn .setm')?.insertAdjacentHTML('beforeend',`<div class="setx"><button class="lnk" data-a="privacy">개인정보처리방침</button><button class="lnk delk" data-a="delacc">계정 삭제</button></div>`);return r}}
