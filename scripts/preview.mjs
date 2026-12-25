import {readFileSync,writeFileSync} from 'node:fs'
import {parseRule} from './check.mjs'
import {read} from './toolkit.mjs'

const names = {relaydirection:'direction',slotledger:'tokens',branchmatrix:'coverage'}
const rules = Object.fromEntries(Object.entries(names).map(([term,name])=>[term,parseRule(term,readFileSync('pack/'+name+'.md','utf8'))]))
const code = readFileSync('scripts/check.mjs','utf8').replaceAll('export function','function')
const data = JSON.stringify({rules,catalog:read('fixtures/catalog.json'),report:read('proof/report.json'),pin:read('proof/pin.json')}).replaceAll('<','\\u003c')
const page = readFileSync('scripts/page.html','utf8')
writeFileSync('index.html',page.replace('/* RULE ENGINE */',()=>code).replace('/* DEMO DATA */',()=>data))
