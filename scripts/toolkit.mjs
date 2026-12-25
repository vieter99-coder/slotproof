import {execFileSync} from 'node:child_process'
import {mkdirSync,mkdtempSync,readFileSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'

export const read = path=>JSON.parse(readFileSync(path,'utf8'))
export const write = (path,obj)=>writeFileSync(path,JSON.stringify(obj,null,2)+'\n',{flag:'wx'})
export const terms = ['relaydirection','slotledger','branchmatrix']
export function workspace(){
  mkdirSync('.build',{recursive:true})
  const dir = mkdtempSync(resolve('.build','run-'))
  const home = dir+'/home'
  mkdirSync(home)
  const env = Object.fromEntries(['SYSTEMROOT','SystemRoot','WINDIR','PATH','Path','PATHEXT','LANG','LC_ALL'].filter(k=>process.env[k]).map(k=>[k,process.env[k]]))
  Object.assign(env,{HOME:home,USERPROFILE:home,GROK_HOME:home,TMP:home,TEMP:home,TMPDIR:home})
  function invoke(bin,...args) {
    const out = execFileSync(process.execPath,['node_modules/@knolo/'+bin+'.mjs',...args],
      {env,encoding:'utf8',windowsHide:true,timeout:30000})
    return JSON.parse(out)
  }
  return {dir,env,box:(...a)=>invoke('box/bin/knolo-box',...a),cli:(...a)=>invoke('cli/bin/knolo',...a)}
}

export function checkBundle(cli,dir,term){
  const bundle = dir+'/'+term+'.receipt.json'
  const image = dir+'/files.v5'
  const verify = cli('receipt','verify',bundle,'--pack',image)
  const cite = cli('receipt','cite',bundle,'--pack',image)
  assert.equal(verify.ok,true)
  assert.equal(verify.decision,'allow')
  assert.equal(verify.integrity,'record-and-replay')
  const {receipt:r,pack} = read(bundle)
  assert.equal(r.query,term)
  assert.equal(r.hitCount,1)
  assert.equal(r.returned.length,1)
  assert.equal(r.receiptId,verify.receiptId)
  assert.deepEqual(cite.pack,pack)
  assert.equal(verify.byteSha256,pack.byteSha256)
  assert.equal(verify.stateRoot,pack.stateRoot)
  return {verify,cite,objectId:r.returned[0].objectId}
}
