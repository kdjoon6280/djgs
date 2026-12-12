// ───────── 6h. 거래소: 영웅·전설·신화 장비를 보석으로 사고판다 (즉시구매 + 경매) ─────────
// 서버(Firestore) market/<id> 문서 하나가 매물 하나. 보석·장비의 실제 이동은 각자 기기에서 하고,
// 서버 규칙이 '먼저 산 사람 한 명', '더 높은 입찰만', '마감 전에만', '본인만 정산'을 지킨다.
//  · 판매자: 올릴 때 장비를 뺀다 → 팔리면 가격의 90%(세금 10%) 보석을 받는다 / 안 팔리면 장비를 돌려받는다
//  · 구매자: 즉시구매는 바로 보석을 내고 장비를 받는다
//  · 입찰자: 입찰할 때 보석을 맡긴다 → 더 높은 입찰이 오면 돌려받고, 낙찰되면 장비를 받는다
UI_ICONS.mkt=c=>{ob(c,pa('M-24 22H24V28H-24Z'),'#8a6a4a','#6a4f36');ob(c,pa('M-3 -20H3V22H-3Z'),'#c9a46c');ob(c,pa('M-22 -14H22V-9H-22Z'),'#e0bf86','#b48f55');
  ob(c,pa('M-17 -9L-26 8H-8Z'),'#ffd56a',null,2);ob(c,pa('M17 -9L8 8H26Z'),'#ffd56a',null,2);ob(c,el(-17,8,9,3),'#ffcf4a');ob(c,el(17,8,9,3),'#ffcf4a')};
