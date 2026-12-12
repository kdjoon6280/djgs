// ───────── 5. 로딩 · 접속 화면 ─────────
// 계정은 이 기기 안에만 있다. 서버가 생기면 Gate.auth만 바꾼다
const charCards=(btn,sel)=>`<div class="chs">${CLASSES.map((k,i)=>{const[t,a,ok]=btn(i);return`<div class="chc ${sel===i?'on':''}" style="--c:${k.c}"><canvas class="chv" data-c="${i}" width="260" height="300"></canvas><div class="chi"><b>${k.n} <em>${k.job}</em></b><small>${k.t}</small><small class="tg">${k.tag}</small><span class="chk">${HEROSETS[i].map(h=>ic(h.id)).join('')}</span></div><button class="btn" data-a="${a}" ${ok?'':'disabled'}>${t}</button></div>`}).join('')}</div>`;
const drawCards=()=>document.querySelectorAll('.chv').forEach(q=>{const c=q.getContext('2d'),i=+q.dataset.c;c.scale(2.6,2.6);drawKnight(c,44,106,.95,{...heroLook(i,0),t:.4})});
// ───────── 우편: 공유 저장소(db)로 다른 유저와 실제로 주고받는다. 연결이 안 되면 운영자 우편만 보인다 ─────────
const LOCAL_MAIL=[{key:'welcome1',name:'운영자',op:true,text:'대기업총무팀에 입사한 것을 환영합니다! 첫 출근 선물이에요.',k:'gem',n:100,at:Date.UTC(2026,11,10)}];
const Mail={
  db:null,uid:null,state:'wait',players:{},boxes:[],ops:[],got:new Set,form:{to:'',k:'none',n:'',t:''},busy:false,
  clean(x,key,sid,op){if(!x||typeof x!=='object'||!/^[a-z0-9]{6,24}$/.test(x.id))return null;const k=['gold','gem','key'].includes(x.k)?x.k:'none',n=k==='none'?0:Math.max(0,Math.min(op?1e15:MAILCFG.cap[k],Math.floor(+x.n)||0));return{key:(sid+'_'+x.id).replace(/[^\w-]/g,''),to:String(x.to),op,name:op?'운영자':String(x.name||'유저').slice(0,8),text:String(x.text||'').slice(0,MAILCFG.text),k:n?k:'none',n,at:+x.at||0}},
  async start(){if(this.begun&&this.state!=='none')return;this.begun=true;
    try{const be=await Net.backend();if(!be){this.state='none';this.ping();return}const db=be.db;
      this.db=db;this.uid=be.uid;this.state='on';const er=()=>{this.state='none';this.ping()};
      this.fb=!!be.fb;this.listen(db,er);
      db.doc('ops/main').onSnapshot(s=>{this.ops=s.exists?(s.data().items||[]).map(m=>this.clean(m,0,'op',true)).filter(m=>m&&(m.to==='*'||m.to===this.uid)):[];this.ping()},()=>{});
      db.collection('players').onSnapshot(s=>{this.players=Object.fromEntries(s.docs.filter(x=>x.id!==this.uid).map(x=>[x.id,Fr.profile(x.data())]));this.pready=true;this.ping()},()=>{this.pready=true});
      db.collection('data/users/'+this.uid).onSnapshot(s=>{s.docs.forEach(x=>this.got.add(x.id));this.ping()},()=>{});
      db.collection('friends').onSnapshot(s=>{Fr.docs=Object.fromEntries(s.docs.map(x=>[x.id,Fr.clean(x.data())]));Fr.ready=true;Fr.ping()},()=>{});
      Guild.start(db);
      this.hello();
    }catch{this.state='none';this.ping()}},
  // 받은 우편 듣기 · 보내기 (Claude 저장소: 보낸 사람 문서에 모아 둔다. Firebase는 5b에서 받는 사람 우편함으로 바꾼다)
  listen(db,er){db.collection('mail').onSnapshot(s=>{this.boxes=s.docs.filter(x=>x.id!==this.uid).flatMap(x=>(x.data()?.items||[]).map(m=>this.clean(m,0,x.id,false))).filter(m=>m&&m.to===this.uid);this.ping()},er)},
  async post(path,item){const s=await this.db.doc(path).get(),old=s.exists?(s.data().items||[]):[];await this.db.doc(path).set({items:[...old.slice(-(MAILCFG.keep-1)),item]})},
  // 내 이름을 유저 목록에 올린다(바뀐 때만)
  async hello(){if(!this.db||Gate.slot==='dev'||Save.d.char<0)return;const b=Meta.base(),v={name:Save.d.name,lv:Save.d.plv,stage:Save.d.max+1,ch:Save.d.char,atk:Math.round(b.atk),hp:Math.round(b.hp),pw:Meta.power(),gr:b.grade,m:Meta.mercOut().map(x=>[x.i,x.lv]),...Rank.pub()},j=JSON.stringify(v);if(j===this.last||(this.last&&Date.now()-(this.lastAt||0)<3e4))return;this.last=j;this.lastAt=Date.now();try{await this.db.doc('players/'+this.uid).set(v)}catch{this.last=null}},
  taken(m){return this.got.has(m.key)||Save.d.mgot.includes(m.key)},
  list(){const del=new Set(Save.d?.mdel||[]);return[...this.ops,...this.boxes,...LOCAL_MAIL].filter(m=>!del.has(m.key)).sort((a,b)=>b.at-a.at).slice(0,MAILCFG.inbox)},
  unread(){return Save.d?this.list().filter(m=>!this.taken(m)).length:0},
  ping(){const e=$('#mn');if(e){const n=this.unread();e.textContent=n;e.hidden=!n}if($('#mbox')&&!this.busy&&App.mtab==='in')this.render()},
  async take(m){if(this.taken(m))return false;if(this.db&&!LOCAL_MAIL.includes(m)){try{await this.db.doc('data/users/'+this.uid+'/'+m.key).set({got:true,at:Date.now()})}catch{return false}}
    this.got.add(m.key);const d=Save.d;d.mgot=[...d.mgot,m.key].slice(-200);if(m.k!=='none')d[m.k]+=m.n;Save.put();return true},
  async claim(key){const m=this.list().find(x=>x.key===key);if(!m||this.busy)return;this.busy=true;const ok=await this.take(m);this.busy=false;if(ok){Snd.play('win');App.draw()}this.render(ok?'':'지금은 받을 수 없어요. 잠시 뒤 다시 해 주세요')},
  async claimAll(){if(this.busy)return;this.busy=true;for(const m of this.list())await this.take(m);this.busy=false;Snd.play('win');App.draw();this.render()},
  keep(){const f=this.form;if($('#mtx'))f.t=$('#mtx').value;if($('#mnm'))f.n=$('#mnm').value},
  toName(id){return id==='*'?'모든 유저':this.players[id]?.n||'유저'},
  // 받는 사람 고르기: 휴대폰 기본 목록 대신 게임 안 창으로 띄운다
  pick(q=''){const fs=new Set(Fr.friends()),ps=Object.entries(this.players).filter(([id,p])=>!q||p.n.toLowerCase().includes(q.toLowerCase())),dev=Gate.slot==='dev',row=(id,p,tag)=>`<li class="foe fr"><span class="av"><img class="ph" src="${charFace(p.ch||0)}" alt=""></span><b>${esc(p.n)}<small>Lv${p.lv}${tag?' · '+tag:''}</small></b><span class="fb"><button class="btn ${this.form.to===id?'blue':''}" data-a="mto:${esc(id)}">${this.form.to===id?'선택됨':'선택'}</button></span></li>`;
    const a=ps.filter(x=>fs.has(x[0])),b=ps.filter(x=>!fs.has(x[0]));
    const h=`${dev&&!q?`<li class="foe fr"><span class="av">${ic('mail')}</span><b>모든 유저<small>운영자 우편</small></b><span class="fb"><button class="btn" data-a="mto:*">선택</button></span></li>`:''}${a.length?`<li class="sec">★ 친구</li>${a.map(([i,p])=>row(i,p,'친구')).join('')}`:''}${b.length?`<li class="sec">다른 유저</li>${b.map(([i,p])=>row(i,p)).join('')}`:''}`||'<li class="none">찾는 유저가 없어요</li>';
    if($('#mpk')){$('#mpl').innerHTML=h;return}
    $('#dyn').insertAdjacentHTML('beforeend',`<div class="modal dark rankm" id="mpk"><div class="res"><button class="rb x" data-a="mpx" aria-label="닫기">✕</button><h2>받는 사람</h2><input id="mpq" class="fq" placeholder="아이디 검색" maxlength="8" autocomplete="off"><ol class="fl" id="mpl">${h}</ol></div></div>`);$('#mpq').oninput=e=>this.pick(e.target.value)},
  // 받는 사람이 '모든 유저'(운영자 우편)일 때만 차감·세금·하루 한도가 없다. 개발자도 일반 유저에게는 똑같이 적용
  amt(){const f=this.form;return f.k==='none'?0:Math.floor(+f.n)||0},
  op(){return this.form.to==='*'},
  taxOf(n){return this.op()?0:Math.floor(Save.d.due[this.form.k]+n*TAX.rate+1e-9)},
  check(){this.keep();const f=this.form,d=Save.d,op=this.op(),n=this.amt();
    if(!f.to)return'받는 사람을 골라 주세요';if(!f.t.trim()&&!n)return'편지나 선물을 넣어 주세요';
    if(f.k!=='none'&&n<1)return'선물 수량을 적어 주세요';if(!op&&n>Math.min(Math.floor(d[f.k]||0),MAILCFG.cap[f.k]||0))return'가진 것보다 많이 보낼 수 없어요';
    if(n&&f.ok!==n)return'수량 옆의 확인 버튼을 눌러 남는 금액을 확인해 주세요';if(!op&&d.msent>=MAILCFG.day)return'오늘은 더 보낼 수 없어요';return''},
  // 1단계: 수량 확인(남는 금액 표시)
  confirmAmt(){this.keep();const f=this.form,d=Save.d,n=this.amt(),has=Math.floor(d[f.k]);if(n<1)return this.render('보낼 수량을 적어 주세요');if(!this.op()&&n>has)return this.render('가진 것보다 많이 보낼 수 없어요');if(n>(this.op()?Infinity:MAILCFG.cap[f.k]))return this.render(`한 번에 ${fmt(MAILCFG.cap[f.k])}까지 보낼 수 있어요`);f.ok=n;Snd.play('tap');this.render()},
  // 2단계: 보내기 직전 최종 확인
  ask(){if(this.busy)return;const e=this.check();if(e)return this.render(e);const f=this.form,d=Save.d,n=this.amt();if(!n)return this.send();
    const nm={gold:'골드',gem:'보석',key:'열쇠'}[f.k],tax=this.taxOf(n),op=this.op();
    $('#dyn').insertAdjacentHTML('beforeend',`<div class="modal dark" id="mck"><div class="res"><h2>이대로 보낼까요?</h2><p class="ck"><b>${esc(this.toName(f.to))}</b>님에게</p><div class="rw">${ic(f.k,'xl')}<b>${nm} ${n.toLocaleString()}</b></div><p class="ckd">세금 ${tax.toLocaleString()} · 상대가 받는 양 <b>${(n-tax).toLocaleString()}</b><br>내 ${nm} ${Math.floor(d[f.k]).toLocaleString()} → <b>${op?'그대로 (운영자 우편)':(Math.floor(d[f.k])-n).toLocaleString()}</b></p><p class="rl">보내면 되돌릴 수 없어요</p><div class="two"><button class="btn gray" data-a="mckx">취소</button><button class="btn" data-a="msendok">보내기</button></div></div></div>`)},
  async send(){if(this.busy)return;$('#mck')?.remove();const e0=this.check();if(e0)return this.render(e0);const f=this.form,d=Save.d,op=this.op(),n=this.amt();
    this.busy=true;const path=op?'ops/main':'mail/'+this.uid,due=d.due[f.k],taxp=d.taxp[f.k];let tax=0;if(n&&!op){tax=Tax.take(f.k,n);d[f.k]-=n}
    try{const item={id:Date.now().toString(36)+Math.random().toString(36).slice(2,8),to:f.to,name:d.name,text:f.t.trim().slice(0,MAILCFG.text),k:n?f.k:'none',n:n-tax,at:Date.now()};
      await this.post(path,item);if(!op)d.msent++;Save.put();this.busy=false;this.form={to:f.to,k:'none',n:'',t:'',ok:0};Snd.play('win');App.draw();this.render();const nm={gold:'골드',gem:'보석',key:'열쇠'}[item.k];
      $('#dyn').insertAdjacentHTML('beforeend',`<div class="modal dark" id="mok"><div class="res">${ic('mail','hero')}<h2>발송 완료!</h2><p class="ck"><b>${esc(this.toName(item.to))}</b>님에게 우편을 보냈어요</p>${n?`<div class="rw">${ic(item.k,'xl')}<b>${nm} ${item.n.toLocaleString()}</b></div><p class="ckd">세금 ${tax.toLocaleString()}은 랭커 배당으로 갔어요<br>남은 내 ${nm}: <b>${Math.floor(d[item.k]).toLocaleString()}</b></p>`:''}${item.text?`<p class="ckd">“${esc(item.text)}”</p>`:''}<button class="btn wide" data-a="mokx">확인</button></div></div>`)}
    catch{if(n&&!op){d[f.k]+=n;d.due[f.k]=due;d.taxp[f.k]=taxp}this.busy=false;this.render('보내지 못했어요. 쓰기 권한이나 연결을 확인해 주세요')}},
  // 받은 우편 삭제: 꾹 누르면 선택 모드
  sel:new Set,selMode:false,
  toggle(k){if(Date.now()-(this.lp||0)<400)return;this.sel.has(k)?this.sel.delete(k):this.sel.add(k);this.render()},
  delAsk(){const L=this.list().filter(m=>this.sel.has(m.key));if(!L.length)return;const g=L.filter(m=>!this.taken(m)&&m.k!=='none').length;
    $('#dyn').insertAdjacentHTML('beforeend',`<div class="modal dark" id="mck"><div class="res"><h2>우편 ${L.length}통 삭제</h2>${g?`<p class="ckd"><b class="warn">받지 않은 선물 ${g}개</b>도 함께 사라져요</p>`:''}<p class="rl">삭제하면 되돌릴 수 없어요</p><div class="two"><button class="btn gray" data-a="mckx">취소</button><button class="btn red" data-a="mdelok">삭제</button></div></div></div>`)},
  del(){const d=Save.d;d.mdel=[...(d.mdel||[]),...this.sel].slice(-300);Save.put();const n=this.sel.size;this.sel.clear();this.selMode=false;$('#mck')?.remove();Snd.play('tap');this.render(`${n}통을 삭제했어요`,true)},
  render(msg,good){const L=this.list(),T=App.mtab,f=this.form,d=Save.d,dev=Gate.slot==='dev',ps=Object.entries(this.players),nm={none:'없음',gold:'골드',gem:'보석',key:'열쇠'},S=this.selMode;
    const tip=`<p class="tip2">TIP 우편함은 최대 ${MAILCFG.inbox}통까지 보관돼요. 넘치면 가장 오래된 우편부터 지워져요 · 꾹 누르면 삭제</p>`;
    const inbox=`${S?`<div class="selb"><span>${this.sel.size}통 선택</span><button class="btn gray" data-a="mselall">전체</button><button class="btn red" data-a="mdel" ${this.sel.size?'':'disabled'}>삭제</button><button class="btn gray" data-a="mselx">취소</button></div>`:tip}<div class="mlist" id="mbox">${L.map(m=>{const t=this.taken(m),on=this.sel.has(m.key);return`<div class="ml ${t?'got':''} ${m.op?'op':''} ${S?'sel':''} ${on?'on':''}" data-k="${esc(m.key)}" ${S?`data-a="msel:${esc(m.key)}"`:''}>${S?`<i class="mchk">${on?'✓':''}</i>`:''}<div><b>${esc(m.name)} <small>${ago(m.at)}</small></b><p>${esc(m.text)||'선물을 보냈어요'}</p></div>${S?(m.k!=='none'&&!t?`<span class="ok">${ic(m.k)}${fmt(m.n)}</span>`:''):t?`<span class="ok">${m.k==='none'?'읽음':'받음'}</span>`:`<button class="btn" data-a="mget:${m.key}">${m.k==='none'?'확인':ic(m.k)+fmt(m.n)}</button>`}</div>`}).join('')||`<div class="empty">${ic('mail','hero')}<p>받은 우편이 없어요</p></div>`}</div>${!S&&this.unread()>1?`<button class="btn wide" data-a="mall">모두 받기</button>`:''}`;
    const off=`<div class="empty">${ic('mail','hero')}<p>${this.state==='wait'?'연결하는 중이에요…':offMsg()}</p></div>`;
    const n=this.amt(),has=f.k==='none'?0:Math.floor(d[f.k]),ok=n>0&&f.ok===n,tax=ok?this.taxOf(n):0,op=this.op();
    const amt=f.k==='none'?'':`<div class="hold"><span>${ic(f.k)}내 보유 ${nm[f.k]}</span><b>${has.toLocaleString()}</b></div><label>보낼 수량 <small>${op?'운영자 우편은 차감 없음':'세금 10%'}</small><span class="nq"><input id="mnm" type="number" inputmode="numeric" min="1" value="${esc(f.n)}"><button class="btn gray" data-a="mmax:.5">절반</button><button class="btn gray" data-a="mmax:1">전부</button><button class="btn ${ok?'':'blue'}" data-a="mamt">${ok?'✓':'확인'}</button></span></label><div class="calc ${ok?'on':''}" id="mcalc">${ok?`<span>내 ${nm[f.k]}</span><b>${has.toLocaleString()} − ${n.toLocaleString()} = <em>${op?has.toLocaleString():(has-n).toLocaleString()}</em></b><small>상대가 받는 양 ${(n-tax).toLocaleString()} (세금 ${tax.toLocaleString()})</small>`:'<small>수량을 적고 확인을 누르면 남는 금액을 보여드려요</small>'}</div>`;
    const out=this.state!=='on'?off:!dev&&!ps.length?`<div class="empty">${ic('merc','hero')}<p>아직 접속한 다른 유저가 없어요.<br>게임을 공유해서 친구가 들어오면 여기에 보여요</p></div>`:`<div class="mform"><div class="lb">받는 사람</div><button class="mto" data-a="mpick">${f.to?`<span class="av">${f.to==='*'?ic('mail'):`<img class="ph" src="${charFace(this.players[f.to]?.ch||0)}" alt="">`}</span><b>${esc(this.toName(f.to))}</b>${Fr.friends().includes(f.to)?'<em>친구</em>':''}<i>바꾸기</i>`:`<b class="ph0">눌러서 받는 사람 고르기</b><i>›</i>`}</button><label>편지<textarea id="mtx" maxlength="${MAILCFG.text}" rows="3" placeholder="100자까지">${esc(f.t)}</textarea></label><div class="mk">${Object.keys(nm).map(k=>`<button class="btn ${f.k===k?'blue':'gray'}" data-a="mkind:${k}">${k==='none'?nm[k]:`${ic(k)}<small>${fmt(d[k])}</small>`}</button>`).join('')}</div>${amt}<button class="btn wide" data-a="msend" id="msb" ${f.k!=='none'&&!ok?'disabled':''}>${ic('mail')}<span>${f.k!=='none'&&!ok?'수량 확인이 필요해요':'보내기'}</span></button><p class="rl">편지 내용은 다른 유저도 볼 수 있으니 비밀은 적지 마세요${op?'':` · 오늘 ${d.msent}/${MAILCFG.day}`}</p></div>`;
    $('#dyn').innerHTML=`<div class="modal dark rankm"><div class="res mailm"><button class="rb x" data-a="shut" aria-label="닫기">✕</button><h2>우편함</h2><div class="two tabs2"><button class="btn ${T==='in'?'blue':'gray'}" data-a="mail:in">받은 우편 ${this.unread()||''}</button><button class="btn ${T==='out'?'blue':'gray'}" data-a="mail:out">보내기</button></div>${T==='in'?inbox:out}${msg?`<p class="gmsg ${good?'gd':'er'}">${esc(msg)}</p>`:''}</div></div>`;
    // 수량을 바꾸면 확인을 다시 받아야 한다
    const q=$('#mnm');if(q)q.oninput=()=>{if(!f.ok)return;f.ok=0;f.n=q.value;$('#mcalc').className='calc';$('#mcalc').innerHTML='<small>수량이 바뀌었어요. 확인을 다시 눌러 주세요</small>';const b=$('#msb');b.disabled=true;b.querySelector('span').textContent='수량 확인이 필요해요';const c=document.querySelector('[data-a=mamt]');c.className='btn blue';c.textContent='확인'};
    // 꾹 누르기
    if(T==='in'&&!S)document.querySelectorAll('.ml[data-k]').forEach(el=>{let t;const stop=()=>clearTimeout(t);el.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;t=setTimeout(()=>{this.lp=Date.now();this.selMode=true;this.sel=new Set([el.dataset.k]);navigator.vibrate?.(20);this.render()},500)});for(const n of['pointerup','pointerleave','pointercancel'])el.addEventListener(n,stop)})},
};
// 개발자 코드의 해시(코드 자체는 코드에 없다)

