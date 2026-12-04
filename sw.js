/* Fitlog v5.1.0 · 서비스워커
   - 화면(index.html)은 항상 네트워크에서 새로 받아 새 버전이 바로 뜨게 한다 (network-first)
   - 이미지·아이콘 같은 자산은 캐시 우선, 뒤에서 조용히 갱신한다 (stale-while-revalidate)
   - 새 버전이 설치되면 기다리지 않고 바로 활성화하고, 예전 캐시는 지운다
*/
const CACHE = 'fitlog-v5.1.0';   /* v5.1.0 · 기본 휴식 우선 · 부위별 종목 순서 선택 · 지난 세트 자동 세팅 — 예전 캐시는 activate에서 삭제 */

self.addEventListener('install', function(e){
  self.skipWaiting();
});

self.addEventListener('activate', function(e){
  e.waitUntil(
    caches.keys().then(function(keys){
      return Promise.all(keys.filter(function(k){ return k !== CACHE; }).map(function(k){ return caches.delete(k); }));
    }).then(function(){ return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function(e){
  const req = e.request;
  if (req.method !== 'GET') return;
  let url;
  try { url = new URL(req.url); } catch(err) { return; }
  if (url.origin !== self.location.origin) return;

  /* 화면은 네트워크 우선 — 실패(오프라인)할 때만 캐시본 */
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req, { cache: 'no-store' }).then(function(res){
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then(function(c){ c.put(req, copy); });
        }
        return res;
      }).catch(function(){
        return caches.match(req).then(function(hit){ return hit || caches.match('./index.html'); });
      })
    );
    return;
  }

  /* 자산은 캐시 우선 + 갱신 */
  e.respondWith(
    caches.open(CACHE).then(function(c){
      return c.match(req).then(function(hit){
        const net = fetch(req).then(function(res){
          if (res && res.ok) c.put(req, res.clone());
          return res;
        }).catch(function(){ return hit; });
        return hit || net;
      });
    })
  );
});
