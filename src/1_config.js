// ───────── 1. 설정값 (읽기 전용, ScriptableObject 역할) ─────────
// 빌드 버전: 올릴 때마다 바꾼다. build.py가 version.txt·sw.js 캐시 이름을 여기에 맞춘다
const BUILD_VER='v1213k';
const deepFreeze=o=>{Object.values(o).forEach(v=>v&&typeof v==='object'&&deepFreeze(v));return Object.freeze(o)};
const CFG=deepFreeze({
  knight:{hp:300,atk:10,interval:.78,range:60,scale:.56,cleave:.8,crit:.05,critDmg:1.6,x:96, hitCap:{mob:.08,boss:.13,slam:.19}, march:{free:125,near:42,swing:80}},
  // 적 성장(층마다 곱하기): 구간별로 '보통 유저'의 성장 속도에 맞춘다 (밸런스 모델 + 실제 전투 측정, admin/balance.json)
  //  [시작 층, 적 체력 배율, 적 공격 배율] — 적 체력은 유저 공격 성장, 적 공격은 유저 체력 성장을 따라간다
  //  15층까지는 기존처럼 빠르게(초반 손맛), 그 뒤로는 '적 체력 ÷ 내 공격' 비율이 일정하게(약 3~6방)으로 유지된다
  enemy:{hp:11,atk:5.4,seg:[[0,2.3,2.22],[15,1.99,1.8],[30,2.09,1.93],[60,2.2,2.03],[90,2.15,1.98]],hpWave:.3,atkWave:.13},
  rage:{need:100,grow:14,kill:10,mini:40,boss:30},
  ult:{perSec:3.2,perHit:1.1,mult:4},
  waves:10, eventWaves:[3,7],
  grades:[{n:'일반',c:'#c9cfdb'},{n:'고급',c:'#5fd07a'},{n:'희귀',c:'#4fa8ff'},{n:'영웅',c:'#c07bff'},{n:'전설',c:'#ffb52e'},{n:'신화',c:'#ff4d6d'}],
  gradeMul:[1.2,1.7,2.6,4.2,7,11.5], count:{base:6,perWave:.7,max:12,gap:40}, goldChap:1.48, hitStop:.05,
  slots:[{id:'sword',n:'검',atk:1.04},{id:'helm',n:'투구',hp:1.04},{id:'armor',n:'갑옷',hp:1.04},{id:'glove',n:'장갑',atk:1.04},{id:'boot',n:'장화',hp:1.02,dodge:.015},{id:'ring',n:'반지',atk:1.02,crit:.02}],
  chestGem:15, chestOdds:[.7,.23,.06,.01],
});
// 충돌 레이어와 매트릭스: 켜 둔 쌍만 검사한다
// 상점 상품. 실제 출시 때는 스토어 상품 ID를 id에 맞춘다
// 용병: ratio는 내 공격력 대비 피해 비율
const MERCS=deepFreeze([
  {id:'atk',n:'돌격 용병',k:'공격형',body:'mercA',wpn:'sword',scarf:'#ffcf5a',c:'#ff6b5e',ic:'atk',cost:800,lvReq:3,stReq:1,ratio:.26,up:.014,itv:.85},
  {id:'buff',n:'응원 용병',k:'버프형',body:'mercB',wpn:'staff',scarf:'#8ed04a',c:'#7ddc6a',ic:'vigor',cost:40000,lvReq:12,stReq:7,ratio:.1,up:.006,itv:6,heal:.03,healUp:.001},
  {id:'range',n:'궁수 용병',k:'원거리형',body:'mercR',wpn:'bow',scarf:'#59c8ff',c:'#59c8ff',ic:'bow',cost:6000,lvReq:7,stReq:4,ratio:.22,up:.012,itv:.8},
]);
// 기사 스킬: 레벨을 채우고 골드로 해금, 전투에서 자동 시전
// 직원(플레이 캐릭터): atk가 공격 방식, mul은 세 캐릭터 균형용 배율
const CLASSES=deepFreeze([
  {n:'김과장',job:'검사',t:'앞장서서 넓게 벤다',tag:'근접 · 튼튼함',c:'#ff6b5e',body:'knight',wpn:'sword',hand:'hand',scarf:'#ff5a4d',atk:'sword',range:60,itv:1,hp:1.12,mul:1},
  {n:'김대리',job:'궁수',t:'멀리서 빠르게 쏜다',tag:'원거리 · 연사',c:'#4fd8b4',body:'daeri',wpn:'bow',hand:'handS',scarf:'#ff8a7a',atk:'bow',range:215,itv:.8,hp:.84,mul:.59},
  {n:'조주임',job:'마법사',t:'폭발 마법으로 쓸어버린다',tag:'광역 · 폭발',c:'#a98bf0',body:'jujim',wpn:'staff',hand:'handS',scarf:'#ffcf5a',atk:'magic',range:195,itv:1.2,hp:.92,mul:1.14},
  {n:'박사원',job:'기술자',t:'드론이 레이저를 쏜다',tag:'드론 · 포탑 설치',c:'#ffb52e',body:'park',wpn:'wrench',hand:'handS',scarf:'#4f9be8',atk:'drone',range:200,itv:.95,hp:.95,mul:.84,drone:true},
]);
const CLASS_GEM=Object.freeze([0,1500,3000,5000]); // 두 번째, 세 번째 캐릭터 가격
const WEAPON=deepFreeze([{n:'검',ic:'sword'},{n:'활',ic:'bow'},{n:'지팡이',ic:'staffi'},{n:'렌치',ic:'wrench'}]);
const HEROSETS=deepFreeze([[
  {id:'quake',n:'지진 강타',t:'앞쪽 적 모두',c:'#e0a75e',lvReq:2,cost:500,cd:9,m:1.6},
  {id:'whirl',n:'칼날 폭풍',t:'주위를 8번 벤다',c:'#59c8ff',lvReq:5,cost:2500,cd:12,m:3.2},
  {id:'breath',n:'용의 숨결',t:'불길로 태운다',c:'#ff7a3c',lvReq:9,cost:12000,cd:15,m:4.2},
  {id:'judge',n:'심판의 낙뢰',t:'모든 적 2번',c:'#ffd84a',lvReq:14,cost:60000,cd:19,m:5},
  {id:'rain',n:'유성우',t:'운석 10개',c:'#ff5a4d',lvReq:20,cost:400000,cd:25,m:9},
],[
  {id:'volley',n:'연발 사격',t:'화살 10발 난사',c:'#4fd8b4',lvReq:2,cost:500,cd:9,m:1.6},
  {id:'bigarrow',n:'관통 대궁',t:'한 줄을 꿰뚫는다',c:'#59c8ff',lvReq:5,cost:2500,cd:12,m:3.2},
  {id:'bomb',n:'폭발 화살',t:'세 번 터진다',c:'#ff7a3c',lvReq:9,cost:12000,cd:15,m:4.2},
  {id:'arain',n:'화살비',t:'모든 적 2번',c:'#ffd84a',lvReq:14,cost:60000,cd:19,m:5},
  {id:'storm',n:'천궁 난무',t:'추적 화살 24발',c:'#ff5a7d',lvReq:20,cost:400000,cd:25,m:9},
],[
  {id:'frost',n:'서리 파동',t:'앞쪽 적을 얼린다',c:'#8fe6ff',lvReq:2,cost:500,cd:9,m:1.6},
  {id:'chain',n:'연쇄 번개',t:'번개가 8번 튄다',c:'#ffd84a',lvReq:5,cost:2500,cd:12,m:3.2},
  {id:'inferno',n:'화염 폭발',t:'크게 터지고 불탄다',c:'#ff7a3c',lvReq:9,cost:12000,cd:15,m:4.2},
  {id:'hole',n:'블랙홀',t:'적을 모아 부순다',c:'#c07bff',lvReq:14,cost:60000,cd:19,m:5},
  {id:'comet',n:'대운석',t:'거대 운석 5개',c:'#ff5a4d',lvReq:20,cost:400000,cd:25,m:9},
],[
  {id:'turret',n:'포탑 설치',t:'포탑이 10번 쏜다',c:'#ffb52e',lvReq:2,cost:500,cd:9,m:1.6},
  {id:'mine',n:'지뢰 투하',t:'지뢰 3개 폭발',c:'#ff7a3c',lvReq:5,cost:2500,cd:12,m:3.2},
  {id:'emp',n:'전자기 충격',t:'모두 멈추게 한다',c:'#7ff5d6',lvReq:9,cost:12000,cd:15,m:4.2},
  {id:'swarm',n:'드론 편대',t:'레이저 20발',c:'#59c8ff',lvReq:14,cost:60000,cd:19,m:5},
  {id:'mech',n:'거대 로봇',t:'로봇이 4번 내려친다',c:'#ff5a7d',lvReq:20,cost:400000,cd:25,m:9},
]]);
let HERO=HEROSETS[0];const setHero=i=>{HERO=HEROSETS[i]||HEROSETS[0]};
const GROW=deepFreeze({xp:l=>Math.round(50*l**1.45),perLv:1.02,heroUp:.09,cdMax:40,merc:.8*.5*1.3});
// 유물: 같은 유물을 2, 4, 8, 16…개 모아야 다음 레벨. k=효과 종류, v=레벨당 수치
const RELICS=deepFreeze([
  {id:'r_stone',n:'낡은 숫돌',g:0,k:'atk',v:.05,t:'공격력'},{id:'r_fruit',n:'생명 열매',g:0,k:'hp',v:.06,t:'체력'},{id:'r_coin',n:'행운 동전',g:0,k:'gold',v:.08,t:'골드 획득'},{id:'r_book',n:'훈련 교본',g:0,k:'xp',v:.08,t:'경험치'},{id:'r_wing',n:'바람 깃털',g:0,k:'spd',v:.03,t:'공격 속도'},
  {id:'r_eye',n:'매의 눈',g:1,k:'crit',v:.02,t:'치명타 확률'},{id:'r_horn',n:'사냥 뿔피리',g:1,k:'merc',v:.12,t:'용병 피해'},{id:'r_glass',n:'마법 모래시계',g:1,k:'hero',v:.12,t:'스킬 피해'},{id:'r_iron',n:'강철 심장',g:1,k:'def',v:.02,t:'받는 피해 감소'},
  {id:'r_fist',n:'거인의 주먹',g:2,k:'boss',v:.15,t:'보스 피해'},{id:'r_phx',n:'불사조 깃',g:2,k:'revive',v:.15,t:'한 번 부활 · 체력'},{id:'r_crown',n:'폭군의 왕관',g:2,k:'atk',v:.15,t:'공격력'},
]);
const RELIC=deepFreeze({g:[{n:'희귀',c:'#4fa8ff',p:.75},{n:'영웅',c:'#c07bff',p:.21},{n:'전설',c:'#ffb52e',p:.04}],max:50,need:l=>l<=5?2**l:32*(l-4),gem1:30,gem10:270,cash:{id:'key_10',won:4900,key:20},drop:.25});
// 프로필 그림: 보석으로 구매(기본 투구와 내 사진은 무료)
const AVATARS=deepFreeze([{k:'helm',n:'내 캐릭터',gem:0},{k:'av_cat',n:'고양이',gem:50},{k:'av_rabbit',n:'토끼',gem:50},{k:'av_chick',n:'병아리',gem:80},{k:'av_bear',n:'곰',gem:80},{k:'av_frog',n:'개구리',gem:120},{k:'av_panda',n:'판다',gem:150},{k:'av_fox',n:'여우',gem:200},{k:'av_dragon',n:'아기용',gem:400}]);
// 룰렛: p는 확률(%), n은 배수 또는 개수
const SPIN=deepFreeze({min:30,ad:5,s:[{k:'gold',n:1,p:26},{k:'none',n:0,p:16},{k:'gem',n:10,p:13},{k:'gold',n:2,p:19},{k:'key',n:1,p:11},{k:'gold',n:3,p:8},{k:'gem',n:30,p:5},{k:'key',n:3,p:2}]});
// 세금: 룰렛 보상에서 떼어 자정에 랭커에게 나눈다
const TAX=deepFreeze({rate:.1,share:[30,20,14,10,8,6,4,3,3,2],kind:{stage:'gold',boss:'gem',pvp:'key'},name:{stage:'스테이지',boss:'보스전',pvp:'PvP'},pool:{gold:1500,gem:300,key:30}});
const PVP=deepFreeze({foes:10,gem:10,revenge:1.5,revGem:15,log:10,defHour:4});
// 광고 보상 하루 한도: 광고 제거를 사도 똑같이 적용된다
const ADMAX=deepFreeze({duel:5,raid:3,ally:3});
const GUILD=deepFreeze({max:10,lv:10,gold:50000,gem:200,leave:{gold:.2,gem:.1},novote:.05,voteH:24,extra:[50,100,150],allBonus:1.1,
  title:['','최대주주','2대주주','3대주주'],pay:[0,.12,.07,.04],
  bots:[['한강물산',13000],['여의도연합',9500],['칼퇴기사단',6800],['점심은제육',4600],['복사기수호대',3000],['야근특공대',1800]]});
