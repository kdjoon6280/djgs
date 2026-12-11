// ───────── 2. 그림: 스프라이트를 런타임 아틀라스로 굽는다 (게임용 / UI용 분리) ─────────
const INK='#1f1a2e';
const el=(x,y,rx,ry=rx)=>{const p=new Path2D;p.ellipse(x,y,rx,ry,0,0,7);return p};
const rr=(x,y,w,h,r)=>{const p=new Path2D;p.roundRect(x,y,w,h,r);return p};
const pa=s=>new Path2D(s);
// 면+그늘+외곽선 한 벌
function ob(c,p,fill,shade,lw=3.4,dx=-4,dy=-5){
  c.save();c.clip(p);c.fillStyle=shade||fill;c.fillRect(-300,-300,600,600);
  if(shade){c.translate(dx,dy);c.fillStyle=fill;c.fill(p)}c.restore();
  if(lw){c.lineWidth=lw;c.lineJoin=c.lineCap='round';c.strokeStyle=INK;c.stroke(p)}
}
const f=(c,p,col)=>{c.fillStyle=col;c.fill(p)};
const st=(c,p,col=INK,w=3)=>{c.lineWidth=w;c.lineCap=c.lineJoin='round';c.strokeStyle=col;c.stroke(p)};
function eyes(c,x,y,gap,r,look=-1){for(const k of[-1,1]){ob(c,el(x+k*gap,y,r,r*1.15),'#fff',null,2.4);f(c,el(x+k*gap+look*r*.35,y+r*.1,r*.5,r*.62),INK)}}
function brow(c,x,y,gap){st(c,pa(`M${x-gap-6} ${y-3}L${x-2} ${y+3}M${x+gap+6} ${y-3}L${x+2} ${y+3}`),INK,3.4)}

