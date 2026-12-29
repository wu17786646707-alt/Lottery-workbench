// The exact key is one complete sorted single. Same front numbers alone never count.
// Input is for ONE draw, game and basic unit. No storage, network, issue or plan edits.
const MAX = 10000
function check(ok,msg) { if (!ok) throw new Error(msg) }
function rules(g) {
  check(g==='dlt'||g==='ssq','请选择双色球或大乐透')
  return g==='dlt'
    ? [{k:5,max:35,name:'前区'},{k:2,max:12,name:'后区'}]
    : [{k:6,max:33,name:'红球'},{k:1,max:16,name:'蓝球'}]
}
const sorted = a => [...a].sort((a,b)=>a-b)
const pad = a => a.map(n=>String(n).padStart(2,'0')).join(' ')
const lineOf = q => pad(q.main)+' + '+pad(q.extra)
function validate(a,r) {
  check(Array.isArray(a) && a.length>0 && a.length<=r.max &&
        [...a].every(n=>Number.isInteger(n)&&n>=1&&n<=r.max),
        r.name+'号码应为 01 至 '+r.max+' 之间的整数')
  check(new Set(a).size===a.length,r.name+'有重复号码，请检查同区号码或胆码与拖码是否重叠')
}
function readPart(s,r) {
  const a=s.trim().replace(new RegExp('^'+r.name+'\\s*:?\\s*'),'')
  const numbers = str=>{
    // Require explicit separators. Do not reinterpret negative numbers or packed digits.
    const t=str.trim().replace(/\s*[,、]\s*/g,' ').trim()
    check(!/^[,、]|[,、]$|[,、]\s*[,、]/.test(str.trim()) && /^\d{1,2}(?:\s+\d{1,2})*$/.test(t),
          r.name+'格式错误，请用空格或逗号分隔一至两位号码')
    return t.split(/\s+/).map(Number)
  }
  let fixed=[],free
  if(/[胆拖]/.test(a)) {
    const m=a.match(/^胆码?\s*:?\s*([^胆拖]+?)拖码?\s*:?\s*([^胆拖]+)$/)
    check(m,r.name+'胆拖需写成「胆 01 拖 02 03 …」')
    fixed=numbers(m[1]);free=numbers(m[2])
    check(fixed.length<r.k,r.k===1?'蓝球不能设胆':r.name+'最多设 '+(r.k-1)+' 个胆')
  } else free=numbers(a)
  const all=[...fixed,...free]
  validate(all,r)
  check(all.length>=r.k,r.name+'至少需要 '+r.k+' 个不同号码')
  const need=r.k-fixed.length
  let count=1
  for(let i=1;i<=need;i++) count=count*(free.length+1-i)/i
  return {fixed,free:sorted(free),need,count,size:all.length}
}
function choices({fixed,free,need}) {
  const out=[],work=[...fixed]
  function walk(i,k) {
    if(!k){out.push(sorted(work));return}
    for(let j=i;j<=free.length-k;j++){
      work.push(free[j]);walk(j+1,k-1);work.pop()
    }
  }
  walk(0,need)
  return out
}
function expand(out,m,e,label) {
  check(m.count*e.count<=MAX-out.length,'单次最多展开 '+MAX+' 注，请减少组合数量')
  const front=choices(m),rear=choices(e)
  for(const a of front)for(const b of rear)out.push({main:[...a],extra:[...b],label})
}
// Only skip recognized section titles of the saved plan, and verify any amounts.
// Unknown headers, malformed tickets, multiplier suffixes or period strings must fail.
export function parse74(text,g) {
  const [main,extra]=rules(g)
  check(typeof text==='string' && text.length<=350000,'请粘贴不超过 35 万字符的号码文本')
  const out=[]
  let section=null,total=null,metadata=false
  function finish() {
    if(!section)return
    const n=out.length-section.start
    check(n>0,'第 '+section.line+' 行分组下没有号码')
    if(section.expected!=null)check(section.count===section.expected,'第 '+section.line+' 行声明的组数与实际号码行数不符')
    if(section.cost!=null)check(2*n===section.cost,'第 '+section.line+' 行分组金额与号码不符，按一倍应为 '+(2*n)+' 元')
  }
  const lines=text.split(/\r\n?|\n|\u2028|\u2029/)
  for(const [idx,raw] of lines.entries()) {
    const s=raw.replace(/[０-９＋，：]/g,c=>String.fromCharCode(c.charCodeAt(0)-65248)).trim()
    if(!s)continue
    const num=idx+1
    check(s.length<=512,'第 '+num+' 行过长，请每行只放一组号码')
    let m=s.match(/^(双色球|大乐透)?\s*基本投注\s*(\d{1,7})\s*元$/)
    if(m){
      check(!metadata&&!out.length,'基本投注总额标题只能位于开头')
      if(m[1])check(m[1]===(g==='ssq'?'双色球':'大乐透'),'标题彩种不符')
      total=Number(m[2]);metadata=true;continue
    }
    const block=s.match(/^(\d{1,2})\s*\+\s*(\d{1,2})\s*(复式|单式)(?:([一二三四五六七八九十两]|\d{1,5})[组注])?(?:\s*(\d{1,7})\s*元)?$/)
    const banker=s.match(/^前区(\d)胆(\d{1,2})拖,后区不设胆,以下三行各打一次,共(\d{1,7})元$/)
    if(block||banker) {
      finish()
      check(!banker||g==='dlt','第 '+num+' 行的胆拖标题与彩种不符')
      const cost=block?block[5]:banker[3],title=block?.[4]?.replace('两','二')
      const expected=banker?3:!title?null:Number(title)||'零一二三四五六七八九十'.indexOf(title)
      section={start:out.length,line:num,block,banker,cost:cost==null?null:Number(cost),expected,count:0}
      metadata=true;continue
    }
    try {
      const clean=s.replace(/^(?:主复式|复式|单式|[ABC]\s*(?:数据|经验|走势|单式))\s*:?\s*/,'')
      const parts=clean.split('+')
      check(parts.length===2,'每行写一组号码，前后两区请用一个 + 隔开。请移除期号、倍数和其他说明')
      const a=readPart(parts[0],main),b=readPart(parts[1],extra)
      if(section?.block) {
        const [,u,v,tag]=section.block
        check(a.size===Number(u)&&b.size===Number(v)&&(a.count*b.count===1)===(tag==='单式'),'号码与分组标题不符')
      }
      if(section?.banker) {
        const [,d,t]=section.banker
        check(a.fixed.length===Number(d)&&a.free.length===Number(t)&&!b.fixed.length,'号码与胆拖标题不符')
      }
      expand(out,a,b,'第 '+num+' 行')
      if(section)section.count++
    } catch(e) { throw new Error('第 '+num+' 行，'+e.message) }
  }
  finish()
  check(!metadata||out.length,'标题下没有可核对的号码')
  check(total==null||total===2*out.length,'标题总额与号码不符，按一倍应为 '+(2*out.length)+' 元')
  return out
}
function baseKeys(plan,g) {
  const spec=rules(g),keys=new Set()
  check(plan?.comp && Array.isArray(plan.singles)&&plan.singles.length===3,'缺少完整主复式或三组单式，请先核对原单')
  for(const [i,ticket] of [plan.comp,...plan.singles].entries()){
    const parts=spec.map((r,j)=>{
      const a=ticket?.[j?'extra':'main']
      validate(a,r)
      const count=r.k+(i?0:(j?1:2))
      check(a.length===count,'工作台原单的'+r.name+'数量不符，请核对彩种及原单')
      return choices({fixed:[],free:a,need:r.k})
    })
    for(const main of parts[0])for(const extra of parts[1]){
      const key=lineOf({main,extra})
      check(!keys.has(key),'工作台原单已有重复整注，请先核对原单')
      keys.add(key)
    }
  }
  return keys
}
// The workbench plan is protected. Export only extra singles. A repeated match
// against that plan is classified as "base" on every occurrence, never counted twice.
export function dedup74(plan,text,g) {
  const fixed=baseKeys(plan,g),addedKeys=new Set(),clean=[],dups=[]
  let vsBase=0,internal=0
  const rows=parse74(text,g).map(ticket=>{
    const line=lineOf(ticket)
    let status='new'
    if(fixed.has(line)){status='base';vsBase++}
    else if(addedKeys.has(line)){status='internal';internal++}
    else {addedKeys.add(line);clean.push(line)}
    if(status!=='new')dups.push(line)
    return {...ticket,status,line}
  })
  const base=fixed.size,added=rows.length,total=base+added,kept=clean.length,unique=base+kept
  const duplicates=vsBase+internal
  return {base,added,total,vsBase,internal,duplicates,unique,cost:2*total,uniqueCost:2*unique,
    saved:2*duplicates,kept,cleanText:clean.join('\n'),duplicateText:dups.join('\n'),rows}
}
