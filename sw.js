/* V18.3: network-first PWA, preserve existing V18 app and avoid stale audit bundle. */
const CACHE='dual-lottery-v18.46.1-method-column';
const ASSETS=['./number-reasons.js?v=18.46.1','./selection-trace.js?v=18.46.1','./stage-flow.css?v=18.46.1','./stage-flow.js?v=18.46.1','./selection-ui.js?v=18.46.1','./coverage-choice.js','./coverage-view.js','./global-shapes.js','./ticket-signals.js','./signals.html','./signals.css','./signal-study.js','./signals-ui.js','./rear-track.js','./rear-track-view.js','./pattern-ui.js','./pattern-plot.js','./pattern-study.js','./pattern-study.html','./chart-patterns.js','./pattern-report.js','./pattern.css','./rear-methods.js','./joint-rule.js','./joint-config.js','./engine.js','./spaced-paths.js','./spaced-study.html','./ssq139-review.html','./choice-summary.js','./blue-retention.html','./ssq-shrink-study.html','./wide-trend.js','./pool-review.js','./cooling-trial.html','./kill-audit.html','./outer-audit.js','./shrink-audit.js','./joint-validation.html','./joint-view.js?v=18.46.1','./joint-view.js','./core.js','./issue-context.js','./unified-rule.js?v=18.46.1','./unified-rule.js','./stage-report.html','./stage-report-ui.js','./stage-report-view.js','./evidence.js','./column-input.js','./method-column.html','./stage-audit.js','./trajectory.html','./trajectory.js','./trajectory-ui.js','./trajectory.css','./position-study.js','./selection-engine.js','./selection-engine.js?v=18.31','./selection.html','./selection-ui.js','./selection.css','./selection-data.json','./startup-recovery.js?v=18.0','./audit-v183.html?v=18.3','./audit-v184.html?v=18.4','./optimizer-v185.html?v=18.5','./pool-lab-v186.html?v=18.6','./compound-lab-v187.html?v=18.7','./v187-core.js?v=18.7','./v187-ui.js?v=18.7','./decision-engine.js?v=18.0','./decision-ui.js?v=18.0','./issue-context.js?v=18.0','./','./index.html','./styles.css?v=18.46.1','./core.js?v=18.0','./engine.js?v=18.0','./app.js?v=18.46.1','./coverage.js?v=18.0','./multiwindow.js?v=18.0','./shape-engine.js?v=18.0','./shape-ui.js?v=18.0','./review-ui.js?v=18.46.1','./evidence.js?v=18.0','./multiwindow-ui.js?v=18.0','./official_latest.json','./icon.svg','./manifest.webmanifest'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>e.waitUntil(Promise.all([caches.keys().then(keys=>Promise.all(keys.filter(x=>x!==CACHE).map(x=>caches.delete(x)))),self.clients.claim()])));
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET')return;
 const u=new URL(e.request.url);if(u.origin!==self.location.origin)return;
 if(['history.json','research.json','health.json','selection-data.json'].some(x=>u.pathname.endsWith('/'+x))){
  e.respondWith((async()=>{
   const cache=await caches.open(CACHE);
   try{const response=await fetch(e.request,{cache:'no-store'});if(response.ok)await cache.put(e.request,response.clone());return response;}
   catch(error){const saved=await cache.match(e.request);if(saved)return saved;throw error;}
  })());return;
 }
 if(e.request.mode==='navigate'){e.respondWith(fetch(e.request).then(r=>{if(r.ok){const clone=r.clone();caches.open(CACHE).then(cache=>cache.put(e.request,clone));}return r}).catch(()=>caches.match(e.request).then(r=>r||caches.match('./index.html'))));return;}
 e.respondWith(fetch(e.request).then(n=>{if(n.ok){const copy=n.clone();caches.open(CACHE).then(c=>c.put(e.request,copy));}return n}).catch(()=>caches.match(e.request)));
});