function helm(c,col,dk,eye,plume){
  ob(c,pa('M-5 -70Q-16 -84 -8 -94Q2 -90 4 -84Q10 -92 16 -88Q15 -76 6 -70Z'),plume,'#0003');
  ob(c,pa('M-26 -38Q-29 -72 0 -74Q29 -72 26 -38Q0 -28 -26 -38Z'),col,dk);
  f(c,pa('M-19 -46Q-20 -62 -10 -67Q-15 -58 -14 -45Z'),'#ffffff40');
  ob(c,rr(-5,-59,30,15,7),'#15111f',null,2.6);
  f(c,el(6,-51.5,3.1,4.8),eye);f(c,el(17,-51.5,3.1,4.8),eye);
}
function knightBody(c,a,b,eye,red,redD){
  ob(c,pa('M-19 -7Q-24 -34 0 -38Q24 -34 19 -7Q0 -1 -19 -7Z'),a,b);
  ob(c,pa('M-20 -17Q0 -10 20 -17L19 -10Q0 -3 -19.5 -10Z'),'#8a5a3a','#6d442a',2.4);ob(c,rr(1,-15.5,9,8,2),'#ffcf5a',null,2.2);
  helm(c,a,b,eye,red);
  ob(c,pa('M-23 -36Q0 -25 23 -36Q27 -29 21 -26Q0 -18 -21 -26Q-27 -29 -23 -36Z'),red,redD,3);
}
function sword(c,blade,dk,guard){
  ob(c,pa('M-5 -8L-6 -44L0 -54L6 -44L5 -8Z'),blade,dk,3,-4,0);st(c,pa('M-.5 -14V-42'),'#ffffff90',1.6);
  ob(c,rr(-12,-11,24,6.5,3),guard,null,2.8);ob(c,rr(-3,-6,6,13,3),'#6d442a',null,2.6);
}
function slime(c,a,b,x){
  ob(c,pa('M-27 -2Q-32 -22 -14 -34Q-4 -44 2 -38Q26 -32 27 -2Q0 4 -27 -2Z'),a,b);f(c,el(9,-27,5,3.4),'#ffffff80');
  eyes(c,-8,-19,8,5.5);st(c,pa('M-13 -8Q-8 -4 -3 -8'));if(x)x(c);
}
function golem(c,a,b,eye){
  ob(c,rr(-24,-9,18,10,4),b,null);ob(c,rr(6,-9,18,10,4),b,null);
  ob(c,pa('M-30 -12L-34 -44L-20 -66L16 -68L33 -46L30 -12Q0 -4 -30 -12Z'),a,b);
  st(c,pa('M14 -60L8 -48L16 -40M-24 -20L-14 -24'),b,3);
  ob(c,rr(-25,-50,36,14,6),INK,null,1);f(c,el(-16,-43,4,4.5),eye);f(c,el(0,-43,4,4.5),eye);
  ob(c,el(-36,-22,11,13),a,b);ob(c,el(35,-22,11,13),a,b);
}
// 총무팀 직원: 사원증을 목에 건다
function badge(c){st(c,pa('M-10 -27L3 -15L13 -27'),'#4f9be8',2.4);ob(c,rr(-1,-17,9,11,2),'#fff',null,2);f(c,rr(1,-14,5,4,1),'#4f9be8')}
function staffBody(c,a,b,neck,neckD){ob(c,pa('M-19 -7Q-24 -34 0 -38Q24 -34 19 -7Q0 -1 -19 -7Z'),a,b);badge(c);return()=>{ob(c,pa('M-21 -37Q0 -27 21 -37Q25 -31 20 -28Q0 -20 -20 -28Q-25 -31 -21 -37Z'),neck,neckD,3)}}
const skinHead=c=>ob(c,pa('M-25 -40Q-28 -73 0 -75Q28 -73 25 -40Q0 -27 -25 -40Z'),'#ffdfc4','#f2c09c');
function softEyes(c,lash){for(const x of[5,18]){f(c,el(x,-49,3.3,5),INK);f(c,el(x+1.2,-51.4,1.4),'#fff')}f(c,el(0,-41.5,4,2.4),'#ff9d95a0');f(c,el(21,-42,3.4,2.2),'#ff9d95a0');st(c,pa('M9 -41Q12 -38.5 15 -41'),INK,2);if(lash)st(c,pa('M2 -54L-1 -56M15 -54.5L13 -57'),INK,2)}
function daeri(c){
  ob(c,pa('M-16 -62Q-46 -70 -44 -38Q-42 -22 -33 -20Q-36 -38 -14 -46Z'),'#9a5638','#743c25');
  const neck=staffBody(c,'#4fb59f','#37897a','#ff8a7a','#d9635a');
  skinHead(c);softEyes(c,true);
  ob(c,pa('M-27 -40Q-32 -78 0 -79Q31 -78 27 -51Q22 -61 13 -65Q2 -57 -13 -55Q-17 -50 -18 -38Q-23 -36 -27 -40Z'),'#9a5638','#743c25');
  f(c,pa('M-16 -62Q-12 -71 -2 -73Q-9 -67 -10 -60Z'),'#ffffff40');
  ob(c,pa('M-20 -63L-33 -72L-31 -56ZM-20 -63L-10 -75L-9 -59Z'),'#ff5a7d','#d93a60',3);ob(c,el(-20,-64,4),'#ff5a7d',null,2.4);
  neck();
}
function jujim(c){
  const neck=staffBody(c,'#7a5bd0','#5a3fab','#ffcf5a','#d9a23a');
  skinHead(c);softEyes(c,false);
  ob(c,pa('M-27 -42Q-30 -64 -20 -68L24 -68Q29 -60 26 -54Q20 -62 12 -58Q4 -63 -6 -56Q-16 -58 -18 -40Q-23 -38 -27 -42Z'),'#3a3346','#282233');
  for(const x of[5,18.5])st(c,el(x,-48.5,7),'#2b2238',2.4);
  ob(c,pa('M-21 -68Q-16 -92 -30 -108Q6 -106 21 -68Q0 -60 -21 -68Z'),'#4a3aa0','#33277a');
  ob(c,el(0,-67,36,7.5),'#5a48b8','#3f3190');
  ob(c,pa('M2 -90L5 -84L11 -83L6.500 -79L8 -73L2 -76L-4 -73L-2.500 -79L-7 -83L-1 -84Z'),'#ffd84a',null,2);
  neck();
}
function park(c){
  const neck=staffBody(c,'#ff9d3c','#d97826','#4f9be8','#3577c0');
  st(c,pa('M-17 -13Q0 -6 17 -13'),'#fff3b0',3);
  skinHead(c);softEyes(c,false);
  st(c,pa('M8 -55L2 -57M14 -55.500L21 -57'),INK,2.4);
  ob(c,pa('M-26 -44Q-28 -56 -22 -58L-16 -56Q-16 -46 -19 -40Q-24 -40 -26 -44Z'),'#5a3a2a','#432a1e');
  ob(c,pa('M-27 -56Q-28 -85 0 -86Q27 -85 27 -56Z'),'#ffd84a','#e0a021');
  ob(c,rr(-8,-89,13,32,6),'#ffe68a','#e8bb3a',3);
  ob(c,rr(-30,-60,66,8,4),'#ffd84a','#e0a021',3);
  ob(c,rr(6,-70,17,8,3),'#8fe6ff','#4fb4ea',2.6);
  neck();
}
const wrench=(c,col)=>{c.translate(0,-9);ob(c,rr(-4,-34,8,42,3),col,'#0003',2.8);ob(c,pa('M-5 -32Q-14 -38 -11 -52L-4 -46V-40H4V-46L11 -52Q14 -38 5 -32Z'),col,'#0003',2.8)};
function drone(c,eye='#7ff5d6'){c.translate(0,-12);st(c,pa('M-13 -6L-18 -11M13 -6L18 -11'),INK,4);f(c,el(-18,-13,9,2.4),'#c9cfdb');f(c,el(18,-13,9,2.4),'#c9cfdb');ob(c,rr(-13,-9,26,17,8),'#6f7a92','#545d73',2.8);f(c,el(5,-1,4.5),INK);f(c,el(5,-1,2.8),eye)}
// [이름, 반너비, 높이, 그리기] 원점은 발 밑
const GAME_SPRITES=[
 ['knight',40,100,c=>knightBody(c,'#5c5a7a','#423f5d','#7ff5d6','#ff5a4d','#d13c3d')],
 ['rival',40,100,c=>{c.scale(-1,1);knightBody(c,'#b8894f','#8f6536','#ffe27a','#5a7bff','#3d59cf')}],
 ['warlord',44,104,c=>{c.scale(-1,1);ob(c,pa('M-20 -62Q-40 -66 -38 -90Q-28 -78 -14 -74Z'),'#f3e3c0','#cdb588');ob(c,pa('M20 -62Q40 -66 38 -90Q28 -78 14 -74Z'),'#f3e3c0','#cdb588');knightBody(c,'#8c2f3c','#651d2e','#ffd84a','#2b2238','#1b1526')}],
 ['mercA',40,100,c=>knightBody(c,'#b5504a','#8a3636','#ffe9a8','#ffcf5a','#d9a23a')],
 ['mercB',40,100,c=>knightBody(c,'#e8e2d2','#c4baa2','#5fd07a','#8ed04a','#64a533')],
 ['mercR',40,100,c=>knightBody(c,'#4d7fae','#375f88','#fff3b0','#59c8ff','#3a96cf')],
 ['staff',20,78,c=>{c.translate(0,-9);ob(c,rr(-3,-46,6,54,3),'#8a5a3a','#6d442a',2.8);ob(c,el(0,-54,10),'#b9f58a','#6fc04a',2.8);f(c,el(-3,-57,3),'#fff')}],
 ['bow',26,60,c=>{c.translate(-4,-28);st(c,pa('M0 -28Q22 0 0 28'),INK,8);st(c,pa('M0 -28Q22 0 0 28'),'#c98548',3.6);st(c,pa('M0 -27L-7 0L0 27'),'#fff',1.6)}],
 ['b_arrow',20,20,c=>{ob(c,rr(-16,-12,26,4,2),'#8a5a3a',null,2);ob(c,pa('M8 -16L19 -10L8 -4Z'),'#eef3fa',null,2.2);ob(c,pa('M-17 -15L-10 -10L-17 -5L-20 -10Z'),'#59c8ff',null,2)}],
 ['daeri',50,100,daeri],['jujim',44,118,jujim],
 ['handS',10,20,c=>ob(c,el(0,-10,7),'#ffdfc4','#f2c09c',3,-2,-2)],
 ...CFG.grades.flatMap((g,i)=>[['bow'+i,26,60,c=>{c.translate(-4,-28);st(c,pa('M0 -28Q22 0 0 28'),INK,9);st(c,pa('M0 -28Q22 0 0 28'),i?g.c:'#c98548',4.4);st(c,pa('M0 -27L-7 0L0 27'),'#fff',1.6)}],['staff'+i,20,78,c=>{c.translate(0,-9);ob(c,rr(-3,-46,6,54,3),'#8a5a3a','#6d442a',2.8);ob(c,pa('M0 -70L10 -56L0 -42L-10 -56Z'),i?g.c:'#8fe6ff','#0003',2.8);f(c,pa('M-4 -57L0 -63L1 -55Z'),'#ffffffb0')}]]),
 ['b_orb',18,36,c=>{f(c,el(0,-18,16),'#c9a8ff60');ob(c,el(0,-18,11),'#c9a8ff','#8a5be0',2.6);f(c,el(-3,-21,4),'#fff')}],
 ['park',46,96,park],['drone',32,34,c=>drone(c)],['turret',30,52,c=>{st(c,pa('M-14 0L-4 -16M14 0L4 -16'),INK,7);st(c,pa('M-14 0L-4 -16M14 0L4 -16'),'#8a84a3',3.4);ob(c,rr(4,-34,24,9,3),'#545d73',null,2.8);ob(c,rr(-16,-40,28,24,8),'#ffb52e','#e08f1c');f(c,el(2,-29,5),INK);f(c,el(2,-29,3),'#ff5a4d')}],['b_mine',16,32,c=>{ob(c,el(0,-14,11),'#4c4a69','#34324a',2.8);for(const a of[0,1.57,3.14,4.71])f(c,el(Math.cos(a)*12,-14+Math.sin(a)*12,3),INK);f(c,el(0,-14,4),'#ff5a4d')}],
 ['mech',60,120,c=>{ob(c,rr(-30,-22,22,22,6),'#545d73','#3f465a');ob(c,rr(8,-22,22,22,6),'#545d73','#3f465a');ob(c,pa('M-38 -26L-32 -84H32L38 -26Z'),'#ff9d3c','#d97826');ob(c,rr(-24,-112,48,34,10),'#8f9ab3','#6f7a92');ob(c,rr(-8,-104,34,14,6),INK,null,1);f(c,el(4,-97,4,5),'#7ff5d6');f(c,el(17,-97,4,5),'#7ff5d6');ob(c,rr(34,-74,24,44,10),'#8f9ab3','#6f7a92');ob(c,rr(-56,-74,24,44,10),'#8f9ab3','#6f7a92');ob(c,rr(-14,-62,28,18,4),'#fff',null,2.8);f(c,rr(-9,-57,18,3,1),'#4f9be8');f(c,rr(-9,-51,12,3,1),'#4f9be8')}],
 ...CFG.grades.map((g,i)=>['wrench'+i,16,66,c=>wrench(c,g.c)]),
 ['foot',12,14,c=>ob(c,pa('M-9 0Q-10 -9 -1 -9Q10 -9 10 0Z'),'#3a3752','#2a283e',3)],
 ['hand',10,20,c=>ob(c,el(0,-10,7.5),'#6f6d90','#4c4a69',3,-2,-2)],
 ['handR',10,20,c=>ob(c,el(0,-10,7.5),'#c89a5c','#96693a',3,-2,-2)],
 ['handW',10,20,c=>ob(c,el(0,-10,7.5),'#9c3a47','#651d2e',3,-2,-2)],
 ...[['#dfe6f0','#aab4c6','#b9a36a'],['#b7f0c2','#5fb878','#5f8f4a'],['#b4e0ff','#4f9be8','#3f6bd0'],['#e6c8ff','#a866ee','#7a3fd0'],['#fff0b0','#ffae2b','#e0592f'],['#ffd0da','#ff4d6d','#8a1fd0']].map((g,i)=>['sword'+i,16,70,c=>{c.translate(0,-9);sword(c,...g)}]),
 ['slime',36,48,c=>slime(c,'#74d84f','#4caa35')],
 ['slimeP',36,48,c=>slime(c,'#b27be0','#8450bd',c=>{f(c,el(17,-14,4),'#8450bd');f(c,el(12,-7,2.5),'#8450bd')})],
 ['slimeF',36,56,c=>{ob(c,pa('M-12 -32Q-16 -44 -8 -52Q-4 -44 0 -42Q4 -52 10 -54Q10 -42 14 -34Z'),'#ffd84a','#ff9d3c');slime(c,'#ff7a3c','#d94a2b')}],
 ['shroom',38,62,c=>{ob(c,pa('M-15 -2Q-18 -20 -13 -28L13 -28Q18 -20 15 -2Q0 3 -15 -2Z'),'#ffeccb','#e5c795');eyes(c,-4,-13,7,4.5);ob(c,pa('M-33 -26Q-34 -56 0 -58Q34 -56 33 -26Q0 -18 -33 -26Z'),'#ef5350','#bf3440');f(c,el(-14,-42,7,5.5),'#fff');f(c,el(12,-47,6,4.5),'#fff');f(c,el(20,-32,4.5,3.4),'#fff')}],
 ...[['bat','#8a5fb8','#644088'],['batI','#7fb6e8','#4f86c4']].map(([n,a,b])=>[n,44,46,c=>{for(const k of[-1,1]){ob(c,pa(`M${k*12} -24Q${k*24} -42 ${k*40} -36Q${k*36} -26 ${k*38} -14Q${k*30} -20 ${k*26} -12Q${k*20} -18 ${k*12} -12Z`),b,null);ob(c,pa(`M${k*5} -32L${k*13} -44L${k*16} -28Z`),a,b)}ob(c,el(0,-20,17),a,b);eyes(c,-3,-22,7,5);f(c,pa('M-9 -12L-6 -6L-3 -12ZM1 -12L4 -6L7 -12Z'),'#fff')}]),
 ['cactus',36,68,c=>{ob(c,pa('M-12 -24Q-30 -22 -29 -42Q-23 -48 -19 -42Q-20 -33 -12 -34Z'),'#62b855','#43903d');ob(c,pa('M12 -18Q30 -18 29 -40Q23 -46 19 -40Q20 -29 12 -28Z'),'#62b855','#43903d');ob(c,pa('M-16 -2L-16 -44Q-16 -62 0 -62Q16 -62 16 -44L16 -2Q0 3 -16 -2Z'),'#74cc62','#4c9e45');st(c,pa('M6 -56V-48M9 -12V-5M-8 -10V-4'),'#e8ffc9',2);eyes(c,-3,-38,7,5);brow(c,-3,-47,6);ob(c,el(-4,-23,4,4),INK,null,1);ob(c,pa('M2 -62Q4 -70 12 -66Q14 -58 4 -59Z'),'#ff7fa5',null,2.6)}],
 ['beetle',38,44,c=>{st(c,pa('M-14 -4L-20 1M0 -4V1M14 -4L20 1'),INK,5);ob(c,pa('M-18 -4Q-22 -36 6 -37Q32 -36 31 -4Q8 2 -18 -4Z'),'#3fa7a0','#2a7a78');st(c,pa('M8 -36Q14 -20 10 -4'),INK,2.6);f(c,el(20,-27,4,5),'#ffffff55');ob(c,pa('M-34 -6Q-36 -26 -18 -26Q-8 -24 -10 -5Q-22 0 -34 -6Z'),'#54506e','#3a3750');ob(c,pa('M-30 -22Q-42 -30 -34 -42Q-30 -32 -22 -26Z'),'#f3e3c0',null,3);eyes(c,-23,-15,5.5,4.2)}],
 ['skull',34,64,c=>{ob(c,pa('M-14 -3Q-17 -22 0 -24Q17 -22 14 -3Q0 2 -14 -3Z'),'#6a5a7d','#4d405e');st(c,pa('M-8 -14H8M-7 -8H7'),'#efe6d4',3);ob(c,pa('M-25 -36Q-25 -60 0 -60Q25 -60 25 -36Q24 -25 15 -24L14 -17Q0 -13 -14 -17L-15 -24Q-24 -26 -25 -36Z'),'#f5eedd','#d3c6ac');f(c,el(-13,-38,7,8),INK);f(c,el(6,-38,7,8),INK);f(c,el(-14,-37,2.6),'#ff6b5e');f(c,el(5,-37,2.6),'#ff6b5e');f(c,pa('M-4 -28L-1 -24L-7 -24Z'),INK);st(c,pa('M-6 -21V-16M0 -21V-15M6 -21V-16'),INK,2)}],
 ['ghost',34,60,c=>{ob(c,pa('M-24 -6Q-28 -52 0 -54Q28 -52 24 -6Q18 -12 14 -4Q7 -11 2 -3Q-5 -11 -11 -4Q-17 -11 -24 -6Z'),'#e6ecff','#b3c0ea');f(c,el(-12,-33,4.5,6.5),INK);f(c,el(4,-33,4.5,6.5),INK);ob(c,el(-4,-20,5,5.5),INK,null,1);f(c,el(-17,-24,4,2.4),'#ff9db5');f(c,el(10,-24,4,2.4),'#ff9db5')}],
 ['snowman',34,74,c=>{ob(c,el(0,-17,23,18),'#fff','#c9def2');ob(c,el(0,-43,18,17),'#fff','#c9def2');f(c,el(0,-14,2.4),INK);f(c,el(0,-22,2.4),INK);eyes(c,-5,-46,6,4);brow(c,-5,-54,5);ob(c,pa('M-9 -40L-27 -36L-9 -34Z'),'#ff9d3c',null,2.6);ob(c,rr(-13,-71,26,14,3),'#4a4860','#34324a');ob(c,rr(-20,-60,40,6,3),'#4a4860',null);}],
 ['imp',34,62,c=>{ob(c,pa('M14 -14Q32 -16 28 -34L34 -32L26 -42L21 -32L25 -33Q26 -22 14 -22Z'),'#d8434a',null,2.6);ob(c,pa('M-12 -2Q-16 -18 0 -22Q16 -18 12 -2Q0 2 -12 -2Z'),'#e8555a','#b9373f');for(const k of[-1,1])ob(c,pa(`M${k*10} -44Q${k*24} -48 ${k*20} -60Q${k*12} -54 ${k*4} -50Z`),'#f3e3c0',null,3);ob(c,el(0,-33,20,18),'#e8555a','#b9373f');eyes(c,-5,-35,7,5);brow(c,-5,-44,7);st(c,pa('M-13 -23Q-5 -18 3 -23'));f(c,pa('M-10 -22L-8 -17L-5 -21Z'),'#fff')}],
 ['stump',46,84,c=>{ob(c,pa('M-32 0Q-28 -8 -27 -20L-27 -58Q0 -68 27 -58L27 -20Q28 -8 34 0Q0 6 -32 0Z'),'#a8744a','#7d5133');ob(c,el(0,-58,27,9),'#e6c48f',null);st(c,el(0,-58,16,5),'#b98a56',2);st(c,el(0,-58,7,2),'#b98a56',2);ob(c,pa('M8 -62Q8 -82 26 -80Q28 -64 12 -60Z'),'#74d84f','#4caa35');ob(c,pa('M-19 -40L-3 -36Q-4 -28 -11 -28Q-19 -30 -19 -40Z'),'#ffe27a',null,2.6);ob(c,pa('M19 -40L3 -36Q4 -28 11 -28Q19 -30 19 -40Z'),'#ffe27a',null,2.6);f(c,el(-12,-33,2.5),INK);f(c,el(9,-33,2.5),INK);ob(c,pa('M-15 -20L-8 -16L-2 -20L4 -16L14 -20Q10 -6 0 -6Q-11 -6 -15 -20Z'),INK,null,1);ob(c,el(-35,-20,9,11),'#8d5f3b','#6d442a');ob(c,el(36,-20,9,11),'#8d5f3b','#6d442a')}],
 ['golem',50,76,c=>golem(c,'#e0a75e','#b37a3a','#ffef9a')],
 ['golemI',50,76,c=>golem(c,'#a9dcff','#6aa6dd','#fff')],
 ['toad',46,66,c=>{ob(c,el(-24,-5,13,6),'#5a9a4a','#417a36');ob(c,el(24,-5,13,6),'#5a9a4a','#417a36');ob(c,pa('M-34 -8Q-40 -44 0 -46Q40 -44 34 -8Q0 2 -34 -8Z'),'#78b957','#528f3f');f(c,pa('M-24 -8Q-18 -24 0 -24Q18 -24 24 -8Q0 0 -24 -8Z'),'#e9e6a0');for(const k of[-1,1]){ob(c,el(k*17-3,-46,12),'#78b957','#528f3f');ob(c,el(k*17-5,-47,7.5),'#ffe27a',null,2.4);f(c,rr(k*17-8,-53,3.6,12,2),INK)}st(c,pa('M-24 -28Q0 -18 22 -28'),INK,3.4);f(c,el(25,-34,4),'#417a36');f(c,el(29,-24,3),'#417a36')}],
 ['company',62,140,c=>{ob(c,rr(-56,-30,112,30,4),'#8f9ab3','#6f7a92');ob(c,rr(-46,-118,92,118,6),'#5f86c4','#43629a');for(let y=0;y<5;y++)for(let x=0;x<4;x++){ob(c,rr(-38+x*20,-108+y*17,14,11,2),(x*3+y*5)%4?'#ffe9a0':'#9fc4f5',null,2)}ob(c,rr(-14,-24,28,24,3),'#2b2238',null,2.8);f(c,rr(-11,-21,10,21,1),'#8fd0ff');f(c,rr(1,-21,10,21,1),'#8fd0ff');ob(c,rr(-30,-136,60,20,5),'#ff5a4d','#d13c3d',3);c.fillStyle='#fff';c.font='900 13px sans-serif';c.textAlign='center';c.fillText('대기업',0,-121);st(c,pa('M40 -118V-138'),INK,3.4);ob(c,pa('M40 -138L58 -132L40 -126Z'),'#ffd84a',null,2.4)}],
 ['b_wave',24,44,c=>{const p=pa('M-12 -40Q20 -22 -12 -4Q2 -22 -12 -40Z');ob(c,p,'#d6f4ff','#59c8ff',2.6)}],
 ['b_fire',20,36,c=>{ob(c,pa('M14 -18Q12 -4 0 -4Q-8 -6 -16 -18Q-8 -14 -8 -18Q-12 -24 -18 -26Q-6 -34 2 -32Q14 -30 14 -18Z'),'#ffb03c','#ff6a2f',2.6);f(c,el(4,-18,5),'#fff3b0')}],
 ['b_knife',20,20,c=>{ob(c,pa('M-6 -14L10 -14L18 -10L10 -6L-6 -6Z'),'#eef3fa','#aab4c6',2.4,0,-3);ob(c,rr(-16,-13,11,6,2),'#8a5a3a',null,2.4)}],
 ['b_axe',22,44,c=>{ob(c,rr(-3,-42,6,40,3),'#8a5a3a',null,2.8);ob(c,pa('M3 -40Q20 -38 18 -20Q10 -24 3 -24Z'),'#dfe6f0','#aab4c6',2.8);ob(c,pa('M-3 -40Q-20 -38 -18 -20Q-10 -24 -3 -24Z'),'#dfe6f0','#aab4c6',2.8)}],
 ['b_ice',24,24,c=>ob(c,pa('M-18 -12L-6 -20L22 -12L-6 -4Z'),'#dcf7ff','#78cdf2',2.6,0,-4)],
 ['b_meteor',36,64,c=>{f(c,pa('M30 -62L-18 -32L8 -4Z'),'#ffb03c');f(c,pa('M34 -64L-8 -30L6 -12Z'),'#fff0a0');ob(c,el(-4,-20,18),'#8a4a3a','#5f2c2c',3);f(c,el(-10,-24,4),'#ff7a3c');f(c,el(2,-14,3),'#ff7a3c')}],
 ['b_shot',12,24,c=>{ob(c,el(0,-12,8),'#fff','#ff9d8a',2.6,-2,-2)}],
 ['coin',10,20,c=>{ob(c,el(0,-10,7.5),'#ffd84a','#e0a021',2.4,-2,-2)}],
 ['shadow',30,14,c=>f(c,el(0,-6,26,6),'#1a122055')],
];
const critter=(a,b,back,front)=>c=>{back&&back(c);ob(c,el(0,5,23,20),a,b);for(const k of[-1,1]){f(c,el(k*9,2,3.4,4.4),INK);f(c,el(k*9+1,.4,1.4),'#fff');f(c,el(k*15,10,4,2.5),'#ff8fa8b0')}st(c,pa('M-5 9Q-2.5 13 0 9Q2.5 13 5 9'),INK,2.4);front&&front(c)};
const two=(c,d)=>{for(const k of[-1,1]){c.save();c.scale(k,1);d(c);c.restore()}};
const UI_ICONS={
 quest:c=>{ob(c,rr(-20,-20,40,46,6),'#fff3dc','#e0c9a0');ob(c,rr(-10,-26,20,11,4),'#8a84a3',null,3);for(const y of[-6,5,16]){ob(c,rr(-13,y-4,8,8,2),'#7ff5d6',null,2.4);st(c,pa(`M0 ${y}H13`),INK,3.4)}st(c,pa('M-12 -6L-9 -3L-5 -9'),INK,2.6)},
 book:c=>{ob(c,pa('M-24 -18Q-12 -24 0 -16Q12 -24 24 -18V20Q12 14 0 22Q-12 14 -24 20Z'),'#59c8ff','#3a9fd6');ob(c,pa('M0 -16V22'),'#fff',null,3);ob(c,pa('M-18 -12Q-9 -16 -3 -11V14Q-9 10 -18 13Z'),'#fff',null,0);ob(c,pa('M18 -12Q9 -16 3 -11V14Q9 10 18 13Z'),'#fff',null,0);ob(c,pa('M10 -20V-6L14 -9L18 -6V-21'),'#ff5a4d',null,2.6)},
 idle:c=>{ob(c,pa('M-22 -2H16V12Q16 24 0 24H-6Q-22 24 -22 12Z'),'#fff','#dfe3ea');st(c,pa('M16 2Q26 2 26 9Q26 16 16 15'),INK,4);f(c,el(-3,0,15,3.4),'#8a5a32');st(c,pa('M-12 -10Q-16 -16 -12 -22M-3 -10Q-7 -16 -3 -22M6 -10Q2 -16 6 -22'),'#fff',3.4)},
 cog:c=>{const p=new Path2D;for(let i=0;i<8;i++){const a=i/8*Math.PI*2,b=a+.2,q=a+.39;p.lineTo(Math.cos(a-.2)*18,Math.sin(a-.2)*18);p.lineTo(Math.cos(a-.12)*25,Math.sin(a-.12)*25);p.lineTo(Math.cos(b)*25,Math.sin(b)*25);p.lineTo(Math.cos(b+.08)*18,Math.sin(b+.08)*18);p.lineTo(Math.cos(q)*18,Math.sin(q)*18)}p.closePath();ob(c,p,'#b9c2d6','#8a94ad');ob(c,el(0,0,8),'#463d60',null,3)},
 vib:c=>{ob(c,rr(-12,-22,24,44,6),'#463d60',null);ob(c,rr(-8,-16,16,30,3),'#7ff5d6',null,2);st(c,pa('M-18 -10L-22 -5L-18 0L-22 5L-18 10M18 -10L22 -5L18 0L22 5L18 10'),'#fff',3)},
 music:c=>{ob(c,pa('M-6 12V-18L20 -24V6'),'#fff',null,0);st(c,pa('M-6 12V-18L20 -24V6'),INK,9);st(c,pa('M-6 12V-18L20 -24V6'),'#fff',4);ob(c,el(-12,13,8,6.5),'#ffcf5a',null);ob(c,el(14,7,8,6.5),'#ffcf5a',null)},
 save:c=>{ob(c,pa('M-14 18Q-26 18 -26 6Q-26 -5 -15 -6Q-13 -20 2 -20Q15 -20 18 -8Q27 -7 27 5Q27 18 15 18Z'),'#fff','#dfe3ea');st(c,pa('M0 12V-6M-8 3L0 -6L8 3'),'#3fb87a',5)},
 inst:c=>{ob(c,rr(-14,-24,28,48,7),'#463d60',null);ob(c,rr(-10,-18,20,34,3),'#59c8ff',null,2);st(c,pa('M0 -12V6M-7 0L0 7L7 0'),'#fff',4.5)},
 av_cat:critter('#ffb765','#e08f3c',c=>two(c,c=>{ob(c,pa('M6 -10L20 -27L23 -2Z'),'#ffb765',null);f(c,pa('M13 -12L19 -20L20 -8Z'),'#ff8fa8')}),c=>{st(c,pa('M-5 -14V-8M0 -15V-7M5 -14V-8'),'#c9702a',3);st(c,pa('M18 8L27 6M18 12L27 14M-18 8L-27 6M-18 12L-27 14'),INK,2)}),
 av_rabbit:critter('#fff','#e3dcec',c=>two(c,c=>{ob(c,el(10,-18,6.5,13),'#fff','#e3dcec');f(c,el(10,-18,3,9),'#ffb3c4')}),c=>ob(c,el(0,7,3,2.2),'#ff8fa8',null,1.6)),
 av_chick:critter('#ffe066','#f2bd2c',c=>{ob(c,pa('M-5 -13Q-10 -27 0 -25Q10 -28 5 -13Z'),'#ffe066',null)},c=>ob(c,pa('M-6 8L0 5L6 8L0 14Z'),'#ff9d3c',null,2.4)),
 av_bear:critter('#b5794a','#8f5a32',c=>two(c,c=>{ob(c,el(16,-12,9),'#b5794a',null);f(c,el(16,-12,4.5),'#e6b98a')}),c=>{f(c,el(0,12,10,7.5),'#e6c49c');f(c,el(0,8,3.4,2.6),INK);st(c,pa('M-4 13Q0 17 4 13'),INK,2.2)}),
 av_frog:critter('#7fcf5a','#559c3d',c=>two(c,c=>{ob(c,el(12,-13,9.5),'#7fcf5a',null);f(c,el(12,-13,6),'#fff');f(c,el(12,-12,3.4),INK)}),c=>{f(c,el(-9,1,5,6),'#7fcf5a');f(c,el(9,1,5,6),'#7fcf5a');st(c,pa('M-11 8Q0 18 11 8'),INK,2.6)}),
 av_panda:critter('#fff','#dfe3ea',c=>two(c,c=>ob(c,el(16,-12,8.5),'#2d2838',null)),c=>{two(c,c=>{f(c,el(9,2,6.5,7.5),'#2d2838');f(c,el(9,1.5,2.8),'#fff');f(c,el(9,2,1.6),INK)});f(c,el(0,8,3,2.2),INK)}),
 av_fox:critter('#ff8a4a','#dd6428',c=>two(c,c=>{ob(c,pa('M4 -12L19 -28L24 0Z'),'#ff8a4a',null);f(c,pa('M14 -14L19 -22L21 -8Z'),'#3a2a33')}),c=>{f(c,pa('M-21 8Q-10 6 0 14Q10 6 21 8Q16 24 0 24Q-16 24 -21 8Z'),'#fff3dc');f(c,el(0,12,3.4,2.6),INK);two(c,c=>{f(c,el(9,2,3.4,4.4),INK);f(c,el(10,.4,1.4),'#fff')})}),
 av_dragon:critter('#a98bf0','#7a5bd0',c=>{two(c,c=>{ob(c,pa('M8 -12Q10 -24 20 -27Q20 -14 16 -8Z'),'#ffe9a8','#e0c06a');ob(c,pa('M20 4L31 -6L29 12Z'),'#ff8fa8',null,3)});ob(c,pa('M-5 -14L0 -25L5 -14Z'),'#ff8fa8',null,3)},c=>{f(c,el(-3,7,1.4),INK);f(c,el(3,7,1.4),INK);f(c,pa('M-5 11L-3 15L-1 11Z'),'#fff')}),
 pvp:c=>{for(const k of[-1,1]){c.save();c.scale(k,1);c.rotate(.75);c.translate(0,22);c.scale(.85,.85);sword(c,k<0?'#ffb3ac':'#b4d6ff',k<0?'#ff5a4d':'#4f8fe8','#ffcf5a');c.restore()}ob(c,el(0,-2,9),'#ffd84a','#e0a021',3)},
 wheel:c=>{const C=['#ff5a4d','#ffd84a','#4f8fe8','#5fd07a','#c07bff','#ff9d3c'];C.forEach((q,i)=>{c.beginPath();c.moveTo(0,2);c.arc(0,2,24,i*1.0472,(i+1)*1.0472);c.fillStyle=q;c.fill()});st(c,el(0,2,24),INK,3.6);ob(c,el(0,2,7),'#fff',null,3);ob(c,pa('M-7 -29H7L0 -15Z'),'#fff',null,3)},
 cam:c=>{ob(c,rr(-26,-14,52,36,7),'#c9cfdb','#9aa6bd');ob(c,rr(-9,-22,18,10,4),'#9aa6bd',null);ob(c,el(0,4,12),'#4f8fe8','#2f64b8');f(c,el(-4,0,3),'#fff')},
 // 64칸 격자, 회전·빽빽한 배치 없음
 gold:c=>{ob(c,el(0,0,23),'#ffd84a','#e0a021');st(c,el(0,0,14),'#b9780f',3);f(c,pa('M0 -9L3 -3L9 0L3 3L0 9L-3 3L-9 0L-3 -3Z'),'#b9780f')},
 gem:c=>{ob(c,pa('M-13 -20H13L25 -5L0 24L-25 -5Z'),'#6ff0d8','#2fb8a6');st(c,pa('M-25 -5H25M-9 -5L0 24L9 -5L0 -20L-9 -5'),'#1a7f78',2.4)},
 sword:c=>{c.rotate(.75);c.translate(0,22);c.scale(.92,.92);sword(c,'#eef3fa','#aab4c6','#ffcf5a')},
 helm:c=>{c.translate(0,44);c.scale(.82,.82);helm(c,'#7b79a0','#565479','#7ff5d6','#ff5a4d')},
 armor:c=>{ob(c,pa('M-24 -16L-10 -23Q0 -14 10 -23L24 -16L19 -2L17 22Q0 29 -17 22L-19 -2Z'),'#7b79a0','#565479');st(c,pa('M0 -14V24'),INK,2.4)},
 glove:c=>{ob(c,pa('M-14 22L-15 2Q-28 0 -24 -10Q-18 -14 -12 -8L-11 -20Q-6 -27 0 -22Q6 -27 11 -21Q20 -22 18 -8L14 22Z'),'#7b79a0','#565479');ob(c,rr(-18,14,36,10,4),'#ffcf5a',null)},
 boot:c=>{ob(c,pa('M-16 -24H6L7 2Q26 4 25 20Q0 26 -18 20Z'),'#9a6a44','#744b2c');ob(c,rr(-20,-26,30,10,4),'#e6c48f',null)},
 ring:c=>{st(c,el(0,7,15),INK,13);st(c,el(0,7,15),'#ffcf5a',7);ob(c,pa('M-9 -22H9L14 -13L0 -2L-14 -13Z'),'#ff5a7d','#c9304f')},
 chest:c=>{ob(c,rr(-25,-4,50,26,4),'#a8683a','#7d4826');ob(c,pa('M-25 -4Q-25 -24 -10 -24H10Q25 -24 25 -4Z'),'#c98548','#a0622f');ob(c,rr(-7,-10,14,16,4),'#ffcf5a',null);f(c,el(0,-3,3),INK)},
 cup:c=>{st(c,pa('M-15 -16Q-28 -16 -22 -2Q-18 4 -10 4M15 -16Q28 -16 22 -2Q18 4 10 4'),INK,9);st(c,pa('M-15 -16Q-28 -16 -22 -2Q-18 4 -10 4M15 -16Q28 -16 22 -2Q18 4 10 4'),'#e0a021',4);ob(c,pa('M-16 -23H16Q17 4 4 9V15H12V23H-12V15H-4V9Q-17 4 -16 -23Z'),'#ffd84a','#e0a021')},
 train:c=>{ob(c,pa('M0 -25L22 -3H11V22H-11V-3H-22Z'),'#7ff08a','#3fb85a')},
 fight:c=>{for(const k of[-1,1]){c.save();c.scale(k,1);c.rotate(.75);c.translate(0,22);c.scale(.85,.85);sword(c,'#eef3fa','#aab4c6','#ffcf5a');c.restore()}},
 pause:c=>{ob(c,rr(-16,-20,12,40,4),'#fff',null);ob(c,rr(4,-20,12,40,4),'#fff',null)},
 play:c=>ob(c,pa('M-14 -20L20 0L-14 20Z'),'#fff',null),
 fast:c=>{ob(c,pa('M-22 -17L0 0L-22 17Z'),'#fff',null);ob(c,pa('M0 -17L22 0L0 17Z'),'#fff',null)},
 snd:c=>{ob(c,pa('M-22 -8H-12L2 -20V20L-12 8H-22Z'),'#fff',null);st(c,pa('M10 -8Q15 0 10 8M16 -15Q26 0 16 15'),'#fff',4)},
 mute:c=>{ob(c,pa('M-22 -8H-12L2 -20V20L-12 8H-22Z'),'#fff',null);st(c,pa('M10 -8L24 8M24 -8L10 8'),'#ff8a7a',5)},
 home:c=>ob(c,pa('M0 -24L25 -2H18V22H-18V-2H-25Z'),'#fff','#d3d9e8'),
 lock:c=>{st(c,pa('M-10 -2V-12Q-10 -22 0 -22Q10 -22 10 -12V-2'),INK,11);st(c,pa('M-10 -2V-12Q-10 -22 0 -22Q10 -22 10 -12V-2'),'#c9cfdb',5);ob(c,rr(-18,-4,36,26,5),'#ffcf5a','#e0a021')},
 boss:c=>{ob(c,pa('M-24 -2Q-24 -24 0 -24Q24 -24 24 -2Q23 8 14 9L13 18Q0 23 -13 18L-14 9Q-23 8 -24 -2Z'),'#f5eedd','#d3c6ac');f(c,el(-10,-2,6.5,7.5),INK);f(c,el(10,-2,6.5,7.5),INK);f(c,pa('M0 5L3 10H-3Z'),INK)},
 heart:c=>ob(c,pa('M0 22Q-28 2 -22 -14Q-12 -26 0 -11Q12 -26 22 -14Q28 2 0 22Z'),'#ff5a6e','#cf3350'),
 merge:c=>{ob(c,rr(-26,-22,18,18,5),'#5fd07a',null);ob(c,rr(8,-22,18,18,5),'#5fd07a',null);st(c,pa('M-14 0L-5 8M14 0L5 8'),'#fff',4);ob(c,rr(-12,4,24,22,6),'#4fa8ff','#2f78d0')},
 well:c=>{ob(c,rr(-22,0,44,22,6),'#9aa6bd','#6f7a92');ob(c,el(0,0,22,7),'#5cc8ff',null);ob(c,pa('M0 -26Q12 -12 0 -6Q-12 -12 0 -26Z'),'#8fe6ff','#4fb4ea')},
 altar:c=>{ob(c,pa('M-22 22L-16 4H16L22 22Z'),'#6a5a7d','#4d405e');ob(c,pa('M0 -26Q16 -10 8 2H-8Q-16 -8 -4 -12Q-6 -20 0 -26Z'),'#e0476f','#a82a50')},
 shop:c=>{ob(c,pa('M-20 -2H20V24H-20Z'),'#fff3dc','#e0c9a0');ob(c,rr(-8,6,16,18,3),'#8a5a3a',null);ob(c,pa('M-22 -22H22L27 -4Q24 4 18 0Q13 6 9 0Q4 6 0 0Q-4 6 -9 0Q-13 6 -18 0Q-24 4 -27 -4Z'),'#ff5a4d','#d13c3d');st(c,pa('M-9 -22V0M9 -22V0'),'#fff',4)},
 merc:c=>{c.translate(0,42);c.save();c.translate(-9,-4);c.scale(.6,.6);helm(c,'#4d7fae','#375f88','#fff3b0','#59c8ff');c.restore();c.translate(8,0);c.scale(.68,.68);helm(c,'#b5504a','#8a3636','#ffe9a8','#ffcf5a')},
 rank:c=>{ob(c,rr(-27,2,18,22,3),'#c9cfdb','#9aa6bd');ob(c,rr(9,8,18,16,3),'#d98a52','#b3683a');ob(c,rr(-9,-8,18,32,3),'#ffd84a','#e0a021');ob(c,pa('M0 -29L4 -20L13 -19L6 -13L8 -4L0 -9L-8 -4L-6 -13L-13 -19L-4 -20Z'),'#ff5a4d',null,2.6)},
 ...Object.fromEntries([['medal1','#ffd84a','#e0a021'],['medal2','#dfe6f0','#aab4c6'],['medal3','#e09a5e','#b3683a']].map(([k,a,b],i)=>[k,c=>{ob(c,pa('M-16 -28H-4L4 -6H-6ZM16 -28H4L-4 -6H6Z'),'#ff5a4d','#d13c3d',3);ob(c,el(0,8,18),a,b);c.fillStyle=INK;c.font='900 22px sans-serif';c.textAlign='center';c.fillText(i+1,0,16)}])),
 quake:c=>{ob(c,pa('M-27 6H27L20 24H-20Z'),'#b37a3a','#8d5f3b');st(c,pa('M-2 6L5 13L-4 17L2 24'),INK,4);ob(c,pa('M-9 4L-20 -14L-6 -8L0 -27L7 -8L20 -14L10 4Z'),'#ffd08a','#e0a75e')},
 whirl:c=>{for(let i=0;i<3;i++){c.save();c.rotate(i*2.094);ob(c,pa('M2 -4Q4 -26 26 -20Q16 -14 12 2Z'),'#d6f4ff','#59c8ff');c.restore()}ob(c,el(0,0,5),'#fff',null)},
 breath:c=>{ob(c,pa('M-26 2Q-8 -6 4 -22Q6 -12 14 -18Q14 -8 27 -10Q20 0 27 8Q16 8 16 18Q8 12 4 24Q-4 10 -26 6Z'),'#ffb03c','#ff6a2f');f(c,pa('M-16 3Q2 -4 10 -8Q8 2 12 8Q2 10 -16 5Z'),'#fff0a0')},
 judge:c=>{ob(c,pa('M-22 -2Q-28 -14 -16 -18Q-10 -28 2 -23Q16 -28 20 -14Q28 -8 20 -1Z'),'#c9cfdb','#9aa6bd');ob(c,pa('M4 -4L-10 12H-1L-5 27L13 7H3L9 -4Z'),'#ffe46b','#ffb52e')},
 rain:c=>{for(const[x,y,z]of[[-12,-6,.5],[12,-10,.42],[4,14,.6]]){c.save();c.translate(x,y);c.scale(z,z);UI_ICONS.meteor(c);c.restore()}},
 key:c=>{c.rotate(-.75);ob(c,rr(-4,-4,9,30,3),'#ffcf5a','#e0a021');ob(c,rr(3,10,12,6,2),'#ffcf5a',null,3);ob(c,rr(3,19,9,6,2),'#ffcf5a',null,3);ob(c,el(0,-13,13),'#ffd84a','#e0a021');f(c,el(0,-13,5),INK)},
 relic:c=>{ob(c,pa('M-18 24L-14 12H14L18 24Z'),'#6a5a7d','#4d405e');ob(c,pa('M0 -27L17 -10L9 13H-9L-17 -10Z'),'#c07bff','#8a44d6');f(c,pa('M-8 -10L0 -20L2 -8Z'),'#ffffffa0')},
 r_stone:c=>{ob(c,pa('M-25 10L-14 -10H22L26 6L16 18H-18Z'),'#9aa6bd','#6f7a92');st(c,pa('M-8 -4H12M-12 4H6'),'#dfe6f0',3)},
 r_fruit:c=>{ob(c,el(0,5,19),'#ff5a6e','#cf3350');ob(c,pa('M0 -13Q2 -27 17 -25Q16 -12 2 -12Z'),'#74d84f','#4caa35');f(c,el(-8,-1,4,6),'#ffffff90')},
 r_coin:c=>{UI_ICONS.gold(c);ob(c,pa('M0 13Q-15 4 -11 -6Q-6 -11 0 -4Q6 -11 11 -6Q15 4 0 13Z'),'#74d84f','#4caa35',3)},
 r_book:c=>{ob(c,rr(-21,-24,42,48,5),'#4f8fe8','#356dbd');ob(c,rr(-13,-15,26,12,3),'#fff3dc',null,2.6);st(c,pa('M-21 15H21'),'#fff3dc',5)},
 r_wing:c=>{c.rotate(.5);ob(c,pa('M0 27Q-18 0 2 -27Q20 -6 0 27Z'),'#bff3e4','#62cfae');st(c,pa('M0 27V-14M0 8L-7 0M0 8L9 -2M0 -4L-5 -11'),INK,2.6)},
 r_eye:c=>{ob(c,pa('M-27 0Q0 -30 27 0Q0 30 -27 0Z'),'#fff','#d3d9e8');ob(c,el(0,0,11),'#ffb52e','#e07a2f');f(c,el(0,0,5),INK);f(c,el(-4,-4,2.6),'#fff')},
 r_horn:c=>{ob(c,pa('M-24 -18Q-20 22 24 10L26 24Q-34 34 -27 -14Z'),'#f3e3c0','#cdb588');ob(c,el(25,15,6,12),'#ffcf5a','#e0a021');st(c,pa('M-18 6L-26 8M-6 14L-9 22'),'#8a5a3a',4)},
 r_glass:c=>{ob(c,pa('M-15 -22H15Q15 -6 3 0Q15 6 15 22H-15Q-15 6 -3 0Q-15 -6 -15 -22Z'),'#dcf7ff','#9fd8ef');f(c,pa('M-9 -11H9L0 -2ZM-11 19Q0 4 11 19Z'),'#c07bff');ob(c,rr(-20,-27,40,8,3),'#c98548',null);ob(c,rr(-20,19,40,8,3),'#c98548',null)},
 r_iron:c=>{ob(c,pa('M0 23Q-28 3 -22 -13Q-12 -25 0 -10Q12 -25 22 -13Q28 3 0 23Z'),'#9fb0cc','#6f82a3');for(const[x,y]of[[-13,-8],[13,-8],[0,12]])f(c,el(x,y,3),INK)},
 r_fist:c=>{ob(c,rr(-22,-16,40,30,10),'#e0a75e','#b37a3a');st(c,pa('M-12 -16V-2M-2 -16V-2M8 -16V-2'),INK,3);ob(c,rr(-8,-2,30,14,7),'#f0be78','#c98a42');ob(c,rr(-18,14,32,11,3),'#8d5f3b',null)},
 r_phx:c=>{c.rotate(.35);ob(c,pa('M2 27Q-24 4 -10 -12Q-10 -4 -5 -4Q-8 -18 6 -28Q4 -14 14 -10Q24 6 2 27Z'),'#ff9d3c','#ff5a2f');st(c,pa('M2 27Q-2 6 4 -14'),'#fff0a0',3.4)},
 r_crown:c=>{ob(c,pa('M-25 18L-27 -14L-12 0L0 -22L12 0L27 -14L25 18Z'),'#ffd84a','#e0a021');ob(c,rr(-25,12,50,11,3),'#e0476f','#a82a50');f(c,el(0,2,4),'#7ff5d6')},
 staffi:c=>{c.rotate(.6);ob(c,rr(-4,-10,8,38,4),'#8a5a3a','#6d442a');ob(c,pa('M0 -30L13 -13L0 3L-13 -13Z'),'#8fe6ff','#4fb4ea');f(c,pa('M-5 -14L0 -22L1 -11Z'),'#ffffffb0')},
 volley:c=>{for(const a of[-.5,0,.5]){c.save();c.rotate(a);ob(c,rr(-24,-2.5,36,5,2),'#8a5a3a',null,2.6);ob(c,pa('M10 -7L26 0L10 7Z'),'#bff3e4',null,2.6);c.restore()}},
 bigarrow:c=>{c.rotate(-.5);ob(c,rr(-26,-5,36,10,3),'#4f9be8','#2f78d0');ob(c,pa('M6 -15L28 0L6 15Z'),'#d6f4ff','#59c8ff');ob(c,pa('M-27 -12L-15 -5V5L-27 12L-22 0Z'),'#ff8a7a',null,3)},
 bomb:c=>{UI_ICONS.cdm(c);c.rotate(-.7);ob(c,rr(-26,-3,34,6,2),'#8a5a3a',null,3);ob(c,pa('M6 -9L24 0L6 9Z'),'#ff5a4d',null,3)},
 arain:c=>{for(const[x,y]of[[-15,2],[0,-8],[15,6]]){c.save();c.translate(x,y);c.rotate(1.9);ob(c,rr(-20,-2.5,26,5,2),'#8a5a3a',null,2.6);ob(c,pa('M4 -7L20 0L4 7Z'),'#ffe46b',null,2.6);c.restore()}},
 storm:c=>{for(let i=0;i<6;i++){c.save();c.rotate(i*1.0472);c.translate(6,0);ob(c,pa('M0 -3H8V-9L22 0L8 9V3H0Z'),i%2?'#ff8fa8':'#ff5a7d',null,2.6);c.restore()}ob(c,el(0,0,6),'#fff',null,3)},
 frost:c=>{for(let i=0;i<3;i++){c.save();c.rotate(i*1.0472);st(c,pa('M0 -25V25M-7 -19L0 -12L7 -19M-7 19L0 12L7 19'),INK,8);c.restore()}for(let i=0;i<3;i++){c.save();c.rotate(i*1.0472);st(c,pa('M0 -25V25M-7 -19L0 -12L7 -19M-7 19L0 12L7 19'),'#8fe6ff',4);c.restore()}},
 chain:c=>{st(c,pa('M-26 -14L-8 4L-2 -14L10 10L16 -8L27 12'),INK,12);st(c,pa('M-26 -14L-8 4L-2 -14L10 10L16 -8L27 12'),'#ffe46b',6)},
 inferno:c=>{ob(c,el(0,0,25),'#ff9d3c','#ff5a2f');ob(c,el(0,0,15),'#ffd84a','#ffb03c',2.6);f(c,el(-2,-2,7),'#fff')},
 hole:c=>{ob(c,el(0,0,25),'#8a5be0','#5a3fab');st(c,pa('M-16 4Q-14 -16 6 -14Q18 -10 14 4Q8 14 -2 9Q-8 3 0 -2'),'#e6c8ff',4);f(c,el(1,1,6),INK)},
 comet:c=>{UI_ICONS.meteor(c)},
 wrench:c=>{c.rotate(.75);c.translate(0,28);c.scale(.95,.95);wrench(c,'#dfe6f0')},
 turret:c=>{c.translate(-4,22);ob(c,rr(4,-32,28,10,3),'#545d73',null);ob(c,rr(-18,-42,30,26,8),'#ffb52e','#e08f1c');st(c,pa('M-14 2L-6 -14M12 2L4 -14'),INK,6);f(c,el(1,-29,5),'#ff5a4d')},
 mine:c=>{for(let i=0;i<8;i++){c.save();c.rotate(i*.785);ob(c,rr(-3,-27,6,12,2),'#4c4a69',null,3);c.restore()}ob(c,el(0,0,18),'#5c5a7a','#423f5d');f(c,el(0,0,7),'#ff5a4d')},
 emp:c=>{st(c,el(0,0,24),INK,8);st(c,el(0,0,24),'#7ff5d6',4);st(c,el(0,0,15),'#7ff5d6',2.6);ob(c,pa('M4 -17L-10 3H-1L-4 17L10 -4H1Z'),'#ffe46b','#ffb52e',3)},
 swarm:c=>{for(const[x,y]of[[-13,-6],[13,-8],[0,16]]){c.save();c.translate(x,y+8);c.scale(.78,.78);drone(c);c.restore()}},
 mech:c=>{ob(c,rr(-22,-22,44,32,9),'#8f9ab3','#6f7a92');ob(c,rr(-14,-14,30,14,6),INK,null,1);f(c,el(-5,-7,4,5),'#7ff5d6');f(c,el(8,-7,4,5),'#7ff5d6');ob(c,rr(-18,12,36,14,5),'#ff9d3c','#d97826')},
 friend:c=>{for(const[x,y,a,b,z]of[[-11,2,'#4fd8b4','#2fa68a',.9],[10,0,'#ff8a4a','#d9602b',1]]){c.save();c.translate(x,y);c.scale(z,z);ob(c,pa('M-15 25Q-16 4 0 4Q16 4 15 25Z'),a,b,3.2);ob(c,el(0,-8,11),'#ffdfc4','#f2c09c',3.2);c.restore()}ob(c,pa('M0 -12Q-11 -20 -7 -26Q-3 -30 0 -24Q3 -30 7 -26Q11 -20 0 -12Z'),'#ff5a6e',null,2.6)},
 corp:c=>{ob(c,rr(-20,-18,40,44,4),'#5f86c4','#43629a');for(let y=0;y<3;y++)for(let x=0;x<3;x++)f(c,rr(-15+x*11,-12+y*10,7,6,1),'#ffe9a0');ob(c,rr(-6,16,12,10,2),'#2b2238',null,2);st(c,pa('M0 -18V-28'),INK,3);ob(c,pa('M0 -30L16 -25L0 -19Z'),'#ff5a4d',null,2.4)},
 cal:c=>{ob(c,rr(-23,-18,46,42,7),'#fff','#dfe3ea');ob(c,pa('M-23 -6V-12Q-23 -18 -16 -18H16Q23 -18 23 -12V-6Z'),'#ff5a4d',null,3);st(c,pa('M-11 -24V-12M11 -24V-12'),INK,5);ob(c,pa('M-10 6L-3 13L11 -1'),'#fff',null,0);st(c,pa('M-10 6L-3 13L11 -1'),'#3fb87a',5)},
 mail:c=>{ob(c,rr(-26,-18,52,36,6),'#fff3dc','#e0c9a0');st(c,pa('M-24 -14L0 6L24 -14M-24 15L-8 1M24 15L8 1'),INK,3.4);ob(c,el(0,4,6),'#ff5a4d',null,3)},
 pen:c=>{c.rotate(.75);ob(c,rr(-6,-25,12,36,2),'#ffcf5a','#e0a021');ob(c,pa('M-6 11H6L0 25Z'),'#fff3dc',null)},
 bow:c=>{c.rotate(.6);st(c,pa('M-4 -25Q26 0 -4 25'),INK,11);st(c,pa('M-4 -25Q26 0 -4 25'),'#c98548',5);st(c,pa('M-4 -25L-4 25'),'#fff',2.4);ob(c,pa('M-22 -2H14V-7L26 0L14 7V2H-22Z'),'#eef3fa',null,2.6)},
 ad:c=>{ob(c,rr(-26,-20,52,36,6),'#4f8fe8','#356dbd');f(c,pa('M-8 -12L12 -2L-8 8Z'),'#fff');ob(c,rr(-12,18,24,6,3),'#c9cfdb',null)},
 noad:c=>{UI_ICONS.ad(c);st(c,pa('M-22 -22L22 22'),INK,12);st(c,pa('M-22 -22L22 22'),'#ff5a4d',6)},
 // 스킬
 wave:c=>{c.translate(-2,0);ob(c,pa('M-18 -24Q34 0 -18 24Q6 0 -18 -24Z'),'#d6f4ff','#59c8ff')},
 bolt:c=>ob(c,pa('M6 -26L-18 4H-4L-8 26L18 -6H3Z'),'#ffe46b','#ffb52e'),
 fire:c=>{ob(c,pa('M0 -26Q22 -8 18 8Q14 24 0 24Q-16 23 -18 8Q-18 -2 -10 -8Q-8 -2 -4 -2Q-6 -16 0 -26Z'),'#ff9d3c','#ff6a2f');f(c,pa('M0 2Q9 10 6 16Q0 22 -6 16Q-9 10 0 2Z'),'#fff0a0')},
 knife:c=>{c.rotate(-.8);ob(c,pa('M-4 -7H16L26 0L16 7H-4Z'),'#eef3fa','#aab4c6',3.4,0,-5);ob(c,rr(-9,-11,7,22,3),'#ffcf5a',null);ob(c,rr(-26,-5,18,10,4),'#8a5a3a',null)},
 axe:c=>{c.rotate(.4);ob(c,rr(-4,-24,8,50,4),'#8a5a3a',null);ob(c,pa('M4 -22Q26 -20 23 6Q14 0 4 0Z'),'#eef3fa','#aab4c6');ob(c,pa('M-4 -22Q-26 -20 -23 6Q-14 0 -4 0Z'),'#eef3fa','#aab4c6')},
 ice:c=>{c.rotate(-.8);ob(c,pa('M-26 0L-8 -12L28 0L-8 12Z'),'#dcf7ff','#78cdf2',3.4,0,-6)},
 meteor:c=>{f(c,pa('M26 -26L-20 -6L6 20Z'),'#ffb03c');f(c,pa('M26 -26L-10 0L2 12Z'),'#fff0a0');ob(c,el(-7,7,17),'#8a4a3a','#5f2c2c');f(c,el(-12,4,4),'#ff7a3c');f(c,el(0,13,3),'#ff7a3c')},
 poison:c=>{ob(c,pa('M-18 14Q-28 4 -18 -6Q-18 -22 -2 -20Q12 -26 16 -10Q28 -4 22 10Q16 20 4 16Q-8 24 -18 14Z'),'#a7e063','#6fae33');f(c,el(-7,-3,4,5),INK);f(c,el(8,-3,4,5),INK);st(c,pa('M-5 8H6'))},
 atk:c=>{c.rotate(.2);c.translate(0,22);c.scale(.9,.9);sword(c,'#ffd0c9','#ff6b5e','#ffcf5a')},
 spd:c=>{ob(c,pa('M-26 -10L2 -20L24 2L6 4L12 22L-12 2Z'),'#8ff5da','#35b897');st(c,pa('M-26 4H-16M-24 14H-10'),'#fff',4)},
 crit:c=>{st(c,el(0,0,18),INK,10);st(c,el(0,0,18),'#ff6b5e',5);st(c,pa('M0 -27V-12M0 12V27M-27 0H-12M12 0H27'),INK,8);st(c,pa('M0 -27V-12M0 12V27M-27 0H-12M12 0H27'),'#fff',3.6);f(c,el(0,0,4),'#ff6b5e')},
 cdm:c=>ob(c,pa('M0 -27L7 -11L24 -17L14 -2L27 10L9 9L6 26L-5 11L-21 20L-15 3L-28 -6L-11 -9L-14 -24L-4 -14Z'),'#ffd84a','#ff9d3c'),
 vamp:c=>{ob(c,pa('M0 -26Q22 0 18 10Q14 25 0 25Q-14 25 -18 10Q-22 0 0 -26Z'),'#ff5a7d','#c9304f');f(c,pa('M-9 4L-6 16L-2 4ZM3 4L6 16L10 4Z'),'#fff')},
 guard:c=>{ob(c,pa('M0 -26L23 -18Q24 12 0 26Q-24 12 -23 -18Z'),'#a9bce0','#7389b5');st(c,pa('M0 -18V18M-15 -4H15'),'#fff',4)},
 thorn:c=>{ob(c,pa('M0 -27L6 -14L19 -19L14 -6L27 0L14 6L19 19L6 14L0 27L-6 14L-19 19L-14 6L-27 0L-14 -6L-19 -19L-6 -14Z'),'#93d067','#5c9a3c');f(c,el(0,0,7),'#3f7328')},
 regen:c=>{ob(c,pa('M-8 -24H8V-8H24V8H8V24H-8V8H-24V-8H-8Z'),'#8ff07a','#4cba47')},
 combo:c=>{for(const x of[-9,7]){c.save();c.translate(x,0);ob(c,pa('M-8 -24Q24 0 -8 24Q6 0 -8 -24Z'),'#e6c8ff','#a866ee');c.restore()}},
 vigor:c=>{ob(c,pa('M0 22Q-28 2 -22 -14Q-12 -26 0 -11Q12 -26 22 -14Q28 2 0 22Z'),'#ff8fa8','#e0476f');st(c,pa('M0 -5V11M-8 3H8'),'#fff',5)},
};
const Atlas={
  scale:3,map:{},img:null,white:null,cols:8,ui:{},
  bake(){
    const S=this.scale,W=2048;let x=0,y=0,rh=0;const pad=4,cells=[];
    for(const[n,hw,h,d]of GAME_SPRITES){const w=Math.ceil((hw*2+8)*S),hh=Math.ceil((h+12)*S);
      if(x+w>W){x=0;y+=rh+pad;rh=0}cells.push({n,d,x,y,w,h:hh});this.map[n]={x,y,w,h:hh,ox:(hw+4)*S,oy:(h+6)*S};x+=w+pad;rh=Math.max(rh,hh)}
    const cv=document.createElement('canvas');cv.width=W;cv.height=y+rh;const c=cv.getContext('2d');
    for(const k of cells){c.save();c.beginPath();c.rect(k.x,k.y,k.w,k.h);c.clip();const m=this.map[k.n];c.translate(k.x+m.ox,k.y+m.oy);c.scale(S,S);k.d(c);c.restore()}
    this.img=cv;const w=document.createElement('canvas');w.width=W;w.height=cv.height;const q=w.getContext('2d');q.drawImage(cv,0,0);q.globalCompositeOperation='source-in';q.fillStyle='#fff';q.fillRect(0,0,W,w.height);this.white=w;
    // UI 아틀라스
    const keys=Object.keys(UI_ICONS),N=this.cols,M=Math.ceil(keys.length/N),C=144,u=document.createElement('canvas');u.width=N*C;u.height=M*C;const g=u.getContext('2d');
    keys.forEach((k,i)=>{const cx=i%N,cy=i/N|0;g.save();g.beginPath();g.rect(cx*C,cy*C,C,C);g.clip();g.translate((cx+.5)*C,(cy+.5)*C);g.scale(C/66,C/66);UI_ICONS[k](g);g.restore();this.ui[k]=`${cx/(N-1)*100}% ${cy/(M-1)*100}%`});
    const root=document.documentElement.style;root.setProperty('--ui',`url(${u.toDataURL()})`);root.setProperty('--uis',`${N*100}% ${M*100}%`);
  },
  draw(c,n,x,y,sx=1,sy=sx,rot=0,white=0,alpha=1){
    const m=this.map[n];if(!m)return;c.save();c.translate(x,y);if(rot)c.rotate(rot);c.scale(sx/this.scale,sy/this.scale);if(alpha<1)c.globalAlpha=alpha;
    c.drawImage(this.img,m.x,m.y,m.w,m.h,-m.ox,-m.oy,m.w,m.h);
    if(white>0){c.globalAlpha=alpha*white;c.drawImage(this.white,m.x,m.y,m.w,m.h,-m.ox,-m.oy,m.w,m.h)}c.restore();
  },
};
const ic=(k,cls='')=>`<i class="ic ${cls}" style="background-position:${Atlas.ui[k]}"></i>`;

