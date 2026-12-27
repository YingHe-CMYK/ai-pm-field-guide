// Only the AI's question is sent to the voice provider. No recordings or question logs.
const provider='https://api.vsaa.cn/api/toolbox/tts/tts.php'
function spoken(x){
 return x.replace(/https?:\/\/\S+|[\w.+-]+@[\w.-]+\.[a-z]+|\d[\d -]{7,}\d/gi,'相关信息')
 .replace(/[<>{}\u0000-\u001f\[\]*#\u0060]/g,'').replace(/(\d+(?:\.\d+)?)%/g,'百分之$1')
 .replace(/A\s*\/\s*B/gi,'A B').replace(/\b(PRD|MVP|KPI|LLM|RAG|API|SDK|SLA|MCP|OCR|SQL|B端|C端|ROI|GPU|ASR|TTS|CRM|AI|JD|UI|UX|DAU|CTR|B2B|B2C)\b/gi,t=>t.toUpperCase().split('').join(' '))
 .replace(/[\r\n ]{2,}/g,' ').trim()
}
export async function speak(x,headers,reply){
 if(typeof x.text!=='string'||x.text.length>420||!x.text.trim())return reply({error:'请改用设备语音播放这道题。'},400)
 const text=spoken(x.text.replace(/\x60{3}[\s\S]*$/,'').replace(/([?？])[”"」}]+$/,'$1')),voice=x.voice==='female'?'zh-CN-XiaoxiaoNeural':'zh-CN-YunxiNeural'
 try{
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),14500)
  try{
   const r=await fetch(provider,{method:'POST',headers:{'User-Agent':'AI-PM-Field-Guide/1.0 (+https://yinghe-cmyk.github.io/ai-pm-field-guide/)','Accept':'audio/mpeg,*/*;q=0.5','content-type':'application/x-www-form-urlencoded'},body:new URLSearchParams({text,voice,raw:'1'}).toString(),signal:controller.signal,redirect:'manual'})
   if(!r.ok||!/^audio\/(mpeg|mp3)/i.test(r.headers.get('content-type')||'')||Number(r.headers.get('content-length'))>1900000)throw Error()
   const data=new Uint8Array(await r.arrayBuffer())
   if(data.length<400||data.length>1900000||!(data[0]===255||data[0]===73&&data[1]===68&&data[2]===51))throw Error()
   return new Response(data,{headers:{...headers,'content-type':'audio/mpeg'}})
  }finally{clearTimeout(timer)}
 }catch{return reply({error:'在线音色暂时不可用，可重试或改用设备中文语音。'},503)}
}
function base64(bytes){
 if(bytes.toBase64)return bytes.toBase64()
 let str=''
 for(let p=0;p<bytes.length;p+=8192)str+=String.fromCharCode(...bytes.subarray(p,p+8192))
 return btoa(str)
}
export async function listen(req,env,reply){
 // Accept only short, fixed-format, uncompressed turns. Bound the actual audio duration.
 const max=32000*24+44, size=Number(req.headers.get('content-length'))
 if(!size||size>max||size<3200)return reply({error:'这段声音过短或过长，请再说一次。'},413)
 const buf=await req.arrayBuffer(),b=new DataView(buf),u32=i=>b.getUint32(i,true),u16=i=>b.getUint16(i,true)
 if(buf.byteLength!==size||u32(0)!==0x46464952||u32(4)!==size-8||u32(8)!==0x45564157||u32(12)!==0x20746d66||u32(16)!==16||u16(20)!==1||u16(22)!==1||u32(24)!==16000||u32(28)!==32000||u16(32)!==2||u16(34)!==16||u32(36)!==0x61746164||u32(40)!==size-44)return reply({error:'无法识别录音格式，请重新开始语音。'},400)
 const counter=env.ALLOWANCE.get(env.ALLOWANCE.idFromName('shared'))
 const reserve=await counter.fetch('https://budget/reserve?cost='+Math.ceil(size/32000*0.8+1))
 if(!reserve.ok)return reply({error:'今日在线 AI 额度已用完，草稿仍保留在本机。'},429)
 const data=await env.AI.run('@cf/openai/whisper-large-v3-turbo',{audio:base64(new Uint8Array(buf)),language:'zh',task:'transcribe',vad_filter:true,beam_size:2,initial_prompt:'简体中文，产品面试。专业词汇有知识库、问题集、召回率、检索、转化率、灰度、越权访问、埋点、回滚、智能体、幂等、微调、RAG、Agent、PRD、AI、API。'})
 const text=String(data?.text||'').trim().slice(0,900)
 return reply({text:/^(?:简体中文[，, ]*产品面试|专业词汇有知识库|请不吝点赞|字幕[由组]|谢谢观看|感谢观看|感谢收看|非常感谢您的观看|请订阅|请点赞|Amara\.org|Thank you for watching)/i.test(text)?'':text})
}
