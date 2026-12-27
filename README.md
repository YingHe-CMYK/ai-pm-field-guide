# AI 产品经理实战手册

[打开在线课程](https://yinghe-cmyk.github.io/ai-pm-field-guide/) · [原声视频](https://yinghe-cmyk.github.io/ai-pm-field-guide/#video) · [求职与面试](https://yinghe-cmyk.github.io/ai-pm-field-guide/#interview)

10 天实战学习计划，可选择每天 5、6 或 8 小时。12 章 96 课围绕用户调研、模型选型、原型、检索、智能体、评测、上线与求职展开。原课通过原平台播放器播放，可能受网络或平台限制。

网站使用浏览器本地存储。学习记录与草稿只保存在当前浏览器，使用共享设备请注意清理。跨设备或域名使用前，请在设置中备份学习进度。练习中的业务数据为教学模拟，不能作为个人业绩。

GitHub Pages 从 main 分支根目录发布。HTML 已内置课程正文、样式和交互逻辑。

## 每日面试训练

- [题库](https://yinghe-cmyk.github.io/ai-pm-field-guide/#interview/3)有 160 题。20 题根据 8 篇 2026 年 12 月小红书笔记改编，附原帖入口、作答方法、参考口述与进一步追问。个人回顾未经招聘方核实。另有 96 道课程自编题和 44 道通用与岗位练习。
- [每日任务](https://yinghe-cmyk.github.io/ai-pm-field-guide/#day/0/interview)每天安排两道面经。首次答对本课自测或进入下一课时弹出关联题，支持 90 秒计时、记草稿和补练。面试记录和作业打卡分开计算。
- [AI 面试官](https://yinghe-cmyk.github.io/ai-pm-field-guide/#interview/5)可选 3、5 或 8 轮，支持填写岗位、希望考察的内容和脱敏经历，或从题库指定首题。点击开始就能在线面试，无需登录、下载模型或填写密钥。需要网络连接。
- 每个已答问题由在线模型按切题程度、分析与取舍、执行细节、证据与指标、风险与复盘分别给 0 至 20 分。报告展示每题的原话、亮点、失分原因、改进步骤和一版参考回答。总分取各题分数之和除以计划轮数后四舍五入，跳过或提前结束未作答的题目计零分。AI 可能误判，请自行核对事实。
- 单题精练和随课弹题可直接提交评分、继续追问。网络异常时保留草稿，重试成功后再记分。旧版记录不会自动上传。
- [单题精练](https://yinghe-cmyk.github.io/ai-pm-field-guide/#interview/0)、[简历](https://yinghe-cmyk.github.io/ai-pm-field-guide/#interview/1)和[作品集](https://yinghe-cmyk.github.io/ai-pm-field-guide/#interview/2)支持具体问题重练、版本对照和准备答辩。求职草稿在当前浏览器单独保存，不随课程备份导出，可在求职页底部清理。

## 实时语音面试

进入 [AI 面试官](https://yinghe-cmyk.github.io/ai-pm-field-guide/#interview/5)，选好岗位和轮数，在「实时语音」下确认练习材料与年龄要求，点击「开始实时面试」，允许麦克风即可。建议佩戴耳机。面试官说话时直接开口就能打断。可静音、转文字或结束并查看复盘。切到后台或离开面试页时自动断开，重新连接时以已转写文字恢复进度。未完成转写的声音无法恢复。

- 使用 [Gemini Live 1 的 WebRTC 接口](https://aistudio.google.com/docs/live-api/live-interactions#webrtc)双向传输语音。评分在后台执行。接话目标为 1–2 秒，页面根据本机采集和播放信号估算每次延时，网络和环境会影响结果。
- 此入口面向 18 岁及以上职业学习者。Google 接收语音及本次岗位材料。免费服务可能将内容用于人工审核和模型改进。仅使用匿名、虚构练习材料，不要提供个人信息或机密。详见 [Gemini 条款](https://aistudio.google.com/docs/terms) 和 [支持地区](https://aistudio.google.com/docs/available-regions)。中国大陆等不支持此服务的地区仍可使用文字和分段语音。
- 站长须将未绑定结算的课程专用免费项目密钥存为 Worker Secret `GEMINI_API_KEY`。密钥不可提交至仓库。浏览器仅在内存使用本场短期凭据。全站每个 UTC 自然日最多发起 60 次会话申请，Google 另有免费额度和并发限制。未配置、区域不支持或连接失败时页面会明确提示，不自动切换通话方式。

## 分段语音面试

进入 [AI 面试官](https://yinghe-cmyk.github.io/ai-pm-field-guide/#interview/5)，选择岗位与轮数。展开「分段语音设置」可试听云希或晓晓，再点「分段语音面试」并允许麦克风。建议戴耳机，在安静环境中使用。

- 面试官播完会打开麦克风。说完停顿约 3 秒自动提交，转写、生成下一题和合成语音需要网络处理时间。点击「直接回答」可以打断播报。
- 想先核对转写就关掉「停顿后自动提交」。点「说完了」后可以修改、续答或手动发送。可随时暂停、重听或切换到文字。离开面试页关闭麦克风，尚未完成转写的片段可能丢失。
- 部分浏览器可开启「浏览器实时字幕」，边说边看文字。其识别服务可能接收录音。无法获得完整识别时，自动改为课程默认的云端分段转写。
- 报告包括问题和追问、提交的原答、五维评分、改答、逐题复练与时长。可复制、打印或下载 Markdown。识别可能错漏，尤其是数字和缩写，报告依据提交的文字，未对声音与口音评分。
- 分段语音模式将回答分段送到 Cloudflare Workers AI 的 [Whisper](https://developers.cloudflare.com/workers-ai/models/whisper-large-v3-turbo/) 转写。课程前后端不持久保存原始录音。在线合成使用 [万象数据文字转语音](https://api.vsaa.cn/detail/115)，只发送面试官要说的文字和音色等参数，问题可能涉及你提供的背景，请先脱敏。选择设备中文语音时由系统或浏览器提供合成服务，音色因设备而异。

## 互动实验室

[12 个互动任务](https://yinghe-cmyk.github.io/ai-pm-field-guide/#labs)覆盖改约、知识检索、证据判断、可点击原型、评测、成本和上线试验等。先做预测，再改动输入和操作流程，查看实时结果并按条件验收。支持保存对照、恢复、重试和写入实验笔记。均为浏览器内教学模拟，操作不会触发真实订单。

## 在线服务与隐私

公开站点由 GitHub Pages 托管。点击对应操作后，网页会把本次面试所需的岗位资料和问答，或简历优化所需的岗位描述与经历，提交给课程的 Cloudflare Worker，由 [Workers AI 上的 GLM 4.7 Flash](https://developers.cloudflare.com/workers-ai/models/glm-4.7-flash/) 生成内容。请勿提交联系方式、姓名、客户资料、内部文件等敏感信息。课程后端不持久化简历和问答原文，面试记录保存在使用的浏览器里。

服务代码位于 backend。Worker 使用 AI 绑定，前端无需密钥。接口按访问频率和全站每日估算用量限流，达到限额时可继续看题、写草稿，稍后再试评分。服务和网页分开部署，推送到 GitHub Pages 只更新网页。