const FRIEND=deepFreeze({max:10,rewards:5,gold:20,gem:1});
const MAILCFG=deepFreeze({text:100,keep:30,inbox:40,day:10,cap:{gold:1e15,gem:5000,key:200}});
const RAID=deepFreeze({sec:30,day:3,ref:95,gem:5});
const RANK=deepFreeze({bots:30,gem:[200,150,120,80,80,50,50,50,50,50]});
// 패키지: gold는 '지금 챕터 한 판 승리 골드'의 몇 판어치인지
const PACKS=deepFreeze([
  {id:'starter',n:'신입 사원 패키지',t:'+ 보석 1,000 · 열쇠 30',won:9900,gem:1000,key:30,gold:100,once:true,ic:'chest',tag:'1회 한정'},
  {id:'pass',n:'출근 패스 30일',t:'바로 보석 300 · 30일 동안 매일 보석 100 + 골드',won:4900,gem:300,days:30,dGem:100,dGold:15,ic:'mail',tag:'가성비 최고'},
  {id:'speed3',n:'3배속 이용권',t:'전투를 3배 빠르게 (영구)',won:7900,speed:3,once:true,ic:'fast'},
  {id:'gold_s',n:'골드 주머니',t:'지금 챕터 50판어치 골드 · 하루 1번',won:2900,gold:50,ic:'gold',lim:'d'},
  {id:'gold_l',n:'골드 금고',t:'지금 챕터 200판어치 골드 · 주 1번',won:9900,gold:200,ic:'gold',tag:'+15%',lim:'w'},
]);
// 출석: 28일 한 바퀴, 주차마다 보상이 커진다. 놓친 날이 있어도 이어서 받는다
const ATT=deepFreeze({week:[{k:'gold',n:3},{k:'gem',n:20},{k:'key',n:1},{k:'gold',n:5},{k:'gem',n:30},{k:'key',n:2},{k:'big',n:1}],mul:[1,1.5,2,3],big:{gem:50,key:3,gold:10}});
const SHOP=deepFreeze({noAds:{id:'no_ads',won:5900},gems:[{id:'gem_1',won:1200,gem:80},{id:'gem_2',won:5900,gem:450,plus:14},{id:'gem_3',won:12000,gem:1000,plus:25},{id:'gem_4',won:30000,gem:2800,plus:40},{id:'gem_5',won:59000,gem:6500,plus:65}],adSec:5,duelMax:5});
const LAYER=Object.freeze({PLAYER:0,ENEMY:1,BULLET:2,ITEM:3,GROUND:4});
const MATRIX=(()=>{const m=Array.from({length:5},()=>Array(5).fill(false));
  [['BULLET','ENEMY'],['BULLET','PLAYER'],['PLAYER','ENEMY'],['ITEM','PLAYER'],['ITEM','GROUND']].forEach(([a,b])=>{m[LAYER[a]][LAYER[b]]=m[LAYER[b]][LAYER[a]]=true});
  return m})();
