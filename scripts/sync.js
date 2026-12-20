/* همگام‌سازی آنلاین «عادت‌نگار» با Supabase — الگوگرفته از sync.js اپ «بودجه».
   پیکربندی و نشست ورود را اگر در همین دامنه از «بودجه» ذخیره شده باشد دوباره استفاده می‌کند.
   هیچ کلید یا رازی در مخزن نیست؛ آدرس و کلید anon فقط در localStorage همین مرورگر می‌ماند. */
(function(){
'use strict';
const K_CFG='hb-sync-cfg',K_AUTH='hb-sync-auth',K_LAST='hb-sync-last',K_NOSHARE='hb-sync-noshare';
const B_CFG='bd-sync-cfg',B_AUTH='bd-sync-auth';
const TABLE='habits_data';
const SQL=`-- Run once in Supabase › SQL Editor (habits app sync table)
create table if not exists public.habits_data (
  user_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  rev bigint not null default 1,
  updated_at timestamptz not null default now()
);
alter table public.habits_data enable row level security;
drop policy if exists "habits_data_select_own" on public.habits_data;
drop policy if exists "habits_data_insert_own" on public.habits_data;
drop policy if exists "habits_data_update_own" on public.habits_data;
drop policy if exists "habits_data_delete_own" on public.habits_data;
create policy "habits_data_select_own" on public.habits_data for select to authenticated using (auth.uid() = user_id);
create policy "habits_data_insert_own" on public.habits_data for insert to authenticated with check (auth.uid() = user_id);
create policy "habits_data_update_own" on public.habits_data for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "habits_data_delete_own" on public.habits_data for delete to authenticated using (auth.uid() = user_id);
grant select, insert, update, delete on public.habits_data to authenticated;`;

const ls=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v)}catch(e){return null}};
const jget=k=>{try{return JSON.parse(ls(k)||'null')}catch(e){return null}};
const clean=c=>({url:String((c&&c.url)||'').trim().replace(/\/+$/,''),key:String((c&&c.key)||'').trim()});
const okCfg=c=>/^https:\/\//.test(c.url)&&c.key.length>20;
function cfg(){const own=clean(jget(K_CFG));if(okCfg(own))return Object.assign(own,{from:'own'});const b=clean(jget(B_CFG));if(okCfg(b))return Object.assign(b,{from:'budget'});return Object.assign(own,{from:''})}
const cfgOk=()=>okCfg(cfg());

/* ---------- auth (own session, else budget's shared session) ---------- */
let shared=false,auth=null;
function loadAuth(){const a=jget(K_AUTH);if(a&&a.at&&a.rt){shared=false;auth=a;return}
 if(!ls(K_NOSHARE)){const b=jget(B_AUTH);if(b&&b.at&&b.rt){shared=true;auth=b;return}}auth=null;shared=false}
function setAuth(j,sh){const a={at:j.access_token,rt:j.refresh_token,exp:Math.floor(Date.now()/1000)+(j.expires_in||3600),uid:j.user&&j.user.id,email:j.user&&j.user.email};
 if(!a.uid&&auth)a.uid=auth.uid;if(!a.email&&auth)a.email=auth.email;auth=a;
 /* Supabase refresh tokens rotate: when the session is shared with «بودجه», the rotated tokens are written back to its auth key so neither app reuses a spent token. */
 if(sh)ls(B_AUTH,JSON.stringify(a));else ls(K_AUTH,JSON.stringify(a))}
async function refresh(){const c=cfg();
 if(shared){const b=jget(B_AUTH);if(b&&b.rt&&b.rt!==auth.rt&&b.exp-Date.now()/1000>60){auth=b;return}}
 const r=await fetch(c.url+'/auth/v1/token?grant_type=refresh_token',{method:'POST',headers:{apikey:c.key,'Content-Type':'application/json'},body:JSON.stringify({refresh_token:auth.rt})});
 if(r.status===400||r.status===401){if(shared)ls(K_NOSHARE,'1');else ls(K_AUTH,null);auth=null;shared=false;throw new Error('SESSION')}
 if(!r.ok)throw new Error('HTTP '+r.status);setAuth(await r.json(),shared)}
