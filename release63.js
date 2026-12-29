/* One set of navigation links. Never rewrite the underlying plans or use one game's basis for the other. */
;(() => {
  const file=location.pathname.split('/').pop()||'index.html'
  const initial=new URLSearchParams(location.search)
  const valid=g=>g==='ssq'||g==='dlt'
  const find=s=>document.querySelector(s)
  const anchors=[...document.querySelectorAll('a[data-jump63]')]
  const isFive=file==='five.html'
  const params=()=>new URLSearchParams(location.search)
  const ssqOnly=['ssq139-review.html','ssq148.html','ssq-shrink-study.html','blue-retention.html','spaced-study.html']
  function game(){
    if(file==='board66.html'){
      const board=find('[data-ready66]')
      if(valid(board?.dataset.ready66))return board.dataset.ready66
    }
    if(file==='review26148.html'||file==='cooling-trial.html')return 'dlt'
    if(ssqOnly.includes(file))return 'ssq'
    if(file==='index.html')return find('.games50 button[aria-pressed="true"]')?.dataset.game||params().get('game')
    if(file==='five.html'||file==='combo47.html'){
      const active=find('button#ssq[aria-pressed="true"],button#dlt[aria-pressed="true"]')
      if(active)return active.id
    }
    const active=find('button[data-game][aria-pressed="true"]')
    if(valid(active?.dataset.game))return active.dataset.game
    if(find('#gameDlt.selected'))return 'dlt'
    if(find('#gameSsq.selected'))return 'ssq'
    const selected=find('select#game,select#studyGame,select#game69')?.value
    if(valid(selected))return selected
    if(/^(#test|#recent|#)(dlt|ssq)$/.test(location.hash))return location.hash.slice(-3)
    return params().get('game')
  }
  function basis(g){
    if(!isFive)return null
    const row=find('#shape51 [data-base62]')
    if(row&&row.dataset.shape62===g&&/^\d{7}$/.test(row.dataset.base62))return row.dataset.base62
    const status=find('#status48')?.textContent.match(/^依据\s*(\d{7})\s*期/)
    return status?.[1]||null
  }
  function refresh(){
    const value=game()
    const g=valid(value)?value:'ssq',base=basis(g)
    for(const a of anchors){
      if(!a.isConnected)continue
      const u=new URL(a.href,location.href)
      if(u.origin!==location.origin||!u.pathname.endsWith('.html'))continue
      u.searchParams.set('game',g)
      if(u.searchParams.has('v'))u.searchParams.delete('v')
      if(['run63.html','atlas64.html','equal65.html'].includes(file)&&(u.pathname.endsWith('/five.html')||(u.pathname.endsWith('/run63.html')||u.pathname.endsWith('/atlas64.html')||u.pathname.endsWith('/equal65.html')))){
        const source=params(),prior=source.get('base')
        if(g===source.get('game')&&/^20\d{5}$/.test(prior||''))u.searchParams.set('base',prior)
        else u.searchParams.delete('base')
      }
      if(isFive&&(u.pathname.endsWith('/run63.html')||u.pathname.endsWith('/atlas64.html')||u.pathname.endsWith('/equal65.html'))){
        if(base)u.searchParams.set('base',base)
        else u.searchParams.delete('base')
        const label=a.querySelector('small')
        if(label)label.textContent=base?'基期 '+(g==='dlt'?base.slice(2):base):'查看最新期'
      }
      // Keep relative links for a site hosted in a repository subdirectory.
      const href='./'+u.pathname.split('/').pop()+u.search+u.hash
      if(href!==a.getAttribute('href'))a.setAttribute('href',href)
    }
  }
  // Legacy tools with no URL binding use their native, read-only game selectors.
  function start(){
    const g=initial.get('game')
    if(valid(g)){
      if(['trajectory.html','pool-lab-v186.html'].includes(file)){
        const select=find('select#game')
        if(select&&select.value!==g){select.value=g;select.dispatchEvent(new Event('change',{bubbles:true}))}
      }
      if(['optimizer-v185.html','method-column.html','compound-lab-v187.html'].includes(file)&&g!==game()){
        find('button[data-game="'+g+'"]')?.click()
      }
      if(['audit-v183.html','audit-v184.html'].includes(file)&&g!==game()){
        find(g==='ssq'?'#gameSsq':'#gameDlt')?.click()
      }
    }
    refresh()
  }
  let frame=0
  function later(){if(!frame)frame=requestAnimationFrame(()=>{frame=0;refresh()})}
  const observer=new MutationObserver(later)
  for(const node of document.querySelectorAll('button[data-game],button#ssq,button#dlt,#gameSsq,#gameDlt')){
    observer.observe(node,{attributes:true,attributeFilter:['aria-pressed','class']})
  }
  for(const id of ['status48','shape51','filters']){
    const n=document.getElementById(id)
    if(n)observer.observe(n,{childList:true})
  }
  if(file==='board66.html')observer.observe(document.body,{subtree:true,attributes:true,attributeFilter:['data-ready66']})
  document.addEventListener('change',later)
  document.addEventListener('click',e=>{
    if(e.target.closest('a[data-jump63]'))refresh()
    else if(e.target.closest('button'))later()
  },true)
  addEventListener('pageshow',later)
  addEventListener('popstate',later)
  addEventListener('hashchange',later)
  if(document.readyState==='loading'||document.readyState==='interactive')document.addEventListener('DOMContentLoaded',start,{once:true})
  else start()
})()
