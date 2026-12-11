// ───────── 2b. 회사 테마: 무대(회사 층) · 사무실 몬스터 · 보스 ─────────
// 몬스터·보스의 이름(id)은 그대로 두고 그림만 바꾼다 → 능력치·도감·저장 데이터는 영향 없음
function paperStack(c,a,b,top){
  ob(c,pa('M-28 -2L-26 -15L26 -17L28 -2Q0 3 -28 -2Z'),a,b);
  ob(c,pa('M-25 -15L-27 -28L24 -31L27 -16Z'),a,b,3);
  ob(c,pa('M-23 -28L-20 -43L23 -42L25 -30Z'),a,b,3);
  st(c,pa('M-12 -38H14M-12 -34H6'),'#9aa6bb',2);
  st(c,pa('M10 -48V-40Q10 -36 14 -36Q18 -36 18 -40V-46'),'#8a94ad',2.6);
  eyes(c,-6,-22,7,4.6);st(c,pa('M-11 -9Q-6 -6 -1 -9'));if(top)top(c);
}
function cabinet(c,a,b,eye){
  ob(c,rr(-22,-9,16,10,4),b,null);ob(c,rr(6,-9,16,10,4),b,null);
  ob(c,rr(-27,-72,54,64,5),a,b);
  for(const y of[-66,-45,-24]){ob(c,rr(-21,y,42,17,3),a,null,2.6);ob(c,rr(-7,y+6,14,4,2),'#d8dee8',null,2)}
  ob(c,rr(-19,-62,38,10,4),INK,null,1);f(c,el(-10,-57,3.6,4),eye);f(c,el(4,-57,3.6,4),eye);
  ob(c,el(-37,-30,11,13),a,b);ob(c,el(36,-30,11,13),a,b);
}
const OFFICE_SPRITES={
 slime:c=>paperStack(c,'#fff','#dfe3ea'),
 slimeF:c=>paperStack(c,'#fff1d6','#f2c08a',c=>{ob(c,pa('M-14 -44Q-18 -56 -10 -64Q-6 -56 -2 -54Q2 -64 8 -66Q9 -54 13 -46Z'),'#ffd84a','#ff7a3c')}),
 slimeP:c=>{st(c,pa('M-22 -4L-29 2M-6 -2V4M10 -2V4M22 -4L29 2'),INK,3.4);slime(c,'#b27be0','#8450bd',c=>{st(c,pa('M-12 -34Q-16 -46 -22 -48M0 -37Q2 -49 8 -51'),INK,3);f(c,el(-22,-48,3.4),'#ff5a7d');f(c,el(8,-51,3.4),'#ff5a7d');st(c,pa('M6 -16L2 -12L6 -8M14 -16L18 -12L14 -8'),'#fff',2.2)})},
 shroom:c=>{ob(c,pa('M0 -36Q-26 -42 -32 -62Q-12 -62 0 -42Z'),'#63b84a','#448f37',3);ob(c,pa('M0 -36Q24 -46 30 -70Q8 -66 0 -44Z'),'#74c95a','#4f9a3f',3);ob(c,pa('M0 -38Q-8 -60 0 -78Q8 -60 0 -38Z'),'#5aae45','#3f8a33',3);
   ob(c,pa('M-20 -30L-16 -2Q0 3 16 -2L20 -30Z'),'#e0794a','#b8573a');ob(c,rr(-23,-37,46,9,3),'#ef8a5a','#c86a42',3);eyes(c,-4,-19,7,4.4);ob(c,el(-6,-9,3.6,3),INK,null,1)},
 ...Object.fromEntries([['bat','#ffe066','#f2bd2c'],['batI','#8fd0ff','#59a8e0']].map(([n,a,b])=>[n,c=>{c.translate(0,-6);
   for(const k of[-1,1])ob(c,pa(`M${k*14} -30Q${k*30} -46 ${k*40} -32Q${k*30} -30 ${k*14} -20Z`),'#fff','#dfe3ea',3);
   ob(c,pa('M-16 -42H16V-16L8 -8H-16Z'),a,b);ob(c,pa('M16 -16H8V-8Z'),b,null,2.4);st(c,pa('M-10 -14H4'),'#0002',2);eyes(c,-4,-28,6,4)}])),
 beetle:c=>{ob(c,pa('M-35 -2V-11H31L33 -2Q0 3 -35 -2Z'),'#3a3f52','#282c3b');st(c,pa('M-30 -12H28'),'#c9d1df',3);
   ob(c,pa('M-37 -13Q-38 -31 -17 -33L29 -27Q35 -22 31 -13Z'),'#ef5350','#bf3440');f(c,pa('M-28 -27Q-20 -31 -8 -31L-8 -28Q-20 -28 -28 -24Z'),'#ffffff55');
   ob(c,el(27,-17,5),'#8a94ad',null,2.4);eyes(c,-14,-22,6,4.2);brow(c,-14,-29,6)},
 cactus:c=>{st(c,pa('M0 -30L-16 0M0 -30L16 0M0 -30V0'),INK,6);st(c,pa('M0 -30L-16 0M0 -30L16 0M0 -30V0'),'#8a94ad',2.6);
   ob(c,rr(-22,-60,46,30,7),'#e6e9f0','#b9c0cf');st(c,pa('M10 -54V-36M15 -54V-36'),'#9aa6bb',2.2);
   ob(c,el(-22,-45,10),'#59c8ff','#3a8fd0',3);f(c,el(-25,-48,3.4),'#fff');eyes(c,2,-48,6,3.8)},
 skull:c=>{ob(c,pa('M-14 -3Q-17 -25 0 -27Q17 -25 14 -3Q0 2 -14 -3Z'),'#e8edf5','#c3cbd8');ob(c,pa('M-2 -25H2L4 -11L0 -6L-4 -11Z'),'#d9534f',null,2.2);
   ob(c,pa('M-22 -40Q-24 -62 0 -62Q24 -62 22 -40Q20 -27 0 -27Q-20 -27 -22 -40Z'),'#b4d99a','#8fb676');
   ob(c,pa('M-23 -46Q-23 -67 0 -67Q23 -67 23 -50Q11 -58 -3 -55Q-14 -53 -23 -46Z'),'#3a3752',null,3);
   f(c,el(-12,-41,6.5,5),'#8fb676');f(c,el(2,-41,6.5,5),'#8fb676');eyes(c,-5,-43,7,3.8);st(c,pa('M-12 -33L-9 -31L-6 -33L-3 -31L0 -33'),INK,2.2)},
 snowman:c=>{ob(c,rr(-18,-44,36,44,6),'#f4f6fa','#cfd6e2');ob(c,rr(-23,-31,8,6,2),'#ef5350',null,2.2);ob(c,rr(-23,-22,8,6,2),'#59c8ff',null,2.2);
   ob(c,pa('M-15 -44Q-17 -73 0 -73Q17 -73 15 -44Z'),'#9fd8ff','#5fb0e8');f(c,pa('M-9 -66Q-10 -52 -7 -48'),'#fff8');st(c,pa('M-9 -66Q-10 -52 -7 -48'),'#fff',2.6);
   ob(c,rr(-6,-79,12,8,2),'#3a8fd0',null,2.6);eyes(c,0,-58,6,3.8);st(c,pa('M-4 -50Q0 -47 4 -50'))},
 imp:c=>{for(const k of[-1,1])st(c,pa(`M${k*7} -48Q${k*14} -56 ${k*8} -64`),'#fff',4);
   ob(c,pa('M-18 -40L-14 -4Q0 2 14 -4L18 -40Z'),'#fff','#dfe3ea');ob(c,pa('M-17 -31L-15 -15H15L17 -31Z'),'#b5794a','#8f5a32',2.6);
   ob(c,rr(-21,-46,42,8,3),'#5a4a4a','#41353a',3);eyes(c,-3,-23,6,3.4);brow(c,-3,-29,6);st(c,pa('M-8 -9Q-3 -12 2 -9'))},
 // 보스
 stump:c=>{ob(c,rr(-38,-8,14,9,3),'#3a3f52',null);ob(c,rr(24,-8,14,9,3),'#3a3f52',null);
   ob(c,rr(-40,-50,80,44,6),'#e6e9f0','#b9c0cf');for(const y of[-30,-18])st(c,pa(`M-34 ${y}H34`),'#9aa6bb',2.4);
   ob(c,pa('M-40 -44L-58 -50L-58 -40L-40 -34Z'),'#fff','#dfe3ea',3);ob(c,pa('M-40 -28Q-58 -22 -54 -10Q-46 -16 -40 -20Z'),'#fff','#dfe3ea',3);
   ob(c,rr(-44,-68,88,18,5),'#8f9ab3','#6f7a92');ob(c,rr(18,-64,20,10,3),'#2d2838',null,2);f(c,el(23,-59,2),'#7ff5d6');f(c,el(31,-59,2),'#ff5a4d');
   ob(c,rr(-30,-46,42,14,6),INK,null,1);f(c,el(-21,-39,4,4.5),'#ff5a4d');f(c,el(-4,-39,4,4.5),'#ff5a4d');brow(c,-12,-48,8)},
 golem:c=>cabinet(c,'#8fa3b8','#6d8199','#ffef9a'),
 golemI:c=>{ob(c,rr(-22,-9,16,10,4),'#41353a',null);ob(c,rr(6,-9,16,10,4),'#41353a',null);
   ob(c,rr(-28,-72,56,64,8),'#5a4a4a','#41353a');ob(c,rr(-24,-80,48,10,4),'#8f9ab3','#6f7a92',2.6);
   ob(c,rr(-18,-64,36,14,5),INK,null,1);f(c,el(-8,-57,3.6,4),'#7ff5d6');f(c,el(6,-57,3.6,4),'#7ff5d6');
   ob(c,rr(-8,-44,16,8,3),'#8f9ab3',null,2.4);ob(c,pa('M-10 -24L-8 -12H8L10 -24Z'),'#fff','#dfe3ea',2.4);f(c,el(0,-23,8,2),'#6d442a');
   st(c,pa('M-4 -30Q-8 -34 -4 -38M4 -30Q0 -34 4 -38'),'#fff',2.4);ob(c,el(-38,-30,11,13),'#5a4a4a','#41353a');ob(c,el(37,-30,11,13),'#5a4a4a','#41353a')},
 toad:c=>{ob(c,rr(-26,-8,14,9,3),'#1f1a2e',null);ob(c,rr(12,-8,14,9,3),'#1f1a2e',null);
   ob(c,rr(-32,-66,64,60,5),'#2d2838','#1f1a2e');for(let i=0;i<5;i++){const y=-60+i*11;ob(c,rr(-26,y,52,8,2),'#3f3a52',null,1.6);f(c,el(-20,y+4,1.6),i%2?'#5fd07a':'#ffcf5a');f(c,el(-15,y+4,1.6),i===2?'#ff5a4d':'#5fd07a')}
   ob(c,rr(-8,-49,30,13,5),INK,null,1);f(c,el(0,-42.5,3.4,4),'#ff7a3c');f(c,el(13,-42.5,3.4,4),'#ff7a3c');
   ob(c,pa('M-12 -66Q-16 -78 -8 -86Q-4 -78 0 -76Q4 -86 10 -88Q10 -76 14 -68Z'),'#ffd84a','#ff7a3c',3)},
 // 임원층 보스: 전무님 (기사 모양 몸통에 양복을 입힌다)
 warlord:c=>{c.scale(-1,1);ob(c,pa('M-19 -7Q-24 -34 0 -38Q24 -34 19 -7Q0 -1 -19 -7Z'),'#2d2838','#1f1a2e');
   ob(c,pa('M-7 -37L0 -22L7 -37Z'),'#fff',null,2.4);ob(c,pa('M-2 -35H2L4 -20L0 -15L-4 -20Z'),'#d9534f',null,2.2);
   skinHead(c);ob(c,pa('M-27 -44Q-31 -78 0 -79Q30 -78 27 -52Q20 -64 6 -66Q-10 -66 -18 -56Q-20 -48 -22 -42Z'),'#c9ccd6','#9aa0ae');
   for(const x of[5,18]){f(c,el(x,-49,2.6,3.2),INK);st(c,el(x,-49,6),INK,2.4)}st(c,pa('M11 -49H12'),INK,2.4);
   st(c,pa('M0 -58L10 -55M23 -58L14 -55'),INK,3.2);ob(c,pa('M4 -40Q11 -44 18 -40Q11 -37 4 -40Z'),'#9aa0ae',null,2)},
 handW:c=>ob(c,el(0,-10,7.5),'#ffdfc4','#f2c09c',3,-2,-2),
 swordX:c=>{c.translate(0,-9);st(c,pa('M0 6V-50'),INK,6);st(c,pa('M0 6V-50'),'#c9d1df',3);ob(c,pa('M-2 -48Q-2 -58 8 -58Q14 -56 12 -50L4 -46Z'),'#dfe6f0','#8a94ad',2.8);ob(c,rr(-4,-2,8,14,3),'#2d2838',null,2.6)},
};
const OFFICE_SIZE={shroom:[38,84],slimeF:[36,72],toad:[46,92],stump:[62,84],imp:[34,70],snowman:[34,82]};
for(const s of GAME_SPRITES){const d=OFFICE_SPRITES[s[0]];if(d)s[3]=d;const z=OFFICE_SIZE[s[0]];if(z){s[1]=z[0];s[2]=z[1]}}
GAME_SPRITES.push(['swordX',16,70,OFFICE_SPRITES.swordX]);

