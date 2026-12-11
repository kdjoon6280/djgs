// ───────── 4b. 친구 ─────────
// friends/<내 id> 문서의 with에 상대를 적으면 "신청", 상대도 나를 적으면 "친구". no는 거절·해제 시각
const Fr={
  docs:{},ready:false,q:'',busy:false,tab:'list',
  num:(v,max,d=0)=>{v=+v;return Number.isFinite(v)?Math.max(0,Math.min(max,v)):d},
  profile(x){x=x&&typeof x==='object'?x:{};const n=this.num;return{n:String(x.name||'유저').slice(0,8),lv:Math.floor(n(x.lv,9999,1))||1,stage:Math.floor(n(x.stage,9999,1))||1,ch:Math.min(CLASSES.length-1,Math.floor(n(x.ch,9,0))),atk:n(x.atk,1e60,0),hp:n(x.hp,1e60,0),pw:n(x.pw,1e60,0),gr:Math.min(4,Math.floor(n(x.gr,4,0))),m:(Array.isArray(x.m)?x.m:[]).slice(0,3).filter(q=>Array.isArray(q)&&MERCS[q[0]]).map(q=>({i:q[0],lv:Math.floor(n(q[1],999,1))||1}))}},
  clean(x){const f=o=>Object.fromEntries(Object.entries(o&&typeof o==='object'?o:{}).slice(0,80).map(([k,v])=>[k,+v||0]));return{with:f(x?.with),no:f(x?.no)}},
  get uid(){return Mail.uid},
  me(){return this.docs[this.uid]||{with:{},no:{}}},
  of(o){if(o==='test'){const b=Meta.base();return{n:'테스트친구',lv:Save.d.plv+3,stage:Save.d.max+2,ch:2,atk:b.atk*2,hp:b.hp*1.2,pw:Meta.power()*1.1,gr:2,m:[{i:0,lv:5}]}}return Mail.players[o]},
  friends(){const t=Gate.slot==='dev'&&Save.d.tf?['test']:[];return[...t,...Object.keys(this.me().with).filter(o=>this.docs[o]?.with[this.uid]&&this.of(o))]},
  inc(){if(!this.uid)return[];const m=this.me();return Object.keys(this.docs).filter(o=>o!==this.uid&&this.docs[o].with[this.uid]&&!m.with[o]&&!((m.no[o]||0)>=this.docs[o].with[this.uid])&&this.of(o))},
  declined(o){return(this.docs[o]?.no[this.uid]||0)>=this.me().with[o]},
  out(){return Object.keys(this.me().with).filter(o=>!this.docs[o]?.with[this.uid]&&!this.declined(o)&&this.of(o))},
  count(){return Object.keys(this.me().with).filter(o=>!this.declined(o)).length},
  async save(fn){if(this.busy||!Mail.db||!this.uid)return false;this.busy=true;try{const p=Mail.db.doc('friends/'+this.uid),s=await p.get(),v=this.clean(s.exists?s.data():null);fn(v);
      for(const o in v.with)if((this.docs[o]?.no[this.uid]||0)>=v.with[o])delete v.with[o]; // 거절·해제된 신청은 정리
      const no=Object.entries(v.no).sort((a,b)=>b[1]-a[1]).slice(0,50);v.no=Object.fromEntries(no);await p.set(v);this.docs[this.uid]=v;return true}catch{return false}finally{this.busy=false}},
  async add(o){if(!this.of(o))return;if(this.count()>=FRIEND.max)return this.render('친구는 최대 '+FRIEND.max+'명까지예요');const was=this.inc().includes(o),n=this.of(o).n,ok=await this.save(v=>{v.with[o]=Math.max(Date.now(),(this.docs[o]?.no[this.uid]||0)+1);delete v.no[o]});Snd.play(ok?'up':'lose');this.render(ok?(was?n+'님과 친구가 됐어요!':n+'님에게 친구 신청을 보냈어요'):'보내지 못했어요. 쓰기 권한이나 연결을 확인해 주세요',ok)},
  async drop(o,msg){if(o==='test'){Save.d.tf=false;Save.put();return this.render(msg,true)}const ok=await this.save(v=>{delete v.with[o];v.no[o]=Math.max(Date.now(),this.docs[o]?.with[this.uid]||0)});this.render(ok?msg:'처리하지 못했어요',ok)},
  canSummon(){return!App.b.allyUsed&&(Save.d.adc.ally||0)<ADMAX.ally&&this.friends().length>0},
  ping(){const e=$('#fn');if(e){const n=this.inc().length;e.textContent=n;e.hidden=!n}if($('#frm')&&!this.busy&&document.activeElement?.id!=='fq')this.render()},
  row(o,btn){const p=this.of(o);return`<li class="foe fr"><span class="av ${shc(Guild.titleOf(o))}"><img class="ph" src="${charFace(p.ch)}" alt=""></span><b>${esc(p.n)}<small>Lv${p.lv} · ${ic("fight")}${fmt(p.pw)}</small></b><span class="fb">${btn}</span></li>`},
  found(){const q=this.q.trim().toLowerCase(),m=new Set([...this.friends(),...this.out()]);const L=Object.keys(Mail.players).filter(o=>!m.has(o)&&(!q||Mail.players[o].n.toLowerCase().includes(q))).slice(0,30);
    return L.map(o=>this.row(o,`<button class="btn" data-a="fadd:${esc(o)}">${this.inc().includes(o)?'수락':'신청'}</button>`)).join('')||`<li class="none">${q?'찾는 유저가 없어요':'아직 가입한 다른 유저가 없어요'}</li>`},
  empty:t=>`<div class="empty">${ic('friend','hero')}<p>${t}</p></div>`,
  render(msg,good){const T=this.tab,F=this.friends(),I=this.inc(),O=this.out(),on=Mail.state==='on';let h='';
    if(T==='list')h=F.length?`<ol class="fl">${F.map(o=>this.row(o,`<button class="btn red" data-a="fduel:${esc(o)}" aria-label="대결">${ic('pvp')}</button>${o==='test'?'':`<button class="btn blue" data-a="fmail:${esc(o)}" aria-label="우편">${ic('mail')}</button>`}<button class="btn gray" data-a="fdel:${esc(o)}" aria-label="친구 삭제">✕</button>`)).join('')}</ol><p class="rl">대결 보상은 하루 ${FRIEND.rewards}번 · 오늘 ${Save.d.fpay||0}/${FRIEND.rewards}</p>`:this.empty(on?'아직 친구가 없어요<br>찾기에서 친구를 신청해 보세요':Mail.state==='wait'?'연결하는 중이에요…':offMsg());
    else if(!on)h=this.empty(Mail.state==='wait'?'연결하는 중이에요…':offMsg());
    else if(T==='req')h=I.length||O.length?`<ol class="fl">${I.map(o=>this.row(o,`<button class="btn" data-a="fadd:${esc(o)}">수락</button><button class="btn gray" data-a="fno:${esc(o)}">거절</button>`)).join('')}${O.map(o=>this.row(o,`<em class="wt">승인 대기</em><button class="btn gray" data-a="fcan:${esc(o)}">취소</button>`)).join('')}</ol>`:this.empty('받은 친구 신청이 없어요');
    else h=`<input id="fq" class="fq" placeholder="아이디 검색" maxlength="8" value="${esc(this.q)}" autocomplete="off"><ol class="fl" id="fl">${this.found()}</ol>`;
    $('#dyn').innerHTML=`<div class="modal dark rankm"><div class="res" id="frm"><button class="rb x" data-a="shut" aria-label="닫기">✕</button><h2>친구 <small>${F.length}/${FRIEND.max}</small></h2><div class="two tabs2">${[['list','친구'],['req','신청 '+(I.length||'')],['find','찾기']].map(([k,n])=>`<button class="btn ${T===k?'blue':'gray'}" data-a="fr:${k}">${n}</button>`).join('')}</div>${h}${msg?`<p class="gmsg ${good?'gd':'er'}">${esc(msg)}</p>`:''}</div></div>`;
    const q=$('#fq');if(q)q.oninput=()=>{this.q=q.value;$('#fl').innerHTML=this.found()}},
};
Object.assign(App.act,{
  fr(t){Fr.tab=t||'list';Fr.render()},
  fadd(o){return Fr.add(o)},fno(o){return Fr.drop(o,'신청을 거절했어요')},fcan(o){return Fr.drop(o,'신청을 취소했어요')},
  fdel(o){const p=Fr.of(o);if(!p)return;$('#dyn').innerHTML=`<div class="modal dark"><div class="res"><h2>친구 삭제</h2><p>${esc(p.n)}님을 친구에서 삭제할까요?</p><div class="two"><button class="btn gray" data-a="fr:list">취소</button><button class="btn red" data-a="fdelok:${esc(o)}">삭제</button></div></div></div>`},
  fdelok(o){Fr.tab='list';return Fr.drop(o,'친구를 삭제했어요')},
  fmail(o){Mail.form.to=o;this.act.mail.call(this,'out')},
  fduel(o){if(!Fr.friends().includes(o))return;const p=Fr.of(o),b=Meta.base(),z=Math.max(.2,Math.min(5,p.pw/Meta.power()||1)),at=b.hp/18*z*(1+.08*Meta.mercOut().length+.03*Meta.heroOut().length);
    this.begin({friend:true,foe:{n:p.n,cls:p.ch,m:p.m,z},base:b,chapter:Save.d.chap,mode:'arena',rival:{atk0:at,hp:b.atk*64*z*Meta.support()*(b.spd||1),atk:at*(1-.15*p.m.length),grade:p.gr}})},
  // 친구 소환: 광고를 보고 한 판에 한 번
  ally(from){if(!Fr.canSummon())return;const left=ADMAX.ally-(Save.d.adc.ally||0);this.modal(`<div class="res alm"><h2>${from==='dead'?'쓰러졌어요!':'친구 소환'}</h2><p>광고를 보면 친구가 달려와요${from==='dead'?'. 체력도 가득 차요!':''}</p><ol class="fl">${Fr.friends().map(o=>Fr.row(o,`<button class="btn blue" data-a="allyok:${esc(o)}">${ic(Save.d.noAds?'noad':'ad')}소환</button>`)).join('')}</ol><p class="rl">오늘 ${left}/${ADMAX.ally}번 남음</p><button class="btn wide gray" data-a="${from==='dead'?'allyno':'resume'}">${from==='dead'?'포기하기':'취소'}</button></div>`,'dark')},
  allyok(o){if(!Fr.canSummon()||!Fr.friends().includes(o))return;Ads.show(()=>{Save.daily();Save.d.adc.ally=(Save.d.adc.ally||0)+1;Save.put();this.close();this.b.summon(Fr.of(o));Snd.play('win')})},
  allyno(){this.result(false)},
});
