// Read only visible, public job cards from ByteDance's careers site.
const keywords=['AI产品经理','知识库','大模型产品经理','AI Agent','豆包','AI搜索','AI应用','大模型评测','AI运营','AI设计','AI解决方案','AI数据','AI研发','大模型算法','AI编程','智能体产品']
const topicRules=[
 [/知识库|RAG|知识管理/i,0],[/搜索|检索/,9],[/平台|模型服务|MaaS/i,8],[/代码|编程|coding|IDE\b/i,3],[/语音|音频/,11],[/智能体|Agent/i,1],[/客服/,15],[/硬件/,21],[/多模态/,2],[/教育|学习工具/,18],[/增长/,14],[/评测|评估/,7],[/数据/,6],[/商业化|广告|定价|变现/,13],[/视频|图像|创作|剪辑|文生/,12],[/电商|零售|商品/,17],[/策略/,5],[/协作|办公|飞书/,16],[/行业|企业|工作台/,68]]
function match(title,type){
 if(/研发|工程师|算法|科学家|开发/.test(type+title)&&!/产品经理|产品专家/.test(title)){
  if(/前端/.test(title))return 35
  if(/硬件|芯片|推理优化|加速|Infra/i.test(title))return 33
  if(/评测|评估/.test(title))return 40
  if(/多模态/.test(title))return 27
  if(/语音|音频/.test(title))return 26
  if(/数据工程|数据平台/.test(title))return 37
  if(/知识库|RAG|知识检索/i.test(title))return 32
  if(/Agent|智能体/i.test(title))return 31
  if(/后训练|强化学习/.test(title))return 24
  if(/推荐|搜索|排序/.test(title))return 28
  if(/后端/.test(title))return 36
  return /算法|研究员|大模型/.test(title)?23:30
 }
 if(/解决方案|架构师/.test(title))return /产品/.test(type)?20:60
 if(/运营|评测专家|数据专家/.test(type+title)&&!/产品经理/.test(title)){
  if(/标注|质检/.test(title))return 38
  if(/评测|测评|评价/.test(title))return 40
  if(/策略/.test(title))return 50
  if(/数据/.test(title))return 51
  if(/增长/.test(title))return 49
  if(/创作者|社区/.test(title))return 48
  if(/内容/.test(title))return 47
  return 45
 }
 if(/设计/.test(type)||/设计师/.test(title))return /视觉|美术/.test(title)?55:54
 if(/销售/.test(type))return 84
 return topicRules.find(([re])=>re.test(title))?.[1]??4
}
const tags=['工作流','问答','召回','检索','意图识别','语义理解','重排','知识库','多模态','智能体','Agent','RAG','工具调用','模型训练','模型推理','模型评测','评估体系','评测体系','数据质量','数据标注','数据分析','人机交互','交互设计','用户体验','用户反馈','用户研究','需求分析','需求调研','数据安全','权限','稳定性','安全性','用户增长','转化率','留存','端到端','推荐系统','研发效能','强化学习','大语言模型','提示词','标签体系','语音交互','客户需求','商业化','解决方案']
function summarize(text){
 // Require action-led clauses. A team description cannot become a duty merely by appearing first.
 const start=text.search(/(?:^|[\r\n])\s*1[、.．)）]/u)
 const work=(start<0?text:text.slice(start))
 const pieces=work.split(/\n|[。；;]|(?:^|\s)\d+[、.．）)]/u)
 const action=/^(?:独立|协助|协同|参与|支持|主导|持续|重点|深度|深入|推动|负责|牵头|配合|通过|探索|推进|协作|规划|定义|制定|完善|实施|解决|保障|跟踪|提升|参与|构建|打造|建立|落地|运用|产出|开发|优化|设计|组织|引入|基于|协调|分析|改进|搭建|研究|实现|验证|打通|建设|迭代|识别|梳理|抽象|研发|拆解|管理|评估|撰写|对接|调研|挖掘|打磨|确保|结合|利用|围绕|把控|完成|改造|执行)/
 const bad=/团队介绍|团队愿景|关于我们|我们的|我们|业务介绍|团队由|加入团队|加入字节|欢迎|职位描述|希望你|团队成员|人才组成|贡献者|诚邀|期待|https?:|@|岗位介绍|团队简介|业务背景/
 const tasks=[]
 for(let [i,p] of pieces.entries()){
  p=p.trim().replace(/^[\d、.)）\s]+/u,'')
  if(!p||bad.test(p))continue
  const halves=p.split(/[,，]/u)
  for(const phrase of halves){
   const z=phrase.trim().replace(/^.{1,10}[:：]/u,'')
   if(z.length<10||z.length>34||!action.test(z)||/(?:领域下|场景下|优先|以上|有经验|以及|和|及|等|为|与|的|能力强|配合|协作|方面|方向|协同|基础上|为基础|为导向|为目标|结合|包括|例如|提供|为主|围绕|、)$/.test(z))continue
   const score=(/(?:系统|模型|数据|产品|方案|平台|工具|算法|内容|业务|评估|评测|流程|增长|质量|研发|架构|策略|优化|生成|治理)/.test(z)?3:0)+(/Agent|AI|大模型|智能|训练|推理|推荐|召回|检索|搜索|标注|语音|用户|视频|部署|体验|知识|代码/i.test(z)?2:0)+(z.length>=14?1:0)
   if(!tasks.some(t=>t.z===z))tasks.push({z,i,score})
  }
 }
 tasks.sort((a,b)=>b.score-a.score||a.i-b.i)
 if(tasks.length<2)return []
 return [tasks[0].z,(tasks.find(t=>t.i!==tasks[0].i)||tasks[1]).z]
}
module.exports=async function byte(browser,diagnostic){
 const out=new Map(),date=new Date(Date.now()+8*3600000).toISOString().slice(0,10)
 const p=await browser.newPage({locale:'zh-CN'})
 let errors=0
 try{
 for(const key of keywords){
   const list='https://jobs.bytedance.com/experienced/position?keywords='+encodeURIComponent(key)
   try{
    await p.goto(list,{waitUntil:'domcontentloaded',timeout:32000})
    const results=p.locator('a[href*="/experienced/position/"][href*="/detail"]')
    await results.first().waitFor({state:'visible',timeout:18500})
    const cards=await results.evaluateAll(list=>list.filter(z=>z.getClientRects().length).map(z=>({url:z.href,text:z.innerText})))
    diagnostic?.(key,cards)
    for(const {url,text} of cards){
      if(!/^https:\/\/jobs\.bytedance\.com\/experienced\/position\/\d+\/detail$/.test(url)||out.has(url))continue
      const [title,meta,...lines]=text.split(/\n/).map(s=>s.trim()).filter(Boolean)
      const hit=meta?.match(/^(.+?)正式(.+?)职位\s*ID\s*[：:]\s*(\S+)/)
      if(!title||!hit||!lines.length)continue
      if(!/\bAI\b|AI产品|AI应用|AI工程|AI数据|AI研发|AI算法|大模型|LLM|知识库|语言模型|具身智能|豆包|智能体|算法|检索增强|向量检索|机器学习|智能搜索|智能助手|智能问答|智能客服|多模态|人工智能|AIGC|Agent|RAG\b|前沿模型/i.test(title+' '+lines.join(' ')))continue
      const cities=hit[1].replace(/等\s*\d+\s*个城市.*/,'').split(/[、,，]/).map(s=>s.trim()).filter(Boolean)
      const needs=summarize(lines.join('\n')),terms=tags.filter(t=>lines.join('').toLowerCase().includes(t.toLowerCase())).slice(0,6)
      if(needs.length!==2||!cities.length)continue
      out.set(url,{title,company:'字节跳动',channel:'公司官网',city:cities[0],cities,area:'',moreCities:hit[1].includes('个城市'),salary:'未披露',exp:'未注明',edu:'未注明',role:match(title,hit[2]),needs,tags:terms,ref:hit[3],url,list,seen:date})
    }
    console.log('字节招聘',key,cards.length,'total',out.size)
   }catch(err){console.warn('Skipped',key,err.message.slice(0,95));errors++;if(errors>=3||/访问验证|安全验证|验证码/.test(await p.locator('body').innerText({timeout:1000}).catch(()=>'')))break}
   await p.waitForTimeout(1300)
 }
 }finally{await p.close()}
 return [...out.values()]
}