const canHit=(a,b)=>MATRIX[a][b];

// 적: move=walk|fly, range는 사거리, shot은 탄 색
const KINDS=deepFreeze({
  slime:{hp:1,atk:1,spd:70,itv:1.5,h:40},  slimeP:{spr:'slimeP',hp:1.1,atk:1,spd:70,itv:1.5,h:40}, slimeF:{hp:1.1,atk:1.15,spd:80,itv:1.4,h:40},
  shroom:{hp:1.2,atk:.8,spd:50,itv:2,h:52,range:200,shot:'#f7e08a'}, bat:{hp:.7,atk:.85,spd:120,itv:1.2,h:36,fly:58}, batI:{hp:.8,atk:.9,spd:120,itv:1.2,h:36,fly:58},
  cactus:{hp:1.4,atk:.9,spd:45,itv:2,h:58,range:190,shot:'#6fbf5a'}, beetle:{hp:1.3,atk:1,spd:75,itv:1.6,h:38}, skull:{hp:1.1,atk:1.15,spd:65,itv:1.5,h:56},
  ghost:{hp:.9,atk:.9,spd:60,itv:1.9,h:50,fly:22,range:210,shot:'#a9c8ff'}, snowman:{hp:1.4,atk:.9,spd:45,itv:2,h:60,range:200,shot:'#ffffff'}, imp:{hp:1.1,atk:1.1,spd:90,itv:1.3,h:48},
  stump:{hp:1,atk:1,spd:45,itv:2,h:70}, golem:{hp:1,atk:1,spd:40,itv:2.1,h:70}, toad:{hp:1,atk:1,spd:55,itv:1.9,h:56}, golemI:{hp:1,atk:1,spd:40,itv:2.1,h:70}, warlord:{hp:1,atk:1,spd:50,itv:1.7,h:74},
  company:{hp:1,atk:1,spd:0,itv:2.2,h:118,still:true},
  rival:{hp:1,atk:1,spd:90,itv:1.1,h:72},
});
const BIOMES=deepFreeze([
  // 회사 층: sky=벽 위아래, hill=[창 유리(서버실은 케이블), 바깥 건물], ground=바닥 윗줄, soil=바닥, soil2=타일 줄, edge=걸레받이·창틀
  {n:'로비',sky:['#f6eddc','#e9d9bd'],hill:['#bfe3f7','#8fb3cc'],ground:'#d8c7a8',soil:'#c9b79a',soil2:'#b8a585',edge:'#8a6a4a',prop:'lobby',mobs:['slime','shroom','bat'],boss:'stump'},
  {n:'회의실',sky:['#e8f0f6','#cfdbe6'],hill:['#c9e8fa','#7f9bb5'],ground:'#8a9ab4',soil:'#6f7f9a',soil2:'#62728c',edge:'#4a566b',prop:'meeting',mobs:['beetle','cactus','skull'],boss:'golem'},
  {n:'서버실',sky:['#2b3445','#1d2433'],hill:['#2ee6c4','#263044'],ground:'#4f5a70',soil:'#3b4456',soil2:'#2f3746',edge:'#2ee6c4',prop:'server',mobs:['slimeP','skull','ghost'],boss:'toad'},
  {n:'야근 사무실',sky:['#2e2a4a','#463d60'],hill:['#1d2a4a','#141b33'],ground:'#6c6288',soil:'#5a5072',soil2:'#4c4363',edge:'#2b2238',prop:'night',mobs:['snowman','batI','ghost'],boss:'golemI'},
  {n:'임원층',sky:['#5b2c35','#7a3a3f'],hill:['#f6c17a','#8a3f3a'],ground:'#94684a',soil:'#7a5236',soil2:'#664330',edge:'#d8a24a',prop:'exec',mobs:['slimeF','imp','skull'],boss:'warlord'},
]);
// 스킬 정의: kind=active(cd) | passive. v(n)은 카드에 보이는 핵심 수치
const SKILLS=deepFreeze({
  wave:{n:'검기',c:'#59c8ff',cd:2.4,t:'앞으로 뻗는 관통 참격'},
  bolt:{n:'번개',c:'#ffd84a',cd:2.7,t:'무작위 적에게 낙뢰'},
  fire:{n:'화염구',c:'#ff7a3c',cd:3,t:'폭발하고 불태운다'},
  knife:{n:'단검',c:'#b9c4d6',cd:1.8,t:'적을 쫓는 단검'},
  axe:{n:'부메랑 도끼',c:'#e08b4e',cd:2.9,t:'갔다가 돌아오며 벤다'},
  ice:{n:'얼음창',c:'#8fe6ff',cd:3.4,t:'꿰뚫고 얼린다'},
  meteor:{n:'운석',c:'#ff5a4d',cd:6.5,t:'모든 적에게 떨어진다'},
  poison:{n:'독안개',c:'#8ed04a',cd:4.2,t:'모든 적을 중독'},
  atk:{n:'맹공',c:'#ff6b5e',p:1,t:'공격력 +20%'},
  spd:{n:'신속',c:'#4fd8b4',p:1,t:'공격 속도 +15%'},
  crit:{n:'급소',c:'#ffd84a',p:1,t:'치명타 +10%'},
  cdm:{n:'강타',c:'#ff9d3c',p:1,t:'치명타 피해 +45%'},
  vamp:{n:'흡혈',c:'#e0476f',p:1,t:'준 피해의 2% 회복'},
  guard:{n:'철벽',c:'#8aa0c8',p:1,t:'받는 피해 -10%'},
  thorn:{n:'가시',c:'#79b352',p:1,t:'맞으면 되돌려준다'},
  regen:{n:'재생',c:'#7ddc6a',p:1,t:'매초 체력 회복'},
  combo:{n:'연격',c:'#c07bff',p:1,t:'두 번 벨 확률 +18%'},
  vigor:{n:'활력',c:'#ff7f9c',p:1,t:'최대 체력 +20%'},
});
const SYN=deepFreeze([
  {a:'fire',b:'poison',n:'연쇄 폭발',t:'쓰러진 적이 폭발'},
  {a:'bolt',b:'ice',n:'초전도',t:'언 적에게 낙뢰 2배'},
  {a:'knife',b:'crit',n:'칼날비',t:'단검 수 2배'},
  {a:'wave',b:'spd',n:'쌍검기',t:'검기가 두 번'},
  {a:'thorn',b:'guard',n:'거울 갑옷',t:'반사 피해 3배'},
  {a:'vamp',b:'combo',n:'피의 광란',t:'흡혈 2배'},
  {a:'meteor',b:'atk',n:'대재앙',t:'운석 피해 +80%'},
  {a:'axe',b:'cdm',n:'처형자',t:'도끼는 항상 치명타'},
]);
const SKILL_MAX=5;
// ───────── 방치 · 미션 · 도감 · 튜토리얼 설정 ─────────
// 방치 보상: 자리 비운 시간(분) → 시간당 골드(한 판 골드 배수), 2시간마다 장비 1개
const IDLE=deepFreeze({min:5,cap:8,capPass:12,goldH:1.5,rollH:2,ad:3});
// 미션: r의 gold는 '한 판 골드' 배수
const QUEST=deepFreeze({
  d:[{id:'run',n:'전투 출근',goal:3,r:{gold:1}},{id:'kill',n:'몬스터 처치',goal:100,r:{gold:1}},{id:'merge',n:'장비 합성',goal:3,r:{gem:10}},{id:'up',n:'강화·단련',goal:10,r:{gold:1.5}},{id:'pvp',n:'PvP 도전',goal:2,r:{key:1}},{id:'spin',n:'룰렛 돌리기',goal:1,r:{gem:10}}],
  dAll:{gem:30},
  w:[{id:'run',n:'전투 출근',goal:20,r:{gem:50}},{id:'kill',n:'몬스터 처치',goal:1500,r:{key:3}},{id:'win',n:'전투 승리',goal:10,r:{gem:40}},{id:'boss',n:'보스전 도전',goal:3,r:{gem:50}},{id:'att',n:'출석 체크',goal:5,r:{gem:60}},{id:'guild',n:'길드전 참여',goal:2,r:{key:2}}],
  wAll:{gem:100,key:5},
});
// 도감: 칸 하나 등록마다 공격·체력 +bonus
const COL=deepFreeze({bonus:.003,
  mobs:[['slime','서류 더미'],['shroom','화분'],['bat','포스트잇'],['beetle','스테이플러'],['cactus','프로젝터'],['skull','좀비 사원'],['slimeP','버그'],['ghost','404 유령'],['snowman','정수기'],['batI','파란 포스트잇'],['slimeF','불타는 서류'],['imp','성난 커피']],
  bosses:[['stump','폭주 복합기'],['golem','서류장 골렘'],['toad','과열 서버'],['golemI','커피머신 골렘'],['warlord','전무님']],
  gem:{mob:5,boss:20,gear:[3,5,10,20,40,80],relic:[10,25,50]},
});
const TUT_GEM=50;
// 직급: [이 레벨부터, 직급]. 승진하면 보석 = JOB_GEM × 직급 순서
// 대리까지는 1시간 안팎, 그 뒤로는 점점 길어져 회장은 약 260시간(100장 무렵)의 끝판왕 목표 — 밸런스 모델(1판=1분) 기준
const JOBS=deepFreeze([[1,'파견직'],[3,'계약직'],[5,'인턴'],[8,'사원'],[12,'주임'],[16,'계장'],[20,'대리'],[45,'과장'],[75,'차장'],[105,'부장'],[145,'이사'],[180,'상무'],[230,'전무'],[285,'부사장'],[345,'사장'],[400,'부회장'],[460,'회장']]);
const JOB_GEM=30;
// 요일 던전: 요일마다 다른 보상. 주말은 다섯 개 다 열림. 하루 6판 + 광고 2판(한 판 약 2~3분 → 하루 20~30분 숙제)
const DUN=deepFreeze({waves:10,free:6,ad:2,
  list:[{k:'gold',n:'월요병 던전',d:1,ic:'gold',t:'골드를 잔뜩'},{k:'gear',n:'화요 회의실',d:2,ic:'chest',t:'장비 상자'},{k:'key',n:'수요 야근',d:3,ic:'key',t:'유물 열쇠'},{k:'xp',n:'목요 회식',d:4,ic:'cup',t:'경험치 듬뿍'},{k:'gem',n:'불금 던전',d:5,ic:'gem',t:'보석'}]});
