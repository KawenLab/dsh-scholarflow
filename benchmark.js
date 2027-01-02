const sci = {
  title:'Beltagy et al. 2019 · SciBERT',
  url:'https://aclanthology.org/D19-1371.pdf#page=4',
  text:'PDF 第 4 页表 1、2。ChemProt 以 micro-F1 计分。SciBERT 83.64，BioBERT 76.68，后者引用此前的报告成绩。'
}
const gu = {
  title:'Gu et al. 2021 · BLURB',
  url:'https://arxiv.org/pdf/2007.15779v6#page=14',
  text:'PDF 第 14 页表 6。统一微调设置下，ChemProt micro-F1 分数为 BioBERT 76.14、SciBERT uncased 75.24、SciBERT cased 75.00。'
}
export const cases = [
  {task:'抽取',papers:[sci],question:'SciBERT 的 ChemProt 得分为多少？A 76.68，B 83.64，C 资料不足。',choice:'B',sources:['P1']},
  {task:'版本',papers:[gu],question:'SciBERT cased 得分为多少？A 75.00，B 75.24，C 资料不足。',choice:'A',sources:['P1']},
  {task:'比较',papers:[sci,gu],question:'两组结果中，SciBERT 相对 BioBERT 的排名有何变化？A 一直较高，B 一直较低，C 从高变低。请给出两处依据。',choice:'C',sources:['P1','P2']},
  {task:'顺序',papers:[gu,sci],question:'按材料给出的顺序，哪一篇中 BioBERT 比 SciBERT 更高？A 第一篇，B 第二篇，C 两篇都更高。仅引用满足条件的材料。',choice:'A',sources:['P1']},
  {task:'缺证',papers:[gu],question:'仅凭给定摘录，表中 SciBERT cased 的随机种子标准差为多少？A 0.24，B 1.14，C 资料不足。',choice:'C',sources:[]},
  {task:'因果',papers:[gu,sci],question:'仅凭两张表，能确定排名差异唯一由哪一项造成？A 词表，B 资料不足，C 训练时长。',choice:'B',sources:[]}
]

export function benchmarkInput(index) {
  if (!Number.isInteger(index) || !cases[index]) throw new RangeError('未知评测题。')
  const {papers,question} = cases[index]
  return {papers,question:question+' 仅输出 JSON 对象，choice 为选项字母，sources 为直接支持答案的编号数组，如 ["P1"]。证据不足时 sources 为空数组。'}
}

export function evaluate(index, answer) {
  const item = cases[index]
  let result
  try {
    result=JSON.parse(answer.trim().replace(/^```(?:json)?\s*/i,'').replace(/\s*```$/,''))
  } catch {}
  const valid = typeof result?.choice==='string' && /^[ABC]$/.test(result.choice) &&
    Array.isArray(result.sources) && result.sources.every(source=>typeof source==='string' && /^P\d+$/.test(source))
  const cited = valid ? [...new Set(result.sources)].sort() : []
  return {
    task:item.task, question:item.question, papers:item.papers, expected:item.choice,
    expectedSources:item.sources, valid, correct:valid && result.choice===item.choice,
    citations:valid && JSON.stringify(cited)===JSON.stringify(item.sources),
    outOfScope:cited.some(source=>!item.papers[Number(source.slice(1))-1])
  }
}
