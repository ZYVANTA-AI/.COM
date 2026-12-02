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

app.post("/api/voice",limit,async(req,res)=>{
 try{
  const key=process.env.ELEVENLABS_API_KEY;
  if(!key)return res.status(503).json({error:"ElevenLabs is not configured. Add ELEVENLABS_API_KEY to the server environment."});
  const text=typeof req.body?.text==="string"?req.body.text.trim():"";
  if(!text)return res.status(400).json({error:"Enter the text you want spoken."});
  if(text.length>5000)return res.status(400).json({error:"Voice text is limited to 5,000 characters per request."});
  const voiceId=String(req.body?.voiceId||process.env.ELEVENLABS_VOICE_ID||"").trim();
  if(!/^[A-Za-z0-9_-]{5,80}$/.test(voiceId))return res.status(400).json({error:"Enter a valid ElevenLabs voice ID or configure ELEVENLABS_VOICE_ID on the server."});
  const modelId=String(process.env.ELEVENLABS_MODEL_ID||"eleven_multilingual_v2");
  const upstream=await fetch("https://api.elevenlabs.io/v1/text-to-speech/"+encodeURIComponent(voiceId)+"?output_format=mp3_44100_128",{
   method:"POST",headers:{"xi-api-key":key,"Content-Type":"application/json","Accept":"audio/mpeg"},
   body:JSON.stringify({text,model_id:modelId,voice_settings:{stability:0.5,similarity_boost:0.75}})
  });
  if(!upstream.ok){const raw=await upstream.text();let msg=raw;try{const parsed=JSON.parse(raw);msg=parsed?.detail?.message||parsed?.detail||raw}catch{}return res.status(502).json({error:String(msg).slice(0,500)||"ElevenLabs could not generate the voice."});}
  res.setHeader("Content-Type","audio/mpeg");res.setHeader("Content-Disposition",'attachment; filename="zventa-voiceover.mp3"');
  res.send(Buffer.from(await upstream.arrayBuffer()));
 }catch(e){console.error("ElevenLabs request failed",e);res.status(500).json({error:"Voice generation failed. Check server logs and provider settings."});}
});
app.post("/api/image",limit,async(req,res)=>{
 try{
  const key=process.env.OPENAI_API_KEY;
  if(!key)return res.status(503).json({error:"OpenAI image generation is not configured. Add OPENAI_API_KEY to the server environment."});
  const prompt=typeof req.body?.prompt==="string"?req.body.prompt.trim():"";
  if(!prompt)return res.status(400).json({error:"Enter an image prompt."});
  if(prompt.length>4000)return res.status(400).json({error:"Image prompts are limited to 4,000 characters."});
  const ratio=String(req.body?.ratio||"1:1");
  const size=ratio==="16:9"?"1536x1024":ratio==="9:16"||ratio==="4:5"?"1024x1536":"1024x1024";
  const upstream=await fetch("https://api.openai.com/v1/images/generations",{method:"POST",headers:{"Authorization":"Bearer "+key,"Content-Type":"application/json"},body:JSON.stringify({model:process.env.OPENAI_IMAGE_MODEL||"gpt-image-1",prompt,size,quality:"medium",output_format:"png"})});
  const data=await upstream.json().catch(()=>({}));
  if(!upstream.ok)return res.status(502).json({error:data?.error?.message||"Image provider request failed."});
  const item=data?.data?.[0];
  if(item?.b64_json)return res.json({image:"data:image/png;base64,"+item.b64_json});
  if(item?.url)return res.json({image:item.url});
  return res.status(502).json({error:"The image provider returned no image."});
 }catch(e){console.error("Image generation failed",e);res.status(500).json({error:"Image generation failed. Check server logs and provider settings."});}
});

app.listen(PORT,"0.0.0.0",()=>console.log(`ZVENTA AI running on ${PORT}`));