async function api(path,o,retry){if(!auth)throw new Error('SESSION');if(shared){const b=jget(B_AUTH);if(b&&b.at&&b.exp>auth.exp)auth=b}
 if(auth.exp-Date.now()/1000<60)await refresh();const c=cfg();o=o||{};
 const r=await fetch(c.url+path,Object.assign({},o,{headers:Object.assign({apikey:c.key,Authorization:'Bearer '+auth.at,'Content-Type':'application/json'},o.headers||{})}));
 if(r.status===401&&!retry){await refresh();return api(path,o,1)}return r}
async function errText(r){try{const j=await r.json();if(j&&(j.code==='PGRST205'||j.code==='42P01'||/could not find the table|does not exist/i.test(j.message||'')))return 'NOTABLE';return j.message||j.msg||j.error_description||('HTTP '+r.status)}catch(e){return 'HTTP '+r.status}}
async function getRow(){const r=await api('/rest/v1/'+TABLE+'?select=rev,data,updated_at&limit=1');if(!r.ok)throw new Error(await errText(r));const a=await r.json();return a[0]||null}
async function putRow(row,data){let r;
 if(!row){r=await api('/rest/v1/'+TABLE,{method:'POST',headers:{Prefer:'return=representation'},body:JSON.stringify({user_id:auth.uid,data:data,rev:1})});if(r.status===409)return false}
 else r=await api('/rest/v1/'+TABLE+'?user_id=eq.'+encodeURIComponent(auth.uid)+'&rev=eq.'+row.rev,{method:'PATCH',headers:{Prefer:'return=representation'},body:JSON.stringify({data:data,rev:row.rev+1,updated_at:new Date().toISOString()})});
 if(!r.ok)throw new Error(await errText(r));const a=await r.json();return !!(a&&a.length)}

/* ---------- flatten / per-item timestamps / merge ---------- */
/* Every synced piece of data is one key: a habit (h:id), one day's value of one habit (l:date:id), a note (n:date), a weekly review (r:week) …
   Each key carries the time it last changed in D.mt; a removed key keeps its time as a tombstone. Merge = newer time wins per key. */
const EACH=[['logs','l',2],['sub','s',2],['notes','n',1],['frozen','f',1],['badges','b',1],['cel','e',1],['reviews','r',1],['rvx','x',1]];
function flat(o){const m=new Map();if(!o)return m;
 (o.habits||[]).forEach(h=>{if(h&&h.id)m.set('h:'+h.id,h)});m.set('ho',(o.habits||[]).map(h=>h&&h.id).filter(Boolean));
 EACH.forEach(([f,p,lv])=>{const src=o[f]||{};Object.keys(src).forEach(k=>{if(lv===2){const g=src[k]||{};Object.keys(g).forEach(id=>m.set(p+':'+k+':'+id,g[id]))}else m.set(p+':'+k,src[k])})});
 (o.chal||[]).forEach(c=>{if(c&&c.id)m.set('c:'+c.id,c)});
 if(o.set){const s=Object.assign({},o.set);delete s.notif;m.set('set',s)}
 if(o.stats)m.set('st',{timerMin:o.stats.timerMin||0});
 if(o.timer)m.set('tm',o.timer);
 return m}
function unflat(m,base){const o={v:1,habits:[],logs:{},notes:{},sub:{},frozen:{},badges:{},cel:{},reviews:{},rvx:{},chal:[],set:{},stats:Object.assign({},base&&base.stats||{}),timer:null};
 const hs={};const P={};EACH.forEach(([f,p,lv])=>P[p]=[f,lv]);
 m.forEach((v,k)=>{const i=k.indexOf(':'),p=i<0?k:k.slice(0,i),r=i<0?'':k.slice(i+1);
  if(p==='h')hs[r]=v;else if(p==='c')o.chal.push(v);else if(p==='set')o.set=Object.assign({},v);else if(p==='st')o.stats.timerMin=v.timerMin||0;else if(p==='tm')o.timer=v;
  else if(P[p]){const f=P[p][0];if(P[p][1]===2){const j=r.indexOf(':'),a=r.slice(0,j),b=r.slice(j+1);(o[f][a]=o[f][a]||{})[b]=v}else o[f][r]=v}});
 const order=m.get('ho')||[];order.forEach(id=>{if(hs[id]){o.habits.push(hs[id]);delete hs[id]}});Object.keys(hs).forEach(id=>o.habits.push(hs[id]));
 if(base&&base.set&&base.set.notif)o.set.notif=base.set.notif;
 return o}