// 배경: 먼 산은 1/2 해상도(LOD), 가까운 층은 원본. 스크롤이 바뀔 때만 다시 그린다
const PROPS={
 tree(c,r){ob(c,rr(-5,-34,10,36,4),'#8d5f3b','#6d442a',3);ob(c,pa('M-30 -44Q-40 -62 -22 -72Q-18 -96 4 -92Q28 -94 28 -70Q42 -58 28 -44Q0 -30 -30 -44Z'),'#63b84a','#448f37',3)},
 mesa(c,r){if(r<.5){ob(c,pa('M-34 0L-26 -48L-14 -56L18 -56L28 -44L36 0Z'),'#d98a52','#b3683a',3);st(c,pa('M-27 -34L30 -32M-30 -18L33 -16'),'#b3683a',3)}else{ob(c,pa('M-9 0V-58Q0 -70 9 -58V0Z'),'#62b855','#43903d',3);ob(c,pa('M9 -22Q26 -22 24 -44Q18 -48 16 -42Q17 -32 9 -32Z'),'#62b855','#43903d',3)}},
 dead(c,r){ob(c,pa('M-11 0Q-5 -30 -9 -50L-28 -72L-6 -62L-2 -92L4 -60L26 -80L10 -48Q6 -24 13 0Z'),'#5a4a4a','#41353a',3);},
 pine(c,r){ob(c,rr(-5,-16,10,18,3),'#7d5133',null,3);for(const[y,w]of[[-12,32],[-38,26],[-62,19]]){ob(c,pa(`M${-w} ${y}L0 ${y-38}L${w} ${y}Q0 ${y+8} ${-w} ${y}Z`),'#4a9a86','#347566',3);f(c,pa(`M${-w*.45} ${y-20}L0 ${y-37}L${w*.45} ${y-20}Q0 ${y-12} ${-w*.45} ${y-20}Z`),'#fff')}},
 spire(c,r){if(r<.6){ob(c,pa('M-20 0V-74L-24 -74V-88H-14V-80H-5V-88H5V-80H14V-88H24V-74L20 -74V0Z'),'#6a4458','#4b2e40',3);ob(c,pa('M-6 -36V-52Q0 -60 6 -52V-36Z'),'#ffb03c',null,3)}else ob(c,pa('M-26 0L-10 -44L-4 -30L6 -70L14 -28L28 0Z'),'#4b2e40','#362030',3)},
};
const Scenery={
  cache:{},TW:780,
  get(i){return this.cache[i]??=this.make(BIOMES[i])},
  make(b){
    let s=b.n.length*97+b.prop.charCodeAt(0);const R=()=>(s=(s*16807)%2147483647)/2147483647;
    const T=this.TW,mk=(h,k)=>{const cv=document.createElement('canvas');cv.width=T*k;cv.height=h*k;const c=cv.getContext('2d');c.scale(k,k);return[cv,c]};
    const[far,fc]=mk(260,.5);[0,1].forEach(l=>{fc.beginPath();fc.moveTo(0,260);for(let x=0;x<=T;x+=6){const a=x/T*Math.PI*2;fc.lineTo(x,(l?150:80)-Math.sin(a*(l?3:2)+l*2)*30-Math.abs(Math.sin(a*(l?4:3)+1))*26)}fc.lineTo(T,260);fc.fillStyle=b.hill[l];fc.fill()});
    const[near,nc]=mk(460,2);const gy=120;
    nc.fillStyle=b.soil;nc.fillRect(0,gy,T,340);
    nc.fillStyle=b.ground;nc.beginPath();nc.moveTo(0,gy+34);nc.lineTo(0,gy-6);for(let x=0;x<=T;x+=4)nc.lineTo(x,gy-6+Math.sin(x/T*Math.PI*8)*2);nc.lineTo(T,gy+34);for(let x=T;x>=0;x-=13)nc.quadraticCurveTo(x-6.5,gy+(x/13%2<1?46:38),x-13,gy+32);nc.fill();
    nc.fillStyle=b.soil2;for(let k=0;k<46;k++){const x=20+R()*(T-40),y=gy+60+R()*260,w=8+R()*16;nc.fill(rr(x,y,w,w*.5,4))}
    for(let k=0;k<9;k++){const r=R();nc.save();nc.translate(44+k*86+R()*16,gy+2);const z=.7+R()*.4;nc.scale(z,z);PROPS[b.prop](nc,r);nc.restore()}
    nc.strokeStyle=b.edge;nc.lineWidth=2.4;nc.lineCap='round';for(let k=0;k<60;k++){const x=R()*T,y=gy+4+R()*26;nc.beginPath();nc.moveTo(x,y);nc.lineTo(x-2,y-5);nc.moveTo(x+3,y);nc.lineTo(x+5,y-5);nc.stroke()}
    return{b,far,near,gy};
  },
  draw(c,i,scroll,W,H,G){
    const k=this.get(i),g=c.createLinearGradient(0,0,0,G);g.addColorStop(0,k.b.sky[0]);g.addColorStop(1,k.b.sky[1]);c.fillStyle=g;c.fillRect(0,0,W,H);
    c.fillStyle='#ffffff55';c.beginPath();c.arc(300,G*.36,44,0,7);c.fill();c.fillStyle='#ffffff70';
    for(let q=0;q<3;q++){const x=((q*190-scroll*.08)%600+600)%600-80,y=G*(.22+q*.14);c.beginPath();c.ellipse(x,y,46,11,0,0,7);c.ellipse(x-12,y-9,20,13,0,0,7);c.ellipse(x+14,y-6,17,10,0,0,7);c.fill()}
    for(let x=-((scroll*.25)%this.TW);x<W;x+=this.TW)c.drawImage(k.far,x,G-232,this.TW,260);
    for(let x=-(scroll%this.TW);x<W;x+=this.TW)c.drawImage(k.near,x,G-k.gy,this.TW,460);
    const b=G-k.gy+460;if(b<H){c.fillStyle=k.b.soil;c.fillRect(0,b-1,W,H-b+1)}
  },
};
// 기사: 관절 없이 몸통·손·발·검을 따로 움직인다
const heroLook=(i,grade)=>{const k=CLASSES[Math.max(0,i)];return{body:k.body,wpn:k.wpn,hand:k.hand,scarf:k.scarf,gw:k.wpn!=='sword',drone:!!k.drone,grade}};
const drawMerc=(c,i,x,y,s,o)=>{const m=MERCS[i];drawKnight(c,x,y,s,{...o,body:m.body,wpn:m.wpn,scarf:m.scarf,hand:'hand'})};
function drawKnight(c,x,y,s,o){
  const{t=0,walk=0,atk=-1,hurt=0,grade=0,body='knight',hand='hand',face=1,freeze=0,combo=0,wp=t*12,wpn='sword',scarf,gw=false,drone=false}=o;
  c.save();c.translate(x,y);c.scale(s*face,s);
  const ph=walk?wp:t*3,bob=walk?Math.abs(Math.sin(ph))*4:Math.sin(ph)*1.2,fx=walk?Math.sin(ph)*8:0,fy=walk?Math.max(0,Math.cos(ph))*5:0,fy2=walk?Math.max(0,-Math.cos(ph))*5:0;
  let ang=.45,hx=22,hy=-20+bob,lean=0;
  if(atk>=0){const p=atk;if(p<.3){const q=p/.3;ang=.45-q*1.5;hx=22-q*20;hy-=q*14;lean=-.1*q}else if(p<.5){const q=(p-.3)/.2;ang=-1.05+q*3;hx=2+q*32;hy+=-14+q*14;lean=-.1+.28*q}else{const q=(p-.5)/.5;ang=1.95-q*1.5;hx=34-q*12;lean=.18*(1-q)}}
  let jump=0,flip=0;
  if(atk>=0&&combo===1){ // 올려베기
    const p=atk;if(p<.3){const q=p/.3;ang=.45+q*1.9;hx=22+q*4;hy=-20+bob+q*10;lean=.1*q}else if(p<.5){const q=(p-.3)/.2;ang=2.35-q*3.5;hx=26+Math.sin(q*3.14)*14;hy=-10+bob-q*32;lean=.1-.28*q}else{const q=(p-.5)/.5;ang=-1.15+q*1.6;hx=26-q*4;hy=-42+bob+q*22;lean=-.18*(1-q)}}
  if(atk>=0&&combo===2){ // 공중제비 내려찍기
    const p=atk;jump=Math.sin(Math.min(1,p/.5)*Math.PI)*46;flip=p<.42?p/.42*Math.PI*2:0;if(p<.42){ang=-.5;hx=10;hy=-40}else if(p<.6){ang=2;hx=34;hy=-16;lean=.2}else{const q=(p-.6)/.4;ang=2-q*1.55;hx=34-q*12;hy=-16-q*4;lean=.2*(1-q)}}
  if(wpn!=='sword'){const q=atk>=0?Math.sin(atk*Math.PI):0;jump=0;flip=0;lean=wpn==='bow'?-q*.1:0;ang=0;hx=wpn==='bow'?24-q*9:24;hy=-18+bob-(wpn==='staff'?q*20:4)}
  if(hurt>0&&atk<0)lean-=hurt*.18;
  Atlas.draw(c,'shadow',0,5,1.05*(1-jump/110));
  if(jump||flip){c.translate(0,-jump-36);c.rotate(flip);c.translate(0,36)}
  // 목도리 자락
  const col=scarf||(body==='rival'?'#5a7bff':body==='warlord'?'#2b2238':'#ff5a4d'),w=Math.sin(t*6)*(walk?7:4),len=walk?36:24;
  c.beginPath();c.moveTo(-16,-34-bob);c.quadraticCurveTo(-28,-36-bob+w*.5,-18-len,-28-bob+w);c.lineTo(-14-len,-18-bob+w);c.quadraticCurveTo(-28,-24-bob+w*.3,-14,-25-bob);c.closePath();c.fillStyle=col;c.fill();c.lineWidth=3;c.lineJoin='round';c.strokeStyle=INK;c.stroke();
  Atlas.draw(c,'foot',-9-fx,1-fy);Atlas.draw(c,'foot',9+fx,1-fy2);
  Atlas.draw(c,hand,-22,-12-bob,.95);
  const bf=body==='rival'||body==='warlord'?-1:1,sq=1-Math.sin(ph*2)*.012;
  Atlas.draw(c,body,0,-bob,bf,sq,lean,hurt);
  c.save();c.translate(hx,hy-bob*2);c.rotate(ang);Atlas.draw(c,wpn==='sword'||gw?wpn+grade:wpn,0,9);c.restore();
  Atlas.draw(c,hand,hx,hy-bob*2+10);
  if(drone){Atlas.draw(c,'drone',-24,-84+Math.sin(t*4)*4,.8);Atlas.draw(c,'drone',28,-90+Math.sin(t*4+2)*4,.8)}
  if(freeze){c.globalAlpha=.4;c.fillStyle='#8fe6ff';c.fill(rr(-30,-80,60,82,12))}
  c.restore();
}