// 업적: [목표들], 단계마다 보석, title=마지막 단계에서 받는 칭호(있으면)
const ACH=deepFreeze([
  {id:'kill',n:'몬스터 처치',goal:[100,1000,10000,100000],gem:[10,30,80,200],title:['', '', '야근 전사','사무실 해결사']},
  {id:'run',n:'전투 출근',goal:[10,100,500,2000],gem:[10,30,80,200],title:['','개근상','프로 출근러','출근의 신']},
  {id:'win',n:'전투 승리',goal:[10,100,500],gem:[10,40,120],title:['','','상승 기류']},
  {id:'stage',n:'층 정복',goal:[5,10,30,60],gem:[20,50,120,300],title:['','10층 정복','고층 직원','꼭대기 층']},
  {id:'job',n:'승진',goal:[3,7,10,16],gem:[30,80,150,500],title:['','중간관리자','별을 단 사람','회장님']},
  {id:'merge',n:'장비 합성',goal:[10,100,500],gem:[10,40,120],title:['','','합성 장인']},
  {id:'up',n:'강화·단련',goal:[50,500,3000],gem:[10,40,120],title:['','','자기계발왕']},
  {id:'pvp',n:'PvP 도전',goal:[10,100,500],gem:[10,40,120],title:['','','사내 결투왕']},
  {id:'boss',n:'보스전 도전',goal:[5,30,100],gem:[10,40,120],title:['','','보스 사냥꾼']},
  {id:'dun',n:'요일 던전',goal:[10,50,200],gem:[10,40,120],title:['','요일 던전 단골','던전 마스터']},
  {id:'att',n:'출석',goal:[7,28,100],gem:[20,60,200],title:['','한 달 개근','성실의 아이콘']},
  {id:'col',n:'도감 등록',goal:[10,30,65],gem:[20,60,200],title:['','','도감 마스터']},
]);
// 펫: 하늘을 날며 따라다닌다. 슬롯 1개(12층 해금) → 2개(25층). 레벨은 내 레벨까지, 골드로 강화
// 편의 펫(부엉이·드론)은 능력이 약하고, 전투 펫은 강하다 → '방치 편의 vs 전투력'을 고르게 한다
// 최대 Lv100 기준: 비행기 팀 피해 +33% · 고양이 치명 +25%(피해 약 +15%) > 부엉이 공격 +12% · 드론 체력 +12% (편의 대가)
const PET=deepFreeze({slot2:25,unlock:12,costUp:1.2,max:100,
  list:[
    {id:'owl',n:'알림 부엉이',k:'편의',t:'연격 스킬을 대신 눌러 줘요',gem:300,gold:3000,st:'atk',v:.02,up:.001,c:'#c98a4a'},
    {id:'drone',n:'비서 드론',k:'편의',t:'선택지를 대신 골라 줘요 (자동 재출근은 켜야 해요)',gem:300,gold:3000,st:'hp',v:.02,up:.001,c:'#8fa3b8'},
    {id:'plane',n:'종이비행기',k:'공격',t:'우리 팀 피해의 일부만큼 종이비행기를 날려요',gem:600,gold:8000,st:'plane',v:.08,up:.0025,c:'#59c8ff'},
    {id:'pig',n:'돼지 저금통',k:'재화',t:'전투 골드가 늘어나요',gem:600,gold:8000,st:'gold',v:.1,up:.006,c:'#ff9db5'},
    {id:'fairy',n:'커피 요정',k:'회복',t:'주기적으로 체력을 회복해요',gem:800,gold:12000,st:'heal',v:.01,up:.0003,c:'#b5794a'},
    {id:'cat',n:'행운 고양이',k:'치명',t:'치명타 확률이 올라요',gem:800,gold:12000,st:'crit',v:.05,up:.002,c:'#ffd84a'},
  ]});
