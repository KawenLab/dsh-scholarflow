import assert from 'node:assert/strict'
import {test} from 'node:test'
import {ask} from '../index.js'
import {parsePdf,zoteroLibrary} from '../library.js'
import {benchmarkInput,cases,evaluate} from '../benchmark.js'

const signal = new AbortController().signal
const paper = {title:'Synthetic evaluation paper',doi:'10.1234/test',url:'https://example.com/paper'}
const record = {key:'ABCD1234',version:7,data:{title:paper.title,DOI:paper.doi,itemType:'journalArticle',collections:['ORIG1234']}}
const preview = {operation:'zotero.preview',paper,collection:'DEST1234'}

function fixture(existing) {
  const calls=[]
  let current=existing
  const server='local-test'
  const request=zoteroLibrary(async (address,options)=>{
    assert.equal(options.redirect,'error')
    const url=new URL(address)
    assert.equal(url.origin,'http://127.0.0.1:23119')
    const path=url.pathname
    const payload=options.body?JSON.parse(options.body):undefined
    calls.push({path,method:options.method,payload})
    const headers={'Zotero-Server-ID':server}
    const result=data=>Response.json(data,{headers})
    if (path.endsWith('/items/top')) return result(current?[current]:[])
    if (path.endsWith('/collections/DEST1234')) return result({data:{name:'Demo'}})
    if (path.endsWith('/local/authorize')) return result({key:'test-value'})
    if (options.method!=='GET') {
      assert.equal(options.headers['Zotero-API-Key'],'test-value')
      assert.equal(options.headers['Zotero-Server-ID'],server)
      if (options.method==='PATCH') {
        assert.equal(options.headers['If-Unmodified-Since-Version'],'7')
        current={...current,data:{...current.data,...payload}}
        return new Response(null,{status:204,headers})
      }
      assert.ok(options.headers['Zotero-Write-Token'])
      current={...record,data:payload[0]}
      return result({successful:{0:current}})
    }
    if (path.endsWith('/children')) return result([{key:'FILE1234',data:{contentType:'application/pdf',title:'paper.pdf'}}])
    if (path.endsWith('/FILE1234')) return result({data:{parentItem:record.key,contentType:'application/pdf'}})
    if (path.endsWith('/fulltext')) return result({content:'Indexed text'})
    if (path.endsWith('/ABCD1234')) return result(current)
    throw Error('Unexpected endpoint')
  })
  return {calls,request:body=>request(body,signal),set:value=>{current=value}}
}

test('preview is read-only and commit is confirmed by a separate read',async()=>{
  const library=fixture()
  const result=await library.request(preview)
  assert.ok(library.calls.every(call=>call.method==='GET'))
  const command={operation:'zotero.commit',plan:result.plan}
  const saved=await library.request(command)
  assert.equal(saved.key,record.key)
  assert.equal(library.calls.at(-1).method,'GET')
  await assert.rejects(library.request(command),/过期/)
  assert.equal((await library.request(preview)).plan,null)
  assert.equal(library.calls.filter(call=>call.method==='POST' && call.path.endsWith('/items')).length,1)
})

test('existing item keeps its original collections on archive',async()=>{
  const library=fixture(record)
  const result=await library.request(preview)
  assert.equal(result.key,record.key)
  await library.request({operation:'zotero.commit',plan:result.plan})
  assert.deepEqual(library.calls.find(call=>call.method==='PATCH').payload,{collections:['ORIG1234','DEST1234']})
})

test('conflicting DOI or version blocks mutation',async()=>{
  const library=fixture(record)
  await assert.rejects(library.request({...preview,paper:{...paper,doi:'10.9999/different'}}),/不同 DOI/)
  const result=await library.request(preview)
  library.set({...record,version:8})
  await assert.rejects(library.request({operation:'zotero.commit',plan:result.plan}),/变化/)
  assert.ok(!library.calls.some(call=>call.method==='PATCH'))
})

test('attachment must belong to the selected paper',async()=>{
  const library=fixture(record)
  const opened=await library.request({operation:'zotero.open',key:record.key})
  const read={operation:'zotero.text',key:opened.files[0].key,parent:record.key}
  assert.equal((await library.request(read)).blocks[0].text,'Indexed text')
  await assert.rejects(library.request({...read,parent:'NEXT1111'}),/归属/)
})

test('MinerU uses the chosen file and accepts a content list and images',async()=>{
  const parsed=await parsePdf(Buffer.from('%PDF-1.7'),'mineru',signal,async (url,{body,redirect})=>{
    assert.equal(url,'http://127.0.0.1:8000/file_parse')
    assert.equal(redirect,'error')
    assert.equal(body.get('files').name,'paper.pdf')
    assert.equal(body.get('return_images'),'true')
    return Response.json({results:{paper:{content_list:[{type:'image',page_idx:1}],images:{}}}})
  })
  assert.equal(parsed.content_list[0].page_idx,1)
  await assert.rejects(parsePdf(Buffer.from('wrong'),'text',signal),/有效 PDF/)
})

test('image requests require a visual model and a DSH attachment',async()=>{
  const attachment={attachmentId:'sample'}
  const store={admitPromptContent:async()=>[{type:'image',attachment}]}
  const llm={resolveModelInfo:async()=>({inputModalities:['text']}),async *stream({messages}){
    assert.equal(messages[0].content[1].attachment,attachment)
    yield {type:'text-delta',text:'[P1]'}
  }}
  const ctx={get:key=>key==='llm'?llm:{currentSelection:()=>({provider:'test',model:'test'})}}
  const body={question:'图是什么？',papers:[{title:'Test',text:'Figure'}],image:'data:image/png;base64,AQ=='}
  await assert.rejects(ask(ctx,body,signal,store),/视觉输入/)
  llm.resolveModelInfo=async()=>({inputModalities:['text','image']})
  assert.equal((await ask(ctx,body,signal,store)).answer,'[P1]')
})

test('benchmark checks answer and exact citation set independently',()=>{
  assert.equal(cases.length,6)
  cases.forEach((item,index)=>{
    const prompt=benchmarkInput(index)
    assert.equal(prompt.choice,undefined)
    const score=evaluate(index,JSON.stringify({choice:item.choice,sources:item.sources}))
    assert.ok(score.valid && score.correct && score.citations && !score.outOfScope)
  })
  const wrong=evaluate(2,'{"choice":"C","sources":["P3"]}')
  assert.ok(wrong.correct && !wrong.citations && wrong.outOfScope)
  assert.equal(evaluate(1,'No JSON').valid,false)
})
