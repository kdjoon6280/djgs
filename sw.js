// 대기업총무팀 서비스 워커: 한 번 열면 인터넷이 약해도 실행된다.
// 게임 파일은 '먼저 네트워크, 안 되면 저장본'이라 새 버전이 올라오면 바로 바뀐다.
const C='djgs-v1213i';
const CORE=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(CORE)).catch(()=>{}));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==C).map(n=>caches.delete(n)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;
  // 같은 사이트 파일은 브라우저 캐시(깃허브 10분)를 건너뛰고 서버에 '바뀌었나' 확인 → 업데이트가 바로 보인다
  const same=new URL(r.url).origin===location.origin;
  e.respondWith((same?fetch(r.url,{cache:'no-cache',credentials:'same-origin'}):fetch(r)).then(res=>{if(res.ok&&(same||/fonts\.(googleapis|gstatic)\.com/.test(r.url))){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp))}return res}).catch(()=>caches.match(r).then(m=>m||caches.match('index.html'))))});
