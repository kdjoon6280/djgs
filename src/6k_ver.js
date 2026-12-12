// ───────── 6k. 새 버전 알림 ─────────
// 앱·브라우저를 오래 켜 두면 옛 버전이 계속 돌아서 운영자 선물·수정 같은 새 기능이 안 먹는다.
// 몇 분마다 서버의 version.txt를 확인해서 바뀌었으면 '새로고침' 안내를 띄운다 (로그인 화면이면 바로 새로고침).
const Ver={seen:false,
  async check(){if(this.seen||!/^https?:/.test(location.protocol))return;let v='';try{v=(await (await fetch('version.txt?t='+Date.now(),{cache:'no-store'})).text()).trim()}catch{return}
    if(!/^v[\w.-]+$/.test(v)||v===BUILD_VER)return;this.seen=true;if(App.mode==='gate'){location.reload();return}
    document.body.insertAdjacentHTML('beforeend',`<div class="verb">새 버전(${v})이 나왔어요 <button data-a="verup">새로고침</button></div>`)}};
App.act.verup=function(){Save.put?.();Net.push?.(true);setTimeout(()=>location.reload(),600)};
setTimeout(()=>Ver.check(),8000);setInterval(()=>{if(!document.hidden)Ver.check()},180000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)Ver.check()});
