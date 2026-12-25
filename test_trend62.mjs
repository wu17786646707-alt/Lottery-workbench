import test from 'node:test'
import assert from 'node:assert/strict'
import {mountTrend62,ticketShape62} from './trend62.js'

// Local fixtures test layout and view transitions. They never enter the data files.
const ssq={main:[4,13,19,22,23,29],extra:[13]}
const dlt={main:[2,17,18,23,32],extra:[5,12]}
function expectFields(markup,main,extra){
 const cols=[...markup.matchAll(/data-shape62="(\w+)"[^>]*>[^<]+<b>([^<]+)/g)]
 assert.deepEqual(cols.map(c=>c[1]),Array(2).fill(['odd','big','prime','road','sum','span','zone']).flat())
 assert.deepEqual(cols.map(c=>c[2]),[...main,...extra])
}
test('62 • 各注两区显示七项形态、球号属性，01 单列，单蓝跨度不计',()=>{
 const a=ticketShape62('ssq',ssq)
 expectFields(a,['4:2','4:2','4:2:0','0:4:2','110','25','1:3:2'],['1:0','1:0','1:0:0','0:1:0','13','—','0:0:1'])
 assert.match(a,/奇 · 大 · 质 · 1 路 · 三区/)
 expectFields(ticketShape62('dlt',dlt),['2:3','3:2','3:2:0','1:0:4','92','30','1:3:1'],['1:1','1:1','1:1:0','1:0:1','17','7','0:1:1'])
 const match=ticketShape62('ssq',ssq,ssq)
 assert.equal(match.match(/aria-label="与开奖相同"/g).length,13)
 assert.equal(ticketShape62('dlt',dlt,dlt).match(/aria-label="与开奖相同"/g).length,14)
 const pool=ticketShape62('ssq',{main:Array.from({length:23},(_,i)=>i+1),extra:[1,2,3,4,5,6]},ssq)
 assert.match(pool,/整池统计/)
 assert.match(pool,/01 单列/)
 assert.doesNotMatch(pool,/aria-label="与开奖相同"/)
 assert.equal(ticketShape62('ssq',{...ssq,extra:[17]}),'')
 assert.equal(ticketShape62('dlt',{...dlt,extra:[1,1]}),'')
})
function host(){
 const events={},nodes=new Map()
 return {innerHTML:'',querySelector(selector){
   if(!nodes.has(selector))nodes.set(selector,{})
   return nodes.get(selector)
  },addEventListener(type,fn){assert.ok(!events[type]);events[type]=fn},
  click(dataset){events.click({target:{closest:()=>({dataset})}})},
  change(field,value){events.change({target:{dataset:{pick62:field},value}})},
  search(value){this.querySelector('[data-search62]').value=value;this.click({find62:''})}}
}
test('62 • 按期查询、切换两区与彩种，无原档只显示实际开奖，错误期不替换',()=>{
 const helper=host()
 mountTrend62(helper,'ssq',[])
 assert.match(helper.innerHTML,/同步开奖/)
 const rows=[{...ssq,date:'2020-01-05',issue:'2020002'},{...ssq,date:'2020-01-02',issue:'2020001'}]
 mountTrend62(helper,'ssq',rows)
 assert.match(helper.innerHTML,/第 2020002 期/)
 assert.match(helper.innerHTML,/无可核对的开奖前原单/)
 assert.doesNotMatch(helper.innerHTML,/已锁定|data-issue62="0"|class="t62-kept" aria-label=/)
 helper.click({issue62:'2'})
 assert.match(helper.innerHTML,/第 2020001 期/)
 helper.click({step62:'-1'})
 assert.match(helper.innerHTML,/第 2020002 期/)
 helper.search('2020001')
 assert.match(helper.innerHTML,/第 2020001 期/)
 helper.search('2020999')
 assert.match(helper.querySelector('.t62-msg').textContent,/未找到/)
 assert.match(helper.innerHTML,/第 2020001 期/)
 helper.change('side','extra')
 assert.match(helper.innerHTML,/蓝球走势及形态/)
 mountTrend62(helper,'dlt',rows.map(r=>({...r,...dlt})))
 helper.search('20001')
 assert.match(helper.innerHTML,/第 20001 期/)
 helper.change('side','extra')
 assert.match(helper.innerHTML,/后区走势及形态/)
 helper.click({step62:'top'})
 assert.match(helper.innerHTML,/第 20002 期/)
 assert.doesNotMatch(helper.innerHTML,/红球|蓝球|NaN|undefined/)
})
test('62 • 按已结算原档切换六个层级，标明号码覆盖，清除冲突记录',()=>{
 const helper=host()
 const actual={...ssq,date:'2020-01-05',issue:'2020002'}
 const rows=[actual,{main:[1,2,3,4,5,6],extra:[4],date:'2020-01-02',issue:'2020001'}]
 const pick={main:[1,2,3,4,5,6],extra:[13]},comp={main:[1,2,3,4,5,6,13,19],extra:[1,13]}
 const joint={stages:[comp,comp,comp,pick],review:{panel:Array(3).fill([comp,comp,comp,pick])}}
 const record={game:'ssq',id:'fixture',targetDate:actual.date,status:'settled',actual,
  baseIssue:rows[1].issue,createdAt:'2020-01-03T06:00:00.000Z',primaryCompoundMode:'analyst',
  policy:'research-v18.56-coverage',joint,compoundPicks:[{mode:'analyst',...comp}],
  picks:['analyst','veteran','trend'].map(mode=>({mode,...pick}))}
 mountTrend62(helper,'ssq',rows,{records:[record]})
 assert.match(helper.innerHTML,/原单 fixture/)
 assert.match(helper.innerHTML,/池内覆盖 3 \+ 1/)
 assert.match(helper.innerHTML,/04 选中并开出/)
 assert.match(helper.innerHTML,/22 已开出/)
 assert.match(helper.innerHTML,/01 已选/)
 assert.equal(helper.innerHTML.match(/class="t62-profile"/g).length,7)
 for(const k of ['A','B','C','big','mid','comp']){
  helper.change('stage',k)
  const cards=helper.innerHTML.split('class="t62-legend"')[0]
  assert.match(cards,k.length===1?/命中 1 \+ 1/:/池内覆盖 3 \+ 1/)
 }
 helper.change('side','extra')
 assert.match(helper.innerHTML,/13 选中并开出/)
 mountTrend62(helper,'ssq',rows,{records:[record,record]})
 assert.doesNotMatch(helper.innerHTML,/原单 fixture|选中并开出"/)
 assert.match(helper.innerHTML,/无可核对的开奖前原单/)
})

