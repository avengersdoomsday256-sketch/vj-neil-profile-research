const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const PORT = Number(process.env.PORT || 3000);
const APP_FILE = path.resolve(__dirname, '..', 'VJ_NEIL_MOVIES_FREE_AUTO_VJ_RESEARCH.html');
const cache = new Map();
const CACHE_MS = 6 * 60 * 60 * 1000;
const UA = 'VJNEILMoviesResearch/1.0 (public information lookup)';
function send(res, status, data, type='application/json; charset=utf-8') {
  res.writeHead(status, {'Content-Type':type,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Access-Control-Allow-Origin':'*'});
  res.end(type.startsWith('application/json') ? JSON.stringify(data) : data);
}
function clean(s, n=500) { return String(s||'').replace(/<[^>]*>/g,' ').replace(/&amp;/g,'&').replace(/&#39;|&apos;/g,"'").replace(/&quot;/g,'"').replace(/&nbsp;/g,' ').replace(/\s+/g,' ').trim().slice(0,n); }
async function get(url, headers={}) {
  const r=await fetch(url,{headers:{'User-Agent':UA,'Accept':'application/json,text/html;q=0.9,*/*;q=0.8',...headers},signal:AbortSignal.timeout(12000)});
  if(!r.ok) throw new Error('Source returned '+r.status);
  return r;
}
async function duckSearch(q) {
  try {
    const html=await (await get('https://html.duckduckgo.com/html/?q='+encodeURIComponent(q),{'Accept':'text/html'})).text();
    const out=[]; const re=/<a[^>]*class="result__a"[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>[\s\S]*?(?:<a[^>]*class="result__snippet"[^>]*>([\s\S]*?)<\/a>|<td[^>]*class="result__snippet"[^>]*>([\s\S]*?)<\/td>)/gi;
    let m; while((m=re.exec(html)) && out.length<8) { let u=m[1]; const um=u.match(/uddg=([^&]+)/); if(um) try{u=decodeURIComponent(um[1])}catch{}; if(!/^https?:\/\//i.test(u)) continue; out.push({title:clean(m[2],180),snippet:clean(m[3]||m[4],500),url:u,source:(new URL(u)).hostname.replace(/^www\./,'')}); }
    return out;
  } catch(e) { return []; }
}
async function wikiSearch(name) {
  try {
    const u='https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch='+encodeURIComponent(name+' Uganda VJ movie translator')+'&gsrlimit=5&prop=extracts|info&exintro=1&explaintext=1&inprop=url&format=json&origin=*';
    const j=await (await get(u)).json();
    return Object.values(j.query?.pages||{}).map(p=>({title:p.title,snippet:clean(p.extract,1000),url:p.fullurl||('https://en.wikipedia.org/wiki/'+encodeURIComponent(p.title.replace(/ /g,'_'))),source:'Wikipedia'})).filter(x=>x.snippet);
  } catch(e) { return []; }
}
async function wikidataSearch(name) {
  try {
    const u='https://www.wikidata.org/w/api.php?action=wbsearchentities&search='+encodeURIComponent(name)+'&language=en&format=json&limit=5';
    const j=await (await get(u)).json();
    return (j.search||[]).map(x=>({title:x.label||'',snippet:clean(x.description,300),url:x.concepturi||'',source:'Wikidata'})).filter(x=>x.title||x.snippet);
  } catch(e) { return []; }
}
function unique(items) { const seen=new Set(); return items.filter(x=>{const k=(x.url||x.title).toLowerCase();if(!k||seen.has(k))return false;seen.add(k);return true;}); }
function profileFrom(name, sources) {
  const all=sources.map(x=>x.snippet).filter(Boolean);
  const joined=all.join(' ');
  const facts=[];
  for(const x of sources) if(x.snippet && !facts.includes(x.snippet)) facts.push(x.snippet);
  const relevant=facts.filter(t=>/VJ|veejay|translator|translation|movie|film|Uganda|Ugandan|voice|narrat|presenter|actor|director|interview/i.test(t));
  const bio=relevant.slice(0,3).join(' ');
  const profession=/movie translator|film translator|veejay|VJ/i.test(joined)?'VJ / movie translator (public search results mention this role)':'';
  const movieLines=relevant.filter(t=>/movie|film|translated|translation|acted|starring/i.test(t)).slice(0,6);
  const media=sources.filter(x=>/youtube|interview|documentary|podcast/i.test((x.title+' '+x.url))).slice(0,6).map(x=>({title:x.title,description:x.snippet}));
  const sourceCount=unique(sources).length;
  return {
    name, biography:bio, profession, known_for: relevant.slice(0,2).join(' '), career:'', voice_and_style:'', signature_catchphrase:'', background:'', niche:'',
    notable_movies:movieLines.map(t=>({title:t,note:'Search-result description; confirm before treating as a credit.'})),
    interviews_documentaries:media, source_count:sourceCount, sources:unique(sources).map(x=>({title:x.title,url:x.url,publisher:x.source})),
    provider_summary:'DuckDuckGo public web search, Wikipedia and Wikidata',
    researched_at:new Date().toISOString(),
    research_note: sourceCount ? 'Only public search snippets and open knowledge-base records were found. Unconfirmed personal details, catchphrases and voice descriptions are left blank.' : 'No useful public results were returned. Add verified details in the VJ admin profile and try again later.'
  };
}
async function research(name) {
  const k=name.toLowerCase(); const c=cache.get(k); if(c&&Date.now()-c.time<CACHE_MS)return c.data;
  const q1=name+' Ugandan VJ movie translator';
  const q2=name+' Uganda VJ interview documentary movies';
  const [a,b,w,d]=await Promise.all([duckSearch(q1),duckSearch(q2),wikiSearch(name),wikidataSearch(name)]);
  const data=profileFrom(name,unique([...w,...d,...a,...b])); cache.set(k,{time:Date.now(),data}); return data;
}
const server=http.createServer(async(req,res)=>{
  const u=new URL(req.url,'http://localhost');
  if(req.method==='GET'&&u.pathname==='/health')return send(res,200,{ok:true,mode:'free-public-source-research'});
  if(req.method==='GET'&&u.pathname==='/api/vj-profile'){
    const name=clean(u.searchParams.get('name'),100); if(!name)return send(res,400,{error:'A VJ name is required.'});
    try{return send(res,200,await research(name));}catch(e){console.error(e);return send(res,502,{error:'Public research sources are temporarily unavailable.'});}
  }
  if(req.method==='GET'&&(u.pathname==='/'||u.pathname.endsWith('.html'))){if(!fs.existsSync(APP_FILE))return send(res,404,'App file not found.','text/plain; charset=utf-8');return send(res,200,fs.readFileSync(APP_FILE,'utf8'),'text/html; charset=utf-8');}
  return send(res,404,{error:'Not found'});
});
server.listen(PORT,()=>console.log('Free VJ profile research server listening on '+PORT));
