// ───────── 5f. 실제 결제(구글 플레이 결제) 준비 ─────────
// 지금은 테스트 버전이라 꺼져 있다(PLAY.live=false) → 기존 '테스트 결제' 창이 그대로 뜬다.
// 출시 직전: ① Play Console에 아래 상품 ID로 '인앱 상품'을 만들고(전부 '소비성'으로) ② PLAY.live=true 로 바꿔 빌드하면 된다.
// 구조: 결제 → 상품 지급 → consume(소비 = 구글에 '지급 완료' 알림, 3일 안에 안 하면 자동 환불).
//       지급 전에 앱이 꺼지면, 다음 실행 때 '결제는 됐는데 아직 소비 안 된 것'을 찾아 지급하고 소비한다.
const PLAY=deepFreeze({live:false,method:'https://play.google.com/billing'});
const Pay={svc:null,
  // 상품 ID → 상점 버튼 동작 (지급 로직은 원래 상점 코드를 그대로 쓴다)
  acts(){const m={};PACKS.forEach((p,i)=>m[p.id]=['buypk',i]);SHOP.gems.forEach((g,i)=>m[g.id]=['buygem',i]);m[SHOP.noAds.id]=['buyads'];m[RELIC.cash.id]=['cashkey'];return m},
  ids(){return Object.keys(this.acts())},
  on(){return PLAY.live&&'getDigitalGoodsService' in window},
  async service(){if(!this.on())return null;try{return this.svc??=await window.getDigitalGoodsService(PLAY.method)}catch{return null}},
  done(){return Save.d.ptok??=[]},
  // 결제 창 → 결제 토큰
  async buy(sku){const req=new PaymentRequest([{supportedMethods:PLAY.method,data:{sku}}],{total:{label:'합계',amount:{currency:'KRW',value:'0'}}});
    const res=await req.show();const t=res.details?.purchaseToken;await res.complete(t?'success':'fail');if(!t)throw{code:'no-token'};return t},
  // 지급 후 소비. 같은 토큰은 두 번 지급하지 않는다
  async give(sku,token,grant){const d=this.done();if(!d.includes(token)){grant();d.push(token);d.length=Math.min(d.length,200);Save.put();Net.push?.(true)}
    try{await (await this.service())?.consume(token)}catch{}},
  // 앱을 켤 때: 결제됐지만 처리 안 된 것 마저 처리
  async recover(){const s=await this.service();if(!s||!Save.d)return;let ps=[];try{ps=await s.listPurchases()}catch{return}
    const A=this.acts();for(const p of ps){const a=A[p.itemId];if(!a)continue;await this.give(p.itemId,p.purchaseToken,()=>{Store.pre=p.itemId;try{App.act[a[0]].call(App,...a.slice(1))}finally{Store.pre=null}})}},
  // 가격을 Play Console 값으로 표시 (나라·세금에 따라 다를 수 있어서)
  async prices(){const s=await this.service();if(!s)return;try{const ds=await s.getDetails(this.ids());this.price=Object.fromEntries(ds.map(x=>[x.itemId,new Intl.NumberFormat('ko-KR',{style:'currency',currency:x.price.currency}).format(x.price.value)]))}catch{}},
};
{const P=Store.pay;Store.pay=function(p,done){
  if(this.pre&&this.pre===p.id){done();return}// 복구 지급
  if(!PLAY.live)return P.call(this,p,done);// 테스트 버전: 기존 테스트 결제 창
  if(!Pay.on()){$('#dyn').innerHTML=`<div class="modal dark" data-a="shut"><div class="res"><h2>앱에서 구매해 주세요</h2><p>구매는 플레이스토어에서 받은 앱에서만 할 수 있어요</p><button class="btn gray wide" data-a="shut">닫기</button></div></div>`;return}
  $('#dyn').innerHTML=`<div class="modal dark"><div class="res"><h2>결제 창을 여는 중…</h2></div></div>`;
  Pay.buy(p.id).then(t=>Pay.give(p.id,t,()=>{$('#dyn').innerHTML='';done()})).catch(e=>{const c=e?.name||e?.code||'';$('#dyn').innerHTML=c==='AbortError'?'':`<div class="modal dark" data-a="shut"><div class="res"><h2>결제하지 못했어요</h2><p class="er">${c==='NotSupportedError'?'이 기기에서는 결제를 쓸 수 없어요':'잠시 후 다시 시도해 주세요'}</p><button class="btn gray wide" data-a="shut">닫기</button></div></div>`})}}
// 상점: 실제 결제일 때는 '테스트 상점' 문구를 빼고, Play 가격을 보여 준다
{const S=App.page.shop;App.page.shop=function(...a){let h=S.apply(this,a);if(!PLAY.live)return h;h=h.replace('<p class="test">테스트 상점 · 실제 결제 없음</p>','');
  if(Pay.price)for(const[id,v]of Object.entries(Pay.price)){const w=[...PACKS,...SHOP.gems,SHOP.noAds,RELIC.cash].find(x=>x.id===id)?.won;if(w)h=h.split(w.toLocaleString()+'원').join(v)}return h}}
{const E=Gate.enter;Gate.enter=function(){const r=E.call(this);if(PLAY.live)setTimeout(()=>{Pay.recover();Pay.prices()},1500);return r}}
