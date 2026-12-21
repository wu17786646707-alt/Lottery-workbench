import fs from 'node:fs'
import {lab53,kinds53,sides53} from './lab53.js'
import {ledger48} from './dist48.js'
import {consecutive47,valid47} from './combo47.js?v=18.48'
import assert from 'node:assert/strict'
const g=process.argv[2],start=Number(process.argv[3]||0),end=Number(process.argv[4]||1e9)
const arr=JSON.parse(fs.readFileSync(new URL('history.json',import.meta.url)))[g].filter(d=>d.issue<='2026145').reverse()
assert.ok(consecutive47(arr,g))
const led=ledger48(g)
for(let i=0;i<arr.length&&i<end+60;i++){
 if(i>=start+60){
  const past=arr.slice(0,i).reverse(),b=lab53(past,g,{book:led.read(),types:true})
  const {issue,main,extra,date}=arr[i],d={issue,main,extra,date}
  const bans=sides53.map(s=>{const f=b.geo[s].all.find(x=>x.ban);return [f.n,+f.recover,+d[s].includes(f.n),f.ten,f.twenty,f.thirty]})
  const projection=Object.fromEntries(kinds53.map(t=>[t,sides53.map(s=>{const a=b.geo[s].all.filter(f=>f.patterns.some(p=>p.kind===t));return [a.length,a.filter(f=>d[s].includes(f.n)).length]})]))
  for(const pool of Object.values(b.individual))assert.ok(valid47(pool,g,23,6))
  process.stdout.write(JSON.stringify({d,base:past[0].issue,plans:b.plans,bans,individual:b.individual,projection})+'\n')
 }
 led.push(arr[i])
}
