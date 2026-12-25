import { readFileSync } from 'node:fs'
import test from 'node:test'
import assert from 'node:assert/strict'
import { parseRule, inspect, runCases } from '../scripts/check.mjs'

const files = {slotledger:'tokens',branchmatrix:'coverage',relaydirection:'direction'}
const read = p=>readFileSync(p,'utf8')
const rules = Object.fromEntries(Object.entries(files).map(([k,f])=>[k,parseRule(k,read('pack/'+f+'.md'))]))
const catalog = JSON.parse(read('fixtures/catalog.json'))
const result = runCases(catalog,rules)
for (const item of catalog.cases) {
  test(item.id,()=>{
    const row = result.find(x=>x.id===item.id)
    assert.equal(row.verdict,item.expect)
    assert.deepEqual(row.defects.map(x=>x.code),item.codes)
  })
}
test('all 12 assignments across the two supported frames',()=>{
  const actors = ['ticket','sender','recipient']
  let passed=0, rejected=0
  for(const model of rules.relaydirection.approved) {
    for(const a of actors) for(const b of actors.filter(s=>s!==a)) {
      const names = [a,b,actors.find(s=>s!==a && s!==b)]
      const handoff = model.replace(/\{\w+\}/g,()=>'{'+names.shift()+'}')
      const {verdict,defects} = inspect(catalog.en,{...catalog.zh,handoff},rules)
      if(handoff===model) { assert.equal(verdict,'PASS'); passed++ }
      else { assert.equal(verdict,'BLOCK'); assert.equal(defects[0].code,'ROLE'); rejected++ }
    }
  }
  assert.deepEqual([passed,rejected],[2,10])
})
test('do not evaluate arbitrary regexes or combine ambiguous rule sources',()=>{
  assert.throws(()=>parseRule('slotledger','RULE {"id":"slotledger","pattern":".+"}'))
  assert.throws(()=>parseRule('relaydirection','RULE {}\nRULE {}'))
})
test('source contract mismatch stops evaluation',()=>{
  assert.throws(()=>inspect({...catalog.en,handoff:'changed'},catalog.zh,rules))
})
test('token inequality alone never gets labeled a reversal',()=>{
  const row = inspect(catalog.en,{...catalog.zh,handoff:'{recipient} 将 {ticket} 转给了 {recipient}。'},rules)
  assert.deepEqual(row.defects.map(x=>x.code),['COUNT'])
})