// 회사 층 소품: 바닥(y=0)에 선다
Object.assign(PROPS,{
 lobby(c,r){if(r<.4){ob(c,pa('M-14 0L-12 -22H12L14 0Z'),'#e0794a','#b8573a',3);ob(c,pa('M0 -22Q-26 -30 -24 -58Q-6 -54 0 -28Q6 -60 24 -64Q26 -36 0 -22Z'),'#63b84a','#448f37',3)}
   else if(r<.75){ob(c,rr(-34,-26,68,26,8),'#c07a52','#9a5a38',3);ob(c,rr(-38,-40,14,40,6),'#c07a52','#9a5a38',3);ob(c,rr(24,-40,14,40,6),'#c07a52','#9a5a38',3)}
   else{ob(c,rr(-3,-60,6,60,2),'#8a94ad',null,2.4);ob(c,rr(-18,-86,36,28,4),'#fff','#dfe3ea',3);st(c,pa('M-10 -78H10M-10 -71H6'),'#59c8ff',3)}},
 meeting(c,r){if(r<.5){ob(c,rr(-40,-82,80,52,4),'#fff','#e3e8f0',3);st(c,pa('M-30 -70L-10 -56L6 -66L26 -46'),'#ef5350',3);st(c,pa('M-30 -44H0'),'#59c8ff',3);st(c,pa('M-30 -30L-36 0M30 -30L36 0'),'#8a94ad',4)}
   else{ob(c,rr(-14,-36,28,22,6),'#4a566b','#353f52',3);ob(c,rr(-16,-16,32,8,3),'#4a566b','#353f52',3);st(c,pa('M0 -8V0M-10 0H10'),INK,4)}},
 server(c,r){ob(c,rr(-24,-96,48,96,4),'#2d2838','#1f1a2e',3);for(let i=0;i<7;i++){const y=-90+i*13;ob(c,rr(-18,y,36,9,2),'#3f3a52',null,1.4);f(c,el(-12,y+4.5,1.8),(i+Math.round(r*7))%3?'#2ee6c4':'#ffcf5a')}},
 night(c,r){ob(c,rr(-40,-34,80,8,3),'#8a6a4a','#6d5036',3);st(c,pa('M-34 -26V0M34 -26V0'),INK,4);
   ob(c,rr(-18,-64,36,26,4),'#2d2838',null,3);f(c,rr(-14,-60,28,18,2),r<.5?'#7ff5d6':'#9fc4f5');ob(c,rr(-4,-38,8,4,1),'#2d2838',null,2);
   if(r>.4){ob(c,pa('M22 -34L24 -46H34L36 -34Z'),'#fff','#dfe3ea',2.4);st(c,pa('M27 -50Q25 -54 27 -58'),'#fff',2)}},
 exec(c,r){if(r<.45){ob(c,rr(-30,-100,60,100,3),'#7a4a32','#5a3424',3);for(let i=0;i<4;i++){const y=-92+i*24;ob(c,rr(-24,y,48,18,2),'#5a3424',null,1.6);for(let k=0;k<6;k++)f(c,rr(-21+k*7,y+3+(k%2)*2,5,15-(k%2)*2,1),['#ef5350','#59c8ff','#ffd84a','#5fd07a'][(k+i)%4])}}
   else if(r<.75){ob(c,rr(-4,-30,8,30,2),'#d8a24a',null,2.4);ob(c,el(0,-46,18),'#59c8ff','#3a8fd0',3);st(c,pa('M-14 -52Q0 -44 14 -52M-6 -62Q2 -46 -4 -30'),'#5fd07a',3);ob(c,rr(-14,-4,28,6,2),'#d8a24a',null,2.4)}
   else{ob(c,pa('M-12 0L-10 -24H10L12 0Z'),'#2d2838',null,3);ob(c,pa('M0 -24Q-30 -40 -18 -84Q0 -70 0 -40Q2 -86 22 -96Q34 -56 0 -24Z'),'#3f8a33','#2f6a26',3)}},
});

