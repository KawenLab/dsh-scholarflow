window.__ModuleLoader__.load({
  id: 'dsh-scholarflow',
  factory(require) {
    const React = require('react')
    const { createElement: element, useState, useEffect, useRef } = React
    const tabId = 'dsh-scholarflow.library'
    const storageKey = 'dsh-scholarflow:1:' + new URL(document.baseURI).pathname
    const presets = [
      ['Nature Methods', 'https://www.nature.com/nmeth.rss'],
      ['Nature Biotechnology', 'https://www.nature.com/nbt.rss'],
      ['PLOS Computational Biology', 'https://journals.plos.org/ploscompbiol/feed/atom'],
      ['arXiv · cs.CL', 'https://rss.arxiv.org/rss/cs.CL']
    ]
    const examples = [
      {
        id: 'sample-gu', source: 'Gu et al. (2021)', date: '2021-09-16', type: '原表摘录',
        title: 'Domain-Specific Language Model Pretraining for Biomedical Natural Language Processing',
        url: 'https://arxiv.org/pdf/2007.15779v6#page=14',
        text: '第 14 页表 6，统一微调下 ChemProt micro-F1 为 BioBERT 76.14、SciBERT uncased 75.24、SciBERT cased 75.00。'
      },
      {
        id: 'sample-sci', source: 'Beltagy et al. (2019)', date: '2019-11', type: '原表摘录',
        title: 'SciBERT: A Pretrained Language Model for Scientific Text',
        url: 'https://aclanthology.org/D19-1371.pdf#page=4',
        text: '第 4 页表 2，ChemProt micro-F1 为 SciBERT 83.64、BioBERT 76.68。BioBERT 分数引用此前报告。'
      }
    ]
    const style = `
      .sf-pane{height:100%;overflow:auto;padding:16px 16px 32px;font:14px/1.55 system-ui,sans-serif;color:inherit;overflow-wrap:anywhere;container-type:inline-size}
      .sf-pane *{box-sizing:border-box}
      .sf-pane .sf-row{display:flex;gap:7px;align-items:center;flex-wrap:wrap;margin:10px 0}
      .sf-pane b{font-size:15px;display:block;line-height:1.42}
      .sf-pane small{font-size:12px;opacity:.78}
      .sf-pane button,.sf-pane input,.sf-pane select,.sf-pane textarea{font:inherit;font-size:13px;color:inherit;background:transparent;border:1px solid color-mix(in srgb,currentColor 22%,transparent);border-radius:7px;padding:6px 9px}
      .sf-pane button{cursor:pointer}
      .sf-pane button:hover{border-color:#138975}
      .sf-pane button:disabled{opacity:.55;cursor:default}
      .sf-pane button.sf-main{background:#086856;color:white;border-color:#086856}
      .sf-pane button.sf-active{background:color-mix(in srgb,#1db59c 17%,transparent);border-color:#138975}
      .sf-pane a{color:inherit;text-decoration:underline;text-underline-offset:3px}
      .sf-pane article{padding:16px 0;border-top:1px solid color-mix(in srgb,currentColor 16%,transparent)}
      .sf-pane input:not([type=checkbox]),.sf-pane textarea,.sf-pane select{display:block;width:100%;margin:8px 0}
      .sf-pane textarea{resize:vertical;min-height:64px}
      .sf-pane p{margin:8px 0;white-space:pre-line}
      .sf-pane summary{cursor:pointer;margin:8px 0}
      .sf-pane .sf-box{background:color-mix(in srgb,#1db59c 8%,transparent);padding:12px;border-radius:9px;margin:10px 0}
      .sf-pane .sf-error{padding:9px;border-left:3px solid #d49324;margin:10px 0}
      .sf-pane .sf-lead{font-size:18px;font-weight:650}
      .sf-pane .sf-scroll{max-height:43vh;overflow:auto}
      .sf-pane .sf-excerpt{display:-webkit-box;-webkit-line-clamp:4;-webkit-box-orient:vertical;overflow:hidden}
      .sf-pane label{display:flex;align-items:baseline;gap:6px;margin:10px 0}
    `
    const row = (...children) => element('div', {className:'sf-row'}, ...children)
    const small = text => element('small', null, text)
    const button = (text, onClick, className = '', disabled = false) => element('button', {type:'button', onClick, className, disabled}, text)
    const field = (value, set, placeholder) => element('input', {value, placeholder, 'aria-label':placeholder, onChange:event=>set(event.target.value)})
    const link = (paper, label) => paper.url ? element('a', {href:paper.url, target:'_blank', rel:'noopener noreferrer'}, label) : label
    const box = (...children) => element('div', {className:'sf-box'}, ...children)
    const today = () => new Date().toLocaleDateString('sv-SE')
    function initial() {
      return {
        feeds: [presets[0], presets[2]], results: {}, keywords: '', exclude: '', votes: {},
        groups: [{id:'inbox', name:'我的文献', papers:[], history:[]}], last:'', auto:false
      }
    }
    function load() {
      const raw = localStorage.getItem(storageKey)
      return raw ? JSON.parse(raw) : initial()
    }
    function publicLink(raw) {
      try {
        const url = new URL(raw)
        if (url.protocol === 'https:' && !url.username && !url.password && !url.port) return url.href
      } catch {}
      return ''
    }
    function parseXml(xml) {
      if (/<!DOCTYPE|<!ENTITY/i.test(xml)) throw Error('请使用普通 XML。')
      const doc = new DOMParser().parseFromString(xml,'application/xml')
      if (doc.querySelector('parsererror')) throw Error('XML 格式错误。')
      return doc
    }
    function entries(xml, source) {
      const doc = parseXml(xml)
      if (!['rss','feed','RDF'].includes(doc.documentElement.localName)) throw Error('无法识别订阅源。')
      return [...doc.getElementsByTagNameNS('*','item'), ...doc.getElementsByTagNameNS('*','entry')].slice(0,60).map(item=>{
        const fields = [...item.children]
        const read = (...names) => names.map(name=>fields.find(node=>node.localName===name)?.textContent?.trim()).find(Boolean) || ''
        const clean = value => value.replace(/<[^>]{1,500}>/g,' ').replace(/\s+/g,' ').trim()
        const title = clean(read('title')).slice(0,400)
        const anchor = fields.find(node=>node.localName==='link' && ['alternate',null].includes(node.getAttribute('rel')))
        const address = anchor?.getAttribute('href') || read('link','guid','id')
        const url = publicLink(address.replace(/^http:/i,'https:'))
        const doi = (read('doi','identifier')+' '+url).match(/10\.\d{4,9}\/[^\s?#]+/i)?.[0]
        const id = doi ? doi.toLowerCase() : url.split('#')[0] || title.toLowerCase()
        const date = new Date(read('published','pubDate','date','publicationDate','updated'))
        const text = clean(read('summary','description','encoded','content')).slice(0,1800)
        return {id,title,url,text,source,date:isNaN(date.valueOf())?'':date.toISOString().slice(0,10),type:text?'订阅摘要':'仅题录'}
      }).filter(paper=>paper.title)
    }
    async function request(payload,signal) {
      const response = await fetch(new URL('api/scholarflow/v1',document.baseURI).pathname,{
        method:'POST', headers:{'Content-Type':'application/json','X-ScholarFlow':'1'},
        body:JSON.stringify(payload), signal
      })
      if (!response.headers.get('content-type')?.includes('application/json')) throw Error('请检查 ScholarFlow 宿主插件是否已启用。')
      const result = await response.json()
      if (!response.ok) throw Error(result.error || '请求失败，请重试。')
      return result
    }
    function splitWords(value) {
      return value.toLowerCase().split(/[,，;\n]/).map(word=>word.trim()).filter(Boolean)
    }
    function rank(state) {
      const include = splitWords(state.keywords)
      const exclude = splitWords(state.exclude)
      const unique = new Map()
      for (const [,url] of state.feeds) {
        for (const paper of state.results[url]?.papers || []) {
          if (!unique.has(paper.id) || unique.get(paper.id).text.length < paper.text.length) unique.set(paper.id,paper)
        }
      }
      const papers = [...unique.values()]
      const liked = new Set(papers.filter(paper=>state.votes[paper.id]==='like').map(paper=>paper.source))
      return papers.map(paper=>{
        const text = (paper.title+' '+paper.text).toLowerCase()
        const hits = include.filter(word=>text.includes(word))
        const hidden = exclude.some(word=>text.includes(word)) || state.votes[paper.id]==='ignore'
        const score = hits.length*2 + Number(liked.has(paper.source)) + Number(state.votes[paper.id]==='like')
        const reason = hits.length ? '命中 '+hits.join('、') : liked.has(paper.source)?'来自感兴趣的来源':'订阅更新'
        return {paper,score,hidden,reason}
      }).sort((left,right)=>right.score-left.score || right.paper.date.localeCompare(left.paper.date))
    }
    function suggestedGroup(paper, groups) {
      const text = `${paper.title} ${paper.text}`.toLowerCase()
      const matches = groups.filter(group=>group.id!=='inbox' && group.name.length>=2 && text.includes(group.name.toLowerCase()))
      return matches.length===1 ? matches[0] : null
    }
    function Conversation({papers,history,onAnswer,onKeep,temporary,digest}) {
      const [question,setQuestion] = useState('')
      const [waiting,setWaiting] = useState(false)
      const [error,setError] = useState('')
      const active = useRef(null)
      useEffect(()=>()=>active.current?.abort(),[])
      const scope = JSON.stringify(papers.map(paper=>paper.id))
      async function ask(text) {
        if (!text.trim() || active.current) return
        const controller = new AbortController()
        active.current = controller
        setError('')
        setWaiting(true)
        try {
          const previous = history.filter(turn=>turn.scope===scope).slice(-2).map(turn=>turn.question+'\n'+turn.answer).join('\n')
          const reply = await request({operation:'ask', question:text.trim(), previous,
            papers:papers.map(paper=>({title:paper.title,text:`${paper.source} ${paper.type} ${paper.text}`}))},controller.signal)
          if (!controller.signal.aborted) {
            onAnswer({...reply, question:text, scope, refs:papers.map(({id,title,url})=>({id,title,url}))})
            setQuestion('')
          }
        } catch (reason) {
          if (!controller.signal.aborted) setError(reason.message)
        } finally {
          active.current = null
          setWaiting(false)
        }
      }
      const allowed = papers.length>0 && papers.length<=12
      const action = digest ? '生成中文导读' : temporary ? '概括主要发现' : '比较证据与分歧'
      const prompt = digest ? '用中文做今日文献简报。逐篇用两句话说明研究问题、证据和阅读理由。只有题名时注明资料不足。' :
        temporary ? '概括研究问题、结果与局限。' : '逐篇对比主要结论与评测条件，列出分歧及缺证。'
      return element('div',null,
        small(allowed ? `发送至 DSH 默认模型 · ${papers.length} 篇标题及可用摘录 · 同范围最近两轮` : '请勾选 1–12 篇后提问。'),
        allowed && row(button(action,()=>ask(prompt),digest?'sf-main':'',waiting)),
        !digest && element('textarea',{value:question,maxLength:1500,placeholder:temporary?'只问这一篇…':'向所选论文提问…',onChange:event=>setQuestion(event.target.value)}),
        waiting ? row(button('停止生成',()=>active.current?.abort())) : !digest && row(button('发送问题',()=>ask(question),'sf-main',!allowed||!question.trim())),
        error && element('div',{className:'sf-error'},error),
        [...history].reverse().map((turn,index)=>element('article',{key:history.length-index},
          element('b',null,turn.question), small(`${turn.model} · ${turn.refs.length} 篇${turn.scope===scope?'':' · 历史范围'}`),
          element('p',null,turn.answer),
          ...turn.refs.map((ref,position)=>element('div',{key:ref.id},small(link(ref,`[P${position+1}] ${ref.title}`)))),
          onKeep && button('保存这条回答为摘录',()=>onKeep(turn.answer))
        )))
    }
    function Digest({papers}) {
      const [history,setHistory] = useState([])
      return element('details',null,
        element('summary',null,`AI 导读 · 前 ${papers.length} 篇`),
        element(Conversation,{papers,digest:true,history,onAnswer:turn=>setHistory([turn])}))
    }
    function Panel() {
      const [state,setState] = useState(load)
      const [screen,setScreen] = useState('简报')
      const [labId,setLabId] = useState('inbox')
      const [opened,setOpened] = useState(null)
      const [turns,setTurns] = useState([])
      const [draft,setDraft] = useState('')
      const [feed,setFeed] = useState('')
      const [checked,setChecked] = useState(null)
      const [notice,setNotice] = useState('')
      const [busy,setBusy] = useState(false)
      const [all,setAll] = useState(false)
      const [limit,setLimit] = useState(12)
      const [pending,setPending] = useState(null)
      const refreshing = useRef(null)
      const lock = useRef(false)
      const group = state.groups.find(group=>group.id===labId) || state.groups[0]
      function change(update) {
        try {
          const next = update(load())
          localStorage.setItem(storageKey,JSON.stringify(next))
          setState(next)
          return true
        } catch {
          setNotice('浏览器存储空间不足或不可用。请检查站点数据，减少订阅后重试。')
          return false
        }
      }
      function editGroup(transform) {
        return change(old=>({...old, groups:old.groups.map(item=>item.id===group.id?transform(item):item)}))
      }
      function openPaper(paper) {
        const suggested = paper && suggestedGroup(paper,state.groups)
        if (suggested && screen==='简报') setLabId(suggested.id)
        setOpened(paper)
        setTurns([])
        setPending(null)
        setNotice('')
      }
      function navigate(page) {
        openPaper(null)
        setScreen(page)
        setChecked(null)
      }
      function createGroup() {
        const name = draft.trim()
        if (!name || state.groups.some(item=>item.name===name)) return setNotice('请填写新的专题名。')
        const id = crypto.randomUUID()
        if (change(old=>({...old,groups:[...old.groups,{name,id,papers:[],history:[]}]}))) {
          setLabId(id)
          setChecked(null)
          setDraft('')
          setNotice('')
        }
      }
      function collect(paper,note) {
        if (editGroup(item=>{
          const existing = item.papers.find(entry=>entry.id===paper.id)
          if (existing) return note ? {...item,papers:item.papers.map(entry=>entry.id===paper.id?{...entry,note:[...new Set([entry.note,note].filter(Boolean))].join('\n\n')}:entry)} : item
          return {...item,papers:[...item.papers,{...paper,note}]}
        })) {
          navigate('ReviewLab')
          setNotice('已收录至「'+group.name+'」。')
        }
      }
      async function refresh() {
        if (lock.current) return
        const snapshot = load()
        if (!snapshot.feeds.length) return setNotice('请先添加一个订阅源。')
        lock.current=true
        const controller = new AbortController()
        refreshing.current=controller
        setBusy(true)
        setNotice('')
        const changes = {}
        for (let start=0; start<snapshot.feeds.length; start+=3) {
          if (controller.signal.aborted) return
          await Promise.all(snapshot.feeds.slice(start,start+3).map(async ([source,url])=>{
            try {
              const {xml} = await request({operation:'feed',url},controller.signal)
              changes[url]={papers:entries(xml,source),time:new Date().toLocaleString()}
            } catch (reason) {
              changes[url]={...snapshot.results[url],error:reason.message}
            }
          }))
        }
        if (!controller.signal.aborted) {
          change(old=>({...old,last:today(),results:Object.fromEntries(old.feeds.map(([,url])=>[url,changes[url]||old.results[url]]))}))
          setBusy(false)
        }
        if (refreshing.current===controller) lock.current=false
      }
      useEffect(()=>{
        function checkDay() {
          const current = load()
          if (current.auto && current.last!==today() && new Date().getHours()>=9 && current.feeds.length) refresh()
        }
        function sync(event) { if (event.key===storageKey) setState(load()) }
        checkDay()
        const timer = setInterval(checkDay,60000)
        window.addEventListener('storage',sync)
        return ()=>{
          clearInterval(timer)
          window.removeEventListener('storage',sync)
          refreshing.current?.abort()
          lock.current=false
        }
      },[])
      function addFeeds(items) {
        const feeds = new Map(state.feeds.map(([name,url])=>[url,name]))
        const previous = feeds.size
        for (const [name,raw] of items) {
          const url = publicLink(raw)
          if (url && !feeds.has(url) && feeds.size<12) feeds.set(url,name?.slice(0,80)||new URL(url).hostname)
        }
        if (change(old=>({...old,feeds:[...feeds].map(([url,name])=>[name,url])}))) {
          setNotice(`新增 ${feeds.size-previous} 个来源。仅接收 HTTPS，去重后最多 12 个。`)
          setFeed('')
        }
      }
      async function importFile(event) {
        const file = event.target.files[0]
        if (!file) return
        if (file.size>512000) return setNotice('请选择 500 KB 以内的 OPML。')
        try {
          const doc = parseXml(await file.text())
          addFeeds([...doc.querySelectorAll('outline[xmlUrl]')].map(node=>[node.getAttribute('text'),node.getAttribute('xmlUrl')]))
        } catch {setNotice('无法读取 OPML 文件。')}
      }
      function settings() {
        return element('div',null,
          element('b',null,'推荐偏好'),
          field(state.keywords,value=>change(old=>({...old,keywords:value})),'优先关键词，用逗号分隔'),
          field(state.exclude,value=>change(old=>({...old,exclude:value})),'排除关键词，用逗号分隔'),
          element('label',null,element('input',{type:'checkbox',checked:state.auto,onChange:event=>{
            const auto=event.target.checked
            change(old=>({...old,auto}))
          }}),'每天 09:00 自动更新，打开面板时补跑'),
          small('按本机时间在面板运行期间检查，自动更新仅请求订阅源。'),
          element('article',null,element('b',null,'订阅期刊与栏目'),
            ...presets.map(([name,url])=>element('label',{key:url},element('input',{type:'checkbox',
              checked:state.feeds.some(item=>item[1]===url),onChange:event=>event.target.checked?addFeeds([[name,url]]):removeFeed(url)}),name)),
            field(feed,setFeed,'https://… RSS 或 Atom'),button('添加订阅',()=>addFeeds([['',feed.trim()]]),'',!feed.trim()),
            element('p',null,'导入 OPML'),element('input',{type:'file',accept:'.opml,.xml',onChange:importFile})),
          ...state.feeds.map(([name,url])=>{
            const result=state.results[url]
            return element('article',{key:url},element('b',null,name),small(new URL(url).hostname),
              element('p',null,result?.error|| (result?`${result.time} · ${result.papers.length} 篇`:'待更新')),
              button('移除来源',()=>removeFeed(url)))
          }))
      }
      function removeFeed(url) {
        change(old=>{
          const results={...old.results}
          delete results[url]
          return {...old,results,feeds:old.feeds.filter(item=>item[1]!==url)}
        })
      }
      function groupSelect() {
        return element('select',{'aria-label':'选择专题',value:group.id,onChange:event=>{setLabId(event.target.value);setChecked(null);setNotice('')}},
          ...state.groups.map(item=>element('option',{key:item.id,value:item.id},`${item.name} (${item.papers.length})`)))
      }
      function groups() {
        return element('details',null,element('summary',null,'新建专题'),field(draft,setDraft,'专题名称'),button('创建专题',createGroup))
      }
      function lab() {
        const selected=group.papers.filter(paper=>checked===null || checked.includes(paper.id))
        return element('div',null,groupSelect(),groups(),
          group.papers.length===0 ? box('从简报打开论文，点击「收录到专题」。',row(button('查看简报',()=>navigate('简报')))) :
          element(React.Fragment,null,
            row(small(`已选 ${selected.length} / ${group.papers.length} 篇`),button('全选',()=>setChecked(null)),button('清空选择',()=>setChecked([]))),
            element('div',{className:'sf-scroll'},...group.papers.map(paper=>element('div',{key:paper.id},
              element('label',null,element('input',{type:'checkbox',checked:selected.includes(paper),onChange:event=>setChecked(
                event.target.checked?[...selected.map(item=>item.id),paper.id]:selected.filter(item=>item!==paper).map(item=>item.id)
              )}),link(paper,paper.title)),row(small(`${paper.source} · ${paper.type}`),button('问这篇',()=>openPaper(paper))),
              paper.note && element('details',null,element('summary',null,'速读摘录'),element('p',null,paper.note))))),
            element(Conversation,{key:group.id+JSON.stringify(selected.map(item=>item.id)),papers:selected,history:group.history,
              onAnswer:turn=>editGroup(item=>({...item,history:[...item.history,turn].slice(-30)}))})))
      }
      function card({paper,reason}) {
        const vote=state.votes[paper.id]
        const mark=value=>change(old=>({...old,votes:{...old.votes,[paper.id]:vote===value?'':value}}))
        return element('article',{key:paper.id},
          small(`${paper.source} · ${paper.date} · ${paper.type}`),element('b',null,link(paper,paper.title)),
          paper.text && element('p',{className:'sf-excerpt'},paper.text),small(reason),
          row(button('问这篇',()=>openPaper(paper),'sf-main'),
            button(vote==='like'?'已感兴趣':'感兴趣',()=>mark('like'),vote==='like'?'sf-active':''),
            button(vote==='ignore'?'撤销忽略':'忽略',()=>mark('ignore'))))
      }
      function daily() {
        const ranked=rank(state)
        const visible=ranked.filter(item=>all||!item.hidden)
        const errors=state.feeds.filter(([,url])=>state.results[url]?.error)
        const first=visible.slice(0,5).map(item=>item.paper)
        return element('div',null,
          row(button(busy?'更新中…':'更新简报',refresh,'sf-main',busy),button(all?'返回精选':'全部候选',()=>setAll(!all)),
            small(`${visible.length} 篇`)),
          errors.length>0 && element('div',{className:'sf-error'},`${errors.map(item=>item[0]).join('、')} 更新失败，显示可用缓存。详见订阅。`),
          !ranked.length && box('点击更新，获取选定期刊的最新订阅。也可以先读两篇示例，比较 ChemProt 评测。'),
          ranked.length>0 && !visible.length && box('本次更新的论文已被筛除，可在「全部候选」查看。'),
          !all && first.length>0 && element(Digest,{key:JSON.stringify(first.map(item=>[item.id,item.date,item.text])),papers:first}),
          ...visible.slice(0,limit).map(card),visible.length>limit && button('再看 12 篇',()=>setLimit(limit+12)),
          element('details',{open:ranked.length===0},element('summary',null,'公开论文示例 · 2 篇'),
            ...examples.map(paper=>card({paper,reason:'历史示例 · ChemProt 评测'}))))
      }
      function reading() {
        const existing=group.papers.some(paper=>paper.id===opened.id)
        const suggested=suggestedGroup(opened,state.groups)
        return box(row(element('b',null,'单篇速读'),button('关闭',()=>openPaper(null))),
          small(`${opened.source} · ${opened.type}`),element('b',null,link(opened,opened.title)),
          element('details',null,element('summary',null,'查看可用材料'),element('p',null,opened.text||'当前只有题录。')),
          small('关闭即清除本次问答。'),
          suggested && element('p',null,`题名或摘要包含「${suggested.name}」，建议收录到该专题。`),
          groupSelect(),groups(),
          pending===null?row(button(existing?'已收录':'收录到专题',()=>setPending(''),'',existing)):
          box(`「${group.name}」${existing?'将追加摘录':'将加入这篇论文'}`,pending&&element('p',null,pending),
            row(button('确认收录',()=>collect(opened,pending),'sf-main'),button('取消',()=>setPending(null)))),
          element(Conversation,{key:opened.id,temporary:true,papers:[opened],history:turns,
            onAnswer:turn=>setTurns(prior=>[...prior,turn]),onKeep:setPending}))
      }
      return element('div',{className:'sf-pane'},element('style',null,style),
        element('div',{className:'sf-lead'},'ScholarFlow'),
        row(...['简报','ReviewLab','订阅'].map(page=>button(page,()=>navigate(page),page===screen?'sf-active':''))),
        notice && element('div',{className:'sf-error',role:'status'},notice),
        screen==='简报' ? daily() : screen==='订阅'?settings():lab(),
        small('此浏览器本地保存 · 每个专题保留最近 30 轮'),
        opened && element('dialog',{ref:node=>{if(node&&!node.open)node.showModal()},onCancel:()=>openPaper(null),
          style:{color:'CanvasText',background:'Canvas',border:'1px solid #a0b1b9',borderRadius:14,padding:6,width:'min(405px,95vw)',maxHeight:'86vh',margin:'auto 2vw auto auto'}},reading()))
    }
    function Icon() {return element('span',{'aria-hidden':true,style:{fontWeight:700,color:'#16947f'}},'≋')}
    function Title() {return element('span',null,'ScholarFlow')}
    return {
      inject:['slots','sidebarRightTabs'],
      apply(ctx) {
        ctx.effect(()=>ctx.sidebarRightTabs.register({
          id:tabId,kind:'scholarflow',priority:'extension',title:()=> 'ScholarFlow',
          guide:[{id:'scholarflow',order:36,title:()=> 'ScholarFlow',description:()=> '文献简报、单篇速读与专题问答',icon:Icon}]
        }),'ScholarFlow sidebar')
        for (const [name,component] of [['sidebar.right.pane.tab',Panel],['sidebar.right.pane.tab.title',Title]]) {
          ctx.effect(()=>ctx.slots.inject(name,()=>ctx.slots.register({name,key:tabId},component)),name)
        }
      }
    }
  }
})