const Gate={
  slot:null,id:null,parade:false,GUEST:'inkknight1',
  key(){return this.slot==='guest'?this.GUEST:this.slot==='dev'?this.GUEST+'@dev':this.GUEST+'@id:'+this.id},
  async boot(){
    const bar=p=>{const e=$('#ldb');if(e)e.style.transform=`scaleX(${p})`},wait=t=>new Promise(r=>setTimeout(r,t)),t0=performance.now();
    this.owner=(async()=>{try{const u=await window.claude?.use?.('user');return!!(u&&await u.isOwner())}catch{return false}})();
    bar(.15);await wait(60);await Promise.race([document.fonts?.load?.('20px Jua','가')??wait(0),wait(1500)]).catch(()=>{});bar(.45);await wait(60);
    App.init();this.parade=true;bar(.75);await wait(60);for(let i=0;i<5;i++)Scenery.get(i);bar(1);await wait(Math.max(250,1500-(performance.now()-t0)));this.login();
  },
  show(h){App.paused=true;App.mode='gate';App.ground();App.bgKey='';$('#stat').innerHTML='';$('#dyn').innerHTML='';$('#gate').innerHTML=`<div class="gate">${h}</div>`},
  logo:`<div class="logo"><small>오늘도 출근!</small><h1>대기업총무팀</h1></div><div class="bver">${BUILD_VER}</div>`,
  login(){this.slot=this.id=null;this.parade=true;this.show(`${this.logo}<div class="gbtn"><button class="btn red" data-a="gid">아이디 로그인</button><button class="btn blue" data-a="gguest">게스트 로그인</button><button class="btn gray dv" data-a="gdev">${ic('lock')}개발자 모드</button></div>`)},
  accounts(){try{return JSON.parse(localStorage.getItem('gaTeamAccounts'))||{}}catch{return{}}},
  async hash0(t0){const t=new TextEncoder().encode(t0);try{return[...new Uint8Array(await crypto.subtle.digest('SHA-256',t))].map(b=>b.toString(16).padStart(2,'0')).join('')}catch{return'x'}},
  async hash(id,pin){const t=new TextEncoder().encode('gateam|'+id+'|'+pin);try{return[...new Uint8Array(await crypto.subtle.digest('SHA-256',t))].map(b=>b.toString(16).padStart(2,'0')).join('')}catch{let h=2166136261;for(const b of t)h=Math.imul(h^b,16777619);return'f'+(h>>>0)}},
  form(){this.show(`${this.logo}<div class="gcard"><h2>아이디 로그인</h2><label>아이디<input id="gi" maxlength="8" autocomplete="off" placeholder="2~8자"></label><label>게임 비밀번호 4자리<input id="gp" type="password" inputmode="numeric" maxlength="4" autocomplete="off" placeholder="숫자 4개"></label><p class="gmsg" id="gm">기록은 이 휴대폰에 저장돼요 · 구글 로그인은 앱 출시 때 추가돼요</p><div class="two"><button class="btn gray" data-a="gback">뒤로</button><button class="btn" data-a="gin">접속</button></div><button class="lnk" data-a="gnew">새 아이디 만들기</button></div>`)},
  msg(t){const e=$('#gm');if(e){e.textContent=t;e.classList.add('er')}},
  async auth(make){const id=$('#gi').value.trim(),pin=$('#gp').value.trim();if(id.length<2)return this.msg('아이디를 2자 이상 적어 주세요');if(!/^\d{4}$/.test(pin))return this.msg('비밀번호는 숫자 4개예요');
    const A=this.accounts(),k='u:'+id,h=await this.hash(id,pin);if(!$('#gm'))return;
    if(make){if(A[k])return this.msg('이미 있는 아이디예요');A[k]=h;if(!Save.raw('gaTeamAccounts',JSON.stringify(A)))return this.msg('이 브라우저에서는 아이디를 저장할 수 없어요. 게스트로 접속해 주세요')}
    else if(!A[k])return this.msg('없는 아이디예요. 새 아이디를 만들어 주세요');else if(A[k]!==h)return this.msg('비밀번호가 맞지 않아요');
    this.slot='id';this.id=id;this.choose()},
  // 이어하기 / 새로하기
  choose(){const has=!!Save.peek(this.key()),g=this.slot!=='guest'&&Save.peek(this.GUEST),who=this.slot==='guest'?'게스트':this.slot==='dev'?'개발자 모드':esc(this.id)+' · 이 기기에 저장';this.parade=true;
    if(!has){this.show(`${this.logo}<div class="gcard"><h2>${esc(who)}</h2><p>저장된 기록이 없어요</p><button class="btn wide" data-a="gfresh">새로 시작</button>${g?`<button class="btn wide blue" data-a="gcopy">게스트 기록 가져오기</button>`:''}<button class="lnk" data-a="gback">로그인 화면으로</button></div>`);return}
    Save.open(this.key());const d=Save.d,pr=CLASS_GEM[d.chars.length];
    const grid=d.char<0?'':`<div class="cgh"><b>캐릭터 선택</b><span>${ic('gem')}${d.gem.toLocaleString()}</span></div><div class="cg">${CLASSES.map((k,i)=>{const own=d.chars.includes(i),on=d.char===i;return`<button class="cgb ${on?'on':''} ${own?'':'no'}" style="--c:${k.c}" data-a="gchar:${i}"><canvas class="chv" data-c="${i}" width="260" height="300"></canvas><b>${k.n}</b><small>${on?'선택됨':own?'보유':ic('gem')+pr.toLocaleString()}</small></button>`}).join('')}</div>`;
    this.parade=d.char<0;
    this.show(`${this.logo}<div class="gcard cho"><div class="sv"><span class="av ${shc()}">${avIc(d.av)}</span><span><b>${esc(d.name)} · Lv ${d.plv}</b><small>${esc(who)} · ${d.max+1}장${d.char>=0?' · '+CLASSES[d.char].n:''}</small></span></div>${grid}<button class="btn wide" data-a="gcont">이어하기</button><button class="btn wide gray" data-a="gask">새로하기</button><button class="lnk" data-a="gback">로그인 화면으로</button></div>`);drawCards()},
  buy(i){const d=Save.d,g=CLASS_GEM[d.chars.length],k=CLASSES[i];this.show(`${this.logo}<div class="gcard"><canvas class="chv" data-c="${i}" width="260" height="300"></canvas><h2>${k.n} <em style="color:${k.c}">${k.job}</em></h2><p>${k.t} · ${k.tag}</p><div class="chk">${HEROSETS[i].map(h=>ic(h.id)).join('')}</div>${gemNote(g)}<div class="two"><button class="btn gray" data-a="gchoose">취소</button><button class="btn" data-a="gbuy:${i}" ${d.gem>=g?'':'disabled'}>${d.gem>=g?'구매':'보석 부족'}</button></div></div>`);drawCards()},
  ask(){this.show(`${this.logo}<div class="gcard warn">${ic('boss','hero')}<h2>정말 새로 할까요?</h2><p>지금까지의 레벨, 장비, 용병, 유물, 보석이 <b>모두 삭제</b>되고 되돌릴 수 없어요.</p><div class="two"><button class="btn gray" data-a="gchoose">취소</button><button class="btn red" data-a="gfresh">삭제하고 시작</button></div></div>`)},
  fresh(){Save.raw(this.key(),null);Save.open(this.key());Save.d.name=this.slot==='guest'?'게스트':this.slot==='dev'?'개발자':this.id;this.enter()},
  enter(){Mail.start();if(Save.d.char>=0){Mail.hello();App.tab='fight';App.home();return}this.pick()},
  pick(sel=-1){this.parade=false;this.sel=sel;this.show(`<div class="pick"><h2>함께할 직원을 고르세요</h2>${charCards(i=>[sel===i?'선택됨':'선택','gsel:'+i,true],sel)}<button class="btn wide red" data-a="gstart" ${sel<0?'disabled':''}>${sel<0?'한 명을 골라 주세요':CLASSES[sel].n+' 출근!'}</button><p>다른 직원은 나중에 보석으로 영입할 수 있어요</p></div>`);drawCards()},
};
Object.assign(App.act,{
  gid(){Gate.form()},gback(){Gate.login()},gin(){Gate.auth(false)},gnew(){Gate.auth(true)},
  gguest(){Gate.slot='guest';Gate.choose()},
  // 개발자 모드: Claude에서는 주인 계정 확인, 그 밖(앱·다른 사이트)에서는 개발자 코드
  async gdev(){Gate.show(`${Gate.logo}<div class="gcard"><h2>확인 중…</h2></div>`);const ok=window.claude?.use?await Promise.race([Gate.owner,new Promise(r=>setTimeout(()=>r(false),4000))]):false;if(!$('.gate')||Gate.slot)return;if(ok){Gate.slot='dev';Gate.choose();return}
    Gate.show(`${Gate.logo}<div class="gcard">${ic('lock','hero')}<h2>개발자 모드</h2><p class="gmsg er" id="gm">개발자 계정에서만 열 수 있어요</p><button class="btn gray wide" data-a="gback">뒤로</button></div>`)},
  gcont(){Save.open(Gate.key());Gate.enter()},gask(){Gate.ask()},gchoose(){Gate.choose()},
  gfresh(){Gate.fresh()},
  gcopy(){const g=Save.peek(Gate.GUEST);if(!g||Save.peek(Gate.key()))return;Save.raw(Gate.key(),JSON.stringify(g));Save.open(Gate.key());Save.d.name=Gate.slot==='dev'?'개발자':Save.d.name;Save.put();Gate.enter()},
  gchar(i){i=+i;const d=Save.d;if(d.chars.includes(i)){d.char=i;setHero(i);Save.put();Gate.choose()}else Gate.buy(i)},
  gbuy(i){i=+i;const d=Save.d,g=CLASS_GEM[d.chars.length];if(d.chars.includes(i)||d.gem<g)return;d.gem-=g;d.chars.push(i);d.char=i;setHero(i);Save.put();Snd.play('win');Gate.choose()},
  gsel(i){Gate.pick(+i)},
  gstart(){const i=Gate.sel;if(i<0||Save.d.char>=0)return;Save.d.char=i;if(!Save.d.chars.includes(i))Save.d.chars.push(i);setHero(i);Save.put();Snd.play('win');Mail.hello();App.tab='fight';App.home()},
});
Gate.boot();
