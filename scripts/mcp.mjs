import { spawn } from 'node:child_process'
import { createInterface } from 'node:readline'
import { once } from 'node:events'

export async function query(config, terms, env) {
  const child = spawn(process.execPath, ['node_modules/@knolo/mcp/bin/knolo-mcp.mjs', '--config', config], {
    stdio: ['pipe','pipe','inherit'], windowsHide: true, env
  })
  const done = once(child, 'close')
  const lines = createInterface({input:child.stdout,crlfDelay:Infinity})[Symbol.asyncIterator]()
  const send = data => child.stdin.write(JSON.stringify({jsonrpc:'2.0',...data})+'\n')
  let id = 0
  async function call(method, params) {
    send({id:++id,method,params})
    while (true) {
      const next = await lines.next()
      if (next.done) throw new Error('Unexpected end of MCP output')
      const msg = JSON.parse(next.value)
      if (msg.id !== id) continue
      if (msg.error || msg.result?.isError) throw Error(JSON.stringify(msg.error || msg.result))
      return msg.result
    }
  }
  const timeout = setTimeout(()=>child.kill(),30000)
  try {
    await call('initialize',{protocolVersion:'2025-06-18',capabilities:{},clientInfo:{name:'slotproof',version:'1.0.0'}})
    send({method:'notifications/initialized'})
    const records = {}
    for (const term of terms) {
      const result = await call('tools/call',{name:'knolo_search', arguments:{query:term}})
      records[term] = result.structuredContent ?? JSON.parse(result.content[0].text)
    }
    return records
  } finally {
    child.stdin.end()
    await done
    clearTimeout(timeout)
  }
}
