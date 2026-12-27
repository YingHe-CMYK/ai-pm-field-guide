'use strict';
// Public careers page only. Search and read the visible cards without signing in.
const HOME='https://job.xiaohongshu.com/social/position';
const QUERIES=['AI','算法','大模型','智能','Agent','AIGC','推荐'];
const CARD='a[href^="/social/position/"]:visible';
async function getCards(browser) {
  const page=await browser.newPage({viewport:{width:1360,height:980}});
  const records=new Map();
  try {
    await page.goto(HOME,{waitUntil:'domcontentloaded',timeout:30000});
    await page.locator(CARD).first().waitFor({timeout:20000});
    const search=page.getByPlaceholder('搜索职位',{exact:true});
    for(const q of QUERIES){
      if(!page.url().startsWith(HOME)||await page.locator('body').innerText().then(s=>/拖动滑块|请先登录|完成安全验证|人机校验/.test(s)))break;
      const old=await page.locator(CARD).evaluateAll(as=>as.map(a=>a.href).join('|'));
      await search.fill(q,{timeout:5000});
      await search.press('Enter',{timeout:5000});
      await page.waitForFunction(prev=>{
        const urls=Array.from(document.querySelectorAll('a[href^="/social/position/"]')).filter(a=>a.getClientRects().length).map(a=>a.href).join('|');
        return (urls&&urls!==prev)||/暂无职位|全部职位（0）|安全验证/.test(document.body.innerText);
      },old,{timeout:10000}).catch(()=>{});
      await page.waitForTimeout(850);
      if(new URL(page.url()).origin!=='https://job.xiaohongshu.com')break;
      const items=await page.locator(CARD).evaluateAll(as=>as.map(a=>({url:a.href,lines:a.innerText.trim().split(/\n+/).map(l=>l.trim()).filter(Boolean)})));
      for(const {url,lines} of items){
        if(!/^https:\/\/job\.xiaohongshu\.com\/social\/position\/\d+\/?$/.test(url)||records.has(url)||lines.length<4)continue;
        const [title,category,locations,...body]=lines;
        const cities=locations.split(/[，,、]/).map(c=>c.trim().replace(/市$|特别行政区$/,'')).filter(Boolean);
        if(!cities.length||cities.some(c=>c.length>10)||!title.toLowerCase().includes(q.toLowerCase()))continue;
        records.set(url,{title,category,cities,body:body.join(' '),url,list:page.url()})
      }
    }
  }finally{await page.close()}
  return Array.from(records.values());
}
// Editorial summaries describe only currently visible cards. Require an identical job ID and title.
const summaries={
  21369:["AI 应用架构工程师（AI应用）",31,"设计搜索、推荐和问答复用的智能体架构","搭建运行时与任务编排引擎"],
  22466:["AI Native 工程师（AI Agent方向）",31,"将面向个人用户的智能体原型做成可用功能","设计任务协作、主动推荐和个性化交互"],
  23077:["AI数据 Leader（AI数据产品团队）",6,"从业务场景中梳理数据问题","按业务价值分配团队资源并控制服务质量"],
  20806:["AI全栈工程师（AI Coding 方向）",75,"开发辅助编码和自动交付的研发工具","构建面向开发者的智能终端与客户端模块"],
  22949:["AI产品经理",1,"规划企业内部自动化与智能体产品","挖掘高价值任务并跟踪使用规模和业务价值"],
  18386:["AI战略BP",61,"研究模型架构、多模态与推理技术的演进","组织模型能力对比并提出战略建议"],
  19738:["AI安全专家",42,"规划模型和智能体的安全防护","将自动化风险评估融入安全工作流程"],
  21134:["AI 数据产品经理（AI Data Product Manager）",6,"规划以大模型支持分析的数据产品","协调工程和业务团队确保分析结果可靠可用"],
  20759:["【社区专项】AI Agent开发工程师（AI应用）",31,"将社区搜索、问答等需求落实为智能体应用","开发任务规划和执行流程并持续迭代"],
  23355:["广告算法工程师-商业算法",28,"预估品牌广告可用库存并实时分配","调整出价模型以兼顾预算与履约"],
  5819:["推荐算法工程师-交易算法",28,"优化商品与用户之间的个性化匹配","用跨域表征和多任务学习改善分发"],
  4419:["推荐算法工程师-社区算法",28,"结合内容和用户特征改进个性化推荐","把社区分发问题转化为可研究的算法目标"],
  20864:["联盟广告算法工程师-商业算法",28,"为联盟广告建立流量定价和收益分配模型","按行业与受众差异改善匹配"],
  11938:["线索广告算法工程师-商业算法",28,"优化信息流和搜索中的线索广告分发","结合接通、有效线索和成单情况衡量投放"],
  14032:["搜索广告算法工程师-商业算法",28,"识别搜索词背后的用户意图","改善广告匹配并平衡用户体验和收入"],
  8073:["用户增长算法工程师-交易算法",28,"按增量成交额和预算效率优化补贴发券","预估用户长期价值与优惠响应"],
  22995:["信息流广告算法工程师（内流）-商业算法",28,"优化站内广告候选筛选及召回架构","改进粗排和精排的点击与转化预估"],
  19343:["广告基础模型算法工程师-商业算法",23,"研发广告基础大模型以改进排序预估","探索生成式序列和多模态建模"],
  17153:["信息流广告算法工程师（外流）-商业算法",28,"改进外流广告的候选召回策略","优化多阶段排序中的点击和转化模型"],
  18877:["语音大模型算法研究员",26,"研发面向实际场景的语音模型算法","持续改进预训练和后训练效果"],
  13703:["大模型推理研发专家",33,"改进大模型推理与压缩能力","提高大模型部署和运行时的服务效率"],
  20987:["大模型 Infra 产品运营",45,"统一模型训练和推理效能的统计口径","用硬件使用率、延迟和吞吐定位效能问题"],
  16878:["大模型语音识别算法工程师",26,"推动语音识别及音频理解能力上线","研究算法改进并验证业务效果"],
  19254:["AllSpark-大模型Agent算法专家",31,"理解用户在社区中的复杂检索需求","结合 RAG 与多智能体调度笔记、商品和工具"],
  19544:["AllSpark-基础大模型算法专家",23,"设计模型架构并优化分阶段预训练","筛选数据并调整密集模型和混合专家模型的训练配比"],
  21488:["【Dots】大模型算子优化工程师",33,"为训练和推理开发高性能 GPU 算子","针对注意力机制和专家模型提升计算效率"],
  22455:["Dots-大模型能力评测师",40,"将笼统的使用反馈梳理成可验证的能力缺口","围绕信息不足和多轮沟通设计原创任务"],
  21093:["【Dots】大模型评测算法工程师",40,"制定模型能力分层、任务协议和指标","开发覆盖多模态、智能体与编程的通用评测框架"],
  17759:["大模型异构计算优化工程师/专家",33,"为国产异构芯片开发模型训练和推理引擎","优化软件性能与稳定性并推进业务接入"],
  21125:["智能体验运营",50,"识别交易和履约中适合提前干预的场景","搭建多个智能体联动的异常处理流程并跟踪效果"],
  23347:["社区智能客服运营",45,"重新划分服务意图并关联知识、解法和路由","改进主动澄清和多轮对话衔接"],
  20937:["「电商B端产品」AI 产品经理-智能客服 （智能导购）",15,"对导购需求分类并设计匹配方案","推动匹配模型上线并验收效果"],
  18866:["电商数据科学-智能供给",74,"结合商品属性、行为和交易识别潜力品类","用因果分析挖掘流量与策略机会"],
  20961:["AI Agent算法工程师（企业智能）",31,"开发面向企业决策和协作的智能体","以模型与智能工作流改进管理流程"],
  16917:["智能创作算法工程师-文本/图像生成",27,"结合多模态特征为创作素材分类与标注","用语义聚类和检索发现热点趋势"],
  16009:["NLP/大模型算法工程师-智能客服",29,"开发客服对话管理和问答工具","构建问题分类、摘要和需求预测模型"],
  19913:["【客服体验】AI 产品经理-智能客服",15,"设计智能客服平台的意图、知识与质检功能","把业务服务策略落实到智能体对话引擎"],
  19852:["Agent 开发工程师-小红书智能客服",31,"为电商售后开发服务机器人和知识辅助工具","结合检索、多轮会话与流式输出改善交互"],
  21576:["智能标注策略工程师（模型应用方向）",39,"根据标注标准和生产约束选择模型或智能体","评估自动标注效果并改进智能质检"],
  21895:["Agent 基础设施工程师 - Agent Infrastructure Engineer",31,"构建公司级智能体运行基础设施","为不同架构提供稳定可扩展的运行环境"],
  21375:["AI Agent开发工程师（Agent方向）",31,"开发面向社区查询和复杂任务的智能体应用","实现规划与执行逻辑并跟进上线效果"],
  22147:["Agent 系统架构师 - Agent Systems Architect",31,"设计平台级复杂智能体系统架构","研究深度检索、长期任务与多智能体协同"],
  20778:["Agent Harness 工程师",31,"开发管理会话、工具和任务状态的运行框架","构建按需启动和弹性伸缩的无服务器基础设施"],
  20447:["Agent应用leader",31,"统筹点点应用的终端、工具、记忆和模型架构","完善效果评估和规模化上线机制"],
  19937:["Agent研发leader",31,"分析软件研发流程并开发辅助设计与编码的智能体","设计多智能体协作系统"],
  21896:["Agent 评估与进化工程师 - Agent Evaluation & Evolution Engineer",40,"定义智能体表现并建设质量评估体系","定位问题并验证每次优化是否有效"],
  20360:["AI Agent开发工程师",31,"搭建社区智能体开发平台及评估治理流程","将单项工具整合为可复用的协同系统"],
  19797:["AI搜索交易算法工程师-AIGC",28,"用生成模型扩充电商内容供给","改进站内搜索答案并促进交易增长"],
  14882:["AIGC 算法工程师（视频智能剪辑）-商业算法",90,"开发广告视频的脚本辅助与创意挖掘能力","改进镜头节奏和多片段自动编排"],
  14333:["多模态算法工程师AIGC方向-图像生成/编辑",90,"提升中文文生图的可控性与图文一致性","联合训练模型实现图文排版生成"],
  20592:["创意优选算法工程师（创意优选 / AIGC 投放）-商业算法",28,"预测生成式广告素材的点击率和转化率","优化用户与创意组合的个性化匹配"],
  13035:["推荐算法工程师-社交推荐",28,"用推荐系统提高作者发布意愿和内容供给","结合因果推断和语言模型优化新笔记冷启动"],
  22406:["搜索推荐算法工程师",28,"把搜索意图信号用于图文和视频推荐","在不同排序环节建模搜索价值并观察留存"],
  22522:["社区推荐体验负责人",5,"构建社区推荐体验的诊断和监测方法","评估内容分发对用户与社区健康的影响"],
  23239:["推荐策略产品经理",5,"为新用户设计内容分发策略","围绕留存和消费体验协调跨团队优化"],
  13221:["全域推荐算法工程师",28,"统筹首页图文、视频、直播和电商的分发算法","探索生成式与交互式推荐的应用"],
  18479:["社区推荐策略产品经理",5,"规划首页、话题和评论等场景的推荐策略","推动候选召回、排序与展示共同优化"],
  14851:["国际化推荐算法工程师-rednote",28,"改进海外社区的推荐候选召回","针对跨地区差异和稀疏数据优化精排预估"],
  21371:["推荐算法工程师-C2C业务",28,"识别社区用户交易意图并匹配个人卖家","将卖家信誉、响应速度和服务表现纳入模型"],
  22916:["推荐算法工程师-社区直播",28,"开发直播内容的大规模推荐系统","结合创作者成长机制优化平台流量分配"],
};
const signals=['RAG','Agent','GPU','LLM','SFT','AIGC','多模态','评测','语音识别','广告','推荐','排序','用户增长','智能客服','自动化','数据分析','工作流','知识库','意图识别','训练','推理','检索','召回','内容生成','电商','质量','平台','社区'];
function build(records){
  const seen=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Shanghai'}).format(new Date());
  const jobs=[];
  for(const {url,title,body,cities,list,category} of records){
    const existing=summaries[url.split('/').filter(Boolean).at(-1)];
    const tags=signals.filter(s=>(title+' '+body).toLowerCase().includes(s.toLowerCase())).slice(0,5);
    let role,needs;
    if(existing && existing[0]===title){
       role=existing[1]; needs=existing.slice(2)
    }else{
       // New public cards are classified conservatively. Only include complete, short task clauses.
       const map=[[/产品经理|产品专家/,4],[/产品运营|策略运营/,45],[/评测|评估/,40],[/语音/,26],[/大模型推理|算子优化/,33],[/Agent|智能体/i,31],[/多模态/,27],[/搜索|推荐|广告算法/,28],[/全栈/,75],[/大模型/,23],[/应用开发|应用架构/,30]];
       role=map.find(([r])=>r.test(title+' '+category))?.[1];
       if(role==null) continue;
       const parts=body.split(/(?:^|\s)\d+[、.．)]|[；。]/).map(t=>t.trim().replace(/^(负责|主导|参与|深入|协助)/,'').split(/[，,]/)[0].trim()).filter(t=>t.length>=10&&t.length<=25&&/优化|建设|开发|识别|迭代|搭建|设计|规划|评估|研究|研发|改进|分析|开发|构建/.test(t));
       needs=[...new Set(parts)].slice(0,2);
       if(needs.length!==2||needs.join('').length<26)continue;
    }
    jobs.push({title,company:'小红书',city:cities[0],cities,area:'',salary:'未披露',exp:'未注明',edu:'未注明',role,needs,url,list,seen,channel:'公司官网',tags});
  }
  return jobs;
}
module.exports=async function(browser){return build(await getCards(browser))};
