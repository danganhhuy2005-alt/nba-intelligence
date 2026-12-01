const BASE='https://generativelanguage.googleapis.com/v1beta/models/';
// Allowlist based on the free-tier text models shown in the owner's dashboard.
const allowed=['gemini-3.1-flash-lite','gemini-3.5-flash-lite','gemini-3.6-flash','gemini-3.8-flash'];
const cooldown=new Map(); // best effort per warm serverless instance
const prompt='Bạn là chuyên gia NBA. Trả lời tiếng Việt, chỉ dựa trên dữ liệu cung cấp. Phân tích B2B, ngày nghỉ, chấn thương, phong độ, điểm mạnh yếu. Phân biệt nhận định và sự kiện. Không bịa, không coi Questionable hoặc Day-To-Day là Out. Nêu nguồn ESPN và thời điểm lấy dữ liệu; không coi đó là thời điểm báo cáo chấn thương chính thức.';
export default async function handler(req,res){
 if(req.method!=='POST')return res.status(405).json({error:'POST only'});
 if(!process.env.AI_ACCESS_CODE||req.headers['x-ai-code']!==process.env.AI_ACCESS_CODE)return res.status(403).json({error:'Mã truy cập AI không hợp lệ'});
 const key=process.env.GEMINI_API_KEY;if(!key)return res.status(503).json({error:'Chưa cấu hình GEMINI_API_KEY'});
 const input=JSON.stringify(req.body?.data??{});if(input.length>18000)return res.status(413).json({error:'Dữ liệu quá lớn; cần rút gọn trước khi phân tích'});
 const primary=allowed.includes(process.env.GEMINI_MODEL)?process.env.GEMINI_MODEL:allowed[0];
 const models=[primary,...allowed.filter(x=>x!==primary)];
 const deadline=Date.now()+24000;let attempts=[];let quota=false;
 for(const model of models){
  if((cooldown.get(model)||0)>Date.now()){quota=true;continue;}
  const remaining=deadline-Date.now();if(remaining<2500)break;
  try{
   const r=await fetch(BASE+encodeURIComponent(model)+':generateContent',{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':key},body:JSON.stringify({systemInstruction:{parts:[{text:prompt}]},contents:[{parts:[{text:input}]}],generationConfig:{temperature:0.2,maxOutputTokens:1800}}),signal:AbortSignal.timeout(Math.min(remaining,7000))});
   const d=await r.json().catch(()=>({}));
   if(r.ok){const answer=d.candidates?.[0]?.content?.parts?.filter(p=>!p.thought).map(p=>p.text||'').join('\n').trim();if(answer)return res.json({text:answer,model,usage:d.usageMetadata??null,attempts});return res.status(422).json({error:'AI không trả về nội dung phân tích'});}
   attempts.push({model,status:r.status});
   if(r.status===429){quota=true;const delay=d.error?.details?.find(x=>x['@type']?.endsWith('RetryInfo'))?.retryDelay;const seconds=Math.max(1,Math.ceil(parseFloat(delay)||Number(r.headers.get('retry-after'))||60));cooldown.set(model,Date.now()+seconds*1000);continue;}
   if([404,500,502,503,504].includes(r.status)){cooldown.set(model,Date.now()+(r.status===404?300000:30000));continue;}
   return res.status(r.status).json({error:'Gemini từ chối yêu cầu (HTTP '+r.status+'). Kiểm tra quyền hoặc cấu hình.',attempts});
  }catch{attempts.push({model,status:'timeout/network'});cooldown.set(model,Date.now()+30000);}
 }
 const retryAfter=Math.max(1,Math.ceil(Math.min(...models.map(m=>Math.max(Date.now()+1000,cooldown.get(m)||0)))-Date.now())/1000);
 return res.status(quota?429:503).json({error:'Các model dự phòng chưa khả dụng. Dùng tổng hợp dữ liệu hoặc thử lại sau.',retryAfter:Math.ceil(retryAfter),attempts});
}
