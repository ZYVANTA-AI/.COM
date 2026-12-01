import express from "express";
import dotenv from "dotenv";
dotenv.config();
const app=express();
const PORT=process.env.PORT||10000;
app.use(express.json({limit:"40kb"}));
app.use(express.static("."));
const providers={
 openai:{key:()=>process.env.OPENAI_API_KEY,model:()=>process.env.OPENAI_MODEL||"gpt-4.1-mini"},
 anthropic:{key:()=>process.env.ANTHROPIC_API_KEY,model:()=>process.env.ANTHROPIC_MODEL||"claude-3-5-haiku-latest"},
 gemini:{key:()=>process.env.GEMINI_API_KEY,model:()=>process.env.GEMINI_MODEL||"gemini-2.5-flash"}
};
const hits=new Map(),WINDOW=60000,MAX=Number(process.env.RATE_LIMIT_PER_MINUTE||10);
function limit(req,res,next){
 const k=req.ip||req.socket.remoteAddress||"unknown",now=Date.now();let h=hits.get(k)||{start:now,count:0};
 if(now-h.start>WINDOW)h={start:now,count:0};h.count++;hits.set(k,h);
 if(h.count>MAX)return res.status(429).json({error:"Starter request limit reached. Wait a minute and try again."});next();
}
app.get("/api/status",(_req,res)=>res.json({server:"online",configured:Object.values(providers).some(p=>p.key())}));
app.post("/api/chat",limit,async(req,res)=>{
 try{
  const provider=String(req.body?.provider||"").toLowerCase();
  if(!Object.hasOwn(providers,provider))return res.status(400).json({error:"Choose OpenAI, Anthropic or Gemini."});
  const config=providers[provider],key=config.key();
  if(!key)return res.status(503).json({error:`${provider} API key is not configured on the server.`});
  const prompt=typeof req.body?.prompt==="string"?req.body.prompt.trim():"";
  if(!prompt)return res.status(400).json({error:"A prompt is required."});
  if(prompt.length>12000)return res.status(400).json({error:"Prompt is too long (12,000 characters maximum)."});
  const model=(typeof req.body.model==="string"&&/^[a-zA-Z0-9._:-]{2,100}$/.test(req.body.model.trim()))?req.body.model.trim():config.model();
  const style=String(req.body.style||"Helpful and clear").slice(0,80);
  let url,headers,body;
  if(provider==="openai"){
   url="https://api.openai.com/v1/responses";headers={"Authorization":`Bearer ${key}`,"Content-Type":"application/json"};
   body={model,input:`Respond in this style: ${style}\n\n${prompt}`};
  }else if(provider==="anthropic"){
   url="https://api.anthropic.com/v1/messages";headers={"x-api-key":key,"anthropic-version":"2023-06-01","content-type":"application/json"};
   body={model,max_tokens:1600,messages:[{role:"user",content:`Respond in this style: ${style}\n\n${prompt}`}]};
  }else{
   url=`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;headers={"x-goog-api-key":key,"Content-Type":"application/json"};
   body={contents:[{parts:[{text:`Respond in this style: ${style}\n\n${prompt}`}]}],generationConfig:{maxOutputTokens:1600}};
  }
  const upstream=await fetch(url,{method:"POST",headers,body:JSON.stringify(body)});
  const data=await upstream.json().catch(()=>({}));
  if(!upstream.ok){const msg=data?.error?.message||data?.message||`Provider returned HTTP ${upstream.status}`;return res.status(502).json({error:msg});}
  let text="";
  if(provider==="openai")text=data.output_text||data.output?.flatMap(x=>x.content||[]).filter(x=>x.type==="output_text").map(x=>x.text).join("\n")||"";
  if(provider==="anthropic")text=(data.content||[]).filter(x=>x.type==="text").map(x=>x.text).join("\n");
  if(provider==="gemini")text=data.candidates?.[0]?.content?.parts?.map(x=>x.text||"").join("\n")||"";
  if(!text)return res.status(502).json({error:"The provider returned no text output."});
  res.json({provider,model,text});
 }catch(e){console.error("provider request failed",e);res.status(500).json({error:"Server error. Check deployment logs."});}
});
app.listen(PORT,"0.0.0.0",()=>console.log(`VEXORA AI running on ${PORT}`));
