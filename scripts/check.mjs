// Pure, bounded catalog checks. The input is flat JSON, not executable templates.
export function parseRule(term, text) {
  const lines = text.split(/\r?\n/).filter(line => line.startsWith('RULE '))
  if (lines.length !== 1) throw Error('Expected exactly one machine rule for ' + term)
  const rule = JSON.parse(lines[0].slice(5))
  if (rule.id !== term) throw Error('Mismatched rule id: ' + term)
  if (term === 'slotledger' && (rule.pattern !== '[{]([A-Za-z][A-Za-z0-9_]*)[}]' ||
      rule.reserved !== '{}｛｝')) throw Error('Unsupported token dialect')
  if (term === 'relaydirection' && (!Array.isArray(rule.approved) || !rule.approved.length ||
      rule.approved.some(x => typeof x !== 'string' || !x.includes('{')))) throw Error('Missing frames')
  if (term === 'branchmatrix' && (!Array.isArray(rule.keys) || !rule.keys.includes('handoff') ||
      new Set(rule.keys).size !== rule.keys.length)) throw Error('Invalid branch list')
  return rule
}

function parse(text, policy) {
  const slots = []
  const fragments = []
  let start = 0
  for (const m of text.matchAll(new RegExp(policy.pattern, 'gu'))) {
    fragments.push(text.slice(start,m.index))
    slots.push(m[1])
    start = m.index + m[0].length
  }
  fragments.push(text.slice(start))
  if (fragments.some(f => [...f].some(ch => policy.reserved.includes(ch)))) return null
  return {slots, frame:JSON.stringify(fragments)}
}

export function inspect(en, zh, rules) {
  const {slotledger,branchmatrix,relaydirection} = rules
  const defects = []
  const add = (key,code,rule,detail) => defects.push({key,code,rule,detail})
  const same = (a,b) => JSON.stringify(a) === JSON.stringify(b)
  if (!same(Object.keys(en).sort(),[...branchmatrix.keys].sort()) ||
      en.handoff !== relaydirection.source) throw Error('Unrecognized source contract')
  for (const key of branchmatrix.keys) {
    const src = parse(en[key],slotledger)
    if (!src || !en[key].trim()) throw Error('Invalid source: ' + key)
    if (!Object.hasOwn(zh,key)) { add(key,'MISSING','branchmatrix','No entry'); continue }
    if (typeof zh[key] !== 'string' || !zh[key].trim()) { add(key,'EMPTY','branchmatrix','No usable text'); continue }
    const dst = parse(zh[key],slotledger)
    if (!dst) { add(key,'SYNTAX','slotledger','Malformed or non-ASCII braces'); continue }
    const want = [...src.slots].sort(), got = [...dst.slots].sort()
    if (!same(want,got)) {
      add(key,'COUNT','slotledger','Expected ['+want.join(', ')+'], found ['+got.join(', ')+']')
      continue
    }
    if (key !== 'handoff') continue
    const known = relaydirection.approved.map(t=>parse(t,slotledger)).find(t=>t?.frame === dst.frame)
    if (!known) {
      add(key,'FRAME','relaydirection','Unknown wording. Send to bilingual review.')
    } else if (!same(known.slots,dst.slots)) {
      add(key,'ROLE','relaydirection','Expected '+known.slots.join(' → ')+', found '+dst.slots.join(' → '))
    }
  }
  for(const key of Object.keys(zh).sort()) {
    if(!branchmatrix.keys.includes(key)) add(key,'EXTRA','branchmatrix','Not part of the source contract')
  }
  const verdict = defects.some(d=>d.code !== 'FRAME') ? 'BLOCK' : defects.length ? 'REVIEW' : 'PASS'
  return {verdict,defects}
}

export function runCases(catalog, rules) {
  return catalog.cases.map(item=>{
    const target = {...catalog.zh}
    for (const [key,value] of Object.entries(item.patch)) {
      if (value === null) delete target[key]
      else target[key] = value
    }
    const result = inspect(catalog.en,target,rules)
    const correct = result.verdict === item.expect &&
      JSON.stringify(result.defects.map(x=>x.code)) === JSON.stringify(item.codes)
    if (!correct) throw Error('Unexpected finding in '+item.id+': '+JSON.stringify(result))
    const rendered = target.handoff.replace(/\{(\w+)\}/g, (all,k)=>catalog.sample[k] ?? all)
    return {id:item.id,...result,rendered}
  })
}
