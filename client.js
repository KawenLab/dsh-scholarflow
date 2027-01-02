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
    const interestTemplates = [
      {name:'多模态蛋白与结构', keywords:'protein, 蛋白质, structure prediction, 结构预测, protein design, 蛋白设计, multimodal, 多模态', exclude:'', journals:'', weight:4},
      {name:'病毒与宿主互作', keywords:'virus, 病毒, viral, 病毒学, receptor, 受体, host, 宿主, immune, 免疫', exclude:'', journals:'', weight:4},
      {name:'生物医学基础模型', keywords:'biomedical, 生物医学, foundation model, 基础模型, large language model, 大语言模型, benchmark, 评测', exclude:'', journals:'', weight:3},
      {name:'单细胞与基因组', keywords:'single-cell, 单细胞, genome, 基因组, sequencing, 测序, transcriptomics, 转录组', exclude:'', journals:'', weight:3},
      {name:'AI 方法与 Agent', keywords:'agent, 智能体, reinforcement learning, 强化学习, multimodal, 多模态, benchmark, 评测', exclude:'', journals:'', weight:3},
      {name:'医学影像', keywords:'medical imaging, 医学影像, radiology, segmentation, 图像分割', exclude:'', journals:'', weight:3},
      {name:'机器人与具身智能', keywords:'robot, 机器人, robotics, manipulation, navigation, embodied, 具身智能', exclude:'', journals:'', weight:3},
      {name:'化学与材料', keywords:'chemistry, 化学, molecule, 分子, materials, 材料, catalysis, 催化', exclude:'', journals:'', weight:3}
    ]
    const bilingualAliases = {
      '显微成像': ['microscopy', 'microscopic imaging', 'micrograph', 'microscopy imaging'],
      '图像分割': ['segmentation', 'image segmentation', 'semantic segmentation'],
      '图像去噪': ['denoising', 'image denoising'],
      '蛋白质': ['protein', 'proteins'],
      '蛋白': ['protein', 'proteins'],
      '蛋白设计': ['protein design', 'de novo protein design', 'binder design', 'protein binder design'],
      '蛋白质设计': ['protein design', 'de novo protein design', 'binder design'],
      '结构预测': ['structure prediction', 'protein structure prediction', 'alphafold'],
      '病毒': ['virus', 'viral', 'virology', 'coronavirus', 'sars-cov-2'],
      '病毒学': ['virology', 'virus', 'viral'],
      '受体': ['receptor', 'receptors'],
      '宿主': ['host', 'hosts', 'host-pathogen'],
      '多模态': ['multimodal', 'multi-modal', 'vision-language', 'vision language'],
      '基础模型': ['foundation model', 'foundational model', 'pretrained model', 'pre-trained model'],
      '大语言模型': ['large language model', 'llm', 'language model'],
      '大模型': ['large language model', 'llm', 'foundation model', 'large model'],
      '语言模型': ['language model', 'llm'],
      '单细胞': ['single-cell', 'single cell', 'scrna-seq', 'single-cell rna sequencing'],
      '基因组': ['genome', 'genomic', 'genomics'],
      '测序': ['sequencing', 'sequence'],
      '转录组': ['transcriptome', 'transcriptomics', 'rna-seq'],
      '生物医学': ['biomedical', 'biomedicine', 'biological', 'biology'],
      '药物': ['drug', 'drugs', 'therapeutic', 'therapeutics', 'molecule'],
      '抗体': ['antibody', 'antibodies'],
      '免疫': ['immune', 'immunity', 'immunology'],
      '衰老': ['aging', 'ageing', 'senescence', 'longevity'],
      '癌症': ['cancer', 'tumor', 'tumour', 'oncology'],
      '肿瘤': ['tumor', 'tumour', 'cancer', 'oncology'],
      '医学影像': ['medical imaging', 'medical image', 'radiology'],
      '分割': ['segmentation', 'segment'],
      '强化学习': ['reinforcement learning', 'rl'],
      '智能体': ['agent', 'agents', 'agentic'],
      '机器人': ['robot', 'robots', 'robotics', 'robotic'],
      '具身智能': ['embodied intelligence', 'embodied ai', 'embodied agent', 'robotics'],
      '评测': ['benchmark', 'benchmarks', 'evaluation', 'evaluate', 'evaluating'],
      '开源': ['open-source', 'open source', 'code availability'],
      '材料': ['material', 'materials', 'materials science'],
      '化学': ['chemistry', 'chemical'],
      '催化': ['catalysis', 'catalyst', 'catalytic'],
      '物理': ['physics', 'physical'],
      '分子': ['molecule', 'molecular'],
      '图学习': ['graph learning'],
      '图神经': ['graph neural network', 'gnn'],
      '图特征': ['graph features']
    }
    const englishStopwords = new Set((
      'the and for with from that this these those are was were has have had into using used use based via ' +
      'over under between through across within without towards toward about more most less than then also can ' +
      'could may might will would should its their our we you they it is be been being as an a of to in on by or ' +
      'at not no but if when where which who what how why all each some any only such other same new novel propose ' +
      'proposed present presented show shows shown demonstrate demonstrates result results method methods approach ' +
      'approaches study paper work data dataset datasets analysis evaluation evaluate experiment experiments ' +
      'experimental performance task tasks model models learning neural network networks language framework system ' +
      'systems'
    ).split(/\s+/))
    const chineseStopwords = new Set(('研究 方法 结果 分析 数据 模型 学习 我们 本文 通过 基于 用于 以及 一个 问题 不同 可以 进行 提出 使用 实验 评估 性能 论文 系统 设计 预测 生成 优化 图像 结构').split(/\s+/))
    const feedLevelLabels = {normal:'普通', focus:'重点', topic:'仅主题命中', weekly:'每周汇总'}
    const termExpansionCache = new Map()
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
      .sf-pane .sf-research{display:grid;gap:9px;margin:14px 0}
      .sf-pane .sf-research input[type=file]{padding:12px;border-style:dashed}
      .sf-pane .sf-evidence{max-height:34vh;white-space:pre-wrap;overflow:auto;font:13px/1.65 ui-monospace,monospace}
      .sf-pane .sf-research iframe{border:0;width:100%;height:54vh}
      .sf-pane img.sf-figure{max-width:100%;max-height:42vh;object-fit:contain;background:white}
      .sf-pane .sf-table{max-height:36vh;overflow:auto}
      .sf-pane .sf-table table{border-collapse:collapse;font-size:13px;width:100%}
      .sf-pane .sf-table td,.sf-pane .sf-table th{border:1px solid color-mix(in srgb,currentColor 22%,transparent);padding:6px;white-space:nowrap}
      .sf-pane .sf-pill{display:inline-block;padding:2px 7px;border-radius:999px;background:color-mix(in srgb,#1db59c 14%,transparent);font-size:12px}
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
        schemaVersion: 3, feeds: [presets[0], presets[2]], results: {}, keywords: '', exclude: '',
        interests: [], feedback: {}, behavior: {}, feedRules: {},
        groups: [{id:'inbox', name:'我的文献', papers:[], history:[]}], last:'', auto:false
      }
    }
    function baseId(id) {
      return String(id || '').split('#')[0]
    }
    function legacyChoice(vote) {
      return vote === 'like' ? 'like' : vote === 'ignore' ? 'ignore' : null
    }
    function findPaper(state, id) {
      for (const result of Object.values(state.results || {})) {
        const paper = (result?.papers || []).find(item => baseId(item.id) === id || item.id === id)
        if (paper) return paper
      }
      return examples.find(item => item.id === id) || null
    }
    function migrateState(raw) {
      const source = raw && typeof raw === 'object' ? raw : {}
      const state = {...initial(), ...source}
      state.schemaVersion = 3
      state.feeds = Array.isArray(state.feeds) ? state.feeds : []
      state.results = state.results && typeof state.results === 'object' ? state.results : {}
      state.keywords = String(state.keywords || '')
      state.exclude = String(state.exclude || '')
      state.groups = Array.isArray(state.groups) && state.groups.length ? state.groups : [{id:'inbox', name:'我的文献', papers:[], history:[]}]
      state.interests = Array.isArray(state.interests) ? state.interests.map(item => ({
        id: item?.id || crypto.randomUUID(), name: String(item?.name || '未命名方向').slice(0, 60),
        keywords: String(item?.keywords || '').slice(0, 600), exclude: String(item?.exclude || '').slice(0, 300),
        journals: String(item?.journals || '').slice(0, 300),
        weight: Math.max(1, Math.min(5, Number(item?.weight) || 3)), enabled: item?.enabled !== false
      })) : []
      state.feedback = state.feedback && typeof state.feedback === 'object' ? {...state.feedback} : {}
      state.behavior = state.behavior && typeof state.behavior === 'object' ? {...state.behavior} : {}
      state.feedRules = state.feedRules && typeof state.feedRules === 'object' ? {...state.feedRules} : {}
      for (const url of Object.keys(state.feedRules)) {
        const level = state.feedRules[url]?.level
        state.feedRules[url] = {level: Object.prototype.hasOwnProperty.call(feedLevelLabels, level) ? level : 'normal'}
      }
      if (!state.interests.length && state.keywords.trim()) {
        state.interests = [{
          id:'interest-default', name:'我的研究方向', keywords:state.keywords.trim().slice(0, 600),
          exclude:'', journals:'', weight:3, enabled:true
        }]
        state.keywords = ''
      }
      if (source.votes && typeof source.votes === 'object') {
        for (const [id, vote] of Object.entries(source.votes)) {
          const base = baseId(id)
          const choice = legacyChoice(vote)
          if (choice && !state.feedback[base]) {
            const paper = findPaper(state, base)
            state.feedback[base] = {
              choice, updatedAt:new Date().toISOString(), terms: paper ? extractKeyTerms(paper) : [],
              source: paper?.source || '', title: paper?.title || ''
            }
          }
        }
      }
      delete state.votes
      return state
    }
    function load() {
      try {
        const raw = localStorage.getItem(storageKey)
        if (!raw) return initial()
        const parsed = JSON.parse(raw)
        const migrated = migrateState(parsed)
        if (parsed.schemaVersion !== 3) localStorage.setItem(storageKey, JSON.stringify(migrated))
        return migrated
      } catch {
        return initial()
      }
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
    async function request(payload,signal,file) {
      const response = await fetch(new URL('api/scholarflow/v1',document.baseURI).pathname,{
        method:'POST', headers:{'Content-Type':file?'application/pdf':'application/json','X-ScholarFlow':'1',
          ...(file?{'X-ScholarFlow-Parser':payload.mode}:{})},
        body:file || JSON.stringify(payload), signal
      })
      if (!response.headers.get('content-type')?.includes('application/json')) throw Error('请检查 ScholarFlow 宿主插件是否已启用。')
      const result = await response.json()
      if (!response.ok) throw Error(result.error || '请求失败，请重试。')
      return result
    }
    function splitWords(value) {
      return String(value || '').toLowerCase().split(/[,，;\n]/).map(word=>word.trim()).filter(Boolean)
    }
    function normalizeText(value) {
      return String(value ?? '').normalize('NFKC').toLowerCase()
        .replace(/[\u2010-\u2015_/]+/g, ' ')
        .replace(/[^\p{L}\p{N}]+/gu, ' ')
        .replace(/\s+/g, ' ').trim()
    }
    function stemToken(token) {
      if (token.length <= 3) return token
      if (token.endsWith('ies')) return token.slice(0, -3) + 'y'
      if (/(ses|xes|zes|ches|shes)$/.test(token)) return token.slice(0, -2)
      if (token.endsWith('s') && !token.endsWith('ss')) return token.slice(0, -1)
      return token
    }
    function tokenize(value) {
      const matches = normalizeText(value).match(/[a-z][a-z0-9]{2,}|[\u4e00-\u9fff]{2,}/g) || []
      const seen = new Set()
      const output = []
      for (const raw of matches) {
        const token = /^[a-z]/.test(raw) ? stemToken(raw) : raw
        if (!seen.has(token)) { seen.add(token); output.push(token) }
      }
      return output
    }
    function extractKeyTerms(paper) {
      const source = normalizeText(`${paper?.title || ''} ${paper?.text || ''}`)
      const terms = new Set()
      for (const token of tokenize(source)) {
        if (/^[a-z]/.test(token)) {
          if (!englishStopwords.has(token)) terms.add(token)
        } else if (token.length >= 2 && token.length <= 4 && !chineseStopwords.has(token)) {
          terms.add(token)
        }
      }
      for (const zh of Object.keys(bilingualAliases)) if (source.includes(zh)) terms.add(zh)
      return [...terms].slice(0, 40)
    }
    function expandTerm(raw) {
      const label = String(raw || '').trim()
      const normalized = normalizeText(label)
      if (!normalized) return null
      if (termExpansionCache.has(normalized)) return termExpansionCache.get(normalized)
      const variants = new Set([normalized])
      for (const [zh, aliases] of Object.entries(bilingualAliases)) {
        if (normalized.includes(zh) || aliases.some(alias => normalized.includes(normalizeText(alias)))) {
          variants.add(normalizeText(zh))
          for (const alias of aliases) variants.add(normalizeText(alias))
        }
      }
      const expanded = {label, variants:[...variants].filter(Boolean)}
      termExpansionCache.set(normalized, expanded)
      return expanded
    }
    function containsVariant(text, variant) {
      const normalized = normalizeText(variant)
      if (!normalized) return false
      const compact = normalized.replace(/\s+/g, '')
      if (/^[a-z0-9 ]+$/.test(normalized) && compact.length <= 3) {
        const escaped = normalized.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
        return new RegExp(`(?:^| )${escaped}(?: |$)`).test(text)
      }
      return text.includes(normalized)
    }
    function matchTermList(text, termString) {
      const hits = []
      const seen = new Set()
      for (const raw of splitWords(termString)) {
        const expanded = expandTerm(raw)
        if (!expanded) continue
        const matched = expanded.variants.find(variant => containsVariant(text, variant))
        if (matched && !seen.has(expanded.label.toLowerCase())) {
          seen.add(expanded.label.toLowerCase())
          hits.push({label:expanded.label, matched})
        }
      }
      return hits
    }
    function decayWeight(updatedAt) {
      const timestamp = Date.parse(updatedAt || '')
      if (!Number.isFinite(timestamp)) return 0.8
      const days = Math.max(0, (Date.now() - timestamp) / 86400000)
      return Math.max(0.22, Math.exp(-days / 45))
    }
    function buildLearnedProfile(state) {
      const weights = new Map()
      function add(terms, amount) {
        for (const term of terms || []) if (typeof term === 'string' && term) weights.set(term, (weights.get(term) || 0) + amount)
      }
      for (const entry of Object.values(state.feedback || {})) {
        if (!entry?.terms?.length) continue
        const recency = decayWeight(entry.updatedAt)
        if (entry.choice === 'like') add(entry.terms, 1.35 * recency)
        else if (entry.choice === 'save') add(entry.terms, 2.2 * recency)
        else if (entry.choice === 'less') add(entry.terms, -1.6 * recency)
      }
      for (const entry of Object.values(state.behavior || {})) {
        if (!entry?.terms?.length) continue
        const opens = Math.max(0, Math.min(3, Number(entry.opens) || 0))
        add(entry.terms, opens * 0.2 * decayWeight(entry.updatedAt))
      }
      for (const [term, value] of weights) weights.set(term, Math.max(-3.2, Math.min(3.2, value)))
      return weights
    }
    function learnedScore(tokens, profile) {
      let sum = 0
      for (const token of tokens) sum += profile.get(token) || 0
      return 4 * Math.tanh(sum / 4)
    }
    function recencyScore(dateValue) {
      const timestamp = Date.parse(dateValue || '')
      if (!Number.isFinite(timestamp)) return 0
      const days = Math.max(0, (Date.now() - timestamp) / 86400000)
      return 0.25 * Math.exp(-days / 10)
    }
    function setFeedbackChoice(state, paper, choice, options = {}) {
      const base = baseId(paper.id)
      const current = state.feedback?.[base]?.choice || null
      const next = options.force ? choice : (current === choice ? null : choice)
      const feedback = {...(state.feedback || {})}
      if (next) {
        feedback[base] = {
          choice: next, updatedAt: new Date().toISOString(), terms: extractKeyTerms(paper),
          source: paper.source || '', title: paper.title || ''
        }
      } else {
        delete feedback[base]
      }
      return {...state, feedback}
    }
    function recordOpenFeedback(state, paper) {
      const base = baseId(paper.id)
      const previous = state.behavior?.[base] || {}
      return {...state, behavior: {...(state.behavior || {}), [base]: {
        opens: Math.min(5, (Number(previous.opens) || 0) + 1), updatedAt: new Date().toISOString(),
        terms: extractKeyTerms(paper), source: paper.source || '', title: paper.title || ''
      }}}
    }
    function rank(state, options = {}) {
      const focusInterestId = options.focusInterestId || 'all'
      const interests = (state.interests || []).filter(item => item.enabled !== false)
      const profile = buildLearnedProfile(state)
      const unique = new Map()
      for (const [,url] of state.feeds || []) {
        for (const rawPaper of state.results[url]?.papers || []) {
          const paper = {...rawPaper, feedUrl:url}
          if (!unique.has(paper.id) || String(paper.text || '').length > String(unique.get(paper.id).text || '').length) unique.set(paper.id, paper)
        }
      }
      return [...unique.values()].map(paper => {
        const base = baseId(paper.id)
        const text = normalizeText(`${paper.title || ''} ${paper.text || ''}`)
        const tokens = tokenize(`${paper.title || ''} ${paper.text || ''}`)
        const globalHits = matchTermList(text, state.keywords)
        const globalExcluded = matchTermList(text, state.exclude).length > 0
        const interestResults = interests.map(interest => {
          const hits = matchTermList(text, interest.keywords)
          const excluded = matchTermList(text, interest.exclude).length > 0
          const journalTerms = splitWords(interest.journals || '')
          const journalOk = !journalTerms.length || journalTerms.some(term => normalizeText(paper.source || '').includes(normalizeText(term)))
          let score = 0
          if (hits.length && !excluded) {
            const weight = Math.max(1, Math.min(5, Number(interest.weight) || 3)) / 3
            score = Math.min(3, hits.length) * 1.1 * weight * (journalOk ? 1 : 0.35)
          }
          return {interest, hits, excluded, journalOk, score}
        })
        const focus = focusInterestId !== 'all' ? interestResults.find(result => result.interest.id === focusInterestId) : null
        const feedLevel = state.feedRules?.[paper.feedUrl]?.level || 'normal'
        const feedback = state.feedback?.[base] || (state.votes?.[base] ? {choice: legacyChoice(state.votes[base])} : null)
        let dailyHidden = false
        let hiddenReason = ''
        if (globalExcluded) { dailyHidden = true; hiddenReason = '命中全局排除词' }
        else if (focus && (!focus.hits.length || focus.excluded || !focus.journalOk)) { dailyHidden = true; hiddenReason = '未命中当前聚焦方向' }
        else if (feedLevel === 'weekly') { dailyHidden = true; hiddenReason = '每周汇总来源' }
        else if (feedLevel === 'topic' && !globalHits.length && !interestResults.some(result => result.score > 0)) { dailyHidden = true; hiddenReason = '未命中本刊关注主题' }
        if (feedback?.choice === 'ignore') { dailyHidden = true; hiddenReason = '已忽略' }
        const interestScore = interestResults.reduce((sum, result) => sum + result.score, 0)
        const globalScore = Math.min(2, globalHits.length) * 0.7
        const learned = learnedScore(tokens, profile)
        const journalBoost = feedLevel === 'focus' ? 0.35 : 0
        let score = interestScore + globalScore + learned + journalBoost + recencyScore(paper.date)
        if (feedback?.choice === 'less') score -= 0.8
        if (feedback?.choice === 'ignore') score -= 2
        const reasons = []
        const bestInterest = [...interestResults].filter(result => result.score > 0).sort((a, b) => b.score - a.score)[0]
        if (bestInterest) reasons.push(`匹配「${bestInterest.interest.name}」：${bestInterest.hits.slice(0, 3).map(hit => hit.matched).join('、')}`)
        if (globalHits.length) reasons.push(`关注词：${globalHits.slice(0, 3).map(hit => hit.label).join('、')}`)
        if (learned > 0.12) reasons.push(`反馈偏好 +${learned.toFixed(1)}`)
        if (learned < -0.12) reasons.push(`少推主题 ${learned.toFixed(1)}`)
        if (journalBoost) reasons.push('重点期刊')
        if (!reasons.length) reasons.push('最新订阅')
        return {
          paper, baseId:base, score, reasons, reason:reasons.join(' · '), dailyHidden, hiddenReason,
          feedback, matches:interestResults.filter(result => result.score > 0).map(result => ({id:result.interest.id, name:result.interest.name}))
        }
      }).sort((left, right) => right.score - left.score || String(right.paper.date || '').localeCompare(String(left.paper.date || '')))
    }
    function suggestedGroup(paper, groups) {
      const text = `${paper.title} ${paper.text}`.toLowerCase()
      const matches = groups.filter(group=>group.id!=='inbox' && group.name.length>=2 && text.includes(group.name.toLowerCase()))
      return matches.length===1 ? matches[0] : null
    }
    function Conversation({papers,history,onAnswer,onKeep,temporary,digest,image}) {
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
          const reply = await request({operation:'ask', question:text.trim(), previous,image,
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
        small(allowed ? `发送至 DSH 默认模型 · ${papers.length} 篇标题及可用摘录${image?'及所选原图':''} · 同范围最近两轮` : '请勾选 1–12 篇后提问。'),
        allowed && row(button(action,()=>ask(prompt),digest?'sf-main':'',waiting)),
        !digest && element('textarea',{value:question,maxLength:1500,placeholder:temporary?'只问这一篇…':'向所选论文提问…',onChange:event=>setQuestion(event.target.value)}),
        waiting ? row(button('停止生成',()=>active.current?.abort())) : !digest && row(button('发送问题',()=>ask(question),'sf-main',!allowed||!question.trim())),
        error && element('div',{className:'sf-error'},error),
        [...history].reverse().map((turn,index)=>element('article',{key:history.length-index},
          element('b',null,turn.question), small(`${turn.model} · ${turn.refs.length} 篇${turn.scope===scope?'':' · 历史范围'}`),
          element('p',null,turn.answer),
          ...turn.refs.map((ref,position)=>element('div',{key:ref.id},small(link(ref,`[P${position+1}] ${ref.title}`)))),
          element(NoteExport,{title:turn.question,body:turn.answer,refs:turn.refs,model:turn.model}),
          onKeep && button('保存这条回答为摘录',()=>onKeep(turn.answer))
        )))
    }
    function Digest({papers}) {
      const [history,setHistory] = useState([])
      return element('details',null,
        element('summary',null,`AI 导读 · 前 ${papers.length} 篇`),
        element(Conversation,{papers,digest:true,history,onAnswer:turn=>setHistory([turn])}))
    }
    function NoteExport({title,body,refs=[],model}) {
      const [status,setStatus]=useState('')
      const base=title.replace(/[^\p{L}\p{N} _-]/gu,'').trim().slice(0,55)||'ScholarFlow'
      const filename=`${base}-${today()}-${crypto.randomUUID().slice(0,8)}.md`
      const safe=value=>String(value||'').replace(/!\[/g,'\\![').replace(/</g,'&lt;')
      const note=['---','source: ScholarFlow','status: draft',`date: ${today()}`,
        ...(model?[`model: ${JSON.stringify(model)}`]:[]),'---','',`# ${safe(title)}`,'',safe(body),'','## 来源','',
        ...refs.map((ref,index)=>`- [P${index+1}] ${safe(ref.title)} ${publicLink(ref.url)}`)].join('\n')
      function download() {
        const anchor=document.createElement('a')
        anchor.href=URL.createObjectURL(new Blob([note],{type:'text/markdown;charset=utf-8'}))
        anchor.download=filename
        anchor.click()
        setTimeout(()=>URL.revokeObjectURL(anchor.href),5000)
      }
      async function write() {
        try {
          const directory=await window.showDirectoryPicker({mode:'readwrite'})
          const handle=await directory.getFileHandle(filename,{create:true})
          if((await handle.getFile()).size) throw Error('同名笔记已存在。')
          const output=await handle.createWritable()
          await output.write(note)
          await output.close()
          if(await (await handle.getFile()).text()!==note) throw Error('写入后回读失败。')
          setStatus(`已写入 ${directory.name}/${filename}`)
        } catch(error) {
          setStatus(error.name==='AbortError'?'已取消': '写入失败，请下载 Markdown。')
        }
      }
      return element('details',null,element('summary',null,'导出 Obsidian 草稿'),
        element('pre',{className:'sf-evidence'},note),
        row(button('下载 Markdown',download),window.showDirectoryPicker&&button('选择笔记目录并写入',write)),
        status&&small(status))
    }
    function Archive({paper}) {
      const [collection,setCollection]=useState('')
      const [doi,setDoi]=useState(/^10\.\d{4,9}\//.test(paper.id)?paper.id:'')
      const [preview,setPreview]=useState(null)
      const [error,setError]=useState('')
      const [busy,setBusy]=useState(false)
      async function send(confirm) {
        setBusy(true)
        setError('')
        try {
          const result=await request(confirm?{operation:'zotero.commit',plan:preview.plan}:
            {operation:'zotero.preview',paper:{title:paper.title,url:paper.url,doi},collection:collection.trim().toUpperCase()})
          setPreview(result)
        } catch(reason) {
          setPreview(null)
          setError(reason.message)
        } finally {setBusy(false)}
      }
      return element('details',null,element('summary',null,'归档到 Zotero'),
        small('在宿主机 Zotero 中启用本地 API。只保存题名、链接、可用 DOI 和分类。'),
        !busy&&field(doi,value=>{setDoi(value);setPreview(null)},'DOI（可选）'),
        !busy&&field(collection,value=>{setCollection(value);setPreview(null)},'分类 Key（留空为我的文库）'),
        button(busy?'等待 Zotero…':'查重并预览',()=>send(false),'',busy),
        preview&&box(element('b',null,preview.action),preview.title,element('p',null,preview.destination),
          preview.key&&element('a',{href:`zotero://select/library/items/${preview.key}`},`在 Zotero 打开 ${preview.key}`),
          preview.plan&&row(button('确认写入并回读',()=>send(true),'sf-main',busy))),
        error&&element('div',{className:'sf-error'},error))
    }
    function readTable(value) {
      if (typeof value!=='string' || !/<table\b/i.test(value)) return []
      const template=document.createElement('template')
      template.innerHTML=value
      return [...template.content.querySelectorAll('tr')].slice(0,250).map(tr=>
        [...tr.children].slice(0,60).map(cell=>({
          value:cell.textContent.trim().slice(0,600),width:Math.min(cell.colSpan||1,60),height:Math.min(cell.rowSpan||1,250)
        })))
    }
    function normalizeBlocks(data) {
      const record=data.results?Object.values(data.results)[0]:data
      const raw=record?.blocks||record?.content_list||record
      const parsed=typeof raw==='string'?JSON.parse(raw):raw
      if(!Array.isArray(parsed)) throw Error('请选择 MinerU 的 content_list.json 或导入 Markdown。')
      const labels={image:'图',table:'表',equation:'公式',text:'正文',list:'列表'}
      const output=[]
      for(const item of parsed.flat()) {
        const page=Number.isInteger(item.page_idx)?item.page_idx+1:item.page
        const kind=labels[item.type]||item.kind||'正文'
        const table=readTable(item.table_body)
        const rows=table.length?table.map(row=>row.map(cell=>cell.value).join(' | ')).join('\n'):item.table_body
        const text=[item.text,item.img_caption,item.table_caption,rows,item.table_footnote,item.list_items]
          .flat().filter(value=>typeof value==='string').join('\n').trim()
        const imageName=String(item.img_path||'').split('/').pop()
        const stored=record.images?.[item.img_path]||record.images?.[imageName]
        const image=typeof stored==='string' && /^data:image\/(png|jpeg|webp);base64,/.test(stored)?stored:''
        if(!text&&!imageName&&!image) continue
        const value=text||'当前材料仅含图片。'
        for(let offset=0;offset<value.length;offset+=12000) {
          const label=[page?`第 ${page} 页`:'',kind,value.length>12000?`片段 ${1+offset/12000}`:''].filter(Boolean).join(' · ')
          output.push({label,page,text:value.slice(offset,offset+12000),imageName,image,table:offset===0?table:[]})
        }
      }
      if(!output.length) throw Error('当前文件没有可读取的文本或图表。')
      return output
    }
    function Reader({onCollect}) {
      const [doc,setDoc]=useState(null)
      const [blocks,setBlocks]=useState([])
      const [index,setIndex]=useState(0)
      const [filter,setFilter]=useState('')
      const [key,setKey]=useState('')
      const [files,setFiles]=useState([])
      const [pdf,setPdf]=useState(null)
      const [url,setUrl]=useState('')
      const [image,setImage]=useState('')
      const [include,setInclude]=useState(false)
      const [status,setStatus]=useState('')
      const [busy,setBusy]=useState(false)
      const [turns,setTurns]=useState([])
      const [excerpt,setExcerpt]=useState('')
      const material=useRef(null)
      const active=useRef(null)
      const block=blocks[index]
      const figure=image||block?.image
      const visible=blocks.map((item,position)=>({item,position})).filter(({item})=>
        `${item.label} ${item.text}`.toLowerCase().includes(filter.toLowerCase()))
      useEffect(()=>()=>active.current?.abort(),[])
      useEffect(()=>{
        const blob=pdf?URL.createObjectURL(pdf):''
        setUrl(blob)
        return ()=>{if(blob)URL.revokeObjectURL(blob)}
      },[pdf])
      function choose(position) {
        setIndex(position)
        setImage('')
        setInclude(false)
        setTurns([])
        setExcerpt('')
      }
      function replace(data) {
        setBlocks(data)
        choose(0)
        setFilter('')
      }
      async function perform(work) {
        if(active.current) return
        const controller=new AbortController()
        active.current=controller
        setBusy(true)
        setStatus('')
        try{await work(controller.signal)}
        catch(error){setStatus(controller.signal.aborted?'已停止':error.message)}
        finally{active.current=null;setBusy(false)}
      }
      function openZotero() {
        perform(async signal=>{
          const result=await request({operation:'zotero.open',key:key.trim().toUpperCase()},signal)
          setDoc(result.paper)
          setFiles(result.files)
          setPdf(null)
          replace([{label:result.paper.type,text:result.paper.text||result.paper.title}])
        })
      }
      function parse(mode) {
        perform(async signal=>{
          const result=await request({mode},signal,pdf)
          replace(normalizeBlocks(result))
        })
      }
      function importFile(event) {
        const file=event.target.files[0]
        if(!file) return
        event.target.value=''
        perform(async()=>{
          if(file.size>24*1024*1024) throw Error('文件上限为 24 MB。')
          const isPdf=/\.pdf$/i.test(file.name)
          const title=file.name.replace(/\.(pdf|json|md|txt)$/i,'')
          let parsed=[]
          if(!isPdf) {
            const text=await file.text()
            parsed=normalizeBlocks(/\.json$/i.test(file.name)?JSON.parse(text):[{text}])
          }
          const digest=await crypto.subtle.digest('SHA-256',await file.arrayBuffer())
          const id='file-'+Array.from(new Uint8Array(digest),byte=>byte.toString(16).padStart(2,'0')).join('')
          setDoc({title,id,source:'本地材料',url:'',text:'',type:'摘录'})
          setPdf(isPdf?file:null)
          setFiles([])
          replace(parsed)
        })
      }
      async function attach(event) {
        const file=event.target.files[0]
        if(!file) return
        event.target.value=''
        if(file.size>1700000||!['image/png','image/jpeg','image/webp'].includes(file.type)){
          setStatus('请选择小于 1.7 MB 的 PNG、JPEG 或 WebP。')
          return
        }
        perform(async()=>{
          const data=await new Promise((resolve,reject)=>{
            const reader=new FileReader()
            reader.onload=()=>resolve(reader.result)
            reader.onerror=()=>reject(Error('无法读取图片。'))
            reader.readAsDataURL(file)
          })
          setImage(data);setInclude(false);setTurns([])
        })
      }
      const current=block&&{...doc,id:`${doc.id}#block-${index}`,type:block.label,text:excerpt||block.text}
      function focusSelection() {
        const selection=window.getSelection()
        if(!selection?.rangeCount || !material.current?.contains(selection.getRangeAt(0).commonAncestorContainer) || !selection.toString().trim()) {
          return setStatus('请先在当前正文或表格中选中一段文字。')
        }
        setExcerpt(selection.toString().trim().slice(0,2000))
        setTurns([])
        setStatus('')
      }
      async function previewExcerpt() {
        const text=current.text.slice(0,2000)
        const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text))
        const digest=Array.from(new Uint8Array(bytes),byte=>byte.toString(16).padStart(2,'0')).join('')
        onCollect({...current,id:`${current.id}#${digest}`,title:`${doc.title} · ${block.label} (${index+1})`,text})
      }
      return element('div',{className:'sf-research'},
        element('b',null,'打开阅读材料'),
        small('选择 PDF、MinerU content_list.json、Markdown 或纯文本。更换材料会清空临时对话。'),
        element('input',{type:'file',disabled:busy,accept:'.pdf,.json,.md,.txt',onChange:importFile}),
        element('details',null,element('summary',null,'从 Zotero 打开'),
          small('启用本机 Zotero 本地 API，输入 zotero://select/library/items/ 链接最后八位。'),
          field(key,setKey,'Zotero 条目 Key'),button('读取指定条目',openZotero,'',busy||!key.trim())),
        busy&&row(small('正在读取材料…'),button('取消',()=>active.current?.abort())),
        status&&element('div',{className:'sf-error'},status),
        doc&&element('b',null,doc.title),
        ...files.map(file=>element('div',{key:file.key},file.title,
          row(element('a',{href:`zotero://open-pdf/library/items/${file.key}`},'打开附件'),
            button('读取全文索引',()=>perform(async signal=>{
              replace(normalizeBlocks(await request({operation:'zotero.text',key:file.key,parent:doc.key},signal)))
            }),'',busy)))),
        pdf&&element('div',null,
          row(button('提取逐页正文',()=>parse('text'),'sf-main',busy),button('使用本机 MinerU',()=>parse('mineru'),'',busy)),
          small('正文使用宿主机 pdftotext。MinerU 将 PDF 发送至宿主机 127.0.0.1:8000/file_parse。'),
          url&&element('details',null,element('summary',null,'在侧栏查看 PDF'),
            element('iframe',{key:block?.page||1,src:`${url}#page=${block?.page||1}`,title:'PDF 原文'}))),
        block&&element(React.Fragment,null,
          field(filter,setFilter,'定位页码、图表、公式或关键词'),
          small(`匹配 ${visible.length} / ${blocks.length} 段 · 选择后只发送当前段`),
          visible.length>0&&element('select',{value:visible.some(entry=>entry.position===index)?index:'',onChange:event=>choose(Number(event.target.value))},
            element('option',{value:'',disabled:true},'选取匹配片段'),
            ...visible.map(({item,position})=>element('option',{key:position,value:position},`${position+1}. ${item.label} ${item.text.slice(0,40)}`))),
          row(button('上一段',()=>choose(index-1),'',index===0||busy),small(block.label),button('下一段',()=>choose(index+1),'',index===blocks.length-1||busy)),
          element('div',{key:index,ref:material},
            block.table?.length>0&&element('div',{className:'sf-table'},
              element('table',null,element('tbody',null,...block.table.map((cells,line)=>element('tr',{key:line},
                ...cells.map((cell,column)=>element(line?'td':'th',{key:column,colSpan:cell.width,rowSpan:cell.height},cell.value))))))),
            block.table?.length>0 ? element('details',null,element('summary',null,'核对表格文字与图注'),element('pre',{className:'sf-evidence'},block.text)):
              element('pre',{className:'sf-evidence'},block.text)),
          excerpt?box('当前选段',element('p',null,excerpt),button('恢复整段',()=>{setExcerpt('');setTurns([])})):
            button('仅使用选中文字（最多 2,000 字）',focusSelection),
          element('details',{open:Boolean(figure||block.imageName)},element('summary',null,'关联图表原图'),
            block.imageName&&small(`原图文件 ${block.imageName}`),
            element('input',{type:'file',accept:'image/png,image/jpeg,image/webp',disabled:busy,onChange:attach}),
            figure&&element('img',{className:'sf-figure',src:figure,alt:'当前片段原图'}),
            figure&&element('label',null,element('input',{type:'checkbox',checked:include,onChange:event=>{setInclude(event.target.checked);setTurns([])}}),
              '将原图存入 DSH 附件并随问题发送给视觉模型')),
          element(Conversation,{key:current.id+String(include)+excerpt,temporary:true,papers:[current],history:turns,image:include?figure:undefined,
            onAnswer:turn=>setTurns(prior=>[...prior,turn])}),
          button('将当前摘录送入收录预览',previewExcerpt),
          small('专题保留当前片段的前 2,000 字及来源。'),
          element(NoteExport,{title:`${doc.title} · ${block.label}`,body:current.text,refs:[doc]}),
          doc.url&&element(Archive,{key:doc.id,paper:doc})))
    }
    function Benchmark() {
      const [rows,setRows]=useState([])
      const [progress,setProgress]=useState('')
      const [error,setError]=useState('')
      const active=useRef(null)
      useEffect(()=>()=>active.current?.abort(),[])
      async function run() {
        if(active.current) return
        const controller=new AbortController()
        active.current=controller
        setRows([])
        setProgress('准备评测')
        setError('')
        try {
          const {tasks}=await request({operation:'benchmark.list'},controller.signal)
          for(const [index,task] of tasks.entries()) {
            setProgress(`${index+1} / ${tasks.length} · ${task}`)
            const result=await request({operation:'benchmark',index},controller.signal)
            setRows(previous=>[...previous,result])
          }
        } catch(reason) {
          setError(controller.signal.aborted?'已停止，保留本轮已完成结果。':reason.message)
        } finally {setProgress('');active.current=null}
      }
      function exportRun() {
        const link=document.createElement('a')
        link.download=`scholarflow-chemprot-${today()}.json`
        link.href=URL.createObjectURL(new Blob([JSON.stringify({suite:'chemprot-v1',rows},null,2)],{type:'application/json'}))
        link.click()
        setTimeout(()=>URL.revokeObjectURL(link.href),5000)
      }
      const count=field=>rows.filter(item=>item[field]).length
      return element('div',null,
        element('b',null,'ChemProt 证据判读'),
        element('p',null,'用两篇公开论文的原表摘录，检查得分抽取、排名反转、证据归属和缺证判断。'),
        small('运行一次向 DSH 默认模型发送 6 次独立请求。仅使用内置样题，切换页面前可导出结果。'),
        row(progress?button('停止评测',()=>active.current?.abort()):button('运行 6 题',run,'sf-main'),
          rows.length>0&&button('导出 JSON',exportRun),progress&&small(progress)),
        error&&element('div',{className:'sf-error'},error),
        rows.length>0&&box(element('b',null,`答案正确 ${count('correct')}/${rows.length} · 引用集合匹配 ${count('citations')}/${rows.length}`),
          small(`越界引用 ${count('outOfScope')} · 格式错误 ${rows.length-count('valid')} · 分母为已返回题数`)),
        ...rows.map(item=>element('article',{key:item.task},
          element('b',null,`${item.task} · ${item.correct&&item.citations?'通过':'待复核'}`),
          element('p',null,item.question),small(`参考 ${item.expected} · ${item.expectedSources.join(', ')||'缺证'}`),
          element('p',null,`${item.model}　${item.answer}`),
          ...item.papers.map((paper,index)=>element('details',{key:paper.url},element('summary',null,`[P${index+1}] ${paper.title}`),
            paper.text,row(link(paper,'查看原表')))))))
    }
    function Panel() {
      const [state,setState] = useState(load)
      const [screen,setScreen] = useState('简报')
      const [labId,setLabId] = useState('inbox')
      const [focusInterest,setFocusInterest] = useState('all')
      const [newInterest,setNewInterest] = useState({name:'', keywords:'', exclude:'', journals:'', weight:3})
      const [interestText,setInterestText] = useState('')
      const [profileBusy,setProfileBusy] = useState(false)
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
      function openPaper(paper, recordOpen = false) {
        if (recordOpen && paper) change(old => recordOpenFeedback(old, paper))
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
      function addInterest(data) {
        const name = String(data?.name || '').trim().slice(0, 60)
        if (!name) { setNotice('请填写研究方向名称。'); return false }
        let added = false
        const ok = change(old => {
          const interests = old.interests || []
          if (interests.some(item => item.name.toLowerCase() === name.toLowerCase())) return old
          added = true
          return {...old, interests:[...interests, {
            id: crypto.randomUUID(), name, keywords:String(data.keywords || '').slice(0, 600),
            exclude:String(data.exclude || '').slice(0, 300), journals:String(data.journals || '').slice(0, 300),
            weight:Math.max(1, Math.min(5, Number(data.weight) || 3)), enabled:true
          }]}
        })
        if (ok && added) setNotice(`已添加研究方向「${name}」。`)
        else if (ok) setNotice('已存在同名研究方向。')
        return ok && added
      }
      function updateInterest(id, patch) {
        change(old => ({...old, interests:(old.interests || []).map(item => item.id === id ? {...item, ...patch} : item)}))
      }
      function removeInterest(id) {
        change(old => ({...old, interests:(old.interests || []).filter(item => item.id !== id)}))
      }
      function addCustomInterest() {
        if (addInterest(newInterest)) setNewInterest({name:'', keywords:'', exclude:'', journals:'', weight:3})
      }
      async function extractInterests() {
        const description = interestText.trim()
        if (!description) return setNotice('请先描述研究兴趣。')
        setProfileBusy(true)
        setNotice('')
        try {
          const result = await request({operation:'profile.extract', description})
          const existingNames = new Set((state.interests || []).map(item => item.name.toLowerCase()))
          const additions = (Array.isArray(result.interests) ? result.interests : [])
            .filter(item => item?.name && !existingNames.has(String(item.name).toLowerCase()))
            .map(item => ({
              id:crypto.randomUUID(), name:String(item.name).slice(0, 60),
              keywords:String(item.keywords || '').slice(0, 600), exclude:String(item.exclude || '').slice(0, 300),
              journals:String(item.journals || '').slice(0, 300),
              weight:Math.max(1, Math.min(5, Number(item.weight) || 3)), enabled:true
            }))
          if (!additions.length) { setNotice('没有生成新的研究方向，可调整描述后重试。'); return }
          const extraExclude = Array.isArray(result.exclude) ? result.exclude : splitWords(result.exclude || '')
          if (change(old => ({
            ...old, interests:[...(old.interests || []), ...additions],
            exclude:extraExclude.length ? [...new Set([...splitWords(old.exclude), ...extraExclude])].join(', ') : old.exclude
          }))) {
            setInterestText('')
            setNotice(`已添加 ${additions.length} 个研究方向，可在上方继续编辑。`)
          }
        } catch (reason) {
          setNotice(reason.message)
        } finally {
          setProfileBusy(false)
        }
      }
      function collect(paper,note) {
        const ok = change(old => {
          const withGroup = {...old, groups:old.groups.map(item => {
            if (item.id !== group.id) return item
            const existing = item.papers.find(entry => entry.id === paper.id)
            if (existing) return note ? {...item, papers:item.papers.map(entry => entry.id === paper.id ? {...entry, note:[...new Set([entry.note, note].filter(Boolean))].join('\n\n')} : entry)} : item
            return {...item, papers:[...item.papers, {...paper, note}]}
          })}
          return setFeedbackChoice(withGroup, {...paper, id:baseId(paper.id)}, 'save', {force:true})
        })
        if (ok) {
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
        const learned = buildLearnedProfile(state)
        const topTerms = [...learned.entries()].sort((left, right) => Math.abs(right[1]) - Math.abs(left[1])).slice(0, 10)
        const feedbackCounts = {like:0, save:0, less:0, ignore:0}
        for (const entry of Object.values(state.feedback || {})) if (feedbackCounts[entry.choice] !== undefined) feedbackCounts[entry.choice] += 1
        const missingTemplates = interestTemplates.filter(template => !(state.interests || []).some(item => item.name === template.name))
        return element('div',null,
          element('article',null,
            element('b',null,'研究兴趣与领域期刊'),
            small('每个方向可独立设置关键词、排除词、限定期刊和权重。中文关键词会自动扩展常见英文同义词。'),
            ...(state.interests || []).map(item => element('details',{key:item.id},
              element('summary',null,`${item.enabled === false ? '○' : '●'} ${item.name} · 权重 ${item.weight || 3}`),
              element('label',null,element('input',{type:'checkbox',checked:item.enabled !== false,onChange:event=>updateInterest(item.id,{enabled:event.target.checked})}),'启用'),
              field(item.name,value=>updateInterest(item.id,{name:value}),'方向名称'),
              field(item.keywords || '',value=>updateInterest(item.id,{keywords:value}),'关键词（逗号分隔，支持中英文）'),
              field(item.exclude || '',value=>updateInterest(item.id,{exclude:value}),'该方向排除词'),
              field(item.journals || '',value=>updateInterest(item.id,{journals:value}),'限定期刊/来源名称（留空不限）'),
              element('label',null,'方向权重',element('select',{value:String(item.weight || 3),onChange:event=>updateInterest(item.id,{weight:Number(event.target.value)})},
                ...[1,2,3,4,5].map(weight=>element('option',{key:weight,value:String(weight)},String(weight))))),
              row(button('删除方向',()=>removeInterest(item.id))))),
            missingTemplates.length > 0 && element('details',null,element('summary',null,'添加预设研究方向'),
              ...missingTemplates.map(template => row(element('b',null,template.name),button('添加',()=>addInterest(template))))),
            element('details',null,element('summary',null,'新建自定义研究方向'),
              field(newInterest.name,value=>setNewInterest({...newInterest,name:value}),'方向名称'),
              field(newInterest.keywords,value=>setNewInterest({...newInterest,keywords:value}),'关键词，例如 protein, 蛋白质, protein design'),
              field(newInterest.exclude,value=>setNewInterest({...newInterest,exclude:value}),'排除词（可选）'),
              field(newInterest.journals,value=>setNewInterest({...newInterest,journals:value}),'限定期刊/来源（可选）'),
              element('label',null,'权重',element('select',{value:String(newInterest.weight),onChange:event=>setNewInterest({...newInterest,weight:Number(event.target.value)})},
                ...[1,2,3,4,5].map(weight=>element('option',{key:weight,value:String(weight)},String(weight))))),
              button('添加研究方向',addCustomInterest)),
            element('details',null,element('summary',null,'让 AI 从研究描述提取方向'),
              element('textarea',{value:interestText,placeholder:'例如：我研究蛋白质多模态基础模型和病毒受体发现，关注结构预测、蛋白设计、可复现评测和公开数据集。',onChange:event=>setInterestText(event.target.value)}),
              button(profileBusy?'解析中…':'解析并添加',extractInterests,'sf-main',profileBusy||!interestText.trim()),
              small('只把这段描述发送给 DSH 默认模型；结果会加入可编辑的研究方向列表。'))),
          element('article',null,
            element('b',null,'反馈画像'),
            small(`感兴趣 ${feedbackCounts.like} · 已收录 ${feedbackCounts.save} · 少推 ${feedbackCounts.less} · 忽略 ${feedbackCounts.ignore}`),
            topTerms.length > 0 ? row(...topTerms.map(([term,weight]) => element('span',{key:term,className:'sf-pill'},`${term} ${weight > 0 ? '+' : ''}${weight.toFixed(1)}`))) :
              small('点击论文上的「感兴趣」「少推这类」或收录到 ReviewLab 后，系统会从标题和摘要中学习你的偏好。'),
            row(button('重置反馈画像',()=>{
              if (window.confirm('确认清除反馈画像？已收录的论文和专题不会被删除。')) change(old=>({...old,feedback:{},behavior:{},votes:{}}))
            }))),
          element('article',null,
            element('b',null,'补充关注词与自动更新'),
            field(state.keywords || '',value=>change(old=>({...old,keywords:value})),'附加关注词（逗号分隔，所有方向生效）'),
            field(state.exclude || '',value=>change(old=>({...old,exclude:value})),'全局排除词（逗号分隔）'),
            element('label',null,element('input',{type:'checkbox',checked:state.auto,onChange:event=>{
              const auto = event.target.checked
              change(old=>({...old,auto}))
            }}),'每天 09:00 自动更新，打开面板时补跑'),
            small('按本机时间在面板运行期间检查，自动更新仅请求订阅源。')),
          element('article',null,
            element('b',null,'订阅期刊与栏目'),
            small('重点期刊小幅加权；仅主题命中只展示命中研究方向的论文；每周汇总不进入今日简报。'),
            ...presets.map(([name,url])=>element('label',{key:url},element('input',{type:'checkbox',
              checked:state.feeds.some(item=>item[1]===url),onChange:event=>event.target.checked?addFeeds([[name,url]]):removeFeed(url)}),name)),
            field(feed,setFeed,'https://… RSS 或 Atom'),
            row(button('添加订阅',()=>addFeeds([['',feed.trim()]]),'',!feed.trim()),small('导入 OPML')),
            element('input',{type:'file',accept:'.opml,.xml',onChange:importFile})),
          ...state.feeds.map(([name,url])=>{
            const result=state.results[url]
            const level=state.feedRules?.[url]?.level||'normal'
            return element('article',{key:url},element('b',null,name),small(new URL(url).hostname),
              element('label',null,'推荐级别',element('select',{value:level,onChange:event=>change(old=>({...old,feedRules:{...old.feedRules,[url]:{level:event.target.value}}}))},
                ...Object.entries(feedLevelLabels).map(([value,label])=>element('option',{key:value,value},label)))),
              element('p',null,result?.error|| (result?`${result.time} · ${result.papers.length} 篇`:'待更新')),
              button('移除来源',()=>removeFeed(url)))
          }))
      }
      function removeFeed(url) {
        change(old=>{
          const results={...old.results}
          delete results[url]
          const feedRules={...(old.feedRules||{})}
          delete feedRules[url]
          return {...old,results,feedRules,feeds:old.feeds.filter(item=>item[1]!==url)}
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
              )}),link(paper,paper.title)),row(small(`${paper.source} · ${paper.type}`),button('问这篇',()=>openPaper(paper, true))),
              paper.note && element('details',null,element('summary',null,'速读摘录'),element('p',null,paper.note))))),
            element(Conversation,{key:group.id+JSON.stringify(selected.map(item=>item.id)),papers:selected,history:group.history,
              onAnswer:turn=>editGroup(item=>({...item,history:[...item.history,turn].slice(-30)}))})))
      }
      function card({paper,reason,feedback,dailyHidden,hiddenReason}) {
        const itemFeedback = feedback ?? state.feedback?.[baseId(paper.id)]
        const choice = itemFeedback?.choice || null
        const mark = value => change(old => setFeedbackChoice(old, paper, value))
        return element('article',{key:paper.id},
          small(`${paper.source} · ${paper.date} · ${paper.type}`),element('b',null,link(paper,paper.title)),
          paper.text && element('p',{className:'sf-excerpt'},paper.text),small(`推荐依据：${reason}`),
          dailyHidden && hiddenReason && small(`未进入今日精选：${hiddenReason}`),
          row(button('问这篇',()=>openPaper(paper, true),'sf-main'),
            choice === 'save' ? element('span',{className:'sf-pill'},'已收录 ReviewLab') :
              button(choice==='like'?'已感兴趣':'感兴趣',()=>mark('like'),choice==='like'?'sf-active':''),
            button(choice==='less'?'已少推':'少推这类',()=>mark('less'),choice==='less'?'sf-active':''),
            button(choice==='ignore'?'已忽略':'忽略',()=>mark('ignore'),choice==='ignore'?'sf-active':'')))
      }
      function daily() {
        const enabledInterests = (state.interests || []).filter(item => item.enabled !== false)
        const activeFocus = focusInterest !== 'all' && enabledInterests.some(item => item.id === focusInterest) ? focusInterest : 'all'
        const ranked=rank(state,{focusInterestId:activeFocus})
        const visible=all?ranked:ranked.filter(item=>!item.dailyHidden)
        const errors=state.feeds.filter(([,url])=>state.results[url]?.error)
        const first=visible.slice(0,5).map(item=>item.paper)
        return element('div',null,
          row(button(busy?'更新中…':'更新简报',refresh,'sf-main',busy),button(all?'返回精选':'全部候选',()=>setAll(!all)),
            small(`${visible.length} 篇 · ${all?'全部候选':'今日精选'}`)),
          enabledInterests.length > 0 && row(small('聚焦研究方向'),element('select',{'aria-label':'聚焦研究方向',value:activeFocus,onChange:event=>setFocusInterest(event.target.value)},
            element('option',{value:'all'},'全部研究方向'),
            ...enabledInterests.map(item=>element('option',{key:item.id,value:item.id},`${item.name} (${item.weight||3})`)))),
          errors.length>0 && element('div',{className:'sf-error'},`${errors.map(item=>item[0]).join('、')} 更新失败，显示可用缓存。详见订阅。`),
          !ranked.length && box('点击更新，获取选定期刊的最新订阅。也可以先读两篇示例，比较 ChemProt 评测。'),
          ranked.length>0 && !visible.length && box(activeFocus!=='all'?'当前聚焦方向暂时没有命中论文。可以切换方向或查看「全部候选」。':'本次更新的论文均被过滤，可在「全部候选」查看。'),
          !all && first.length>0 && element(Digest,{key:JSON.stringify(first.map(item=>[item.id,item.date,item.text])),papers:first}),
          ...visible.slice(0,limit).map(item=>card(item)),visible.length>limit && button('再看 12 篇',()=>setLimit(limit+12)),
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
          !opened.id.includes('#block-')&&element(Archive,{paper:opened}),
          element(NoteExport,{title:opened.title,body:opened.text||opened.title,refs:[opened]}),
          suggested && element('p',null,`题名或摘要包含「${suggested.name}」，建议收录到该专题。`),
          groupSelect(),groups(),
          pending===null?row(button(existing?'已收录':'收录到专题',()=>setPending(''),'',existing)):
          box(`「${group.name}」${existing?'将追加摘录':'将加入这篇论文'}`,pending&&element('p',null,pending),
            row(button('确认收录',()=>collect(opened,pending),'sf-main'),button('取消',()=>setPending(null)))),
          element(Conversation,{key:opened.id,temporary:true,papers:[opened],history:turns,
            onAnswer:turn=>setTurns(prior=>[...prior,turn]),onKeep:setPending}))
      }
      return element('div',{className:'sf-pane'},element('style',null,style),
        row(element('div',{className:'sf-lead'},'ScholarFlow'),small('0.3.0-beta.1')),
        row(...['简报','深读','ReviewLab','订阅','评测'].map(page=>button(page,()=>navigate(page),page===screen?'sf-active':''))),
        notice && element('div',{className:'sf-error',role:'status'},notice),
        screen==='简报' ? daily() : screen==='订阅'?settings():screen==='评测'?element(Benchmark):screen==='深读'?
          element(Reader,{onCollect:paper=>{openPaper(paper);setPending('')}}):lab(),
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
