// ───────── 5c. 진짜 랭킹 · 세금 풀 · 이상한 기록 걸러내기 ─────────
// 서버에 연결되면(Claude 저장소 또는 Firebase) players 문서의 주간 기록으로 순위를 매긴다.
// 연결이 안 되면 예전처럼 가상 기사와 겨루는 '연습 순위'를 보여 준다.
const RANKCHK=deepFreeze({stage:3000,lv:9999,pvp:2e5,powMul:1e4});
Object.assign(Rank,{
  // players 문서에 함께 올리는 주간 기록 (rk=이번 주, rk0=지난주 마감, tx=오늘 낸 세금)
  pub(){const d=Save.d,w=d.wk;if(!w)return{};return{rk:{w:w.id,s:this.score(),b:Math.round(w.boss||0),p:d.pts,pn:w.pn||0},rk0:d.rk0||null,tx:{d:d.day,...d.taxp}}},
  live(){return Mail.state==='on'&&Mail.pready},
  // 서버에 붙을 계정인데 아직 순위가 안 왔으면 기다린다
  wait(){return(!!window.claude?.use||Gate.slot==='g')&&Mail.state!=='none'&&!this.live()},
  // 말이 안 되는 기록은 순위에서 뺀다 (조작 방지 1단계)
  ok(p,r){if(!p||!r)return false;const st=+p.stage||1;if(st>RANKCHK.stage||p.lv>RANKCHK.lv)return false;if(r.s>st*10+10)return false;if(r.p>RANKCHK.pvp)return false;
    const rec=Meta.rec(Math.max(0,st-1));if(p.pw>rec*RANKCHK.powMul)return false;if(r.b>Math.max(1,p.atk)*RAID.ref*500)return false;return true},
  recOf(p,wid){return p.rk&&p.rk.w===wid?p.rk:p.rk0&&p.rk0.w===wid?p.rk0:null},
  realRows(kind,w){const o=[],val=r=>kind==='stage'?r.s:kind==='pvp'?r.p:r.b,join=r=>kind==='stage'?r.s>0:kind==='pvp'?r.pn>0:r.b>0;
    for(const[id,p]of Object.entries(Mail.players)){const r=this.recOf(p,w.id);if(!r||!join(r)||!this.ok(p,r))continue;o.push({id,n:p.n,v:val(r),ch:p.ch})}
    const me=Save.d,mv=kind==='stage'?this.score():kind==='pvp'?me.pts:w.boss;o.push({n:me.name,me:true,v:mv});
    o.sort((a,b)=>b.v-a.v||(b.me?1:0)-(a.me?1:0));o.forEach((x,i)=>x.r=i+1);return o},
});
{const R=Rank.rows;Rank.rows=function(kind,fr,w=Save.d.wk){return this.live()&&w?this.realRows(kind,w):R.call(this,kind,fr,w)}}
// 주가 바뀌면: 지난주 기록을 rk0로 남기고, 서버 순위가 다 오기 전에는 정산을 미룬다
{const S=Rank.sync;Rank.sync=function(){const d=Save.d,w=d.wk;if(w&&w.id!==this.id()){if(this.wait())return null;d.rk0={w:w.id,s:this.score(),b:Math.round(w.boss||0),p:d.pts,pn:w.pn||0}}return S.call(this)}}
// 자정 정산도 순위가 다 온 다음에
{const D=Save.daily;Save.daily=function(){const t=new Date,day=`${t.getFullYear()}-${t.getMonth()+1}-${t.getDate()}`;if(this.d&&this.d.day!==day&&this.d.wk&&Rank.wait())return false;return D.call(this)}}
// 세금 풀: 연결되면 오늘 다른 유저들이 실제로 낸 세금을 더한다
{const P=Tax.pool;Tax.pool=function(k,fr){let v=P.call(this,k,fr);if(Rank.live()){const day=Save.d.day;for(const p of Object.values(Mail.players))if(p.tx&&p.tx.d===day)v+=Math.max(0,Math.min(+p.tx[k]||0,1e15))}return v}}
// players 문서에서 새 칸도 읽기
{const F=Fr.profile.bind(Fr);Fr.profile=function(x){const o=F(x),n=(v,m)=>Math.max(0,Math.min(m,+v||0)),rk=q=>q&&typeof q==='object'&&typeof q.w==='string'?{w:q.w.slice(0,12),s:n(q.s,1e6),b:n(q.b,1e300),p:n(q.p,1e9),pn:n(q.pn,1e4)}:null;
  o.rk=rk(x?.rk);o.rk0=rk(x?.rk0);o.tx=x?.tx&&typeof x.tx==='object'?{d:String(x.tx.d||''),gold:n(x.tx.gold,1e300),gem:n(x.tx.gem,1e9),key:n(x.tx.key,1e9)}:null;return o}}
// 순위 창 위에 실시간/연습 표시
{const A=App.act.rank;App.act.rank=function(k){A.call(this,k);if(k==='guild')return;const h=$('#dyn .res h2');if(!h)return;const n=Rank.live()?Rank.rows(k).length:0;
  h.insertAdjacentHTML('afterend',`<p class="rlive ${n?'on':''}">${n?`● 실시간 순위 · 참가 ${n}명`:Mail.state==='on'?'순위 불러오는 중…':'○ 연습 순위 (서버 연결 안 됨)'}</p>`)}}
// 순위가 처음 도착하면 미뤄 둔 정산을 바로 처리
{const PG=Mail.ping;Mail.ping=function(){PG.call(this);if(this.pready&&!this._rk){this._rk=1;if(App.mode==='home'&&!$('#dyn').innerHTML){App.draw();App.after()}}}}
// 저장 데이터 점검: 숫자가 깨졌으면 고치고, 비정상으로 많으면 표시만 해 둔다(순위에서 빠짐)
const ODD=deepFreeze({gem:5e6,key:1e6,max:RANKCHK.stage});
{const L=Save.load;Save.load=function(){L.call(this);const d=this.d;for(const k of['gold','gem','key','pts','plv','max','xp']){if(!Number.isFinite(+d[k])||+d[k]<0)d[k]=k==='plv'?1:k==='pts'?1000:0}
  d.odd=d.gem>ODD.gem||d.key>ODD.key||d.max>ODD.max||undefined}}
{const P=Rank.pub;Rank.pub=function(){return Save.d.odd?{}:P.call(this)}}
// 길드 순위: 서버에 연결되면 가상 길드를 빼고 실제 길드끼리 (주주 칭호도 실제 길드에게만)
{const T=Guild.table;Guild.table=function(...a){const R=T.apply(this,a);if(!Rank.live())return R;return R.filter(x=>!x.bot).map((x,i)=>({...x,r:i+1}))}}
