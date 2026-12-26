// Coordinates are [ball, chronological row]. Only a template's unique lowest
// corner may project below the observed draws. Never wrap or cross pools.
export function trace67(g,rows){
 if(!Array.isArray(rows)||!['ssq','dlt'].includes(g))throw Error('走势图输入有误')
 const L=rows.length,history=[],future=[]
 if(L<2)return {history,future}
 const polygons=new Set(['box','par','trap','dia'])
 const order=['repeat','step','skip','v','iv','box','par','trap','dia']
 // Each tilted outline is stored as side, top, other side, bottom.
 // The two side vertices may be on different dates.
 const templates=[]
 for(const k of [-1,1]){
  templates.push(['box',[[k,1],[0,0],[-2*k,2],[-k,3]]]) // sides (1,1),(-2,2)
  templates.push(['box',[[2*k,1],[0,0],[-k,2],[k,3]]]) // sides (2,1),(-1,2)
  templates.push(['trap',[[k,1],[0,0],[-k,1],[k,3]]])
  for(let w=1;w<=3;w++)templates.push(['par',[[k*w,1],[0,0],[0,2],[k*w,3]]])
 }
 for(let w=1;w<=3;w++)templates.push(['dia',[[-w,1],[0,0],[w,1],[0,2]]])
 for(const side of ['main','extra']){
  const max=g==='dlt'?(side==='main'?35:12):(side==='main'?33:16)
  const seen=new Set(),hits=rows.map(r=>{
   const a=r[side]
   if(!Array.isArray(a)||a.some(x=>!Number.isInteger(x)||x<1||x>max)||new Set(a).size!==a.length)throw Error('走势号码无效')
   return new Set(a)
  })
  const candidates=new Map()
  function add(type,pts){
   const [n,i]=pts[pts.length-1],next=i===L
   if(i>L||n<1||n>max||(!next&&!hits[i].has(n)))return
   // Upstream generation tests every other point against the historical sets.
   const id=type+'|'+pts.map(a=>a[1]*64+a[0]).sort((a,b)=>a-b).join('.')
   if(seen.has(id))return
   seen.add(id)
   if(!next){
    history.push({type,side,pts:polygons.has(type)?pts.concat([pts[0]]):pts})
    return
   }
   if(!candidates.has(n))candidates.set(n,{side,n,types:[],paths:[]})
   const item=candidates.get(n)
   if(!item.types.includes(type))item.types.push(type)
   item.paths.push({type,side,pts})
  }
  for(let i=1;i<=L;i++){
   // Historical vertical strokes join each adjacent pair. Extending them
   // requires at least two observed hits, just like all other projections.
   if(i<L)for(const a of hits[i-1])if(hits[i].has(a))add('repeat',[[a,i-1],[a,i]])
   for(const gap of [1,2]){
    const start=i-2*gap,middle=i-gap
    if(start<0)continue
    for(const a of hits[start])for(const b of hits[middle]){
     const d=b-a
     if(Math.abs(d)>3)continue
     const pts=[[a,start],[b,middle]]
     if(gap===2)add('skip',[...pts,[b+d,i]])
     else if(d===0){if(i===L)add('repeat',[...pts,[a,i]])}
     else{
      add('step',[...pts,[b+d,i]])
      add(d<0?'v':'iv',[...pts,[a,i]])
     }
    }
   }
   for(const [type,t] of templates){
    const start=i-t[3][1]
    if(start<0)continue
    for(const x of hits[start]){
     if(!hits[start+t[0][1]].has(x+t[0][0])||!hits[start+t[2][1]].has(x+t[2][0]))continue
     add(type,t.map(([dx,dy])=>[x+dx,start+dy]))
    }
   }
   // Horizontal bases always have two bottom corners. They are historical
   // outlines only, even if their upper edge has already been observed.
   if(i===L)continue
   for(let h=1;h<=2&&h<=i;h++){
    const a=hits[i-h],b=hits[i]
    for(const x of a)for(let w=1;w<=3;w++)if(a.has(x+w)){
     for(const shift of [-2,-1,0,1,2]){
      const u=x+shift
      if(b.has(u)&&b.has(u+w))add(shift?'par':'box',[[x,i-h],[x+w,i-h],[u+w,i],[u,i]])
     }
     if(w===1||w===3){
      const u=x+(w===1?-1:1),v=x+w+(w===1?1:-1)
      if(b.has(u)&&b.has(v))add('trap',[[x,i-h],[x+w,i-h],[v,i],[u,i]])
     }
    }
   }
  }
  const age=p=>p.pts.slice(0,-1).reduce((sum,[,i])=>sum+L-i,0)
  const byRule=(a,b)=>order.indexOf(a)-order.indexOf(b)
  for(const item of candidates.values()){
   item.types.sort(byRule)
   item.paths.sort((a,b)=>age(a)-age(b)||byRule(a.type,b.type)||a.pts.flat().join(',').localeCompare(b.pts.flat().join(',')))
  }
  const totalAge=x=>x.paths.reduce((s,p)=>s+age(p),0)
  future.push(...[...candidates.values()].sort((a,b)=>b.types.length-a.types.length||b.paths.length-a.paths.length||totalAge(a)-totalAge(b)||a.n-b.n))
 }
 return {history,future}
}