const canon=o=>Array.isArray(o)?'['+o.map(canon).join(',')+']':o&&typeof o==='object'?'{'+Object.keys(o).sort().map(k=>JSON.stringify(k)+':'+canon(o[k])).join(',')+'}':JSON.stringify(o);
let snap=null;
function snapOf(o){const s=new Map();flat(o).forEach((v,k)=>s.set(k,canon(v)));return s}
function stamp(D){const cur=snapOf(D);if(!snap){snap=cur;return}const n=Date.now();D.mt=D.mt||{};
 cur.forEach((v,k)=>{if(snap.get(k)!==v)D.mt[k]=n});snap.forEach((v,k)=>{if(!cur.has(k))D.mt[k]=n});
 const cut=n-120*864e5;Object.keys(D.mt).forEach(k=>{if(!cur.has(k)&&D.mt[k]<cut)delete D.mt[k]});snap=cur}
function merge(L,Rm){const lf=flat(L),rf=flat(Rm),lt=L.mt||{},rt=Rm.mt||{},out=new Map(),mt={};
 const keys=new Set([...lf.keys(),...rf.keys(),...Object.keys(lt),...Object.keys(rt)]);
 keys.forEach(k=>{const a=lt[k]||0,b=rt[k]||0;let src;if(b>a)src=rf;else if(a>b)src=lf;else src=lf.has(k)?lf:rf;if(src.has(k))out.set(k,src.get(k));const t=Math.max(a,b);if(t)mt[k]=t});
 /* day logs: union of both sides keyed by habit+date (already one key each); keep log entries only for habits that survived */
 const o=unflat(out,L);o.mt=mt;return o}
function hashOf(o){const s=canon([[...flat(o).entries()].sort((a,b)=>a[0]<b[0]?-1:1),o.mt||{}]);let h=5381;for(let i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))|0;return h+':'+s.length}
const pristine=o=>!Object.keys(o.logs||{}).length&&!Object.keys(o.notes||{}).length&&!Object.keys(o.reviews||{}).length&&!(o.chal||[]).length;

/* ---------- loop ---------- */
let A=null,st={s:'off',m:'',t:+(ls(K_LAST)||0)},busy=false,again=false,timer=null,lastHash=null;
function payload(D){const p=JSON.parse(JSON.stringify(D));delete p.timer;if(p.set)delete p.set.notif;if(D.timer)p.timer=D.timer;return p}
async function sync(){if(!A||!auth||!cfgOk())return;if(busy){again=true;return}busy=true;setSt('syncing');
 try{for(let i=0;i<4;i++){const row=await getRow();let D=A.D();
   if(row&&row.data&&Array.isArray(row.data.habits)){
    const first=!ls(K_LAST)&&pristine(D)&&row.data.habits.length;
    const m=first?Object.assign(JSON.parse(JSON.stringify(row.data)),{}):merge(D,row.data);
    if(first&&!m.mt)m.mt={};
    if(hashOf(m)!==hashOf(D)){A.norm(m);snap=snapOf(m);A.setD(m);D=A.D();try{localStorage.setItem(A.key,JSON.stringify(D))}catch(e){}}
    if(hashOf(row.data)===hashOf(D)){lastHash=hashOf(D);break}}
   if(await putRow(row,payload(D))){lastHash=hashOf(D);break}}
  st.t=Date.now();ls(K_LAST,String(st.t));setSt('idle')}
 catch(e){const m=e&&e.message;
  if(m==='SESSION')setSt('off','نشست تمام شد؛ دوباره وارد شو');
  else if(m==='NOTABLE')setSt('error','جدول habits_data در Supabase ساخته نشده؛ SQL پایین را یک بار اجرا کن');
  else if(!navigator.onLine||e instanceof TypeError)setSt('error','آفلاین؛ داده‌ها روی گوشی ذخیره‌اند و بعداً همگام می‌شوند');
  else setSt('error',m||'خطا')}
 finally{busy=false;if(again){again=false;schedule()}}}
