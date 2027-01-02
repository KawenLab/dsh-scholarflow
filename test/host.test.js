import {test} from 'node:test'
import assert from 'node:assert/strict'
import {ask, apply, extractProfile, fetchFeed} from '../index.js'

const question = '比较两张表的结论'
const papers = [{title:'样本一',text:'只见摘要'}, {title:'样本二',text:'表 2'}]

function runtime(chunks) {
  const calls = []
  const services = {
    agentDefaultModel: {currentSelection:()=>({model:'test-model',provider:'test-provider'})},
    llm: {async *stream(options) {
      calls.push(options)
      yield* chunks
    }}
  }
  return {calls,get:key=>services[key]}
}

test('keeps model reasoning private and assigns one source ID per paper',async()=>{
  const ctx = runtime([
    {type:'reasoning-delta',text:'internal'}, {type:'text-delta',text:'[P1] '},
    {type:'text-delta',text:'[P2]'}, {type:'finish',reason:{kind:'stop'}}
  ])
  const result = await ask(ctx,{question,papers},new AbortController().signal)
  assert.deepEqual(result,{answer:'[P1] [P2]',model:'test-model'})
  const input = JSON.parse(ctx.calls[0].messages[0].content[0].text)
  assert.deepEqual(input.papers.map(paper=>paper.id),['P1','P2'])
  assert.equal(input.question,question)
  assert.equal(ctx.calls[0].tools,undefined)
})

test('does not reuse session or past evidence for a new paper',async()=>{
  const ctx = runtime([{type:'text-delta',text:'结果'}])
  for (const paper of papers) await ask(ctx,{question,papers:[paper]},new AbortController().signal)
  assert.notEqual(ctx.calls[0].sessionId,ctx.calls[1].sessionId)
  assert.doesNotMatch(ctx.calls[1].messages[0].content[0].text,/样本一/)
})

test('blocks out-of-scope requests before spending tokens',async()=>{
  const ctx=runtime([])
  for (const batch of [[],Array(13).fill(papers[0])]) {
    await assert.rejects(ask(ctx,{question,papers:batch},new AbortController().signal),/1–12/)
  }
  assert.equal(ctx.calls.length,0)
})

test('rejects incomplete, failed or cancelled output',async()=>{
  const run = chunks=>ask(runtime(chunks),{question,papers},new AbortController().signal)
  await assert.rejects(run([]),/空内容/)
  await assert.rejects(run([{type:'text-delta',text:'partial'},{type:'finish',reason:{kind:'error'}}]),/请求失败/)
  await assert.rejects(ask(runtime([{type:'text-delta',text:'late'}]),{question,papers},AbortSignal.abort()),{name:'AbortError'})
})

test('rejects unsupported feed locations before a network request',async()=>{
  for (const url of ['http://example.com/feed','file:///tmp/notes','https://localhost/rss','https://127.0.0.1/feed','https://site.local/feed','https://user@example.org/feed','https://example.org:444/']) {
    await assert.rejects(fetchFeed(url,new AbortController().signal),/HTTPS/)
  }
})

test('plugin uses the DSH API channel and rejects foreign or unmarked requests',async()=>{
  const ctx=runtime([{type:'text-delta',text:'answer'}])
  let route
  let dispose
  const host={
    inject(names,start){start({...ctx,effect:start=>start()})},
    connection:{fetch:{register(value){route=value;return ()=>{route=null}}}},
    effect(start){dispose=start()}
  }
  apply({inject(names,start){start(host)}})
  assert.equal(route.path,'/api/scholarflow/v1')
  assert.deepEqual(route.methods,['POST'])
  async function post(extra={}){
    const request=new Request('http://localhost'+route.path,{
      method:'POST',headers:{'content-type':'application/json','x-scholarflow':'1',...extra},
      body:JSON.stringify({operation:'ask',question,papers})
    })
    const response=await route.fetch(request)
    return response.status
  }
  assert.equal(await post({'sec-fetch-site':'cross-site'}),403)
  assert.equal(await post({'x-scholarflow':''}),403)
  assert.equal(await post(),200)
  assert.equal(ctx.calls.length,1)
  dispose()
  assert.equal(route,null)
})

test('extracts a bounded editable research profile',async()=>{
  const ctx=runtime([{type:'text-delta',text:'```json\n'+JSON.stringify({
    interests:[
      {name:' 蛋白设计 ',keywords:'protein, 蛋白质, protein design',exclude:'ecology',weight:9},
      {name:'',keywords:'ignored'},
      {name:'病毒学',keywords:'virus, 病毒',weight:2}
    ],
    exclude:'ecology'
  })+'\n```'}])
  const result=await extractProfile(ctx,{description:'我研究蛋白设计和病毒学'},new AbortController().signal)
  assert.equal(result.interests.length,2)
  assert.equal(result.interests[0].name,'蛋白设计')
  assert.equal(result.interests[0].weight,5)
  assert.equal(result.interests[1].weight,2)
  assert.equal(result.exclude,'ecology')
  assert.equal(ctx.calls[0].maxTokens,800)
})

test('rejects invalid profile extraction requests and output',async()=>{
  const ctx=runtime([])
  await assert.rejects(extractProfile(ctx,{description:''},new AbortController().signal),/1–4000/)
  await assert.rejects(extractProfile(ctx,{description:'x'.repeat(4001)},new AbortController().signal),/1–4000/)
  const bad=runtime([{type:'text-delta',text:'not json'}])
  await assert.rejects(extractProfile(bad,{description:'研究兴趣'},new AbortController().signal),/未返回可用/)
  const empty=runtime([{type:'text-delta',text:'{"interests":[]}'}])
  await assert.rejects(extractProfile(empty,{description:'研究兴趣'},new AbortController().signal),/未生成有效/)
  assert.equal(ctx.calls.length,0)
})
