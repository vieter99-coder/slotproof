import {copyFileSync,existsSync,mkdirSync,readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {parseRule,runCases} from './check.mjs'
import {query} from './mcp.mjs'
import {workspace,read,write,terms,checkBundle} from './toolkit.mjs'

const {dir,env,box,cli} = workspace()
const config = dir+'/config.json'
const configMcp = resolve(dir,'out','knolo-mcp.json')
const dist = dir+'/public'
mkdirSync(dist)
const boxConfig = {
  grokHome:env.HOME,output:dir+'/out',agents:['mcp'],agentId:'mcp',autoRebuild:false,
  scopes:{files:{roots:['pack']},skills:{roots:[]},memory:{roots:[]},transcripts:{roots:[]}}
}
write(config,boxConfig)
box('build','--config',config)
const exported = box('export','--config',config,'--out',dir+'/export','--license','Apache-2.0')
assert.equal(exported.ok,true)
assert.deepEqual(exported.findings,[])
assert.equal(exported.images.length,1)
const [img] = exported.images
assert.equal(img.scope,'files')
assert.equal(img.chunks,3)
copyFileSync(img.path,dist+'/files.v5')
const pin = {byteSha256:img.sha256,stateRoot:img.stateRoot}
write(dist+'/pin.json',pin)
if(existsSync('proof/pin.json')) {
  assert.deepEqual(pin,read('proof/pin.json'),'The rebuilt image differs from the submitted one.')
}
const found = await query(configMcp,terms,env)
const rules = {}
const links = {}
for (const term of terms){
  const {hits,receipts} = found[term]
  assert.equal(hits.length,1)
  const hit = hits[0]
  assert.equal(hit.imageId,'files')
  assert.equal(hit.stateRoot,pin.stateRoot)
  assert.equal(hit.receiptId,receipts[0].receiptId)
  const bundle = dist+'/'+term+'.receipt.json'
  const exported = cli('receipt','export',hit.receiptId,'--config',configMcp,'--out',bundle)
  assert.equal(exported.ok,true)
  const {verify,cite,objectId} = checkBundle(cli,dist,term)
  assert.equal(objectId,hit.objectId)
  assert.equal(verify.receiptId,hit.receiptId)
  const source = {relaydirection:'direction',slotledger:'tokens',branchmatrix:'coverage'}[term]
  const doc = readFileSync('pack/'+source+'.md','utf8').trim()
  assert.equal(hit.excerpt.split('\n\n').slice(1).join('\n\n').trim(),doc)
  rules[term] = parseRule(term,hit.excerpt)
  links[term] = {objectId,receipt:hit.receiptId}
  write(dist+'/'+term+'.verify.json',verify)
  write(dist+'/'+term+'.cite.json',cite)
  console.log(term,verify.receiptId,verify.integrity,verify.decision)
}
const rows = runCases(read('fixtures/catalog.json'),rules)
write(dist+'/report.json',{links,rows})
if(existsSync('proof/report.json')){
  assert.deepEqual(read('proof/report.json').rows,rows)
  for(const term of terms) assert.equal(links[term].objectId,read('proof/report.json').links[term].objectId)
}
console.log('Rebuilt image',pin.byteSha256)
for (const row of rows) console.log(row.verdict.padEnd(7),row.id.padEnd(20),row.defects.map(d=>d.code).join(', '))
console.log('Evidence:',dist)
