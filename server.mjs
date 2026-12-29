import http from 'node:http';
import fs from 'node:fs/promises';
import {createHash,createHmac,timingSafeEqual,randomUUID} from 'node:crypto';
import vm from 'node:vm';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.dirname(fileURLToPath(import.meta.url));
const TEST=process.env.TEST_MEMORY==='1'&&!process.env.RENDER;
const password=process.env.ADMIN_PASSWORD||'', secret=process.env.SESSION_SECRET||'';
if(password.length<16||secret.length<24)throw Error('Configure ADMIN_PASSWORD and SESSION_SECRET');
const hash=s=>createHash('sha256').update(s).digest('hex');
const CODE_HASH='83c502c4b8c500c8135d1c72c388b60517788f635c2b661ea433a0612932a844';
let pool,mem={pkg:null,overrides:{},orders:[],revision:0},kernel=null;
if(!TEST){if(!process.env.DATABASE_URL)throw Error('DATABASE_URL required');const {Pool}=await import('pg');pool=new Pool({connectionString:process.env.DATABASE_URL,max:3});await pool.query('CREATE TABLE IF NOT EXISTS ural_state (id integer PRIMARY KEY, data jsonb NOT NULL)');await pool.query('CREATE TABLE IF NOT EXISTS ural_orders (id text PRIMARY KEY, data jsonb NOT NULL, created timestamptz NOT NULL DEFAULT now())');await pool.query("INSERT INTO ural_state VALUES (1, '{\"pkg\":null,\"overrides\":{},\"revision\":0}') ON CONFLICT DO NOTHING")}
async function state(){return TEST?mem:(await pool.query('SELECT data FROM ural_state WHERE id=1')).rows[0].data}
async function mutate(fn){if(TEST){mem={...mem,...fn(mem)};return mem}const c=await pool.connect();try{await c.query('BEGIN');const old=(await c.query('SELECT data FROM ural_state WHERE id=1 FOR UPDATE')).rows[0].data;const next={...old,...fn(old)};await c.query('UPDATE ural_state SET data=$1 WHERE id=1',[next]);await c.query('COMMIT');return next}catch(e){await c.query('ROLLBACK');throw e}finally{c.release()}}
function verifyPack(p){if(!p||p.format!=='ural3d-excel-v2'||typeof p.code!=='string'||hash(p.code)!==CODE_HASH||!Array.isArray(p.sheets)||p.sheets.length!==16)throw Error('Пакет не соответствует проверенной версии Excel v2.');return p}
function run(p,config,overrides,baseline=false){if(!p)return {ok:false,reason:'Расчётное ядро ещё не подключено сотрудником.'};verifyPack(p);if(!kernel){const context=vm.createContext({self:{postMessage:m=>context.output=m.result}},{codeGeneration:{strings:false,wasm:false}});new vm.Script(p.code).runInContext(context,{timeout:1000});kernel=context}kernel.input=JSON.stringify({id:1,config,overrides,baseline});kernel.output=null;new vm.Script('self.onmessage({data:JSON.parse(input)})').runInContext(kernel,{timeout:1500});return JSON.parse(JSON.stringify(kernel.output))}
const publicQuote=q=>q.ok?{ok:true,total:q.total,source:'Excel · единое расчётное ядро'}:{ok:false,reason:q.reason};
const sign=s=>createHmac('sha256',secret).update(s).digest('hex');
function safe(a,b){return timingSafeEqual(Buffer.from(hash(a)),Buffer.from(hash(b)))}
function authorized(req){const cookie=(req.headers.cookie||'').split(';').map(s=>s.trim()).find(s=>s.startsWith('ural_session='))?.slice(13)||'';const [stamp,nonce,sig]=cookie.split('.');return !!sig&&Number(stamp)>Date.now()&&safe(sig,sign(stamp+'.'+nonce))}
const cookieFlags='HttpOnly; SameSite=Strict; Path=/; '+(TEST?'':'Secure; ');
const limits=new Map();
function limit(req,key,max){const now=Date.now(),ip=String(req.headers['x-forwarded-for']||req.socket.remoteAddress).split(',')[0].trim(),k=key+ip;let a=limits.get(k);if(!a||now>a.until)a={n:0,until:now+60000};a.n++;limits.set(k,a);if(limits.size>10000)for(const [k,v] of limits)if(v.until<now)limits.delete(k);return a.n<=max}
const out=(res,status,data)=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(JSON.stringify(data))};
async function body(req,max=20000){let n=0,buf=[];for await(const chunk of req){n+=chunk.length;if(n>max)throw Error('Слишком большой запрос');buf.push(chunk)}return JSON.parse(Buffer.concat(buf).toString('utf8'))}
const allow=new Set(['index.html','app.js','style.css','demo.js','runtime.js','facade.webp','office.webp','retail.webp','staff-server.html','staff-server.js','staff.css']);
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.webp':'image/webp'};
const cols=['kind','variant','text','h','w','d','qty','thick','font','material','edge','finish','base','color','panel','side','glow','facade','install','level','time','km'];
function config(v){if(!v||typeof v!=='object'||typeof v.text!=='string'||!v.text.trim()||v.text.length>90||!['letters','box','plaque','panel','roof','stand'].includes(v.kind))throw Error('Некорректный проект');let x={};for(const k of cols)if(['string','number','boolean'].includes(typeof v[k]))x[k]=v[k];return x}
const server=http.createServer(async(req,res)=>{try{
 const u=new URL(req.url,'http://localhost'),p=u.pathname,m=req.method;
 if(!p.startsWith('/api/')){if(m!=='GET'&&m!=='HEAD')return out(res,405,{error:'Метод не поддерживается'});let f=p==='/'?'index.html':p==='/staff.html'?'staff-server.html':p.slice(1);if(!allow.has(f))return out(res,404,{error:'Не найдено'});if(f==='runtime.js'){res.writeHead(200,{'Content-Type':mime['.js'],'Cache-Control':'no-store'});return res.end('window.URAL_SERVER=true;')}const data=await fs.readFile(path.join(root,f));res.writeHead(200,{'Content-Type':mime[path.extname(f)],'X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'self'"});return res.end(m==='HEAD'?undefined:data)}
 if(p==='/api/health'&&m==='GET'){await state();return out(res,200,{ok:true,db:TEST?'memory':'postgres'})}
 if(p==='/api/login'&&m==='POST'){if(!limit(req,'login',5))return out(res,429,{error:'Слишком много попыток. Подождите минуту.'});const b=await body(req);if(typeof b.password!=='string'||!safe(b.password,password))return out(res,401,{error:'Неверный пароль'});const stamp=String(Date.now()+8*3600000),nonce=randomUUID(),val=stamp+'.'+nonce;res.setHeader('Set-Cookie','ural_session='+val+'.'+sign(val)+'; '+cookieFlags+'Max-Age=28800');return out(res,200,{ok:true})}
 if(p==='/api/logout'&&m==='POST'){res.setHeader('Set-Cookie','ural_session=; '+cookieFlags+'Max-Age=0');return out(res,200,{ok:true})}
 if((p==='/api/quote'||p==='/api/orders')&&m==='POST'){if(!limit(req,'public',30))return out(res,429,{error:'Слишком много запросов'});const x=config(await body(req)),s=await state(),q=run(s.pkg,x,s.overrides);if(p==='/api/quote')return out(res,200,publicQuote(q));const o={id:randomUUID(),created:new Date().toISOString(),status:'Новая',config:x,quote:publicQuote(q),revision:s.revision};if(TEST)mem.orders.unshift(o);else await pool.query('INSERT INTO ural_orders(id,data) VALUES($1,$2)',[o.id,o]);return out(res,201,{id:o.id,quote:o.quote})}
 if(!authorized(req))return out(res,401,{error:'Войдите в кабинет'});
 if(p==='/api/staff/status'&&m==='GET'){const s=await state();return out(res,200,{ok:true,connected:!!s.pkg,revision:s.revision,formulas:s.pkg?.formulas||0})}
 if(p==='/api/staff/package'&&m==='POST'){const pack=verifyPack(await body(req,2e6));const baseline=run(pack,{}, {},true);if(!baseline?.ok)throw Error('Сверка Excel не прошла');await mutate(s=>({pkg:pack,overrides:{},revision:s.revision+1}));return out(res,200,{ok:true,totals:baseline.totals})}
 if(p==='/api/staff/quote'&&m==='POST'){const x=config(await body(req)),s=await state();return out(res,200,run(s.pkg,x,s.overrides))}
 if(p==='/api/staff/orders'&&m==='GET'){const orders=TEST?mem.orders:(await pool.query('SELECT data FROM ural_orders ORDER BY created DESC LIMIT 200')).rows.map(r=>r.data);return out(res,200,orders)}
 if(p==='/api/staff/orders'&&m==='PATCH'){const b=await body(req);if(!['Новая','В работе','Расчёт готов','Завершена'].includes(b.status))throw Error('Некорректный статус');if(TEST){const o=mem.orders.find(o=>o.id===b.id);if(o)o.status=b.status}else await pool.query("UPDATE ural_orders SET data=jsonb_set(data,'{status}',to_jsonb($2::text)) WHERE id=$1",[b.id,b.status]);return out(res,200,{ok:true})}
 if(p==='/api/staff/cells'&&m==='GET'){const s=await state();if(!s.pkg)return out(res,200,{sheets:[],cells:[]});const i=Math.max(0,Math.min(15,Number(u.searchParams.get('sheet'))||0)),query=(u.searchParams.get('q')||'').toLowerCase(),mode=u.searchParams.get('mode')||'inputs';const cells=s.pkg.sheets[i].cells.filter(c=>(mode==='all'||mode==='inputs'&&!c[1]&&c[3]&&c[4]||mode==='formulas'&&c[1])&&c.slice(0,3).some(v=>String(v??'').toLowerCase().includes(query)));const offset=Math.max(0,Number(u.searchParams.get('offset'))||0);return out(res,200,{sheets:s.pkg.sheets.map(s=>s.name),total:cells.length,cells:cells.slice(offset,offset+80).map(c=>({addr:c[0],formula:c[1],original:c[2],editable:!c[1]&&c[3]&&c[4],value:s.overrides[i+'_'+c[0]]??c[2]}))})}
 if(p==='/api/staff/rates'&&m==='PATCH'){const b=await body(req);const key=String(b.key||'');if(!/^\d+_[A-Z]+\d+$/.test(key)||typeof b.value!=='number'||!Number.isFinite(b.value)||Math.abs(b.value)>1e12)throw Error('Некорректное значение');await mutate(s=>{const [i,a]=key.split('_'),c=s.pkg?.sheets[+i]?.cells.find(c=>c[0]===a);if(!c||c[1]||!c[3]||!c[4])throw Error('Эта ячейка не редактируется');return {overrides:{...s.overrides,[key]:b.value},revision:s.revision+1}});return out(res,200,{ok:true})}
 return out(res,404,{error:'Не найдено'});
 }catch(e){if(!res.headersSent)out(res,400,{error:'Запрос не выполнен. '+(String(e.message).startsWith('Пакет')||String(e.message).startsWith('Некоррект')||String(e.message).startsWith('Эта ячейка')?e.message:'Проверьте параметры или подключение.')});else res.end()}
});
server.listen(Number(process.env.PORT)||10000,'0.0.0.0',()=>console.log('URAL3D server listening'));