const Mkt={list:[],mine:[],ready:false,busy:false,tab:'all',sel:null,err:'',
  d(){return Save.d.mkt??={bids:{},log:[]}},
  floor:g=>MKT.floor[g],ceil:g=>MKT.floor[g]*MKT.maxMul,
  net:p=>Math.floor(p*(1-MKT.tax)),
  next(x){return x.b?Math.ceil(x.p*(1+MKT.step)):x.p0},
  left(x){const s=Math.max(0,x.end-Date.now())/1000|0;return s>=3600?`${s/3600|0}시간 ${(s%3600)/60|0}분`:s>=60?`${s/60|0}분`:`${s}초`},
  nm(x){return`${CFG.grades[x.g].n} ${CFG.slots[x.i].n}`},
  icon(x){return`<span class="mki" style="--c:${CFG.grades[x.g].c}">${ic(slotIc(x.i))}</span>`},
  log(t){const l=this.d().log;l.unshift({t,at:Date.now()});l.length=Math.min(l.length,20)},
  async db(){const b=await Net.backend();if(!b?.fb)throw'off';return b},
  // 서버에서 매물 목록과 내 매물을 가져오고, 끝난 거래를 정산한다
  async pull(){const{db,uid}=await this.db();this.uid=uid;const now=Date.now();
    const[a,m]=await Promise.all([db.collection('market').where('end','>',now).orderBy('end').limit(80).get(),db.collection('market').where('s','==',uid).get()]);
    this.list=a.docs.map(x=>({...x.data(),id:x.id})).filter(x=>!(x.t==='buy'&&x.b));this.mine=m.docs.map(x=>({...x.data(),id:x.id}));
    // 내가 입찰한 경매도 따로 확인 (밀렸으면 환불, 낙찰이면 장비 받기)
    const ids=Object.keys(this.d().bids);this.bidDocs=(await Promise.all(ids.map(id=>db.doc('market/'+id).get().catch(()=>null)))).map((s,k)=>({id:ids[k],x:s&&s.exists?{...s.data(),id:ids[k]}:null}));
    await this.settle(db,uid);this.ready=true},
  async settle(db,uid){const d=Save.d,now=Date.now();let ch=0;
    for(const x of this.mine){const ref=db.doc('market/'+x.id),ended=x.t==='buy'?!!x.b||now>=x.end:now>=x.end;if(!ended)continue;
      if(x.b&&!x.cs){await ref.update({cs:true});d.gem+=this.net(x.p);this.log(`${this.nm(x)} 판매 +${this.net(x.p)}보석`);ch=1;if(x.cw)await ref.delete().catch(()=>{})}
      else if(!x.b){await ref.delete();d.inv[x.i][x.g]=(d.inv[x.i][x.g]||0)+1;this.log(`${this.nm(x)} 안 팔려서 돌려받음`);ch=1}
      else if(x.cs&&x.cw)await ref.delete().catch(()=>{})}
    for(const{id,x}of this.bidDocs||[]){const amt=this.d().bids[id];
      if(!x){d.gem+=amt;delete this.d().bids[id];this.log(`입찰 보석 ${amt} 돌려받음`);ch=1;continue}
      if(x.b!==uid){d.gem+=amt;delete this.d().bids[id];this.log(`${this.nm(x)} 입찰이 밀려 ${amt}보석 돌려받음`);ch=1;continue}
      if(now>=x.end){if(!x.cw){await db.doc('market/'+id).update({cw:true});d.inv[x.i][x.g]=(d.inv[x.i][x.g]||0)+1;this.log(`${this.nm(x)} 낙찰!`);if(x.cs)await db.doc('market/'+id).delete().catch(()=>{})}delete this.d().bids[id];ch=1}}
    if(ch){Save.put();App.draw?.()}},
  // ── 판매 등록 ──
  async sell(i,g,t,price,h){const d=Save.d;if(!MKT.grades.includes(g)||!(d.inv[i][g]>0))throw'장비가 없어요';price=Math.round(price);
    if(price<this.floor(g)||price>this.ceil(g))throw`가격은 ${this.floor(g)}~${this.ceil(g)} 보석이에요`;if(this.mine.length>=MKT.maxList)throw`동시에 ${MKT.maxList}개까지 올릴 수 있어요`;
    const{db,uid}=await this.db(),now=Date.now(),end=now+(t==='buy'?MKT.buyHours:h)*3600000;
    d.inv[i][g]--;Save.put();
    try{const ref=await db.collection('market').add({s:uid,sn:String(d.name).slice(0,8),i,g,t,p:price,p0:price,b:null,bn:'',end,at:now,cs:false,cw:false});this.mine.push({id:ref.id,s:uid,i,g,t,p:price,p0:price,b:null,end})}
    catch(e){d.inv[i][g]++;Save.put();throw e}},
  async cancel(id){const{db}=await this.db();const x=this.mine.find(m=>m.id===id);if(!x)return;
    const s=await db.doc('market/'+id).get();if(!s.exists)return;if(s.data().b)throw'이미 입찰·구매가 있어서 내릴 수 없어요';
    await db.doc('market/'+id).delete();Save.d.inv[x.i][x.g]=(Save.d.inv[x.i][x.g]||0)+1;this.mine=this.mine.filter(m=>m.id!==id);Save.put()},
  // ── 즉시구매 / 입찰: 트랜잭션으로 '동시에 누른 사람' 중 한 명만 성공 ──
  async buy(id){const{db,uid}=await this.db(),d=Save.d,ref=db.doc('market/'+id);let got=null;
    await db.runTransaction(async tx=>{const s=await tx.get(ref);if(!s.exists)throw'이미 팔렸어요';const x=s.data();
      if(x.t!=='buy'||x.b)throw'이미 팔렸어요';if(x.s===uid)throw'내 물건이에요';if(Date.now()>=x.end)throw'판매가 끝났어요';if(d.gem<x.p)throw'보석이 부족해요';
      tx.update(ref,{b:uid,bn:String(d.name).slice(0,8),end:Date.now(),cw:true});got=x});
    d.gem-=got.p;d.inv[got.i][got.g]=(d.inv[got.i][got.g]||0)+1;this.log(`${this.nm(got)} 구매 -${got.p}보석`);Save.put();return got},
  async bid(id,amt){const{db,uid}=await this.db(),d=Save.d,ref=db.doc('market/'+id),had=this.d().bids[id]||0;let got=null;
    await db.runTransaction(async tx=>{const s=await tx.get(ref);if(!s.exists)throw'경매가 끝났어요';const x=s.data(),now=Date.now();
      if(x.t!=='auc')throw'경매 물건이 아니에요';if(x.s===uid)throw'내 물건이에요';if(now>=x.end)throw'경매가 끝났어요';
      const min=this.next(x);if(amt<min)throw`${min}보석 이상 불러야 해요`;if(amt>this.ceil(x.g))throw`최대 ${this.ceil(x.g)}보석이에요`;
      // 이미 최고 입찰자면 차액만, 아니면 전액을 맡긴다
      const need=x.b===uid?amt-had:amt;if(d.gem<need)throw'보석이 부족해요';
      // 마감 2분 전 입찰은 2분 연장 (막판 낚아채기 방지)
      const end=x.end-now<120000?x.end+120000:x.end;tx.update(ref,{p:amt,b:uid,bn:String(d.name).slice(0,8),end});got={...x,need}});
    d.gem-=got.need;this.d().bids[id]=amt;this.log(`${this.nm(got)} ${amt}보석 입찰`);Save.put()},
  // ── 화면 ──
  open(){if(!Unl.ok('market')){App.act.locked('market');return}this.tab='all';this.show();this.refresh()},
  async refresh(){this.err='';this.busy=true;this.show();try{await this.pull()}catch(e){this.err=e==='off'?(window.claude?.use?'거래소는 앱·웹 주소에서 열려요':'서버에 연결 중이에요. 잠시 후 다시 열어 주세요'):Net.err(e)}this.busy=false;this.show()},
  row(x,btn){return`<div class="mkr">${this.icon(x)}<span class="mkn"><b style="color:${CFG.grades[x.g].c}">${this.nm(x)}</b><small>${x.t==='buy'?'즉시구매':`경매 · ${x.b?esc(x.bn||'누군가')+' 최고':'입찰 없음'}`} · ${this.left(x)} 남음${x.sn?` · ${esc(x.sn)}`:''}</small></span>${btn}</div>`},
  body(){const d=Save.d,me=this.uid;
    if(this.tab==='all'){const l=this.list.filter(x=>x.s!==me);if(!l.length)return`<p class="mke">${this.busy?'불러오는 중…':'지금 올라온 물건이 없어요'}</p>`;
      return l.map(x=>this.row(x,x.t==='buy'?`<button class="btn sm" data-a="xmbuy:${x.id}" ${d.gem>=x.p?'':'disabled'}>${ic('gem')}${x.p}</button>`:
        `<button class="btn sm gold" data-a="xmbid:${x.id}" ${x.b===me?'disabled':''}>${x.b===me?'최고 입찰':`${ic('gem')}${this.next(x)}`}</button>`)).join('')}
    if(this.tab==='sell'){const rows=[];CFG.slots.forEach((s,i)=>MKT.grades.forEach(g=>{const n=d.inv[i][g]||0;if(n>0)rows.push(`<div class="mkr">${this.icon({i,g})}<span class="mkn"><b style="color:${CFG.grades[g].c}">${CFG.grades[g].n} ${s.n} ×${n}</b><small>${Meta.grade(i)===g&&n===1?'⚠ 지금 장착 중 · ':''}최소 ${this.floor(g)} ~ 최대 ${this.ceil(g)}보석</small></span><button class="btn sm" data-a="xmsell:${i}-${g}">올리기</button></div>`)}));
      return rows.join('')||`<p class="mke">팔 수 있는 장비가 없어요<br><small>영웅 등급 이상만 거래할 수 있어요</small></p>`}
    const mine=this.mine.map(x=>this.row(x,x.b?`<em class="mkst">${x.t==='buy'?'판매됨':'입찰 중'}</em>`:`<button class="btn sm gray" data-a="xmcan:${x.id}">내리기</button>`)).join('');
    const bids=(this.bidDocs||[]).filter(o=>o.x&&this.d().bids[o.id]).map(o=>this.row(o.x,`<em class="mkst">${o.x.b===me?'최고 입찰':'밀림'}</em>`)).join('');
    const log=this.d().log.slice(0,8).map(l=>`<li>${esc(l.t)}</li>`).join('');
    return`${mine?`<h4>내 판매</h4>${mine}`:''}${bids?`<h4>내 입찰</h4>${bids}`:''}${log?`<h4>최근 거래</h4><ul class="mkl">${log}</ul>`:''}${!mine&&!bids&&!log?'<p class="mke">아직 거래가 없어요</p>':''}`},
  show(){const t=[['all','둘러보기'],['sell','팔기'],['me','내 거래']];
    $('#dyn').innerHTML=`<div class="modal dark"><div class="res mkt"><h2>${ic('mkt')} 거래소</h2><p class="mkh">${ic('gem')}${fmt(Save.d.gem)} · 판매 세금 ${MKT.tax*100}% · 영웅 이상 장비만</p>
      <div class="two tabs2">${t.map(([k,n])=>`<button class="btn ${this.tab===k?'blue':'gray'}" data-a="xmtab:${k}">${n}</button>`).join('')}</div>
      <div class="mkb">${this.err?`<p class="er">${this.err}</p>`:this.body()}</div>
      <div class="two"><button class="btn gray" data-a="xmref">새로고침</button><button class="btn" data-a="shut">닫기</button></div></div></div>`},
  // 판매 설정 창
  sellBox(i,g){this.sel={i,g,t:'buy',p:this.floor(g)*3,h:6};this.sellShow()},
  sellShow(){const s=this.sel,f=this.floor(s.g),c=this.ceil(s.g);s.p=Math.max(f,Math.min(c,s.p));
    $('#mks')?.remove();$('#dyn .mkt').insertAdjacentHTML('beforeend',`<div id="mks" class="mks"><h3>${this.icon(s)} ${this.nm(s)} 올리기</h3>
      <div class="two tabs2"><button class="btn ${s.t==='buy'?'blue':'gray'}" data-a="xmst:buy">즉시구매</button><button class="btn ${s.t==='auc'?'blue':'gray'}" data-a="xmst:auc">경매</button></div>
      <p>${s.t==='buy'?'판매가':'시작가(최소 입찰가)'}</p><div class="mkp"><button class="btn sm gray" data-a="xmpd:-10">-10%</button><b>${ic('gem')}${s.p}</b><button class="btn sm gray" data-a="xmpd:10">+10%</button></div>
      <input type="range" min="${f}" max="${c}" step="1" value="${s.p}" data-mkp>
      ${s.t==='auc'?`<div class="mkh2">${MKT.hours.map(h=>`<button class="${s.h===h?'on':''}" data-a="xmsh:${h}">${h}시간</button>`).join('')}</div>`:`<p class="mkn2">${MKT.buyHours}시간 동안 안 팔리면 돌아와요</p>`}
      <p class="mkn2">팔리면 <b>${ic('gem')}${this.net(s.p)}</b> 받아요 (세금 ${MKT.tax*100}%)</p>
      <div class="two"><button class="btn gray" data-a="xmsx">취소</button><button class="btn" data-a="xmsok">올리기</button></div></div>`);
    $('[data-mkp]').oninput=e=>{s.p=+e.target.value;const b=$('#mks .mkp b');if(b)b.innerHTML=ic('gem')+s.p;const n=$('#mks .mkn2 b');if(n)n.innerHTML=ic('gem')+this.net(s.p)}},
  bidBox(id){const x=this.list.find(o=>o.id===id);if(!x)return;this.sel={id,p:this.next(x),x};
    $('#mks')?.remove();$('#dyn .mkt').insertAdjacentHTML('beforeend',`<div id="mks" class="mks"><h3>${this.icon(x)} ${this.nm(x)} 입찰</h3>
      <p>지금 ${x.b?`최고 ${ic('gem')}${x.p}`:`시작가 ${ic('gem')}${x.p0}`} · ${this.left(x)} 남음</p>
      <div class="mkp"><button class="btn sm gray" data-a="xmbd:-1">-</button><b>${ic('gem')}${this.sel.p}</b><button class="btn sm gray" data-a="xmbd:1">+</button></div>
      <p class="mkn2">입찰 보석은 맡겨두고, 더 높은 입찰이 오면 돌려받아요</p>
      <div class="two"><button class="btn gray" data-a="xmsx">취소</button><button class="btn gold" data-a="xmbok">입찰</button></div></div>`)},
  async run(f,ok){if(this.busy)return;this.busy=true;try{await f();if(ok)this.err='';this.busy=false;await this.refresh();if(ok)this.toast(ok)}catch(e){this.busy=false;this.toast(typeof e==='string'?e:Net.err(e));try{await this.refresh()}catch{}}},
  toast(t){$('#dyn .mkt .qpop')?.remove();$('#dyn .mkt')?.insertAdjacentHTML('beforeend',`<div class="qpop">${esc(t)}</div>`);setTimeout(()=>$('#dyn .mkt .qpop')?.remove(),1600)},
};
Object.assign(App.act,{
  market(){Snd.play('tap');Mkt.open()},xmref(){Mkt.refresh()},
  xmtab(k){Mkt.tab=k;Mkt.show()},
  xmsell(a){const[i,g]=a.split('-').map(Number);Mkt.sellBox(i,g)},
  xmst(t){Mkt.sel.t=t;Mkt.sellShow()},xmsh(h){Mkt.sel.h=+h;Mkt.sellShow()},
  xmpd(p){const s=Mkt.sel;s.p=Math.round(s.p*(1+p/100))+(p>0?1:-1);Mkt.sellShow()},
  xmsx(){$('#mks')?.remove()},
  xmsok(){const s=Mkt.sel;Mkt.run(()=>Mkt.sell(s.i,s.g,s.t,s.p,s.h),'올렸어요!')},
  xmcan(id){Mkt.run(()=>Mkt.cancel(id),'내렸어요. 장비를 돌려받았어요')},
  xmbuy(id){const x=Mkt.list.find(o=>o.id===id);if(!x)return;Mkt.run(()=>Mkt.buy(id),`${Mkt.nm(x)}을(를) 샀어요!`)},
  xmbid(id){Mkt.bidBox(id)},
  xmbd(k){const s=Mkt.sel,mn=Mkt.next(s.x);s.p=Math.max(mn,Math.min(Mkt.ceil(s.x.g),s.p+Math.max(1,Math.round(s.p*MKT.step))*k));const b=$('#mks .mkp b');if(b)b.innerHTML=ic('gem')+s.p},
  xmbok(){const s=Mkt.sel;Mkt.run(()=>Mkt.bid(s.id,s.p),'입찰했어요!')},
});
// 상점 탭 맨 위에 거래소 버튼
{const S=App.page.shop;App.page.shop=function(...a){const h=S.apply(this,a),u=Unl.ok('market');
  return h.replace('<section class="sheet shop">',`<section class="sheet shop"><button class="mktb${u?'':' lockd'}" data-a="${u?'market':'locked:market'}">${ic('mkt','xl')}<span><b>거래소</b><small>${u?'고급 장비를 다른 직원과 보석으로 사고팔기':`${UNLOCK.market.st}층에서 열려요`}</small></span>${u?'':`<i class="lkk">${ic('lock')}</i>`}</button>`)}}
// 접속해 있으면 가끔 조용히 정산 (팔린 물건 보석 받기·밀린 입찰 환불)
setInterval(()=>{if(!Save.d||document.hidden||!Unl.ok('market')||$('#dyn .mkt'))return;const has=Object.keys(Mkt.d().bids).length||Mkt.mine.length||!Mkt.ready;if(has)Mkt.pull().catch(()=>{})},90000);
