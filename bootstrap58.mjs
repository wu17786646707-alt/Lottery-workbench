import fs from 'node:fs'
import {prepare58} from './archive58.js'
const read=s=>JSON.parse(fs.readFileSync(s+'.json','utf8'))
const file='seeds58.js'
if(fs.lstatSync(file).isSymbolicLink())throw Error('Invalid seed file')
if(fs.readFileSync(file,'utf8')==='export const seeds58={}\n'){
 const s=prepare58(read('history'),read('research').records,read('health'),new Date())
 console.log('V18.58 • independent eligible pending comparisons:',Object.keys(s).length)
 fs.writeFileSync(file,'export const seeds58='+JSON.stringify(s)+'\n')
}else console.log('Independent records already sealed. No writes.')
