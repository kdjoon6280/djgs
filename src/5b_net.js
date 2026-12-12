// ───────── 5b. 서버(Firebase): 구글 로그인 · 클라우드 저장 · 공유 저장소 ─────────
// Claude 안에서는 Claude 저장소를 그대로 쓰고, 그 밖(GPT 사이트·앱)에서는 Firebase를 쓴다.
// 우편·친구·길드 코드는 db.collection/doc · onSnapshot · get/set만 쓰므로 Firestore(compat)와 그대로 맞는다.
// 아래 값은 웹 앱용 공개 설정이라 코드에 있어도 된다. 데이터는 firestore.rules로 지킨다.
const FB_CFG=deepFreeze({apiKey:'AIzaSyB2jFFnNYxQFuROLSyqTvT33edYiunj3Rg',authDomain:'djgs-202612.firebaseapp.com',projectId:'djgs-202612',storageBucket:'djgs-202612.firebasestorage.app',messagingSenderId:'262178705539',appId:'1:262178705539:web:9df5ac9cc89d0e82d70bb6',measurementId:'G-YLV7PQ3LT2'});
const FB_SDK='https://www.gstatic.com/firebasejs/10.14.1/firebase-';
const Net={db:null,auth:null,user:null,p:null,lastJ:'',timer:0,
  on(){return!window.claude?.use&&!!FB_CFG.apiKey},
  script(u){return new Promise((ok,no)=>{const s=document.createElement('script');s.src=u;s.onload=ok;s.onerror=()=>no('sdk');document.head.appendChild(s)})},
  // SDK는 처음 필요할 때만 불러온다 (로딩 화면을 느리게 하지 않음)
  load(){return this.p??=(async()=>{if(!window.firebase?.firestore)for(const m of['app','auth','firestore'])await this.script(FB_SDK+m+'-compat.js');
      if(!firebase.apps.length)firebase.initializeApp(FB_CFG);this.auth=firebase.auth();this.db=firebase.firestore();
      try{await this.auth.setPersistence(firebase.auth.Auth.Persistence.LOCAL)}catch{}
      this.user=await new Promise(r=>{const u=this.auth.onAuthStateChanged(x=>{u();r(x)});setTimeout(()=>r(this.auth.currentUser),6000)});return true})().catch(e=>{this.p=null;throw e})},
  inApp(){return/KAKAOTALK|NAVER\(|Instagram|FBAN|FBAV|Line\//.test(navigator.userAgent)},
  async google(){await this.load();const pv=new firebase.auth.GoogleAuthProvider();pv.setCustomParameters({prompt:'select_account'});const r=await this.auth.signInWithPopup(pv);this.user=r.user;return r.user},
  async out(){try{await this.auth?.signOut()}catch{}this.user=null},
  err(e){const c=e?.code||String(e||'');return c==='sdk'?'서버에 연결하지 못했어요. 인터넷을 확인해 주세요':/popup-closed|cancelled-popup/.test(c)?'로그인 창을 닫았어요':/popup-blocked/.test(c)?'팝업이 막혔어요. 팝업을 허용하고 다시 눌러 주세요':/unauthorized-domain/.test(c)?'이 주소는 아직 로그인 허용 목록에 없어요 (Firebase 승인 도메인)':/operation-not-allowed/.test(c)?'Firebase에서 Google 로그인이 꺼져 있어요':/network/.test(c)?'인터넷 연결을 확인해 주세요':/disallowed|web-storage/.test(c)?'이 브라우저에서는 구글 로그인이 막혀 있어요. 크롬에서 열어 주세요':'로그인하지 못했어요 ('+c.replace('auth/','')+')'},
  // 공유 저장소: Claude → Claude db, 밖 → 로그인한 경우에만 Firestore
  async backend(){if(window.claude?.use){const[db,u]=await Promise.all([window.claude.use('db'),window.claude.use('user')]);const id=db&&u&&await u.id();return id?{db,uid:String(id)}:null}
    if(this.on()&&this.user&&(Gate.slot==='g'||Gate.slot==='dev'))return{db:this.db,uid:this.user.uid,fb:true};return null},
  // ── 클라우드 저장: saves/<uid> 한 문서에 저장 데이터를 통째로 ──
  async pull(){const s=await this.db.doc('saves/'+this.user.uid).get();if(!s.exists)return null;try{const o=JSON.parse(s.data().j);return o&&o.v===1?o:null}catch{return null}},
  push(now){if(Gate.slot!=='g'||!this.user||!this.db||!Save.d)return;const go=()=>{clearTimeout(this.timer);this.timer=0;const j=JSON.stringify(Save.d);if(j===this.lastJ)return;this.lastJ=j;const d=Save.d;
      this.db.doc('saves/'+this.user.uid).set({j,at:Date.now(),name:String(d.name).slice(0,8),stage:d.max+1,lv:d.plv,v:BUILD_VER,g:this.user.isAnonymous?0:1,em:this.user.isAnonymous?'':String(this.user.email||'').slice(0,80)}).then(()=>{this.okAt=Date.now()}).catch(()=>{this.lastJ=''})};
    // 저장이 잦아도(전투 중) 최대 15초마다 한 번은 올라가게: 기다리는 중이면 타이머를 다시 걸지 않는다
    if(now)go();else if(!this.timer)this.timer=setTimeout(go,15000)},
  // 로그인 직후: 이 기기 기록과 서버 기록 중 최근 것을 쓴다
  async sync(key){let cloud=null;try{cloud=await this.pull()}catch{}const local=Save.peek(key);
    if(cloud&&(!local||(cloud.at||0)>(local.at||0)))Save.raw(key,JSON.stringify(cloud));return{cloud:!!cloud,local:!!local,used:cloud&&(!local||(cloud.at||0)>(local.at||0))?'cloud':local?'local':'none'}},
};
{const P=Save.put;Save.put=function(){P.call(this);Net.push()}}
addEventListener('pagehide',()=>Net.push(true));
document.addEventListener('visibilitychange',()=>{if(document.hidden)Net.push(true)});

// ── 접속 화면: 밖에서는 '아이디 로그인' 대신 '구글 로그인' ──
{const K=Gate.key;Gate.key=function(){return this.slot==='g'?this.GUEST+'@g:'+this.id:K.call(this)}}
{const L=Gate.login;Gate.login=function(){L.call(this);if(!Net.on())return;const b=$('[data-a=gid]');if(!b)return;
  const gu=Net.user&&!Net.user.isAnonymous?Net.user:null,nm=gu?(gu.displayName||gu.email||'구글 계정').slice(0,14):'';b.dataset.a='gg';b.innerHTML=`<span class="gg">G</span>${nm?esc(nm)+'로 계속':'구글 로그인'}`;
  b.insertAdjacentHTML('afterend',`${gu?'<button class="lnk gsw" data-a="ggsw">다른 구글 계정</button>':''}`);
  if(!Net.user&&!this._nl&&localStorage.getItem('djgsG')){this._nl=1;Net.load().then(()=>{if(Net.user&&!Net.user.isAnonymous&&$('[data-a=gg]')&&!this.slot)this.login()}).catch(()=>{})}}}
{const C=Gate.choose;Gate.choose=function(){C.call(this);if(this.slot!=='g')return;const s=$('.gcard small'),who=$('.gcard h2');const t='구글 · 서버에 저장';if(s)s.innerHTML=s.innerHTML.replace(/[^·]*· 이 기기에 저장/,t);if(who&&who.textContent.includes('이 기기에 저장'))who.textContent=t}}
{const F=Gate.fresh;Gate.fresh=function(){F.call(this);if(this.slot==='g'){Save.d.name=(Net.user?.displayName||'직원').replace(/\s+/g,'').slice(0,8)||'직원';Save.put()}}}
{const E=Gate.enter;Gate.enter=function(){const r=E.call(this);if(this.slot==='g')Net.push(true);return r}}
Object.assign(App.act,{
  async gg(){if(Net.inApp()){Gate.show(`${Gate.logo}<div class="gcard">${ic('lock','hero')}<h2>앱 안 브라우저예요</h2><p>카카오톡·네이버 같은 앱 안에서는 구글이 로그인을 막아요. 크롬이나 삼성 인터넷에서 열어 주세요</p>${/KAKAOTALK/.test(navigator.userAgent)?'<button class="btn wide" data-a="gext">다른 브라우저로 열기</button>':''}<button class="lnk" data-a="gback">뒤로</button></div>`);return}
    Gate.show(`${Gate.logo}<div class="gcard"><h2>구글 연결 중…</h2><p class="gmsg" id="gm">로그인 창이 뜨면 계정을 골라 주세요</p><button class="lnk" data-a="gback">취소</button></div>`);
    try{await Net.load().catch(()=>{});const u=Net.user&&!Net.user.isAnonymous?Net.user:await Net.google();try{localStorage.setItem('djgsG','1')}catch{}if(!$('.gate'))return;Gate.slot='g';Gate.id=u.uid;$('.gcard h2').textContent='기록 불러오는 중…';await Net.sync(Gate.key());if(!$('.gate'))return;Gate.choose()}
    catch(e){if(!$('#gm'))return;Gate.show(`${Gate.logo}<div class="gcard"><h2>구글 로그인</h2><p class="gmsg er" id="gm">${Net.err(e)}</p><div class="two"><button class="btn gray" data-a="gback">뒤로</button><button class="btn" data-a="gg">다시</button></div></div>`)}},
  async ggsw(){await Net.out();App.act.gg()},
  gext(){location.href='kakaotalk://web/openExternal?url='+encodeURIComponent(location.href)},
});
// 구글 계정에서 다른 계정/게스트로 바꾸면 우편·친구 연결을 새로 하기 위해 다시 연다
{const O=App.act.logout;App.act.logout=function(...a){if(Gate.slot==='g'&&Mail.begun&&Mail.state==='on'){Net.push(true);setTimeout(()=>location.reload(),300);return}return O?.apply(this,a)}}
const offMsg=()=>Net.on()&&Gate.slot!=='g'?'구글 로그인하면 다른 유저와 함께할 수 있어요':'지금은 다른 유저와 연결되지 않았어요';
// 개발자 모드: Claude 밖에서는 운영자 구글 계정으로 로그인해야 열린다 (소스가 공개되어도 안전)
const ADMIN_EMAIL='kdjoon6280@gmail.com';
{const G=App.act.gdev;App.act.gdev=async function(){if(window.claude?.use)return G.call(this);
  if(Net.inApp())return App.act.gg();Gate.show(`${Gate.logo}<div class="gcard">${ic('lock','hero')}<h2>운영자 확인 중…</h2><p class="gmsg" id="gm">운영자 구글 계정으로 로그인해 주세요</p><button class="lnk" data-a="gback">취소</button></div>`);
  try{await Net.load().catch(()=>{});const u=Net.user&&!Net.user.isAnonymous?Net.user:await Net.google();if(!$('.gate'))return;if((u.email||'').toLowerCase()===ADMIN_EMAIL){try{localStorage.setItem('djgsG','1')}catch{}Gate.slot='dev';Gate.choose();return}
    Gate.show(`${Gate.logo}<div class="gcard">${ic('lock','hero')}<h2>개발자 모드</h2><p class="gmsg er" id="gm">운영자 계정이 아니에요</p><div class="two"><button class="btn gray" data-a="gback">뒤로</button><button class="btn" data-a="gdevsw">다른 계정</button></div></div>`)}
  catch(e){if(!$('#gm'))return;Gate.show(`${Gate.logo}<div class="gcard"><h2>개발자 모드</h2><p class="gmsg er" id="gm">${Net.err(e)}</p><div class="two"><button class="btn gray" data-a="gback">뒤로</button><button class="btn" data-a="gdev">다시</button></div></div>`)}}}
App.act.gdevsw=async function(){await Net.out();App.act.gdev()};
// 우편(Firebase): 받는 사람마다 우편함 mail/<받는 사람>/in/<우편> — 본인만 읽을 수 있다
{const LS=Mail.listen,PO=Mail.post;
  Mail.listen=function(db,er){if(!this.fb)return LS.call(this,db,er);db.collection('mail/'+this.uid+'/in').onSnapshot(s=>{this.boxes=s.docs.map(x=>{const d=x.data()||{};return this.clean({...d,id:d.id||x.id},0,String(d.from||'u'),false)}).filter(m=>m&&m.to===this.uid);this.ping()},er)};
  Mail.post=function(path,item){if(!this.fb||path==='ops/main')return PO.call(this,path,item);return this.db.doc('mail/'+item.to+'/in/'+item.id).set({...item,from:this.uid})}}