// 기능 해금: 층(최고 도달 층) 기준. 홈 화면 버튼은 해금 전엔 자물쇠로 보인다
const UNLOCK=deepFreeze({
  mission:{st:2,n:'미션'},spin:{st:2,n:'룰렛'},rank:{st:3,n:'랭킹'},col:{st:3,n:'도감'},ach:{st:4,n:'업적'},
  boss:{st:5,n:'보스전'},relic:{st:5,n:'유물'},dun:{st:6,n:'요일 던전'},friend:{st:6,n:'친구'},pvp:{st:8,n:'PvP'},
  guild:{st:10,n:'길드전'},pet:{st:12,n:'펫'},coll:{st:15,n:'컬렉션'},market:{st:20,n:'거래소'},
});
// 컬렉션: 골드로 산다. 단계마다 살 수 있는 층(at)과 가격(그 층 전투 약 40판어치 골드)이 있다
// 한 개마다 능력 보너스, 한 종류 5개를 다 모으면 세트 보너스, 20개 전부 모으면 '성공한 직장인' 보너스
const COLL=deepFreeze({at:[3,10,20,35,55],runs:40,set:.1,all:.1,col:['#9aa6bb','#59c8ff','#c9a8ff','#ffcf5a','#ff5a7d'],
  list:[
    {id:'watch',n:'시계',st:'atk',v:.03,t:'공격',items:['전자시계','메탈 시계','다이버 시계','명품 시계','투르비용']},
    {id:'suit',n:'옷',st:'hp',v:.04,t:'체력',items:['기성 정장','브랜드 정장','맞춤 정장','명품 코트','오트쿠튀르']},
    {id:'car',n:'자동차',st:'gold',v:.04,t:'골드',items:['경차','중형 세단','수입 세단','스포츠카','슈퍼카']},
    {id:'house',n:'집',st:'xp',v:.05,t:'경험치·방치 보상',items:['원룸','오피스텔','아파트','펜트하우스','대저택']},
  ]});
