import {createHash, randomUUID} from 'node:crypto'
import {spawn} from 'node:child_process'

export class ReadingError extends Error {}

export async function boundedBytes(stream, limit) {
  let size = 0
  const parts = []
  for await (const part of stream) {
    size += part.length
    if (size > limit) throw new ReadingError('材料超过处理上限，请拆分后重试。')
    parts.push(part)
  }
  return Buffer.concat(parts)
}

function extractPages(pdf, signal) {
  return new Promise((resolve, reject) => {
    const converter = spawn('pdftotext', ['-layout', '-enc', 'UTF-8', '-', '-'], {
      signal, stdio: ['pipe', 'pipe', 'ignore']
    })
    converter.once('error', error => reject(new ReadingError(error.code === 'ENOENT'
      ? '未找到 Poppler 的 pdftotext。可使用 MinerU 或导入已有解析文件。'
      : 'PDF 处理被中止。')))
    converter.stdin.on('error', () => {})
    converter.stdin.end(pdf)
    const output = boundedBytes(converter.stdout, 4 * 1024 * 1024)
    output.catch(error => { converter.kill(); reject(error) })
    converter.once('close', code => {
      if (code !== 0) return reject(new ReadingError('无法解析 PDF，请检查文件或密码保护。'))
      output.then(bytes=>{
        const pages = bytes.toString('utf8').split('\f').map((text, index) => ({
          page: index + 1, text: text.trim(), kind: '正文'
        })).filter(row => row.text)
        if (!pages.length) return reject(new ReadingError('PDF 里没有可提取的文字。扫描件可选择 MinerU。'))
        resolve({blocks: pages})
      },reject)
    })
  })
}

export async function parsePdf(pdf, mode, signal, transport = fetch) {
  if (!pdf.subarray(0, 1024).includes('%PDF-')) throw new ReadingError('请选择有效 PDF。')
  if (mode === 'text') return extractPages(pdf, signal)
  if (mode !== 'mineru') throw new ReadingError('未知解析模式。')
  const form = new FormData()
  form.append('files', new Blob([pdf], {type: 'application/pdf'}), 'paper.pdf')
  for (const field of ['return_content_list', 'return_images', 'return_md']) form.set(field, 'true')
  form.set('response_format_zip', 'false')
  const response = await transport('http://127.0.0.1:8000/file_parse', {
    method:'POST', body:form, signal, redirect:'error'
  })
  if (!response.ok) throw new ReadingError(`本地 MinerU 返回 ${response.status}，可改用解析结果导入。`)
  const body = JSON.parse((await boundedBytes(response.body, 32 * 1024 * 1024)).toString('utf8'))
  const result = body.results?.paper ?? Object.values(body.results || {})[0]
  if (!result?.content_list) throw new ReadingError('需要返回 content_list 的 MinerU 服务。')
  return {content_list: result.content_list, images: result.images || {}}
}

function checkedKey(key) {
  if (!/^[A-Z0-9]{8}$/.test(key)) throw new ReadingError('请输入八位 Zotero 条目标识。')
  return key
}

function cleanTitle(text) {
  return text?.normalize('NFKC').toLowerCase().replace(/\s+/g, ' ').trim()
}

function cleanDoi(value) {
  return String(value || '').trim().toLowerCase().replace(/^(?:https?:\/\/(?:dx\.)?doi\.org\/|doi:\s*)/, '')
}

function paperFrom(item) {
  const data = item.data
  if (!data?.title || ['attachment','note','annotation'].includes(data.itemType)) {
    throw new ReadingError('请选择 Zotero 的论文主条目。')
  }
  const doi = cleanDoi(data.DOI)
  return {
    id: doi || `zotero-${item.key}`, key: checkedKey(item.key), title: data.title,
    text: (data.abstractNote || '').slice(0, 1800), date: data.date || '',
    url: doi ? `https://doi.org/${doi}` : /^https:\/\//i.test(data.url) ? data.url : '',
    source: data.publicationTitle || 'Zotero', type: data.abstractNote ? 'Zotero 摘要' : '仅题录'
  }
}