function schedule(){if(!A||!auth||!cfgOk())return;clearTimeout(timer);timer=setTimeout(()=>{if(lastHash&&hashOf(A.D())===lastHash)return;sync()},2500)}

/* ---------- UI (Settings section) ---------- */
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let msg='';
function when(t){if(!t)return 'هنوز همگام نشده';const d=new Date(t),hm=String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');
 const T=A.todayIso(),di=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');return 'آخرین همگام‌سازی '+(di===T?'امروز':A.jl(di))+' ساعت '+'\u200E'+hm}
function statusText(){if(!cfgOk())return 'آدرس پروژه‌ی Supabase تنظیم نشده';if(!auth)return st.m||'وارد نشده‌ای';if(st.s==='syncing')return 'در حال همگام‌سازی…';if(st.s==='error')return 'خطا: '+st.m;return when(st.t)}
function settingsHTML(){if(!A)return '';const c=cfg(),ic=A.uiIcon,inp=(id,ph,t,v)=>'<input id="'+id+'" type="'+(t||'text')+'" placeholder="'+ph+'" aria-label="'+ph+'" value="'+esc(v||'')+'" dir="ltr" autocomplete="'+(t==='email'?'email':t==='password'?'current-password':'off')+'" spellcheck="false" autocapitalize="off" class="syi">';
 let body='';
 if(!cfgOk())body='<div class="syb"><p class="fhint">آدرس پروژه و کلید anon را در Supabase از بخش Project Settings و سپس API بردار. (اگر در اپ «بودجه» روی همین مرورگر همگام‌سازی را روشن کرده باشی، خودکار از همان استفاده می‌شود.)</p>'+inp('syurl','https://xxxx.supabase.co','url',c.url)+inp('sykey','anon public key','text',c.key)+'<button class="btn blk" data-sycfg="1">ذخیره</button></div>';
 else if(!auth)body='<div class="syb"><p class="fhint">با همان ایمیل و رمزی که در «بودجه» داری وارد شو تا عادت‌ها بین دستگاه‌ها یکی شوند.'+(c.from==='budget'?' سرور از تنظیمات «بودجه» خوانده شد.':'')+'</p>'+inp('syem','ایمیل','email')+inp('sypw','رمز (حداقل 6 کاراکتر)','password')+'<div class="two"><button class="btn blk" data-syin="1">ورود</button><button class="btn g blk" data-syup="1">ساخت حساب</button></div>'+(c.from==='own'?'<button class="lnk" data-syreset="1">تغییر آدرس سرور</button>':'')+'</div>';
 else body='<div class="rw2"><span class="ico t">'+ic('🔑')+'</span><div class="tx"><b dir="ltr" class="sye">'+esc(auth.email||'')+'</b><small>'+(shared?'نشست مشترک با اپ «بودجه»':'حساب همگام‌سازی')+'</small></div><button class="mini" data-syout="1">خروج</button></div>'
  +'<button class="rw2" data-synow="1"><span class="ico b">'+ic('☁')+'</span><div class="tx"><b>همگام‌سازی الان</b><small id="systat">'+esc(statusText())+'</small></div><span class="ar">'+ic('chev-l')+'</span></button>';
 const top=auth&&cfgOk()?'':'<div class="rw2"><span class="ico b">'+ic('☁')+'</span><div class="tx"><b>همگام‌سازی آنلاین</b><small id="systat">'+esc(statusText())+'</small></div></div>';
 return '<div class="gt">همگام‌سازی آنلاین</div><div class="grp sync-grp">'+top+body+(msg?'<p class="symsg" role="status">'+esc(msg)+'</p>':'')
  +'<details class="sysql"><summary>SQL لازم در Supabase (فقط یک بار)</summary><pre dir="ltr" id="sysqlt">'+esc(SQL)+'</pre><button class="btn g blk" data-sysql="1">کپی SQL</button></details></div>'}
function setSt(s,m){st.s=s;st.m=m||'';const el=document.getElementById('systat');if(el)el.textContent=statusText()}
function rerender(){if(A&&A.R.tab==='set'){const y=window.scrollY;A.render();window.scrollTo(0,y)}}
async function authCall(kind){const em=(document.getElementById('syem')||{}).value||'',pw=(document.getElementById('sypw')||{}).value||'';
 if(!em.trim()||pw.length<6){msg='ایمیل و رمز (حداقل 6 کاراکتر) را وارد کن';rerender();return}
 msg='…';const el=document.querySelector('.symsg');if(el)el.textContent=msg;
 try{const c=cfg(),r=await fetch(c.url+(kind==='in'?'/auth/v1/token?grant_type=password':'/auth/v1/signup'),{method:'POST',headers:{apikey:c.key,'Content-Type':'application/json'},body:JSON.stringify({email:em.trim(),password:pw})});
  const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.msg||j.error_description||j.message||('HTTP '+r.status));
  if(!j.access_token){msg='ایمیل تأیید فرستاده شد؛ بعد از تأیید وارد شو.';rerender();return}
  shared=false;ls(K_NOSHARE,null);setAuth(j,false);msg='';lastHash=null;rerender();sync()}
 catch(e){const m=e&&e.message||'';msg=/Invalid login/i.test(m)?'ایمیل یا رمز اشتباه است':/already registered/i.test(m)?'این ایمیل قبلاً ثبت شده؛ وارد شو':e instanceof TypeError?'اتصال به سرور ممکن نشد':m||'خطا';rerender()}}