// 실내 무대: 벽 + 창문(도시 풍경) + 바닥 타일 + 천장 조명
Object.assign(Scenery,{
  make(b){
    let s=b.n.length*97+b.prop.charCodeAt(0);const R=()=>(s=(s*16807)%2147483647)/2147483647;
    const T=this.TW,mk=(h,k)=>{const cv=document.createElement('canvas');cv.width=T*k;cv.height=h*k;const c=cv.getContext('2d');c.scale(k,k);return[cv,c]};
    // 먼 층: 창문과 바깥 풍경 (서버실은 창문 대신 케이블)
    const[far,fc]=mk(260,.5);
    if(b.prop==='server'){fc.strokeStyle=b.hill[0];fc.lineWidth=3;for(let k=0;k<6;k++){fc.globalAlpha=.25+k*.08;fc.beginPath();fc.moveTo(0,40+k*30);for(let x=0;x<=T;x+=60)fc.lineTo(x,40+k*30+((x/60+k)%2?8:-8));fc.stroke()}fc.globalAlpha=1;for(let x=30;x<T;x+=130){fc.fillStyle=b.hill[1];fc.fillRect(x,20,70,220)}}
    else for(let x=24;x<T;x+=156){fc.fillStyle=b.edge;fc.fillRect(x-6,24,132,196);fc.fillStyle=b.hill[0];fc.fillRect(x,30,120,184);
      fc.fillStyle=b.hill[1];let bx=x;while(bx<x+120){const w=14+R()*22,h=40+R()*110;fc.fillRect(bx,214-h,Math.min(w,x+120-bx),h);if(b.prop==='night'){fc.fillStyle='#ffd84a';for(let q=0;q<4;q++)if(R()<.6)fc.fillRect(bx+3+R()*(w-8),214-h+8+R()*(h-16),4,5);fc.fillStyle=b.hill[1]}bx+=w+2}
      fc.fillStyle='#ffffff30';fc.fillRect(x+8,36,10,172);fc.fillStyle=b.edge;fc.fillRect(x+58,30,4,184)}
    // 가까운 층: 걸레받이 + 바닥 + 소품
    const[near,nc]=mk(460,2);const gy=120;
    nc.fillStyle=b.soil;nc.fillRect(0,gy,T,340);
    nc.fillStyle=b.ground;nc.fillRect(0,gy,T,10);
    nc.strokeStyle=b.soil2;nc.lineWidth=2.4;for(let y=gy+34;y<gy+340;y+=34){nc.beginPath();nc.moveTo(0,y);nc.lineTo(T,y);nc.stroke()}
    for(let x=0;x<T;x+=52){for(let y=gy+10,i=0;y<gy+340;y+=34,i++){nc.beginPath();const ox=i%2?26:0;nc.moveTo(x+ox,y);nc.lineTo(x+ox,y+34);nc.stroke()}}
    nc.fillStyle=b.edge;nc.fillRect(0,gy-8,T,8);
    for(let k=0;k<7;k++){const r=R();nc.save();nc.translate(50+k*110+R()*16,gy-6);const z=.75+R()*.3;nc.scale(z,z);PROPS[b.prop](nc,r);nc.restore()}
    return{b,far,near,gy};
  },
  draw(c,i,scroll,W,H,G){
    const k=this.get(i),g=c.createLinearGradient(0,0,0,G);g.addColorStop(0,k.b.sky[0]);g.addColorStop(1,k.b.sky[1]);c.fillStyle=g;c.fillRect(0,0,W,H);
    // 천장 조명
    const lit=k.b.prop==='night'||k.b.prop==='server';for(let x=-((scroll*.4)%140);x<W;x+=140){c.fillStyle=lit?'#ffffff22':'#ffffffaa';c.fillRect(x+20,G*.06,90,8);c.fillStyle=lit?'#ffffff08':'#ffffff22';c.beginPath();c.moveTo(x+20,G*.06+8);c.lineTo(x+110,G*.06+8);c.lineTo(x+130,G*.06+90);c.lineTo(x,G*.06+90);c.fill()}
    for(let x=-((scroll*.25)%this.TW);x<W;x+=this.TW)c.drawImage(k.far,x,G-262,this.TW,260);
    for(let x=-(scroll%this.TW);x<W;x+=this.TW)c.drawImage(k.near,x,G-k.gy,this.TW,460);
    const b=G-k.gy+460;if(b<H){c.fillStyle=k.b.soil;c.fillRect(0,b-1,W,H-b+1)}
  },
});
{const g=GAME_SPRITES.find(s=>s[0]==='ghost'),o=g[3];g[3]=c=>{o(c);c.font='900 11px sans-serif';c.textAlign='center';c.lineWidth=3;c.strokeStyle='#fff';c.strokeText('404',-4,-40);c.fillStyle='#5a4a8a';c.fillText('404',-4,-40)}}