// 거래소: 영웅·전설·신화 장비를 보석으로 사고판다(골드는 층마다 단위가 너무 달라서 보석으로 통일)
// 최소가 = 상자로 같은 장비를 만들 때 드는 보석의 약 1/10 (전투 드롭으로도 얻으니 낮게), 최대가 = 최소가의 20배(현금 거래 악용 방지)
const MKT=deepFreeze({grades:[3,4,5],floor:{3:30,4:100,5:300},maxMul:20,tax:.1,step:.05,maxList:5,hours:[1,6,24],buyHours:24,unlock:20});

// 권장 전투력: 20층까지는 기존 공식, 그 뒤는 밸런스 모델의 '그 층을 깨는 보통 유저'가 화면에 보이는 전투력 표(admin/balance.json과 같은 모의 플레이)
// 60층 전은 몇 층 앞 기준(실제 전투가 더 빡빡해서), 0.7배. 160층 뒤는 마지막 20층 추세로 늘린다
const REC_PW=[1070.0,3340.0,5550.0,8240.0,12600.0,24800.0,39800.0,81200.0,229000.0,263000.0,644000.0,2010000.0,2530000.0,5810000.0,10800000.0,19900000.0,42600000.0,76600000.0,139000000.0,272000000.0,543000000.0,1030000000.0,1800000000.0,3540000000.0,7100000000.0,14000000000.0,27100000000.0,50800000000.0,105000000000.0,224000000000.0,429000000000.0,7420000000000.0,7760000000000.0,9950000000000.0,15900000000000.0,20000000000000.0,40500000000000.0,84000000000000.0,158000000000000.0,467000000000000.0,732000000000000.0,1380000000000000.0,3140000000000000.0,6060000000000000.0,1.27e+16,2.52e+16,6.14e+16,1.3e+17,2.47e+17,5.42e+17,1.18e+18,2.37e+18,4.58e+18,9.29e+18,2.09e+19,4.05e+19,8.67e+19,1.7e+20,4.13e+20,9.64e+20,1.63e+21,3.68e+21,7.57e+21,1.52e+22,3.17e+22,7.57e+22,1.27e+24,2.56e+24,4.41e+24,6.22e+24,7.7e+24,1.64e+25,7.18e+25,7.18e+25,1.61e+26,3.36e+26,6.6e+26,1.46e+27,3.16e+27,6.45e+27,1.37e+28,2.8e+28,6.26e+28,1.25e+29,2.72e+29,6.21e+29,3.75e+30,6.7e+30,9.33e+30,1.32e+31,2.4e+31,5.61e+31,1.1e+32,2.49e+32,5.19e+32,1.06e+33,2.21e+33,8.07e+33,1.34e+34,2.17e+34,4.7e+34,9.61e+34,1.96e+35,4.51e+35,2.12e+36,2.47e+36,4.09e+36,8.87e+36,1.89e+37,4.09e+37,1.43e+38,1.85e+38,4.39e+38,9.15e+38,1.87e+39,6.73e+39,8.81e+39,1.77e+40,3.95e+40,1.17e+41,1.75e+41,3.73e+41,7.47e+41,2.62e+42,3.5e+42,1.26e+43,1.64e+43,3.56e+43,1.33e+44,2.29e+44,3.57e+44,7.16e+44,2.83e+45,3.37e+45,7.03e+45,1.49e+46,3.56e+46,7e+46,2.51e+47,3.17e+47,6.74e+47,1.68e+48,4.02e+48,6.25e+48,1.36e+49,2.98e+49,6.35e+49,1.35e+50,2.87e+50,1.13e+51,1.43e+51,3.04e+51,1.03e+52,1.3e+52,4.07e+52,7.44e+52,1.41e+53,2.75e+53,6.19e+53,1.2e+54];
const recOf=c=>{c=Math.max(0,Math.floor(c));if(c<=20)return 320*2.08**c;const n=REC_PW.length,s=c<60?Math.round(3*(1-c/60)):0,i=c+s;
  if(i<n)return REC_PW[i]*.7;const g=(REC_PW[n-1]/REC_PW[n-21])**(1/20);return REC_PW[n-1]*g**(i-n+1)*.7};