function copySql(){const done=()=>A.toast('SQL کپی شد');try{if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(SQL).then(done).catch(fallback);return}}catch(e){}fallback();
 function fallback(){try{const t=document.createElement('textarea');t.value=SQL;t.setAttribute('readonly','');t.style.position='fixed';t.style.opacity='0';document.body.appendChild(t);t.select();document.execCommand('copy');t.remove();done()}catch(e){A.toast('کپی ممکن نشد؛ متن را دستی انتخاب کن')}}}
document.addEventListener('click',e=>{const t=e.target;if(!A||!t.closest)return;
 if(t.closest('[data-sycfg]')){const u=(document.getElementById('syurl')||{}).value||'',k=(document.getElementById('sykey')||{}).value||'',c=clean({url:u,key:k});if(!okCfg(c)){msg='آدرس (با https) یا کلید درست نیست';rerender();return}ls(K_CFG,JSON.stringify({url:c.url,key:c.key}));msg='';rerender();return}
 if(t.closest('[data-syreset]')){ls(K_CFG,null);msg='';rerender();return}
 if(t.closest('[data-syin]')){authCall('in');return}
 if(t.closest('[data-syup]')){authCall('up');return}
 if(t.closest('[data-synow]')){msg='';lastHash=null;sync();return}
 if(t.closest('[data-syout]')){if(shared)ls(K_NOSHARE,'1');else ls(K_AUTH,null);auth=null;shared=false;lastHash=null;st={s:'off',m:'',t:st.t};msg='از حساب خارج شدی؛ داده‌های این دستگاه سر جایش است.';rerender();return}
 if(t.closest('[data-sysql]')){copySql();return}});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync()});
window.addEventListener('online',()=>sync());
setInterval(()=>{if(!document.hidden)sync()},120000);

function init(api){if(A)return;A=api;loadAuth();st.s=auth?'idle':'off';snap=snapOf(A.D());if(auth&&cfgOk())sync();if(A.R.tab==='set')rerender()}
window.HabitSync={stamp:stamp,schedule:schedule,settingsHTML:settingsHTML,init:init,sync:sync,SQL:SQL,_merge:merge,_flat:flat,_unflat:unflat,status:()=>Object.assign({},st,{auth:!!auth,shared:shared,cfg:cfgOk()})};
if(window.__app)init(window.__app);
})();
