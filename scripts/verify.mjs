import assert from 'node:assert/strict'
import {workspace,checkBundle,terms,read} from './toolkit.mjs'

const {cli}=workspace()
const report=read('proof/report.json')
for (const term of terms) {
  const {verify,cite,objectId}=checkBundle(cli,'proof',term)
  assert.deepEqual(verify,read('proof/'+term+'.verify.json'))
  assert.deepEqual(cite,read('proof/'+term+'.cite.json'))
  assert.deepEqual(cite.pack,read('proof/pin.json'))
  assert.deepEqual(report.links[term],{objectId,receipt:verify.receiptId})
  console.log(term,verify.receiptId,verify.integrity,verify.decision)
}
console.log('Checked all three saved queries and citations. Run npm run demo to rebuild and compare the decisions.')
