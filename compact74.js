// Condense ONLY the newly retained supplements, never the protected base.
// This is an exact partition if shorter, not a search for a minimum-size cover.
import {dedup74,parse74} from './tickets74.js'

const pretty = a=>a.map(n=>String(n).padStart(2,'0')).join(' ')
const key = q=>q.main.join(',')+'+'+q.extra.join(',')
const choose = (n,k)=>{
  let z=1
  for(let i=1;i<=k;i++)z=z*(n+1-i)/i
  return z
}

// A family of distinct equal-size sets is one legal group when it contains
// every k-subset of its union that includes its intersection. Cardinality
// suffices as all the sets already have this form. Otherwise split by a
// frequent variable; its presence/absence makes the branches disjoint.
function split(sets){
  if(sets.length===1)return [pretty(sets[0])]
  const freq=new Map()
  for(const set of sets)for(const n of set)freq.set(n,(freq.get(n)||0)+1)
  const fixed=[],free=[]
  for(const n of [...freq.keys()].sort((a,b)=>a-b)){
    if(freq.get(n)===sets.length)fixed.push(n)
    else free.push(n)
  }
  if(choose(free.length,sets[0].length-fixed.length)===sets.length){
    return [fixed.length?'胆 '+pretty(fixed)+' 拖 '+pretty(free):pretty(free)]
  }
  const pivot=free.reduce((a,b)=>freq.get(a)>=freq.get(b)?a:b)
  const yes=[],no=[]
  for(const set of sets)(set.includes(pivot)?yes:no).push(set)
  return [...split(yes),...split(no)]
}

// Only form a product when every member of one side has exactly the same
// family on the other. Try both directions to avoid fragmenting large groups.
function blocks(rows,side){
  const other=side==='extra'?'main':'extra'
  const bySide=new Map(),byFamily=new Map()
  for(const row of rows){
    const a=row[side],b=row[other],id=a.join(',')
    if(!bySide.has(id))bySide.set(id,{a,partners:[]})
    bySide.get(id).partners.push(b)
  }
  for(const {a,partners} of bySide.values()){
    const id=partners.map(b=>b.join(',')).sort().join('|')
    if(!byFamily.has(id))byFamily.set(id,{[side]:[],[other]:partners})
    byFamily.get(id)[side].push(a)
  }
  const lines=[]
  for(const {main,extra} of byFamily.values()){
    const front=split(main),rear=split(extra)
    for(const a of front)for(const b of rear)lines.push(a+' + '+b)
  }
  return lines
}

export function compact74(plan,text,g){
  // Keep invalid input errors visible; the fallback applies only to our regrouping.
  const {rows,kept,cleanText}=dedup74(plan,text,g)
  const singles={text:cleanText,groups:kept,kept}
  if(kept<2||kept>1500)return singles
  try {
    const retained=rows.filter(t=>t.status==='new')
    const a=blocks(retained,'extra'),b=blocks(retained,'main')
    const lines=b.length<a.length?b:a
    if(lines.length>=kept)return singles
    const result=lines.join('\n'),expanded=parse74(result,g)
    if(expanded.length!==kept)return singles
    const expected=new Set(retained.map(key))
    // Delete once per exact ticket. A duplicate, omission or extra fails closed.
    for(const q of expanded)if(!expected.delete(key(q)))return singles
    if(expected.size)return singles
    return {text:result,groups:lines.length,kept}
  } catch {return singles}
}
