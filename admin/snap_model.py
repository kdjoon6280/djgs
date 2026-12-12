import asyncio,sys,json
from playwright.async_api import async_playwright
JS='''([G,MUL,MAXC,PAY])=>{const {Save,Meta,CFG,RELICS,RELIC,Pet,Coll,COLL,PET}=__g;const NP=!!PAY.np,NPp=PAY.np&1,NPc=PAY.np&2,NPd=PAY.np&4;const d=Save.d=Save.fresh();d.inv[0][0]=1;d.char=0;d.q={day:'',wid:'',d:{p:{},got:[],all:0},w:{p:{},got:[],all:0}};d.col={m:{},g:[-1,-1,-1,-1,-1,-1],got:{}};d.st={};d.job=0;d.ach={};d.titles=[];d.pet={own:{},eq:[null,null],opt:{}};d.coll={};
const req=c=>330*Math.pow(PAY.r||2.16,c)*(c<5?[.6,.75,.85,.92,.97][c]:1);
const spend=()=>{let save=false;if(NPp){const P=d.pet;if(d.max>=PET.unlock&&!P.own.plane&&d.gem>=600){d.gem-=600;P.own.plane=1;P.eq[0]='plane'}if(d.max>=PET.slot2&&P.own.plane&&!P.own.cat&&d.gem>=800){d.gem-=800;P.own.cat=1;P.eq[1]='cat'}save=d.max>=PET.unlock&&!P.own.plane}while(!save&&d.gem>=15){d.gem-=15;Meta.roll()}Meta.merge();while(d.key>=1)Meta.relOpen(1);for(const x of RELICS)while(Meta.relUp(x)){const q=d.rel[x.id];q.c-=RELIC.need(q.l);q.l++}
 for(;;){let o=[[Meta.trainCost(),()=>d.train++]];for(let i=0;i<6;i++)if(Meta.grade(i)>=0)o.push([Meta.lvCost(i),()=>d.lv[i]++]);for(let i=0;i<3;i++)if(!Meta.mercLock(i))o.push([Meta.mercCost(i)*.25,()=>d.merc[i]++,Meta.mercCost(i)]);for(let i=0;i<5;i++)if(!Meta.heroLock(i))o.push([Meta.heroCost(i)*.25,()=>d.skl[i]++,Meta.heroCost(i)]);if(d.cdl<40)o.push([Meta.cdCost(),()=>d.cdl++]);if(NPp)for(const id of d.pet.eq)if(id&&d.pet.own[id]<Math.min(d.plv,PET.max))o.push([Pet.cost(id)*.5,()=>d.pet.own[id]++,Pet.cost(id)]);if(NPc)for(const x of COLL.list)for(let t=0;t<5;t++)if(Coll.can(t)&&!Coll.has(x.id,t)){o.push([Coll.cost(t)*.5,()=>{Coll.d()[x.id+t]=1},Coll.cost(t)]);break}o.sort((x,y)=>x[0]-y[0]);const c=o[0][2]||o[0][0];if(c>d.gold)break;d.gold-=c;o[0][1]()}};
let SNAP=[];window.__SNAP=SNAP;let runs=0,out=[],idle=0,nextD=120,dday=0;const pw=()=>Meta.power()*Meta.support()*(NPp&&Pet.has('plane')?1+.85*Pet.val('plane'):1);
for(let c=0;c<MAXC;c++){let n=0;
 for(;;){n++;runs++;const p=pw(),win=p>=req(c);const fr=win?1:Math.max(.15,Math.min(.9,p/req(c)));const g=MUL*Meta.relic().gold*Math.pow(G,c)*420*(win?1:fr*.5);d.gold+=g;
  // 30분마다 룰렛(평균 1.4배), 하루 5번 광고 룰렛은 생략
  if(runs%30===0){d.gold+=MUL*30*5*Math.pow(G,d.max)*1.4*.9;d.gem+=1.4;d.key+=.17}
  d.gem+=win?(c>=d.max?30:5):2;if(Math.random()<.6)Meta.roll();if(win){Meta.roll(.1);Meta.roll(.3);d.key+=1.25}else d.key+=.25*fr;
  if(NPd&&runs>=nextD&&d.max>=6){nextD=runs+145;const R=Meta.relic(),k=['gold','key','gem','xp','gear'][dday++%5];if(k==='gold')d.gold+=6*420*R.gold*Math.pow(G,c)*4;if(k==='gem')d.gem+=6*(5+c);if(k==='key')d.key+=6*(1+Math.floor(c/5));if(k==='xp')Meta.gainXp(6*R.xp*(20+8*c)*4);if(k==='gear')for(let i=0;i<18;i++)Meta.roll(.1);runs+=25}
  if(runs%120===0){d.gem+=PAY.gm||0;d.key+=PAY.k||0;d.gold+=(PAY.gd||0)*MUL*Meta.relic().gold*Math.pow(G,d.max)*420}
  Meta.gainXp((2+c)*100*(win?1:fr));spend();if(win)break;if(n>2000)break}
 d.max=c+1;SNAP.push({c:c+1,h:+(runs/60).toFixed(2),plv:d.plv,train:d.train,cdl:d.cdl,lv:d.lv.slice(),inv:d.inv.map(a=>a.slice()),merc:d.merc.slice(),skl:d.skl.slice(),rel:Object.fromEntries(Object.entries(d.rel).map(([k,q])=>[k,q.l])),pet:{...d.pet.own},coll:Object.keys(d.coll),gold:d.gold,gem:Math.floor(d.gem),key:Math.floor(d.key),pw:pw()});if(c%5===4||c<4)out.push(`${c+1}장 누적${(runs/60).toFixed(1)}h 이번장${n}판 Lv${d.plv} 단련${d.train} 강화${(d.lv.reduce((a,b)=>a+b)/6).toFixed(0)}`);if(n>2000){out.push('벽 '+(c+1));break}}
return out.join('\\n')}'''
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch();pg=await b.new_page();await pg.route('**/fonts.g*/**',lambda r:r.abort())
    await pg.goto('file:///home/claude/game/index.html');await pg.wait_for_selector('.gbtn')
    for a in sys.argv[1:]:
      v=[float(x) for x in a.split(",")];G,M,C,R,gd,gm,k=v[:7];np=v[7] if len(v)>7 else 0;print("== ",a);print(await pg.evaluate(JS,[G,M,int(C),{"r":R,"gd":gd,"gm":gm,"k":k,"np":np}]));open('/tmp/snap.json','w').write(json.dumps(await pg.evaluate('window.__SNAP')))
    await b.close()
asyncio.run(main())