export function zoteroLibrary(transport = fetch) {
  const plans = new Map()
  const active = new Set()
  const prefix = '/users/0'
  async function api(path, signal, options = {}) {
    const headers = {'Zotero-API-Version':'3'}
    if (options.server) headers['Zotero-Server-ID'] = options.server
    if (options.key) headers['Zotero-API-Key'] = options.key
    if (options.payload) headers['Content-Type'] = 'application/json'
    if (options.version != null) headers['If-Unmodified-Since-Version'] = String(options.version)
    if (options.token) headers['Zotero-Write-Token'] = options.token
    const response = await transport('http://127.0.0.1:23119/api' + path, {
      method: options.method || 'GET', headers, signal, redirect:'error',
      body: options.payload ? JSON.stringify(options.payload) : undefined
    })
    if (!response.ok) {
      if (response.status === 412) throw new ReadingError('条目或文库已改变，请重新预览核对。')
      if ([401,403].includes(response.status)) throw new ReadingError('请检查 Zotero 本地 API 设置和桌面授权。')
      throw new ReadingError(`Zotero 返回 ${response.status}，请核对条目、分类和客户端版本。`)
    }
    const server = response.headers.get('Zotero-Server-ID')
    if (options.server && server !== options.server) throw new ReadingError('Zotero 实例已变化，请重新核对。')
    const raw = response.status === 204 ? '' : (await boundedBytes(response.body, 5*1024*1024)).toString('utf8')
    return {data:raw ? JSON.parse(raw) : null, server, total:Number(response.headers.get('Total-Results') || 0)}
  }
  async function find(paper, signal, server) {
    const found = new Map()
    for (const term of new Set([paper.doi, paper.title].filter(Boolean))) {
      const query = new URLSearchParams({q:term,qmode:'everything',limit:'100'})
      const result = await api(`${prefix}/items/top?${query}`,signal,{server})
      if (result.total > result.data.length) throw new ReadingError('匹配结果过多，请用 Zotero 条目标识核对。')
      for (const item of result.data) {
        const doi = cleanDoi(item.data.DOI)
        if (cleanTitle(item.data.title) === cleanTitle(paper.title) || (doi && doi === paper.doi)) {
          if (doi && paper.doi && doi !== paper.doi) throw new ReadingError('同题名存在不同 DOI，请人工核对版本。')
          found.set(item.key, item)
        }
      }
    }
    if (found.size > 1) throw new ReadingError('发现多个匹配条目，请先在 Zotero 中确认。')
    return [...found.values()][0]
  }
  async function preview(body, signal) {
    const title = String(body.paper?.title || '').trim()
    if (title.length < 4 || title.length > 500) throw new ReadingError('请先核对论文题名。')
    const doi = cleanDoi(body.paper.doi)
    if (doi && !/^10\.\d{4,9}\/[^\s?#]{1,220}$/.test(doi)) throw new ReadingError('请检查 DOI，或留空使用标题查重。')
    const paper = {title, doi, url:/^https:\/\//i.test(body.paper.url) ? body.paper.url.slice(0,2048) : ''}
    const collection = body.collection ? checkedKey(body.collection) : ''
    const {server} = await api(`${prefix}/items/top?limit=1&q=${encodeURIComponent(title)}`,signal)
    if (!server) throw new ReadingError('此 Zotero 版本缺少写入所需的本地 API 标识。可使用条目标识读取。')
    const destination = collection ? (await api(`${prefix}/collections/${collection}`,signal,{server})).data.data.name : '我的文库'
    const existing = await find(paper,signal,server)
    const plan = randomUUID()
    for (const [key, item] of plans) if (item.expires < Date.now()) plans.delete(key)
    if (plans.size >= 60) plans.delete(plans.keys().next().value)
    const done = existing && (!collection || existing.data.collections?.includes(collection))
    if (!done) plans.set(plan,{paper,collection,server,key:existing?.key,version:existing?.version,expires:Date.now()+300000})
    return {plan:done ? null : plan,destination,key:existing?.key,title:existing?.data.title || title,
      action:done?'已在目标文库中':existing?'将已有条目加入分类':'新建书目条目'}
  }
  async function commit(plan,signal) {
    const pending = plans.get(plan)
    plans.delete(plan)
    if (!pending || pending.expires < Date.now()) throw new ReadingError('预览已过期，请重新查重。')
    const {server,paper,collection,key,version} = pending
    if (active.has(server)) throw new ReadingError('正在处理另一笔归档，请稍后重新查重。')
    active.add(server)
    try {
      const auth = await api('/local/authorize',signal,{server,method:'POST',payload:{appName:'ScholarFlow for DSH'}})
      if (!auth.data?.key) throw new ReadingError('未取得 Zotero 写入授权。')
      const current = await find(paper,signal,server)
      if (current?.key !== key || current?.version !== version) throw new ReadingError('查重结果变化，请重新预览。')
      const credentials = {key:auth.data.key,server}
      let saved = key
      if (current) {
        const collections = [...new Set([...current.data.collections,collection])]
        await api(`${prefix}/items/${checkedKey(key)}`,signal,{...credentials,method:'PATCH',version,payload:{collections}})
      } else {
        const record = {itemType:paper.doi?'journalArticle':'document',title:paper.title,url:paper.url,collections:collection?[collection]:[]}
        if (paper.doi) record.DOI = paper.doi
        const token = createHash('sha256').update(server+(paper.doi||cleanTitle(paper.title))).digest('hex').slice(0,28)
        const result = await api(`${prefix}/items`,signal,{...credentials,method:'POST',token,payload:[record]})
        saved = result.data?.successful?.[0]?.key || result.data?.success?.[0]
        if (!saved) throw new ReadingError('Zotero 未确认新建条目，请重新查重。')
      }
      const check = (await api(`${prefix}/items/${checkedKey(saved)}`,signal,{server})).data
      if (check.key !== saved || (collection && !check.data.collections.includes(collection)) ||
          (cleanTitle(check.data.title)!==cleanTitle(paper.title) && !(paper.doi && cleanDoi(check.data.DOI)===paper.doi))) {
        throw new ReadingError('写入回读未匹配，请在 Zotero 核对。')
      }
      return {key:saved,action:'归档已核验',title:check.data.title}
    } finally {active.delete(server)}
  }
  return async function handle(body,signal) {
    if (body.operation === 'zotero.preview') return preview(body,signal)
    if (body.operation === 'zotero.commit') return commit(body.plan,signal)
    const key = checkedKey(body.key)
    if (body.operation === 'zotero.open') {
      const item = await api(`${prefix}/items/${key}`,signal)
      const paper = paperFrom(item.data)
      const children = await api(`${prefix}/items/${key}/children?itemType=attachment&limit=100`,signal,{server:item.server})
      const files = children.data.filter(entry=>entry.data.contentType==='application/pdf')
        .map(entry=>({key:checkedKey(entry.key),title:entry.data.title || 'PDF'}))
      return {paper,files}
    }
    if (body.operation === 'zotero.text') {
      const parent = checkedKey(body.parent)
      const item = await api(`${prefix}/items/${key}`,signal)
      if (item.data.data.parentItem!==parent || item.data.data.contentType!=='application/pdf') throw new ReadingError('附件归属不匹配。')
      const {data} = await api(`${prefix}/items/${key}/fulltext`,signal,{server:item.server})
      if (!data?.content) throw new ReadingError('该 PDF 暂无全文索引，请在 Zotero 中建立索引或手动选择 PDF。')
      return {blocks:[{kind:'Zotero 索引',text:data.content}]}
    }
    throw new ReadingError('未知 Zotero 操作。')
  }
}
