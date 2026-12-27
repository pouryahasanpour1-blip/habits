(function(){
'use strict';
/* ---------- helpers ---------- */
const $=s=>document.querySelector(s);
const pad=n=>String(n).padStart(2,'0');
const iso=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const fromIso=s=>{const a=s.split('-').map(Number);return new Date(a[0],a[1]-1,a[2],12)};
const addDays=(s,n)=>{const d=fromIso(s);d.setDate(d.getDate()+n);return iso(d)};
const wd=s=>(fromIso(s).getDay()+1)%7; // Saturday = 0
const todayIso=()=>iso(new Date());
const hi=e=>'<span class="hico" aria-hidden="true">'+HabitIcons.render(e)+'</span>';const iconName=e=>HabitIcons.name(e);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const toEn=s=>String(s).replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/٫/g,'.').replace(/[٬,،\s]/g,'');
const num=s=>{const v=parseFloat(toEn(s));return isFinite(v)?v:NaN};
const nf=v=>(Math.round(v*100)/100).toLocaleString('en-US',{maximumFractionDigits:2});
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const hexA=(h,a)=>{const n=parseInt(h.slice(1),16);return 'rgba('+(n>>16)+','+((n>>8)&255)+','+(n&255)+','+a+')'};
function habitColor(h){if(!D||D.set.theme!=='bee')return h.c;const dark=document.documentElement.dataset.mode==='dark',c=String(h.c||'').toUpperCase(),bee=dark?{yellow:'#F2C94C',tiffany:'#81D8D0',gray:'#AEB9BB',charcoal:'#3D474A'}:{yellow:'#F2C94C',tiffany:'#0F766E',gray:'#667174',charcoal:'#30383B'};if(['#D97706','#C2410C','#F2C94C'].includes(c))return bee.yellow;if(['#059669','#0F766E','#0369A1'].includes(c))return bee.tiffany;if(['#1D4ED8','#475569'].includes(c))return bee.gray;if(c==='#7C3AED')return bee.charcoal;if(c==='#0369A1')return bee.tiffany;return h.c;}

/* ---------- Jalali ---------- */
function g2j(gy,gm,gd){const gdm=[0,31,59,90,120,151,181,212,243,273,304,334];let jy=gy>1600?979:0;gy-=gy>1600?1600:621;const gy2=gm>2?gy+1:gy;let days=365*gy+~~((gy2+3)/4)-~~((gy2+99)/100)+~~((gy2+399)/400)-80+gd+gdm[gm-1];jy+=33*~~(days/12053);days%=12053;jy+=4*~~(days/1461);days%=1461;if(days>365){jy+=~~((days-1)/365);days=(days-1)%365}const jm=days<186?1+~~(days/31):7+~~((days-186)/30);const jd=1+(days<186?days%31:(days-186)%30);return[jy,jm,jd]}
function j2g(jy,jm,jd){let gy=jy>979?1600:621;jy-=jy>979?979:0;let days=365*jy+~~(jy/33)*8+~~(((jy%33)+3)/4)+78+jd+(jm<7?(jm-1)*31:(jm-7)*30+186);gy+=400*~~(days/146097);days%=146097;if(days>36524){gy+=100*~~(--days/36524);days%=36524;if(days>=365)days++}gy+=4*~~(days/1461);days%=1461;if(days>365){gy+=~~((days-1)/365);days=(days-1)%365}let gd=days+1;const sa=[0,31,(gy%4==0&&gy%100!=0)||gy%400==0?29:28,31,30,31,30,31,31,30,31,30,31];let gm;for(gm=0;gm<13;gm++){const v=sa[gm];if(gd<=v)break;gd-=v}return[gy,gm,gd]}
const jp=s=>{const d=fromIso(s);return g2j(d.getFullYear(),d.getMonth()+1,d.getDate())};
const fromJ=(y,m,d)=>{const g=j2g(y,m,d);return g[0]+'-'+pad(g[1])+'-'+pad(g[2])};
const jmLen=(y,m)=>m<7?31:m<12?30:(g2j.apply(null,j2g(y,12,30))[1]===12?30:29);
const JM=['فروردین','اردیبهشت','خرداد','تیر','مرداد','شهریور','مهر','آبان','آذر','دی','بهمن','اسفند'];
const WD=['شنبه','یکشنبه','دوشنبه','سه‌شنبه','چهارشنبه','پنجشنبه','جمعه'];
const WS=['ش','ی','د','س','چ','پ','ج'];
const jl=s=>{const j=jp(s);return j[2]+' '+JM[j[1]-1]};

/* ---------- data ---------- */
const KEY='habit-tracker-v1';
const COLORS=['#D97706','#059669','#0F766E','#1D4ED8','#7C3AED','#C2410C','#475569','#0369A1','#DC2626','#E11D48','#DB2777','#C026D3','#9333EA','#4F46E5','#2563EB','#0284C7','#0891B2','#0D9488','#16A34A','#65A30D','#CA8A04','#EA580C','#92400E','#1F2937'];
const CNAMES=['کهربایی','سبز','سبزآبی','آبی','بنفش','نارنجی','خاکستری','لاجوردی','قرمز','سرخابی','صورتی','ارغوانی','بنفش روشن','نیلی','آبی روشن','آسمانی','فیروزه‌ای','تیفانی','سبز چمنی','لیمویی','خردلی','نارنجی روشن','قهوه‌ای','زغالی'];
const firstG=v=>{v=(v||'').trim();if(!v)return '';try{if(window.Intl&&Intl.Segmenter){for(const x of new Intl.Segmenter('fa',{granularity:'grapheme'}).segment(v))return x.segment}}catch(e){}return Array.from(v)[0]};
const EMOJI=['💻','📚','💪','💧','🪥','🧘','🏃','🍎','😴','💰','📈','✍️','🎯','🧠','🚶','🥗','💊','🎸','🧹','📵','☀️','🙏','🎨','🌱'];
function seed(){const t=todayIso();const all=[0,1,2,3,4,5,6];return{v:1,habits:[
{id:uid(),n:'کار',e:'💻',c:'#475569',ty:'min',tg:360,u:'',days:[0,1,2,3,4],cr:t},
{id:uid(),n:'پس‌انداز',e:'💰',c:'#D97706',ty:'amt',tg:1000000,u:'تومان',days:all,cr:t},
{id:uid(),n:'مطالعه',e:'📚',c:'#059669',ty:'min',tg:30,u:'',days:all,cr:t},
{id:uid(),n:'مسواک',e:'🪥',c:'#1D4ED8',ty:'cnt',tg:2,u:'',days:all,cr:t},
{id:uid(),n:'آب خوردن',e:'💧',c:'#0F766E',ty:'cnt',tg:8,u:'',days:all,cr:t},
{id:uid(),n:'ورزش',e:'💪',c:'#C2410C',ty:'min',tg:60,u:'',days:[0,2,4,5],cr:t}],
logs:{},notes:{},set:{vib:true},timer:null}}
let D;
let memOnly=false;
function norm(o){o.logs=o.logs||{};o.notes=o.notes||{};o.set=Object.assign({vib:true,theme:'gold',mode:'light',snd:true,notif:false,nudge:true,nudgeT:'21:00',ico:'normal'},o.set||{});o.frozen=o.frozen||{};o.sub=o.sub||{};o.chal=o.chal||[];o.badges=o.badges||{};o.cel=o.cel||{};o.stats=o.stats||{timerMin:0};o.reviews=o.reviews||{};o.rvx=o.rvx||{};o.habits.forEach(h=>{if(h.rm===undefined)h.rm='';delete h.lk;if(h.sm&&typeof h.sm==='object'){if(!Array.isArray(h.sm.ev))h.sm.ev=[];if(!Array.isArray(h.sm.cv))h.sm.cv=[]}});return o}
function load(){try{const r=localStorage.getItem(KEY);if(r){const o=JSON.parse(r);if(o&&Array.isArray(o.habits)){norm(o);const MC={'#ffd60a':'#ffd23f','#14d1c4':'#1fd1c1','#81d8d0':'#7ee8d2','#4fb3d9':'#5bc0ff','#c7c7cc':'#a9b4c8','#8e9aa6':'#7c8da6','#ffb800':'#ffb547','#f0f0f0':'#edeff3'};o.habits.forEach(h=>{if(MC[h.c])h.c=MC[h.c]});return o}}}catch(e){memOnly=true}return norm(seed())}
function save(){try{if(window.HabitSync)HabitSync.stamp(D)}catch(e){}try{localStorage.setItem(KEY,JSON.stringify(D));if(window.HabitSync)HabitSync.schedule()}catch(e){if(!memOnly){memOnly=true;toast('حافظه‌ی مرورگر در دسترس نیست؛ داده‌ها بعد از بستن صفحه می‌روند.')}}}
D=load();save();
const R={tab:'home',sel:todayIso(),flt:'all',stF:null,stY:0,stM:0,sheet:null};
{const j=jp(todayIso());R.stY=j[0];R.stM=j[1];R.hy=j[0]}

const H=id=>D.habits.find(h=>h.id===id);
const val=(id,d)=>(D.logs[d]&&D.logs[d][id])||0;
function setVal(id,d,v){v=Math.max(0,Math.round(v*100)/100);if(!D.logs[d])D.logs[d]={};if(v)D.logs[d][id]=v;else delete D.logs[d][id];if(!Object.keys(D.logs[d]).length)delete D.logs[d];save();checkBadges()}
/* عادت ترک: موفقیت دودویی است. کم کردن = موفق اگر نخ‌ها ≤ سقف؛ ترک کامل و ترک عادی = موفق اگر هیچ نخ/لغزشی نباشد.
   ثبت نخ یا لغزش هیچ‌وقت درصد را بالا نمی‌برد و روزهای آینده هنوز موفقیتی ندارند. */
function badOk(h,v,d){const s=SM(h);if(s&&smCut(s,d))return v<=smCap(h,d);return !(v>0)}
const pv=(h,v,d)=>{d=d||R.sel;if(h.ty==='bad')return d>todayIso()?0:(badOk(h,v,d)?1:0);return Math.min(1,v/h.tg)};
/* شمارش معکوس سقف: چند نخ مانده و چند نخ بیشتر از سقف */
function smLeft(h,v,d){const cap=smCap(h,d);return{cap:cap,rem:Math.max(0,cap-v),over:Math.max(0,v-cap),p:cap?Math.max(0,cap-v)/cap:(v>0?0:1)}}
/* پهنای نوار ردیف: برای عادت ترک، سهمِ مانده (کم کردن) یا پاک بودن روز؛ با هر نخ کوتاه‌تر می‌شود */
function rowFill(h,v,d){d=d||R.sel;if(h.ty==='bad'){const s=SM(h);if(s&&smCut(s,d))return d>todayIso()?0:smLeft(h,v,d).p;return pv(h,v,d)}return pv(h,v,d)}
const prog=(h,d)=>pv(h,val(h.id,d),d);
const active=(h,d)=>h.days.includes(wd(d))&&d>=h.cr;
function dayStat(d,hid){if(D.frozen[d])return{n:0,p:0,done:false,fz:true};const hs=hid?D.habits.filter(h=>h.id===hid):D.habits;const a=hs.filter(h=>active(h,d));if(!a.length)return{n:0,p:0,done:false};let s=0,all=true;a.forEach(h=>{const p=prog(h,d);s+=p;if(p<1)all=false});return{n:a.length,p:s/a.length,done:all}}
const vib=()=>{if(D.set.vib&&navigator.vibrate)try{navigator.vibrate(12)}catch(e){}};

/* ---------- formatting ---------- */
function fmin(m){m=Math.round(m);if(m<60)return m+' دقیقه';const h=Math.floor(m/60),r=m%60;return h+' ساعت'+(r?' و '+r+' دقیقه':'')}
function cp(v){const a=Math.abs(v);const t=x=>String(Math.round(x*10)/10);if(a>=1e9)return t(v/1e9)+' میلیارد';if(a>=1e6)return t(v/1e6)+' میلیون';if(a>=1e4)return t(v/1e3)+' هزار';return nf(v)}
function valText(h,v,full){
 if(h.ty==='bad'){const s=SM(h);if(s&&smCut(s,R.sel)){const L=smLeft(h,v,R.sel);return L.over?'<span class="num">'+nf(L.over)+'</span> نخ بیشتر از سقف':'<span class="num">'+nf(L.rem)+'</span> نخ مونده از <span class="num">'+L.cap+'</span>'}return v>0?'<span class="num">'+nf(v)+'</span> '+(s?'نخ':'بار لغزش'):'پاک'}
 if(h.ty==='cnt'||h.ty==='chk')return '<span dir="ltr">'+nf(v)+'/'+nf(h.tg)+'</span>';
 if(h.ty==='min')return fmin(v)+' / '+fmin(h.tg);
 if(full)return '<span dir="ltr">'+nf(v)+' / '+nf(h.tg)+'</span>'+(h.u?' '+esc(h.u):'');return cp(v)+' / '+cp(h.tg)}
function ring(p,r){r=r||15;const C=2*Math.PI*r;return '<svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="'+r+'" class="rt"/><circle cx="18" cy="18" r="'+r+'" class="rp" transform="rotate(-90 18 18)" style="stroke-dasharray:'+(C*Math.min(1,p)).toFixed(2)+' '+C.toFixed(2)+'"/></svg>'}
const rg=(st,txt,extra)=>'<span class="rg'+(st.n&&st.p>=1?' full':'')+(st.n?'':' none')+(st.n&&st.p<=0?' z':'')+(extra||'')+'">'+ring(st.n?st.p:0)+'<b>'+txt+'</b></span>';
function contrastInk(hex){let h=String(hex||'#000000').replace('#','');if(h.length===3)h=h.split('').map(x=>x+x).join('');const rgb=[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)/255).map(v=>v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4));const lum=.2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2];return lum>.179?'#0F172A':'#FFFDF8'}
function rowHTML(h,v,interactive,sk){
	const color=habitColor(h),p=pv(h,v),fw=rowFill(h,v),ink=contrastInk(color);
	const content='<span class="ri">'+hi(h.e)+'</span><span class="rn">'+esc(h.n)+(sk>=2?' <em class="sk" dir="ltr">'+uiIcon('🔥')+' '+sk+'</em>':'')+'</span><span class="rv num">'+(p>=1?uiIcon('check'):'')+valText(h,v)+'</span>';
	const action=interactive?'<button type="button" class="rc lt" aria-label="ثبت مقدار برای '+esc(h.n)+'">'+content+'</button>':'<div class="rc lt">'+content+'</div>';
	const more=interactive?'<button type="button" class="mb more-btn" data-more="'+h.id+'" aria-label="جزئیات عادت '+esc(h.n)+'">'+uiIcon('more')+'</button>':'';
	return '<div class="row'+(p>=1?' done':'')+(h.ty==='bad'&&SM(h)&&smCut(SM(h),R.sel)&&smLeft(h,v,R.sel).over?' over':'')+'" '+(interactive?'data-row="'+h.id+'" ':'')+'style="--c:'+color+';--fill-ink:'+ink+';background:'+hexA(color,.16)+'"><div class="fill" style="width:'+(fw*100).toFixed(1)+'%"><div class="rc dk'+(interactive?' has-more':'')+'" aria-hidden="true">'+content+'</div></div>'+action+more+'</div>'}

/* ---------- toast / sheet ---------- */
let tt;
let askFn=null;
function askSheet(title,msg,okText,fn){R.sheet={t:'ask'};askFn=fn;openSheet('<div class="sh"><span class="e">'+uiIcon('⚠')+'</span><div><b>'+title+'</b></div></div><p style="color:var(--g);font-size:var(--fs-2);line-height:2;margin:4px 2px 18px">'+msg+'</p><div class="two"><button class="btn r blk" data-askok="1">'+okText+'</button><button class="btn g blk" data-askno="1">انصراف</button></div>')}
function toast(m,ms){const t=$('#toast');t.classList.remove('act');t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),ms||2200)}
function toastAct(m,lab,attr,ms){const t=$('#toast');t.innerHTML='<span>'+esc(m)+'</span><button type="button" '+attr+'="1">'+lab+'</button>';t.classList.add('on','act');clearTimeout(tt);tt=setTimeout(hideToast,ms||5000)}
function hideToast(){const t=$('#toast');clearTimeout(tt);t.classList.remove('on');setTimeout(()=>{if(!t.classList.contains('on'))t.classList.remove('act')},300)}
let lastFocus=null;
function setInert(on){['#app','#nav','#fab'].forEach(s=>{const el=$(s);if(el){if(on)el.setAttribute('inert','');else el.removeAttribute('inert')}})}
function openSheet(html){const was=$('#bg').classList.contains('on');if(!was)lastFocus=document.activeElement;$('#sb').innerHTML=html;const t=$('#sb .sh b');$('#sheet').setAttribute('aria-label',t?t.textContent:'برگه');$('#bg').classList.add('on');setInert(true);$('#sheet').scrollTop=0;if(!was)try{$('#sheet').focus({preventScroll:true})}catch(e){}}
function closeSheet(){const was=$('#bg').classList.contains('on');$('#bg').classList.remove('on');R.sheet=null;$('#sb').innerHTML='';if(!R.focus)setInert(false);if(was&&lastFocus&&lastFocus!==document.body){let el=lastFocus;if(!el.isConnected&&el.dataset&&el.dataset.more)el=document.querySelector('[data-more="'+el.dataset.more+'"]');if(el&&el.isConnected)try{el.focus({preventScroll:true})}catch(e){}}lastFocus=null}

/* ---------- views ---------- */
const ICONS={
home:'<path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
stats:'<rect x="3" y="4" width="18" height="17" rx="3"/><path d="M3 9h18M8 2v4M16 2v4"/>',
habits:'<path d="M9 6h11M9 12h11M9 18h11"/><path d="M3.5 6l1.2 1.2L6.8 5M3.5 12l1.2 1.2L6.8 11M3.5 18l1.2 1.2L6.8 17"/>',
notes:'<path d="M5 3h10l4 4v14H5z"/><path d="M9 11h6M9 15h6"/>',
set:'<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>'};
const TABS=[['home','امروز'],['stats','آمار'],['habits','عادت‌ها'],['notes','یادداشت'],['set','تنظیمات']];
let navX=null,navY=null;window.addEventListener('resize',()=>{navX=null;if(typeof R!=='undefined'&&R.tab)renderNav()});const RM=()=>!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
function pageIn(dir){const V=$('#v');if(!V||RM())return;document.documentElement.style.setProperty('--pd',dir);let k=V.children.length===1&&V.firstElementChild.children.length>1?V.firstElementChild.children:V.children;Array.from(k).slice(0,9).forEach((el,i)=>{el.style.setProperty('--i',i);el.classList.remove('pg-in');void el.offsetWidth;el.classList.add('pg-in')});clearTimeout(pageIn.t);pageIn.t=setTimeout(()=>V.querySelectorAll('.pg-in').forEach(el=>el.classList.remove('pg-in')),900)}
function renderNav(){const N=$('#nav');N.innerHTML='<span class="nav-pill" aria-hidden="true"></span>'+TABS.map(t=>'<button data-nav="'+t[0]+'" class="'+(R.tab===t[0]?'on':'')+'"'+(R.tab===t[0]?' aria-current="page"':'')+'><svg viewBox="0 0 24 24" aria-hidden="true">'+ICONS[t[0]]+'</svg><span>'+t[1]+'</span></button>').join('');
 const b=N.querySelector('button.on'),pl=N.querySelector('.nav-pill');if(b&&pl){const x=b.offsetLeft,w=b.offsetWidth,h=b.offsetHeight,y=b.offsetTop;pl.style.width=w+'px';pl.style.height=h+'px';pl.style.top=y+'px';
  if(navX!==null&&(navX!==x||pl.dataset.y!==String(y))&&!RM()){pl.style.transition='none';pl.style.transform='translateX('+navX+'px)';pl.style.top=(navY??y)+'px';pl.offsetWidth;pl.style.transition='';pl.style.top=y+'px';pl.offsetWidth;pl.style.transition='';pl.classList.add('mv');setTimeout(()=>pl.classList.remove('mv'),420)}
  pl.style.transform='translateX('+x+'px)';navX=x;navY=y}
 $('#fab').classList.toggle('on',R.tab==='habits')}

function vHome(){
 const T=todayIso(),sel=R.sel,ws=addDays(sel,-wd(sel));
 const title=sel===T?'امروز':sel===addDays(T,-1)?'دیروز':sel===addDays(T,1)?'فردا':WD[wd(sel)];
 const j=jp(sel);
 let strip='';
 for(let i=0;i<7;i++){const d=addDays(ws,i),st=dayStat(d);
  strip+='<button class="wd'+(d===sel?' sel':'')+(d===T?' today':'')+(d>T?' fut':'')+'" data-d="'+d+'" aria-label="'+WD[i]+' '+jl(d)+(st.fz?' · فریز':st.n?' · '+Math.round(st.p*100)+'%':'')+'" aria-pressed="'+(d===sel)+'"'+(d===T?' aria-current="date"':'')+'><span class="wl">'+WS[i]+'</span>'+rg(st,st.fz?uiIcon('❄'):jp(d)[2])+'</button>'}
 const all=D.habits.filter(h=>active(h,sel));
 const doneN=all.filter(h=>prog(h,sel)>=1).length;
 const avg=all.length?all.reduce((s,h)=>s+prog(h,sel),0)/all.length:0;
 let list=all.filter(h=>R.flt==='all'||(R.flt==='todo'?prog(h,sel)<1:prog(h,sel)>=1));
 list=list.filter(h=>prog(h,sel)<1).concat(list.filter(h=>prog(h,sel)>=1));
 const sks={};list.forEach(h=>{sks[h.id]=streaks(h.id).cur});
 let body;
 if(!D.habits.length)body='<div class="empty"><span class="em">'+uiIcon('🌱')+'</span>هنوز عادتی نساخته‌ای.<br><button class="btn" data-add="1" style="margin-top:12px">ساخت اولین عادت</button></div>';
 else if(!all.length)body='<div class="empty"><span class="em">'+uiIcon('🌙')+'</span>برای این روز عادتی برنامه‌ریزی نشده.</div>';
 else if(!list.length)body='<div class="empty"><span class="em">'+uiIcon(R.flt==='todo'?'🎉':'🔍')+'</span>'+(R.flt==='todo'?'همه‌ی عادت‌های این روز کامل شد!':'هنوز هیچ‌کدام کامل نشده.')+'</div>';
 else{const isT=sel===T;body=(isT?list.filter(h=>SM(h)).map(smCard).join(''):'')+list.filter(h=>!(isT&&SM(h))).map(h=>rowHTML(h,val(h.id,sel),true,sks[h.id])).join('')}
 const fl={all:'همه',todo:'ناتمام',done:'کامل‌شده'}[R.flt];
 const wj1=jp(ws),wj2=jp(addDays(ws,6));
 const fzLeft=fzRemain(sel);
 const N=[];
 if(D.timer){const h=H(D.timer.id);if(h)N.push({k:'tm',ico:'⏱',tx:'<button class="nsx" data-more="'+h.id+'" aria-label="باز کردن تایمر '+esc(h.n)+'"><b>'+esc(h.n)+'</b> <span class="num" id="tbt" dir="ltr">'+clock(Date.now()-D.timer.start)+'</span></button>',act:'<button class="mini ns-a" data-tstop="1">'+uiIcon('stop')+'توقف</button>'})}
 const mc=missed().reduce((a,x)=>a+x.hs.length,0);
 if(mc)N.push({k:'cu',ico:'🕘',tx:'<span>جبران روزهای گذشته <b class="num">('+mc+')</b></span>',act:'<button class="mini ns-a" data-cu0="1">جبران</button>'});
 const rv=reviewNotice(T);if(rv)N.push(rv);
 if(sel<=T){if(D.frozen[sel])N.push({k:'fz',ico:'❄',tx:'<span>این روز فریز شده و رکوردت حفظ می‌شود</span>',act:'<button class="mini ns-a" data-fz="1">لغو</button>'});
  else if(all.length&&doneN<all.length)N.push({k:'fz',ico:'❄',tx:'<span>نمی‌رسی؟ فریزش کن <small class="num">('+fzLeft+' بار مانده)</small></span>',act:'<button class="mini ns-a" data-fz="1">فریز</button>'})}
 if(sel===T&&D.set.nudge&&all.length&&doneN<all.length&&hm(new Date())>=D.set.nudgeT&&!D.frozen[sel])N.push({k:'nd',ico:'🌙',tx:'<span>هنوز <b class="num">'+(all.length-doneN)+'</b> عادت امروز مانده</span>',act:''});
 let ns='';R.nsc=N.length;
 if(N.length){const i=Math.min(R.nsi||0,N.length-1),n=N[i];R.nsi=i;
  ns='<div class="ns ns-'+n.k+'" role="status" aria-live="polite"><span class="ns-i">'+uiIcon(n.ico)+'</span><div class="ns-t">'+n.tx+'</div>'+n.act
  +(N.length>1?'<button class="ns-n num" data-nsn="1" aria-label="اعلان بعدی ('+(i+1)+' از '+N.length+')"><span dir="ltr">'+(i+1)+'/'+N.length+'</span>'+uiIcon('chev-l')+'</button>':'')+'</div>'}
 return '<div class="hd"><button class="tdbtn num" data-today="1" aria-label="برو به امروز">'+jp(T)[2]+'</button><div class="ttl"><h1>'+title+'</h1><small>'+WD[wd(sel)]+' '+j[2]+' '+JM[j[1]-1]+' '+j[0]+' · <span class="lvl">'+uiIcon('level')+'سطح <span class="num">'+(D.stats.lv||1)+'</span></span></small></div><button class="pill" data-flt="1" aria-label="فیلتر: '+fl+'">'+fl+uiIcon('chev-d')+'</button></div>'
 +'<div class="wk"><button data-wk="-1" aria-label="هفته قبل">'+uiIcon('chev-r')+'</button><span class="num">'+wj1[2]+' '+JM[wj1[1]-1]+' تا '+wj2[2]+' '+JM[wj2[1]-1]+'</span><button data-wk="1" aria-label="هفته بعد">'+uiIcon('chev-l')+'</button></div>'
 +'<div class="strip" id="strip">'+strip+'</div>'
 +'<div class="hlist">'+body+'</div>' +'<div class="sum'+(all.length&&avg>=1?' done':'')+'"><div class="l"><span>'+(all.length?'<b class="num">'+doneN+'</b> از <b class="num">'+all.length+'</b> عادت کامل شد':'—')+'</span><b class="num">'+Math.round(avg*100)+'%'+'</b></div><div class="bar'+(avg>=1?' done':'')+'"><i style="width:'+(avg*100).toFixed(1)+'%"></i></div></div>'
 +'<div class="hfoot">'+ns+'</div>'}

function clock(ms){const s=Math.floor(ms/1000);return pad(Math.floor(s/3600))+':'+pad(Math.floor(s%3600/60))+':'+pad(s%60)}

/* stats */
function monthDays(y,m){const a=[],L=jmLen(y,m);for(let d=1;d<=L;d++)a.push(fromJ(y,m,d));return a}
function rate(hid,days){const T=todayIso();let s=0,c=0;days.forEach(d=>{if(d>T)return;const st=dayStat(d,hid);if(st.n){s+=st.p;c++}});return c?s/c:0}
function streaks(hid,end){const T=end&&end<todayIso()?end:todayIso();let start=T;D.habits.forEach(h=>{if(h.cr<start)start=h.cr});const lim=addDays(T,-1200);if(start<lim)start=lim;let d=start,best=0,cur=0,total=0;
 while(d<=T){const st=dayStat(d,hid);if(st.n){if(st.done){cur++;total++;if(cur>best)best=cur}else if(d!==T)cur=0}d=addDays(d,1)}return{best:best,cur:cur,total:total}}
function vStats(){
 const T=todayIso(),f=R.stF&&H(R.stF)?R.stF:null;R.stF=f;
 const days=monthDays(R.stY,R.stM);
 const first=wd(days[0]);
 let cells='';
 WS.forEach(w=>cells+='<span class="h">'+w+'</span>');
 for(let i=0;i<first;i++)cells+='<span></span>';
 days.forEach((d,i)=>{const st=dayStat(d,f);cells+='<button class="cd'+(d>T?' fut':'')+(d===R.sel?' sel':'')+'" data-go="'+d+'" aria-label="'+jl(d)+(st.fz?' · فریز':st.n&&d<=T?' · '+Math.round(st.p*100)+'%':'')+'"'+(d===T?' aria-current="date"':'')+'>'+rg(st,st.fz?uiIcon('❄'):i+1)+(d===T?'<i></i>':'')+'</button>'});
 const r=rate(f,days);const sk=streaks(f);
 const perfect=days.filter(d=>d<=T&&dayStat(d,f).n&&dayStat(d,f).done).length;
 let chips='<button class="chip txt'+(f?'':' on')+'" data-sf="" aria-pressed="'+!f+'">همه</button>'+D.habits.map(h=>'<button class="chip'+(f===h.id?' on':'')+'" data-sf="'+h.id+'" aria-label="'+esc(h.n)+'" aria-pressed="'+(f===h.id)+'">'+hi(h.e)+'</button>').join('');
 let wb='';
 for(let i=6;i>=0;i--){const d=addDays(T,-i),st=dayStat(d,f);wb+='<div><i class="'+(st.n?(st.p>=1?'f':''):'z')+'" style="height:'+Math.max(4,st.p*100)+'%"></i><span class="num">'+jp(d)[2]+'</span></div>'}
 let brk='';
 if(!f&&D.habits.length)brk='<div class="card"><h3>عملکرد این ماه به تفکیک عادت</h3>'+D.habits.map(h=>{const p=rate(h.id,days);return '<div class="hb"><span class="e">'+hi(h.e)+'</span><div class="m"><div><span>'+esc(h.n)+'</span><b class="num">'+Math.round(p*100)+'%</b></div><div class="bar"><i style="width:'+(p*100)+'%;background:'+habitColor(h)+'"></i></div></div></div>'}).join('')+'</div>';
 const hh=f?H(f):null;
 const w7=[],p7=[];for(let i=0;i<7;i++){w7.push(addDays(T,-i));p7.push(addDays(T,-7-i))}
 const r7=rate(f,w7),rp=rate(f,p7),dl=Math.round((r7-rp)*100);
 let wn='';
 if(!f&&D.habits.length>1){const rs=D.habits.map(h=>({h:h,r:rate(h.id,w7)})).sort((a,b)=>b.r-a.r);const b=rs[0],w=rs[rs.length-1];wn='<div class="wnote"><span class="inline-ui-icon">'+uiIcon('💪')+'</span> قوی‌ترین: '+hi(b.h.e)+' '+esc(b.h.n)+' <b class="num">('+Math.round(b.r*100)+'%)</b><br><span class="inline-ui-icon">'+uiIcon('🌧')+'</span> نیازمند توجه: '+hi(w.h.e)+' '+esc(w.h.n)+' <b class="num">('+Math.round(w.r*100)+'%)</b></div>'}
 const weekly='<div class="card"><h3>هفته‌ی من</h3><div class="wsum"><b class="num">'+Math.round(r7*100)+'%</b><span class="'+(dl>=0?'up':'dn')+' num">'+uiIcon(dl>=0?'trend-up':'trend-down')+Math.abs(dl)+'% نسبت به هفته‌ی قبل</span></div>'+wn+'</div>';
 return '<div class="hd"><div class="ttl"><h1>'+(hh?hi(hh.e)+' '+esc(hh.n):'آمار کلی')+'</h1><small>پیشرفتت را در طول زمان ببین</small></div></div>'
 +'<div class="chips">'+chips+'</div>'
 +'<div class="card"><div class="mnav"><button data-mn="-1" aria-label="ماه قبل">'+uiIcon('chev-r')+'</button><b class="num">'+JM[R.stM-1]+' '+R.stY+'</b><button data-mn="1" aria-label="ماه بعد">'+uiIcon('chev-l')+'</button></div><div class="cal">'+cells+'</div><button class="btn g blk" data-rep="1" style="margin-top:14px">'+uiIcon('📋')+'کارنامه‌ی '+JM[R.stM-1]+'</button></div>'
 +'<div class="card"><div class="rate"><span class="rg'+(r>=1?' full':'')+'">'+ring(r,16)+'<b class="num">'+(Math.round(r*1000)/10)+'%<small>نرخ ماهانه</small></b></span>'
 +'<div class="stats"><div class="stat"><span class="ic">'+uiIcon('🏆')+'</span><b class="num">'+sk.best+'<small>روز</small></b><span>بهترین رکورد پیاپی</span></div>'
 +'<div class="stat"><span class="ic">'+uiIcon('🔥')+'</span><b class="num">'+sk.cur+'<small>روز</small></b><span>رکورد فعلی</span></div>'
 +'<div class="stat"><span class="ic">'+uiIcon('✅')+'</span><b class="num">'+perfect+'<small>روز</small></b><span>روز کامل در این ماه</span></div>'
 +'<div class="stat"><span class="ic">'+uiIcon('📅')+'</span><b class="num">'+sk.total+'<small>روز</small></b><span>مجموع روزهای کامل</span></div></div></div></div>'
 +heatCard(f)+'<div class="card"><h3>7 روز اخیر</h3><div class="bars">'+wb+'</div></div>'+weekly+reviewStatsCard()+savingsCard(f)+brk+bdgCard()}

/* habits page */
function sched(h){return h.days.length===7?'هر روز':h.days.map(i=>WS[i]).join('، ')}
function tgText(h){if(h.ty==='bad'){const sv=savings(h),sm=SM(h);return (sm?'سیگار · '+smModeLabel(sm):'ترک')+(sv&&sv.amt>0?' · '+uiIcon('💸')+' '+cp(sv.amt)+' تومان نگه داشتی':'')}if(h.ty==='chk')return h.st.length+' مرحله';return h.ty==='cnt'?nf(h.tg)+' بار':h.ty==='min'?fmin(h.tg):nf(h.tg)+(h.u?' '+h.u:'')}
function sk2(h){return streaks(h.id).cur}
function vHabits(){
 const items=D.habits.map(h=>'<div class="hl" role="group" aria-label="عادت '+esc(h.n)+'"><button type="button" class="hl-edit" data-edit="'+h.id+'" aria-label="ویرایش عادت '+esc(h.n)+'"><span class="e" style="background:'+hexA(habitColor(h),.18)+'">'+hi(h.e)+'</span><span class="m"><b>'+esc(h.n)+'</b><span class="num">'+tgText(h)+' · '+sched(h)+(h.rm?' · '+uiIcon('⏰')+' '+h.rm:'')+(sk2(h)>=2?' · '+uiIcon('🔥')+' '+sk2(h):'')+'</span></span></button><div class="mv"><button type="button" data-mv="'+h.id+':-1" aria-label="جابه‌جایی '+esc(h.n)+' به بالا">'+uiIcon('up')+'</button><button type="button" data-mv="'+h.id+':1" aria-label="جابه‌جایی '+esc(h.n)+' به پایین">'+uiIcon('down')+'</button></div></div>').join('');
 return '<div class="hd"><div class="ttl"><h1>عادت‌های من</h1><small>برای ویرایش روی هر عادت بزن</small></div></div>'+(items||'<div class="empty"><span class="em">'+uiIcon('🌱')+'</span>هنوز عادتی نساخته‌ای.</div>')+'<button class="btn blk" data-add="1" style="margin-top:6px">'+uiIcon('plus')+'عادت جدید</button>'+chalCard()}

/* notes */
const MOOD_LABELS=['خیلی بد','کمی بد','معمولی','خوب','عالی'];const moodIcon=i=>HabitIcons.mood(i);
const NPROMPTS=['امروز چه چیزی خوب بود؟','چه چیزی سخت بود؟','بابت چه چیزی ممنونم؟','از امروز چه یاد گرفتم؟','فردا می‌خواهم…'];
const nWords=t=>{const x=(t||'').trim();return x?x.split(/\s+/).length:0};
function nSave(d,t){const n=D.notes[d]||{t:'',m:0};n.t=t;if(n.t.trim()||n.m)D.notes[d]=n;else delete D.notes[d];save();checkBadges()}
function nFlush(){const x=$('#ntx');if(x&&R.nt){clearTimeout(R.nt);R.nt=0;nSave(R.sel,x.value)}if(x)delete x.dataset.dirty}
function nGrow(x){if(!x)return;x.style.height='auto';x.style.height=Math.max(150,x.scrollHeight+2)+'px'}
function nStatus(txt,state){const w=$('#nwc');if(w)w.textContent=nWords(txt)+' کلمه';const st=$('#nst');if(st){st.dataset.s=state;st.innerHTML=state==='saving'?'در حال ذخیره…':(state==='ok'?uiIcon('check')+' ذخیره شد':'')}}
const NTAG=/#([\p{L}\p{N}_\u200c]+)/gu;
const nTags=t=>{const o=[];(t||'').replace(NTAG,(m,x)=>{if(!o.includes(x))o.push(x)});return o};
function nFmt(t,q){let h=esc(t);if(q){const e=esc(q).replace(/[.*+?^${}()|[\]\\]/g,'\\$&');h=h.replace(new RegExp(e,'g'),m=>'<mark>'+m+'</mark>')}return h.replace(/#([\p{L}\p{N}_\u200c]+)/gu,'<span class="ntg">#$1</span>')}
function nStreak(){const T=todayIso();let d=(D.notes[T]&&D.notes[T].t&&D.notes[T].t.trim())?T:addDays(T,-1),c=0;while(D.notes[d]&&(D.notes[d].t||'').trim()){c++;d=addDays(d,-1)}return c}
function jIso(y,m,dd){const g=j2g(y,m,dd);return g[0]+'-'+pad(g[1])+'-'+pad(g[2])}
function nPast(sel){const j=jp(sel),out=[];const c=[['یک هفته پیش',addDays(sel,-7)],['یک ماه پیش',j[1]>1?jIso(j[0],j[1]-1,Math.min(j[2],30)):jIso(j[0]-1,12,Math.min(j[2],29))],['یک سال پیش',jIso(j[0]-1,j[1],Math.min(j[2],j[1]===12?29:j[2]))]];
 c.forEach(([l,d])=>{const x=D.notes[d];if(x&&((x.t||'').trim()||x.m))out.push([l,d,x])});
 if(!out.length)return '';
 return '<div class="card npast"><div class="nh"><h3>'+uiIcon('📅')+' همین روز در گذشته</h3></div>'+out.map(([l,d,x])=>'<button class="npi" data-nd="'+d+'" data-m="'+(x.m||0)+'"><span class="npl"><b>'+l+'</b><small class="num">'+WD[wd(d)]+' '+jl(d)+'</small></span>'+(x.m?'<span class="nmo">'+moodIcon(x.m)+MOOD_LABELS[x.m-1]+'</span>':'')+'<span class="np">'+((x.t||'').trim()?nFmt((x.t||'').replace(/\s+/g,' ').trim().slice(0,160)):'<i>بدون متن</i>')+'</span></button>').join('')+'</div>'}
function nList(){
 const q=(R.nq||'').trim(),T=todayIso(),tg=R.ntag||'';
 let ks=Object.keys(D.notes).filter(d=>d<=T).sort().reverse();
 if(tg)ks=ks.filter(d=>nTags(D.notes[d].t).includes(tg));
 if(q)ks=ks.filter(d=>(D.notes[d].t||'').includes(q)||jl(d).includes(q)||MOOD_LABELS[(D.notes[d].m||0)-1]===q);
 if(!ks.length)return '<p class="nempty">'+(q||tg?'یادداشتی با «'+esc(q||'#'+tg)+'» پیدا نشد.':'هنوز یادداشتی ننوشته‌ای. از همین امروز شروع کن.')+'</p>';
 const lim=R.nlim||15,shown=ks.slice(0,lim);let html=(q||tg)?'<p class="nres num">'+ks.length+' یادداشت</p>':'',cur='';
 shown.forEach(d=>{const j=jp(d),mk=JM[j[1]-1]+' '+j[0];if(mk!==cur){cur=mk;html+='<div class="nmh num">'+mk+'</div>'}
  const x=D.notes[d],t=(x.t||'').replace(/\s+/g,' ').trim();
  let pv=t;if(q&&t.indexOf(q)>60)pv='…'+t.slice(t.indexOf(q)-30);
  html+='<button class="nt2'+(d===R.sel?' on':'')+'" data-nd="'+d+'" data-m="'+(x.m||0)+'"'+(d===R.sel?' aria-current="date"':'')+'><span class="nd num"><b>'+j[2]+'</b><small>'+WD[wd(d)]+'</small></span><span class="nb"><span class="nmo">'+(x.m?moodIcon(x.m)+MOOD_LABELS[x.m-1]:'بدون حال')+'</span><span class="np">'+(t?nFmt(pv.slice(0,180),q):'<i>بدون متن</i>')+'</span></span></button>'});
 if(ks.length>lim)html+='<button class="btn g blk nmore" data-nmore="1">'+(ks.length-lim)+' یادداشت قدیمی‌تر</button>';
 return html}
function nTagBar(){const c={};Object.keys(D.notes).forEach(d=>nTags(D.notes[d].t).forEach(t=>c[t]=(c[t]||0)+1));const ts=Object.keys(c).sort((a,b)=>c[b]-c[a]).slice(0,10);if(!ts.length)return '';
 return '<div class="ntags" role="group" aria-label="برچسب‌ها">'+ts.map(t=>'<button type="button" data-ntag="'+esc(t)+'" class="'+(R.ntag===t?'on':'')+'" aria-pressed="'+(R.ntag===t)+'">#'+esc(t)+' <small class="num">'+c[t]+'</small></button>').join('')+'</div>'}
function nMoodStrip(){
 const T=todayIso();let cells='',sum=0,c=0;const cnt=[0,0,0,0,0,0];
 for(let i=29;i>=0;i--){const d=addDays(T,-i),m=(D.notes[d]||{}).m||0;if(m){sum+=m;c++;cnt[m]++}
  cells+='<button class="mc'+(d===R.sel?' on':'')+'" data-nd="'+d+'" data-m="'+m+'" style="--h:'+(m?18+m*14:8)+'%" aria-label="'+WD[wd(d)]+' '+jl(d)+': '+(m?MOOD_LABELS[m-1]:'ثبت نشده')+'"><i></i></button>'}
 if(!c)return '';
 const av=sum/c,ai=Math.round(av);
 const dist='<div class="mdist" aria-hidden="true">'+[5,4,3,2,1].map(m=>cnt[m]?'<i data-m="'+m+'" style="flex:'+cnt[m]+'"></i>':'').join('')+'</div><div class="mdl">'+[5,4,3,2,1].filter(m=>cnt[m]).map(m=>'<span data-m="'+m+'"><i></i>'+MOOD_LABELS[m-1]+' <b class="num">'+cnt[m]+'</b></span>').join('')+'</div>';
 return '<div class="card nmood"><div class="nh"><h3>حالِ 30 روز اخیر</h3><span class="nav2" data-m="'+ai+'">'+moodIcon(ai)+' میانگین: '+MOOD_LABELS[ai-1]+' <b class="num">('+av.toFixed(1)+')</b></span></div><div class="mstrip" role="group" aria-label="حال 30 روز اخیر">'+cells+'</div><div class="mlg num"><span>30 روز پیش</span><span>امروز</span></div>'+dist+'</div>'}
function vNotes(){
 const sel=R.sel,T=todayIso(),n=D.notes[sel]||{t:'',m:0},isT=sel===T,st=dayStat(sel),has=!!(n.t||n.m),sk=nStreak();
 let done=0;D.habits.forEach(h=>{if(active(h,sel)&&h.ty!=='bad'&&prog(h,sel)>=1)done++});
 const ctx=st.fz?'روز فریز':(st.n?'عادت‌ها: <b class="num">'+Math.round(st.p*100)+'%</b> · '+'<span class="num">'+done+' از '+st.n+'</span> کامل':'عادتی برای این روز نبود');
 const entry='<div class="card nentry"><div class="nh"><h3>حالت چطور بود؟</h3>'+(n.m?'<span class="nsel" data-m="'+n.m+'">'+MOOD_LABELS[n.m-1]+'</span>':'')+'</div><div class="moods2" role="radiogroup" aria-label="حال">'+MOOD_LABELS.map((label,i)=>'<button type="button" role="radio" data-mood="'+(i+1)+'" data-m="'+(i+1)+'" class="'+(n.m===i+1?'on':'')+'" aria-checked="'+(n.m===i+1)+'">'+moodIcon(i+1)+'<span>'+label+'</span></button>').join('')+'</div>'
 +'<div class="ndiv"></div><textarea id="ntx" aria-label="یادداشت روز" placeholder="'+(isT?'از امروزت بنویس؛ یک خط هم کافی است. با # برچسب بزن، مثل ‎#ورزش':'از این روز چه یادت هست؟')+'">'+esc(n.t||'')+'</textarea>'
 +'<div class="nps" aria-label="سرنخ برای نوشتن">'+NPROMPTS.map((x,i)=>'<button type="button" data-np="'+i+'">'+x+'</button>').join('')+'</div>'
 +'<div class="nft"><span id="nwc" class="num">'+nWords(n.t)+' کلمه</span><span id="nst" aria-live="polite" data-s="'+(has?'ok':'')+'">'+(has?uiIcon('check')+' ذخیره شد':'')+'</span>'+(has?'<button class="ndel" data-nshare="1" aria-label="اشتراک‌گذاری یادداشت">'+uiIcon('📤')+'</button><button class="ndel" data-ndel="1" aria-label="پاک کردن یادداشت این روز">'+uiIcon('🗑')+'</button>':'')+'</div></div>';
 const hist='<div class="card nhist"><div class="nh"><h3>همه‌ی یادداشت‌ها</h3><span class="nc num">'+Object.keys(D.notes).length+'</span></div>'
 +(sk>=2?'<p class="nstk">'+uiIcon('🔥')+' <b class="num">'+sk+'</b> روز پیاپی نوشتی</p>':'')
 +'<label class="nsrch">'+uiIcon('🔍')+'<input id="nsq" type="search" placeholder="جستجو در یادداشت‌ها" aria-label="جستجو در یادداشت‌ها" value="'+esc(R.nq||'')+'" autocomplete="off"></label><div id="ntb">'+nTagBar()+'</div><div id="nlist">'+nList()+'</div></div>';
 return '<div class="hd"><div class="ttl"><h1>یادداشت روز</h1><small>'+(isT?'امروز چطور گذشت؟':'برگشتی به '+jl(sel))+'</small></div></div>'
 +'<div class="ndate"><button data-nn="-1" aria-label="روز قبل">'+uiIcon('chev-r')+'</button><div class="ndc"><b class="num">'+WD[wd(sel)]+' '+jl(sel)+'</b><small>'+ctx+'</small></div>'
 +(isT?'<button disabled aria-label="روز بعد">'+uiIcon('chev-l')+'</button>':'<button data-nn="1" aria-label="روز بعد">'+uiIcon('chev-l')+'</button>')+'</div>'
 +(isT?'':'<button class="ntoday" data-ntoday="1">برگرد به امروز</button>')
 +'<div class="ngrid"><div class="ncol">'+entry+nPast(sel)+'</div><div class="ncol">'+nMoodStrip()+hist+'</div></div>'}

/* settings */
function render(){
 const f={home:vHome,stats:vStats,habits:vHabits,notes:vNotes,set:vSet}[R.tab];
 const y=window.scrollY,V=$('#v'),ae=document.activeElement,keep={};
 V.querySelectorAll('input[id],textarea[id]').forEach(el=>{if(el.type!=='checkbox'&&el.type!=='radio'&&el.type!=='file'&&el.dataset.dirty)keep[el.id]=[el.value,el===ae?[el.selectionStart,el.selectionEnd]:null]});
 V.innerHTML=f();renderNav();if(R.tab==='stats')heatScroll();
 Object.keys(keep).forEach(id=>{const el=document.getElementById(id);if(el&&V.contains(el)){el.value=keep[id][0];el.dataset.dirty='1';if(keep[id][1]){try{el.focus({preventScroll:true});el.setSelectionRange(keep[id][1][0],keep[id][1][1])}catch(e){}}}});
 if(R.keepScroll){window.scrollTo(0,y)}
 if(R.tab==='notes')nGrow($('#ntx'))
}

/* ---------- log sheet ---------- */
function niceStep(t){const x=t/10;const p=Math.pow(10,Math.floor(Math.log10(Math.max(x,1))));const m=x/p;return Math.max(1,(m<1.5?1:m<3.5?2:m<7.5?5:10)*p)}
function logSheet(id){
 const h=H(id);if(!h){closeSheet();return}
 if(SM(h)&&R.sel===todayIso()){smSheet(h);return}
 R.sheet={t:'log',id:id};
 if(h.ty==='chk'){chkSheet(h);return}
 const d=R.sel,v=val(id,d);
 let q;
 if(h.ty==='bad')q=[-1,1];else if(h.ty==='cnt')q=[-1,1,2,5];else if(h.ty==='min')q=[-5,5,10,15,30,60];else{const s=niceStep(h.tg);q=[-s,s,2*s,5*s,10*s]}
 const unit=h.ty==='min'?'دقیقه':h.ty==='amt'?(h.u||'مقدار'):h.ty==='bad'?(SM(h)?'تعداد نخ':'تعداد لغزش'):'تعداد';
 const bad=SM(h)?'<p class="bdh">'+(smCut(SM(h),d)?'تعداد نخ‌های این روز را درست کن. سقف این روز <b class="num">'+smCap(h,d)+'</b> نخ است.':'اگر این روز نخی کشیدی، <b class="num">+1</b> بزن.')+'</p>'+saveLine(h):h.ty==='bad'?'<p class="bdh">هر بار که لغزیدی، <b class="num">+1</b> بزن. روزی که لغزشی ثبت نشود، روز پاک حساب می‌شود.</p>'+saveLine(h):'';
 let timer='';
 if(h.ty==='min'){
  if(D.timer&&D.timer.id===id)timer='<div class="tm num" id="tmv">'+clock(Date.now()-D.timer.start)+'</div><button class="btn t blk" data-tstop="1">'+uiIcon('stop')+'توقف و ثبت زمان</button>';
  else if(D.timer)timer='<p style="text-align:center;color:var(--mu);font-size:var(--fs-2);margin:6px 0">تایمر یک عادت دیگر در حال اجراست.</p>';
  else timer='<button class="btn t blk" data-tstart="'+id+'">'+uiIcon('play')+'شروع تایمر</button>'}
 if(h.ty==='min'&&(!D.timer||D.timer.id===id))timer+='<button class="btn g blk" data-focus="'+id+'" style="margin-top:8px">'+uiIcon('🎯')+'حالت تمرکز</button>';
 openSheet('<div class="sh"><span class="e">'+hi(h.e)+'</span><div><b>'+esc(h.n)+'</b><span class="num">'+WD[wd(d)]+' '+jl(d)+'</span></div></div>'
 +'<div class="big">'+rowHTML(h,v,false)+'</div>'+(h.ty==='amt'?'<p class="num" style="text-align:center;color:var(--mu);font-size:var(--fs-2);margin-top:10px">'+valText(h,v,true)+'</p>':'')
 +bad+'<div class="qs">'+q.map(x=>'<button class="'+(x>0?'p':'m')+' num" dir="ltr" data-dl="'+x+'">'+(x>0?'+':'−')+nf(Math.abs(x))+'</button>').join('')+'</div>'
 +timer
 +'<div class="lbl">مقدار دلخواه ('+esc(unit)+')</div><div class="cus"><input id="cv" inputmode="decimal" placeholder="مثلاً 25" autocomplete="off" aria-label="مقدار دلخواه"><button class="btn" data-cadd="1">افزودن</button><button class="btn g" data-cset="1">تنظیم روی</button></div>'
 +'<div class="two"><button class="btn g" data-edit="'+id+'">'+uiIcon('edit')+'ویرایش عادت</button><button class="btn r" data-zero="'+id+'">'+uiIcon('reset')+'صفر کردن</button></div>'+shareBtn(id))}
function refreshLog(){if(R.sheet&&R.sheet.t==='log'){const y=$('#sheet').scrollTop;logSheet(R.sheet.id);$('#sheet').scrollTop=y}}

/* ---------- edit sheet ---------- */
let F=null;
function newForm(){return{id:null,n:'',e:EMOJI[0],c:COLORS[1],ty:'cnt',tv:'',tu:'m',u:'',rm:'',st:'',cost:'',bcat:'',days:[0,1,2,3,4,5,6],sm:null}}
function formFrom(h){const f={id:h.id,n:h.n,e:h.e,c:h.c,ty:h.ty,u:h.u||'',days:h.days.slice(),rm:h.rm||'',st:(h.st||[]).join('\n'),cost:h.cost?String(h.cost):'',bcat:h.bcat||'',tu:'m',tv:String(h.tg),sm:h.sm?smFormFrom(h):null};if(h.ty==='min'&&h.tg%60===0){f.tu='h';f.tv=String(h.tg/60)}return f}
function sync(){if(!F||!$('#fn'))return;F.n=$('#fn').value;if($('#ft'))F.tv=$('#ft').value;if($('#fu'))F.u=$('#fu').value;if($('#fe')&&$('#fe').value.trim())F.e=firstG($('#fe').value)||F.e;if($('#ftu'))F.tu=$('#ftu').value;if($('#fr'))F.rm=$('#fr').value;if($('#fst'))F.st=$('#fst').value;if($('#fcost'))F.cost=$('#fcost').value;if($('#fbc'))F.bcat=$('#fbc').value;smSync()}
function formSheet(){
 R.sheet={t:'form'};
 const em=EMOJI.slice();if(!em.includes(F.e))em.unshift(F.e);
 let tg;
 if(F.ty==='cnt')tg='<input id="ft" inputmode="decimal" autocomplete="off" aria-label="هدف روزانه" placeholder="چند بار در روز؟ مثلاً 8" value="'+esc(F.tv)+'">';
 else if(F.ty==='min')tg='<div class="rw"><input id="ft" inputmode="decimal" autocomplete="off" aria-label="مدت هدف" placeholder="مدت هدف" value="'+esc(F.tv)+'"><select id="ftu" aria-label="واحد زمان"><option value="m"'+(F.tu==='m'?' selected':'')+'>دقیقه</option><option value="h"'+(F.tu==='h'?' selected':'')+'>ساعت</option></select></div>';
 else if(F.ty==='bad'){const on=!!(F.sm&&F.sm.on);tg='<div class="smp"><button type="button" class="chip txt'+(on?' on':'')+'" data-fsm="1" aria-pressed="'+on+'">'+hi('🚬')+'سیگار</button><span>'+(on?'حالت ترک یا کم کردن را انتخاب کن':'پیش‌تنظیم آماده برای ترک سیگار')+'</span></div>'+(on?smForm():'<div class="lbl">هزینه‌ی هر بار (اختیاری)</div>'+badForm())}
 else if(F.ty==='chk')tg='<textarea id="fst" aria-label="مراحل" placeholder="هر مرحله را در یک خط بنویس؛ مثلاً:&#10;مسواک&#10;آب خوردن&#10;کش‌وقوس" style="min-height:120px">'+esc(F.st||'')+'</textarea>';
 else tg='<div class="rw"><input id="ft" inputmode="decimal" autocomplete="off" aria-label="مقدار هدف" placeholder="مقدار هدف" value="'+esc(F.tv)+'"><input id="fu" autocomplete="off" aria-label="واحد" placeholder="واحد (تومان، صفحه…)" value="'+esc(F.u)+'"></div>';
 openSheet('<div class="sh"><span class="e">'+hi(F.e)+'</span><div><b>'+(F.id?'ویرایش عادت':'عادت جدید')+'</b></div></div>'
 +(F.id?'':'<div class="tpl"><span>قالب آماده:</span><button type="button" class="chip txt" data-tpl="smoke">'+hi('🚬')+'ترک سیگار</button></div>')+'<input id="fn" autocomplete="off" aria-label="اسم عادت" placeholder="اسم عادت" maxlength="40" value="'+esc(F.n)+'">'
 +'<div class="lbl">آیکن</div><label class="fem"><span class="fem-p" aria-hidden="true">'+(EMOJI.includes(F.e)?'😀':esc(F.e))+'</span><input id="fe" autocomplete="off" enterkeyhint="done" aria-label="ایموجی دلخواه از کیبورد" placeholder="ایموجی دلخواه از کیبورد گوشی…" value=""></label><div class="grid">'+em.map(e=>'<button type="button" data-fe="'+e+'" class="'+(F.e===e?'on':'')+'" aria-pressed="'+(F.e===e)+'" aria-label="آیکن عادت: '+iconName(e)+'" title="'+iconName(e)+'">'+hi(e)+'</button>').join('')+'</div>'
 +'<div class="lbl">رنگ</div><div class="grid c">'+COLORS.map((c,i)=>'<button type="button" data-fc="'+c+'" class="'+(F.c===c?'on':'')+'" style="background:'+c+'" aria-label="رنگ '+CNAMES[i]+'" title="'+CNAMES[i]+'" aria-pressed="'+(F.c===c)+'"></button>').join('')+(COLORS.includes(F.c)?'':'<button type="button" data-fc="'+esc(F.c)+'" class="on" style="background:'+esc(F.c)+'" aria-label="رنگ دلخواه" aria-pressed="true"></button>')+'</div><label class="fcc"><span class="fccw" style="--c:'+esc(F.c)+'"></span><span>رنگ دلخواه</span><input id="fcc" type="color" value="'+esc(/^#[0-9a-f]{6}$/i.test(F.c)?F.c:'#059669')+'" aria-label="انتخاب رنگ دلخواه"></label>'
 +'<div class="lbl">نوع هدف</div><div class="seg"><button type="button" data-ft="cnt" class="'+(F.ty==='cnt'?'on':'')+'" aria-pressed="'+(F.ty==='cnt')+'">تعدادی</button><button type="button" data-ft="min" class="'+(F.ty==='min'?'on':'')+'" aria-pressed="'+(F.ty==='min')+'">زمانی</button><button type="button" data-ft="amt" class="'+(F.ty==='amt'?'on':'')+'" aria-pressed="'+(F.ty==='amt')+'">مقداری</button><button type="button" data-ft="chk" class="'+(F.ty==='chk'?'on':'')+'" aria-pressed="'+(F.ty==='chk')+'">مراحل</button><button type="button" data-ft="bad" class="'+(F.ty==='bad'?'on':'')+'" aria-pressed="'+(F.ty==='bad')+'">ترک</button></div>'
 +'<div class="lbl">'+(F.ty==='bad'?'پیش‌تنظیم':'هدف روزانه')+'</div>'+tg
 +'<div class="lbl">'+uiIcon('⏰')+' یادآور (اختیاری)</div><div class="rw"><input id="fr" type="time" aria-label="ساعت یادآور" value="'+esc(F.rm||'')+'"><button class="btn g" data-frc="1" style="flex:.5">حذف</button></div>'
 +'<div class="lbl">روزهای هفته</div><div class="dys">'+WS.map((w,i)=>'<button type="button" data-fd="'+i+'" class="'+(F.days.includes(i)?'on':'')+'" aria-label="'+WD[i]+'" aria-pressed="'+F.days.includes(i)+'">'+w+'</button>').join('')+'</div>'
 +'<div class="two" style="margin-top:22px"><button class="btn blk" data-fsave="1">'+(F.id?'ذخیره‌ی تغییرات':'ساخت عادت')+'</button>'+(F.id?'<button class="btn r blk" data-fdel="1" style="flex:.55">حذف</button>':'')+'</div>')}
function openForm(id){F=id?formFrom(H(id)):newForm();formSheet();if(!id)setTimeout(()=>{const n=$('#fn');if(n)n.focus()},300)}
function saveForm(){
 sync();const name=F.n.trim();if(!name){toast('اسم عادت را بنویس');return}
 let t;if(F.ty==='bad'){t=1;const cv=F.cost.trim()?num(F.cost):0;if(!(cv>=0)){toast('هزینه باید عدد باشد');return}F._cost=cv}else if(F.ty==='chk'){const stp=F.st.split('\n').map(x=>x.trim()).filter(Boolean);if(!stp.length){toast('حداقل یک مرحله بنویس');return}t=stp.length;F._st=stp}else{t=num(F.tv);if(!(t>0)){toast('هدف روزانه باید عددی بزرگ‌تر از صفر باشد');return}}
 if(F.ty==='min'&&F.tu==='h')t*=60;
 if(!F.days.length){toast('حداقل یک روز را انتخاب کن');return}
 const o={n:name,e:F.e,c:F.c,ty:F.ty,tg:t,u:F.ty==='amt'?F.u.trim():'',rm:F.rm||'',st:F.ty==='chk'?F._st:[],cost:F.ty==='bad'?F._cost||0:0,bcat:F.ty==='bad'?F.bcat||'':'',days:F.days.slice().sort()};
 const smOn=F.ty==='bad'&&F.sm&&F.sm.on,old=F.id?H(F.id):null;
 if(smOn){const s=smBuild(old&&old.sm);if(!s)return;o.sm=s}
 if(F.id){Object.assign(old,o);if(!smOn&&old.sm)old.sm.off=true;if(smOn&&o.sm.m==='quit'){const qd=iso(new Date(o.sm.q));if(qd<old.cr)old.cr=qd}}
 else{const T=todayIso();let cr=R.sel<T?R.sel:T;if(smOn&&o.sm.m==='quit'){const qd=iso(new Date(o.sm.q));if(qd<cr)cr=qd}if(smOn&&!o.sm.cs)o.sm.cs=T;D.habits.push(Object.assign({id:uid(),cr:cr},o))}
 save();closeSheet();render();toast(F.id?'تغییرات ذخیره شد':'عادت ساخته شد')}

/* ---------- timer ---------- */
function stopTimer(){
 const t=D.timer;if(!t)return;const h=H(t.id);const ms=Date.now()-t.start;D.timer=null;
 if(h&&ms>=30000){const m=Math.max(1,Math.round(ms/60000));const d=iso(new Date(t.start));D.stats.timerMin=(D.stats.timerMin||0)+m;const b4=val(t.id,d);setVal(t.id,d,b4+m);toast(m+' دقیقه ثبت شد');if(b4<h.tg&&val(t.id,d)>=h.tg)setTimeout(()=>cheer(h),1300)}
 else{save();toast('زمان خیلی کوتاه بود؛ ثبت نشد')}
 closeFocus();render();refreshLog();checkAllDone()}
setInterval(()=>{if(!D.timer)return;const a=$('#tbt'),b=$('#tmv'),s=clock(Date.now()-D.timer.start);if(a)a.textContent=s;if(b)b.textContent=s;if(R.focus)updFocus()},1000);

/* ---------- actions ---------- */
function bump(id,delta){const h=H(id);if(!h)return;const d=R.sel;const before=val(id,d);setVal(id,d,before+delta);vib();R.pop=id;render();R.pop=null;
 const el=document.querySelector('[data-row="'+id+'"]');if(el){el.classList.add('pop')}
 if(before<h.tg&&val(id,d)>=h.tg){cheer(h)}checkAllDone()}
function go(tab){if(tab===R.tab&&!R.sheet){window.scrollTo({top:0,behavior:RM()?'auto':'smooth'});return}
 if(R.tab==='notes')nFlush();const ix=t=>TABS.findIndex(x=>x[0]===t),dir=ix(tab)>=ix(R.tab)?1:-1;closeSheet();
 const swap=()=>{R.tab=tab;window.scrollTo(0,0);render();pageIn(dir)};
 if(!RM()&&document.startViewTransition&&tab!==R.tab){document.documentElement.style.setProperty('--pd',dir);document.documentElement.classList.add('vt-page');try{const vt=document.startViewTransition(swap);vt.finished.finally(()=>document.documentElement.classList.remove('vt-page'))}catch(e){document.documentElement.classList.remove('vt-page');swap()}}
 else swap()}
function shiftWeek(n){R.sel=addDays(R.sel,7*n);render()}
function shiftMonth(n){let y=R.stY,m=R.stM+n;if(m>12){m=1;y++}if(m<1){m=12;y--}R.stY=y;R.stM=m;render()}
function backup(){const blob=new Blob([JSON.stringify(D)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='habits-backup-'+todayIso()+'.json';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500);toast('بکاپ ذخیره شد')}
function restore(file){const r=new FileReader();r.onload=()=>{try{const o=JSON.parse(r.result);if(!o||!Array.isArray(o.habits))throw 0;norm(o);D=o;save();render();toast('بازیابی شد: '+o.habits.length+' عادت')}catch(e){toast('فایل بکاپ معتبر نیست')}};r.readAsText(file)}

let lpT=null,lp=false;
document.addEventListener('pointerdown',e=>{const r=e.target.closest('[data-row]');if(!r||e.target.closest('[data-more]'))return;lp=false;clearTimeout(lpT);lpT=setTimeout(()=>{lp=true;vib();logSheet(r.dataset.row)},480)});
['pointerup','pointercancel','pointerleave','pointermove'].forEach(ev=>document.addEventListener(ev,e=>{if(ev==='pointermove'&&Math.abs(e.movementX)+Math.abs(e.movementY)<3)return;clearTimeout(lpT)}));

let dg=null;
function snapV(h,v,v0){const mx=Math.max(h.tg,v0);v=Math.max(0,Math.min(mx,v));if(h.ty==='cnt')return Math.round(v);if(h.ty==='min'){const st=h.tg>=60?5:1;return Math.min(mx,Math.round(v/st)*st)}const st=niceStep(h.tg);return Math.min(mx,Math.round(v/st)*st)}
function paintRow(el,h,v){const p=pv(h,v);el.querySelector('.fill').style.width=(rowFill(h,v)*100).toFixed(1)+'%';el.querySelectorAll('.rv').forEach(x=>{x.innerHTML=(p>=1?uiIcon('check'):'')+valText(h,v)});el.classList.toggle('done',p>=1)}
document.addEventListener('pointerdown',e=>{const r=e.target.closest('[data-row]');if(!r||e.target.closest('[data-more]'))return;const hh=H(r.dataset.row);if(!hh||hh.ty==='chk'||hh.ty==='bad')return;dg={el:r,id:r.dataset.row,x:e.clientX,y:e.clientY,w:r.getBoundingClientRect().width,v0:val(r.dataset.row,R.sel),on:false,v:null,pid:e.pointerId}});
document.addEventListener('pointermove',e=>{if(!dg)return;const dx=e.clientX-dg.x,dy=e.clientY-dg.y;
 if(!dg.on){if(Math.abs(dx)>10&&Math.abs(dx)>Math.abs(dy)*1.3){dg.on=true;clearTimeout(lpT);lp=false;R.dragged=true;dg.el.classList.add('dg');try{dg.el.setPointerCapture(dg.pid)}catch(x){}}else return}
 const h=H(dg.id);if(!h)return;const nv=snapV(h,dg.v0+(-dx/dg.w)*h.tg,dg.v0);if(nv!==dg.v){dg.v=nv;paintRow(dg.el,h,nv);if(navigator.vibrate&&D.set.vib&&(h.ty==='cnt'||Math.abs(nv-dg.v0)%(h.tg/4)<1e-9))try{navigator.vibrate(5)}catch(x){}}});
['pointerup','pointercancel'].forEach(ev=>document.addEventListener(ev,()=>{if(!dg)return;const d=dg;dg=null;if(!d.on)return;setTimeout(()=>{R.dragged=false},60);const h=H(d.id);if(!h)return;const nv=d.v==null?d.v0:d.v;setVal(h.id,R.sel,nv);vib();render();if(d.v0<h.tg&&nv>=h.tg)cheer(h);checkAllDone()}));
document.addEventListener('click',e=>{
 const t=e.target;let el;
 if(R.dragged){R.dragged=false;e.preventDefault();return}
 if(t.id==='bg'||t.closest('.grab')){closeSheet();return}
 if(t.closest('#fab')){openForm(null);return}
 if(t.closest('[data-smundo]')){smUndo();return}
 if(el=t.closest('[data-smadd]')){smAdd(el.dataset.smadd);return}
 if(el=t.closest('[data-smsos]')){sosSheet(el.dataset.smsos);return}
 if(el=t.closest('[data-smslip]')){smSlip(el.dataset.smslip);return}
 if(el=t.closest('[data-smswitch]')){smSwitch(el.dataset.smswitch);return}
 if(el=t.closest('[data-smbeat]')){smBeat(el.dataset.smbeat);return}
 if(t.closest('[data-smbr]')){if(R.br){R.br.t0=Date.now();const c=$('#brc');if(c)c.dataset.ph=''}brTick();return}
 if(el=t.closest('[data-smi]')){if(!R.br)return;const i=+el.dataset.smi;R.br.i=R.br.i===i?0:i;document.querySelectorAll('[data-smi]').forEach(b=>{const on=+b.dataset.smi===R.br.i;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});vib();return}
 if(el=t.closest('[data-smg]')){if(!R.br)return;const g=el.dataset.smg,on=!R.br.g.includes(g);R.br.g=on?R.br.g.concat(g):R.br.g.filter(x=>x!==g);el.classList.toggle('on',on);el.setAttribute('aria-pressed',on);vib();return}
 if(t.closest('[data-tpl]')){sync();F.ty='bad';F.sm=F.sm||smFormNew();F.sm.on=true;if(!F.n.trim())F.n='سیگار';F.e='🚬';F.c='#475569';formSheet();return}
 if(t.closest('[data-fsm]')){sync();if(!F.sm)F.sm=smFormNew();else F.sm.on=!F.sm.on;if(F.sm.on&&!F.id){if(!F.n.trim())F.n='سیگار';F.e='🚬'}const y=$('#sheet').scrollTop;formSheet();$('#sheet').scrollTop=y;return}
 if(el=t.closest('[data-fsmm]')){sync();F.sm.m=el.dataset.fsmm;const y=$('#sheet').scrollTop;formSheet();$('#sheet').scrollTop=y;return}
 if(t.closest('[data-fsmst]')){sync();F.sm.stOn=!F.sm.stOn;const y=$('#sheet').scrollTop;formSheet();$('#sheet').scrollTop=y;return}
 if(el=t.closest('[data-nav]')){go(el.dataset.nav);return}
 if(el=t.closest('[data-more]')){logSheet(el.dataset.more);return}
 if(el=t.closest('[data-row]')){if(lp){lp=false;return}const h=H(el.dataset.row);if(!h)return;if(h.ty==='cnt')bump(h.id,1);else logSheet(h.id);return}
 if(el=t.closest('[data-d]')){R.sel=el.dataset.d;render();return}
 if(t.closest('[data-today]')){R.sel=todayIso();render();return}
 if(t.closest('[data-flt]')){R.flt={all:'todo',todo:'done',done:'all'}[R.flt];render();return}
 if(el=t.closest('[data-wk]')){shiftWeek(+el.dataset.wk);return}
 if(t.closest('[data-add]')){openForm(null);return}
 if(el=t.closest('[data-go]')){R.sel=el.dataset.go;R.tab='home';window.scrollTo(0,0);render();pageIn(-1);return}
 if(el=t.closest('[data-sf]')){R.stF=el.dataset.sf||null;render();return}
 if(el=t.closest('[data-mn]')){shiftMonth(+el.dataset.mn);return}
 if(el=t.closest('[data-mv]')){const p=el.dataset.mv.split(':'),i=D.habits.findIndex(h=>h.id===p[0]),j=i+ +p[1];if(i>-1&&j>=0&&j<D.habits.length){const x=D.habits[i];D.habits[i]=D.habits[j];D.habits[j]=x;save();render()}return}
 if(el=t.closest('[data-edit]')){openForm(el.dataset.edit);return}
 if(el=t.closest('[data-nn]')){nFlush();const nd=addDays(R.sel,+el.dataset.nn);if(nd>todayIso())return;R.sel=nd;render();return}
 if(el=t.closest('[data-nd]')){nFlush();R.sel=el.dataset.nd;render();if(R.tab==='notes')window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});return}
 if(el=t.closest('[data-mood]')){const d=R.sel,x=$('#ntx'),keep=x?x.value:null;if(keep!==null){clearTimeout(R.nt);nSave(d,keep)}const n=D.notes[d]||{t:keep||'',m:0},m=+el.dataset.mood;n.m=n.m===m?0:m;if(n.t||n.m)D.notes[d]=n;else delete D.notes[d];save();checkBadges();vib();R.keepScroll=1;render();R.keepScroll=0;return}
 if(el=t.closest('[data-np]')){const x=$('#ntx');if(!x)return;const p=NPROMPTS[+el.dataset.np];const v=x.value.replace(/\s+$/,'');x.value=(v?v+'\n\n':'')+p+' ';x.dataset.dirty='1';nGrow(x);x.focus();x.setSelectionRange(x.value.length,x.value.length);x.dispatchEvent(new Event('input',{bubbles:true}));return}
 if(t.closest('[data-ntoday]')){nFlush();R.sel=todayIso();render();window.scrollTo({top:0,behavior:'smooth'});return}
 if(el=t.closest('[data-ntag]')){const g=el.dataset.ntag;R.ntag=R.ntag===g?'':g;R.nlim=15;const B=$('#ntb'),L=$('#nlist');if(B)B.innerHTML=nTagBar();if(L)L.innerHTML=nList();vib();return}
 if(t.closest('[data-nshare]')){nFlush();const n=D.notes[R.sel]||{};const txt=WD[wd(R.sel)]+' '+jl(R.sel)+(n.m?' · حال: '+MOOD_LABELS[n.m-1]:'')+'\n\n'+(n.t||'');if(navigator.share){navigator.share({text:txt}).catch(()=>{})}else if(navigator.clipboard){navigator.clipboard.writeText(txt).then(()=>toast('یادداشت کپی شد'))}return}
 if(t.closest('[data-nmore]')){R.nlim=(R.nlim||15)+15;const L=$('#nlist');if(L)L.innerHTML=nList();return}
 if(t.closest('[data-ndel]')){const d=R.sel;askSheet('پاک کردن یادداشت','یادداشت و حالِ '+WD[wd(d)]+' '+jl(d)+' پاک می‌شود.','پاک کن',()=>{const old=D.notes[d];delete D.notes[d];save();closeSheet();const x=$('#ntx');if(x){x.value='';delete x.dataset.dirty}render();toast('یادداشت پاک شد')});return}
 if(t.closest('[data-vib]')){D.set.vib=!D.set.vib;save();if(D.set.vib)vib();render();return}
 if(t.closest('[data-bk]')){backup();return}
 if(t.closest('[data-rs]')){$('#rsf').click();return}
 if(t.closest('[data-wipe]')){askSheet('پاک کردن همه‌ی داده‌ها','همه‌ی عادت‌ها، سوابق، چالش‌ها، نشان‌ها و یادداشت‌ها پاک می‌شود. این کار برگشت‌پذیر نیست؛ اگر لازم داری، اول بکاپ بگیر.','بله، همه را پاک کن',()=>{D=norm({v:1,habits:[],logs:{},notes:{},set:D.set,timer:null});save();closeSheet();R.sel=todayIso();R.tab='set';render();toast('همه‌چیز پاک شد')});return}
 if(t.closest('[data-askok]')){const f=askFn;askFn=null;if(f)f();return}
 if(t.closest('[data-askno]')){askFn=null;closeSheet();return}
 if(t.closest('[data-fz]')){toggleFreeze();return}
 if(el=t.closest('[data-th]')){D.set.theme=el.dataset.th;save();applyTheme();render();return}
 if(t.closest('[data-notif]')){toggleNotif();return}
 if(t.closest('[data-oq]')){D.set.oq=D.set.oq===false;save();render();if(D.set.oq)openQuote();return}
 if(t.closest('[data-nudge]')){D.set.nudge=!D.set.nudge;save();render();return}
 if(el=t.closest('[data-focus]')){showFocus(el.dataset.focus);return}
 if(t.closest('[data-fclose]')){closeFocus();return}
 if(t.closest('[data-fstop]')){stopTimer();return}
 if(t.closest('#cheer')){hideCheer();return}
 if(t.closest('[data-celx]')||t.id==='cel'){$('#cel').classList.remove('on');return}
 if(t.closest('[data-frc]')){sync();F.rm='';formSheet();return}
 if(t.closest('[data-bdall]')){badgesSheet();return}
 if(t.closest('[data-rep]')){reportSheet(R.stY,R.stM);return}
 if(t.closest('[data-rimg]')){drawReport(R.stY,R.stM);return}
 if(el=t.closest('[data-yn]')){R.hy+=+el.dataset.yn;render();return}
 if(el=t.closest('[data-md]')){D.set.mode=el.dataset.md;save();applyTheme();render();return}
 if(el=t.closest('[data-ic]')){D.set.ico=el.dataset.ic;save();applyTheme();render();return}
 if(t.closest('[data-snd]')){D.set.snd=!D.set.snd;save();if(D.set.snd)chime(false);render();return}
 if(t.closest('[data-csv]')){exportCsv();return}
 if(t.closest('[data-csvin]')){$('#csvf').click();return}
 if(t.closest('[data-nsn]')){R.nsi=((R.nsi||0)+1)%(R.nsc||1);render();const b=document.querySelector('[data-nsn]');if(b)try{b.focus({preventScroll:true})}catch(e){}return}
 if(t.closest('[data-cu0]')){catchSheet();return}
 if(el=t.closest('[data-cu]')){const p=el.dataset.cu.split('|'),h=H(p[0]);if(h){fillDone(h,p[1]);vib();render();catchSheet()}return}
 if(el=t.closest('[data-stp]')){const h=H(R.sheet.id),i=+el.dataset.stp;let ck=subOf(h.id,R.sel).slice();const b4=ck.length>=h.tg;ck=ck.includes(i)?ck.filter(x=>x!==i):ck.concat(i);if(!D.sub[R.sel])D.sub[R.sel]={};D.sub[R.sel][h.id]=ck;setVal(h.id,R.sel,ck.length);vib();render();refreshLog();if(!b4&&ck.length>=h.tg)cheer(h);checkAllDone();return}
 if(t.closest('[data-chnew]')){openChal(null);return}
 if(el=t.closest('[data-chal]')){openChal(el.dataset.chal);return}
 if(el=t.closest('[data-ct]')){syncC();C.t=+el.dataset.ct;chalSheet();return}
 if(t.closest('[data-chsave]')){saveChal();return}
 if(t.closest('[data-chdel]')){const cid=C.id;askSheet('حذف چالش','این چالش حذف می‌شود. عادت و سوابقش سر جایشان می‌مانند.','حذف',()=>{D.chal=D.chal.filter(x=>x.id!==cid);save();closeSheet();render();toast('چالش حذف شد')});return}
 if(el=t.closest('[data-rvopen]')){reviewSheet(el.dataset.rvopen||weekStart(todayIso()));return}
 if(el=t.closest('[data-rvx]')){D.rvx[el.dataset.rvx]=1;save();render();toast('مرور این هفته پنهان شد');return}
 if(t.closest('[data-rvsave]')){saveReview();return}
 if(t.closest('[data-rvshare]')){shareReview(R.sheet&&R.sheet.ws);return}
 if(el=t.closest('[data-share]')){shareHabit(el.dataset.share);return}
 if(t.closest('[data-shgo]')){shareGo();return}
 if(t.closest('[data-shdl]')){const s=R.share;if(s){dlFile(s.name,s.b,'image/png');toast('تصویر ذخیره شد')}return}
 /* log sheet */
 if(el=t.closest('[data-dl]')){const h=H(R.sheet.id),b4=val(h.id,R.sel);setVal(h.id,R.sel,b4+ +el.dataset.dl);vib();render();refreshLog();if(b4<h.tg&&val(h.id,R.sel)>=h.tg)cheer(h);checkAllDone();return}
 if(t.closest('[data-cadd]')||t.closest('[data-cset]')){const h=H(R.sheet.id);let v=num($('#cv').value);if(!isFinite(v)||v<0){toast('یک عدد معتبر وارد کن');return}const set=!!t.closest('[data-cset]'),b4=val(h.id,R.sel);setVal(h.id,R.sel,set?v:b4+v);vib();render();refreshLog();if(b4<h.tg&&val(h.id,R.sel)>=h.tg)cheer(h);checkAllDone();return}
 if(el=t.closest('[data-zero]')){setVal(el.dataset.zero,R.sel,0);if(D.sub[R.sel])delete D.sub[R.sel][el.dataset.zero];render();refreshLog();return}
 if(el=t.closest('[data-tstart]')){D.timer={id:el.dataset.tstart,start:Date.now()};save();vib();render();refreshLog();toast('تایمر شروع شد');return}
 if(t.closest('[data-tstop]')){stopTimer();return}
 /* form */
 if(el=t.closest('[data-fe]')){sync();F.e=el.dataset.fe;formSheet();return}
 if(el=t.closest('[data-fc]')){sync();F.c=el.dataset.fc;formSheet();return}
 if(el=t.closest('[data-ft]')){sync();F.ty=el.dataset.ft;formSheet();return}
 if(el=t.closest('[data-fd]')){sync();const i=+el.dataset.fd;F.days=F.days.includes(i)?F.days.filter(x=>x!==i):F.days.concat(i);formSheet();return}
 if(t.closest('[data-fsave]')){saveForm();return}
 if(t.closest('[data-fdel]')){const id=F.id,hn=(H(id)||{}).n||'';askSheet('حذف عادت','عادت «'+esc(hn)+'» و همه‌ی سوابقش حذف می‌شود.','حذف',()=>{D.habits=D.habits.filter(h=>h.id!==id);Object.keys(D.logs).forEach(d=>{delete D.logs[d][id];if(!Object.keys(D.logs[d]).length)delete D.logs[d]});if(D.timer&&D.timer.id===id)D.timer=null;save();closeSheet();render();toast('عادت حذف شد')});return}
});
document.addEventListener('input',e=>{
 if(e.target.id==='fe'){const g=firstG(e.target.value);if(g&&F){F.e=g;const hd=document.querySelector('.sh .e');if(hd)hd.innerHTML=hi(g);const p=document.querySelector('.fem-p');if(p)p.textContent=g;document.querySelectorAll('[data-fe]').forEach(b=>{b.classList.remove('on');b.setAttribute('aria-pressed','false')})}}
 if(e.target.id==='fsq'){const hh=$('#fsqh');if(hh)hh.textContent=smQHint(e.target.value)}
 if(e.target.id==='fcc'&&F){sync();F.c=e.target.value;const w=document.querySelector('.fccw');if(w)w.style.setProperty('--c',F.c)}
 if(e.target.id==='ntx'){clearTimeout(R.nt);const x=e.target,v=x.value,d=R.sel;nGrow(x);nStatus(v,'saving');R.nt=setTimeout(()=>{R.nt=0;nSave(d,v);nStatus(v,(v.trim()||(D.notes[d]||{}).m)?'ok':'')},450)}
 if(e.target.id==='nsq'){R.nq=e.target.value;R.nlim=15;const L=$('#nlist');if(L)L.innerHTML=nList()}
});
document.addEventListener('change',e=>{
 if(e.target.id==='fcc'&&F){sync();F.c=e.target.value;formSheet();return}
 if(e.target.id==='csvf'&&e.target.files[0]){importCsv(e.target.files[0]);e.target.value=''}
 if(e.target.id==='nt'&&e.target.value){D.set.nudgeT=e.target.value;save();toast('ساعت یادآور شبانه ذخیره شد')}
 if(e.target.id==='rsf'&&e.target.files[0]){restore(e.target.files[0]);e.target.value=''}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if($('#cel').classList.contains('on'))$('#cel').classList.remove('on');else if($('#bg').classList.contains('on'))closeSheet();else if(R.focus){closeFocus();render()}}if(e.key==='Enter'&&e.target.id==='cv'){e.preventDefault();const b=document.querySelector('[data-cadd]');if(b)b.click()}});
/* week swipe */
let sx=null;
document.addEventListener('touchstart',e=>{sx=e.target.closest('#strip')?e.touches[0].clientX:null},{passive:true});
document.addEventListener('touchend',e=>{if(sx===null)return;const dx=e.changedTouches[0].clientX-sx;sx=null;if(Math.abs(dx)>60)shiftWeek(dx>0?1:-1)},{passive:true});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!R.sheet)render()});
document.addEventListener('input',e=>{const t=e.target;if(t&&t.id&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'))t.dataset.dirty='1'},true);

/* ---------- themes ---------- */
const THEMES={gold:{n:'کهربایی',y:'#D97706',yr:'217,119,6',t:'#059669',tr:'5,150,105'},tiffany:{n:'جنگلی',y:'#0F766E',yr:'15,118,110',t:'#D97706',tr:'217,119,6'},sky:{n:'لاجوردی',y:'#1D4ED8',yr:'29,78,216',t:'#0F766E',tr:'15,118,110'},bee:{n:'زنبور',y:'#F2C94C',yr:'242,201,76',t:'#0F766E',tr:'15,118,110',tDark:'#81D8D0',tDarkRgb:'129,216,208',tiffany:'#81D8D0',tiffanyRgb:'129,216,208'}};
function applyTheme(){const key=THEMES[D.set.theme]?D.set.theme:'gold',th=THEMES[key];let m=D.set.mode||'light';if(m==='auto')m=(window.matchMedia&&matchMedia('(prefers-color-scheme: light)').matches)?'light':'dark';const accent=key==='bee'&&m==='dark'?th.tDark:th.t,accentRgb=key==='bee'&&m==='dark'?th.tDarkRgb:th.tr;document.documentElement.dataset.palette=key;document.documentElement.dataset.mode=m;document.documentElement.dataset.ico=D.set.ico==='line'?'line':'normal';const r=document.documentElement.style;r.setProperty('--y',th.y);r.setProperty('--yr',th.yr);r.setProperty('--t',accent);r.setProperty('--tr',accentRgb);r.setProperty('--bee-tiffany',th.tiffany||'#81D8D0');r.setProperty('--bee-tiffany-rgb',th.tiffanyRgb||'129,216,208');r.setProperty('--color-primary',th.y);r.setProperty('--color-on-primary',contrastInk(th.y));r.setProperty('--color-accent',accent);r.setProperty('--color-on-accent',contrastInk(accent));r.setProperty('--color-ring',th.y);const tc=document.getElementById('tcm');if(tc){const bg=getComputedStyle(document.documentElement).getPropertyValue('--bg').trim();tc.content=bg&&bg.charAt(0)==='#'?bg:(m==='light'?(key==='bee'?'#F1F3F3':'#FFFBEB'):(key==='bee'?'#121719':'#101712'))}}
/* ---------- freeze ---------- */
function fzRemain(d){const j=jp(d);let c=0;Object.keys(D.frozen).forEach(k=>{const x=jp(k);if(x[0]===j[0]&&x[1]===j[1])c++});return Math.max(0,2-c)}
function toggleFreeze(){const d=R.sel;if(D.frozen[d]){delete D.frozen[d];save();render();toast('فریز لغو شد');return}
 if(d>todayIso())return;if(!fzRemain(d)){toast('در این ماه هر دو فریزت را مصرف کرده‌ای');return}
 D.frozen[d]=1;save();vib();render();checkBadges();toast('روز فریز شد؛ رکوردت حفظ شد')}
/* ---------- badges ---------- */
const BADGES=[
{id:'first',e:'🌱',n:'اولین قدم',d:'تکمیل اولین عادت',f:c=>c.comp>=1},
{id:'day1',e:'✨',n:'روز بی‌نقص',d:'یک روز کامل',f:c=>c.days>=1},
{id:'s3',e:'🔥',n:'سه‌روزه',d:'3 روز کامل پیاپی',f:c=>c.best>=3},
{id:'s7',e:'🏅',n:'هفته‌ی طلایی',d:'7 روز کامل پیاپی',f:c=>c.best>=7},
{id:'s14',e:'💎',n:'دو هفته پایدار',d:'14 روز پیاپی',f:c=>c.best>=14},
{id:'s30',e:'👑',n:'ماه آهنین',d:'30 روز پیاپی',f:c=>c.best>=30},
{id:'c50',e:'🎯',n:'پنجاه‌تایی',d:'50 تکمیل عادت',f:c=>c.comp>=50},
{id:'c200',e:'🚀',n:'دویست‌تایی',d:'200 تکمیل عادت',f:c=>c.comp>=200},
{id:'d10',e:'🏆',n:'ده روز کامل',d:'10 روز بی‌نقص',f:c=>c.days>=10},
{id:'h5',e:'⚡',n:'پرانرژی',d:'5 عادت فعال',f:c=>c.hab>=5},
{id:'n7',e:'📝',n:'یادداشت‌نویس',d:'7 یادداشت',f:c=>c.notes>=7},
{id:'tm',e:'🎧',n:'متمرکز',d:'60 دقیقه تایمر',f:c=>c.tm>=60},
{id:'fz',e:'❄️',n:'هوشمند',d:'استفاده از فریز',f:c=>c.fz>=1},
{id:'chal',e:'🥇',n:'قهرمان چالش',d:'پایان یک چالش',f:c=>c.chal>=1}];
function bctx(){const sk=streaks(null);let comp=0;Object.keys(D.logs).forEach(d=>Object.keys(D.logs[d]).forEach(id=>{const h=H(id);if(h&&h.ty!=='bad'&&D.logs[d][id]>=h.tg)comp++}));return{best:sk.best,days:sk.total,comp:comp,hab:D.habits.length,notes:Object.keys(D.notes).length,tm:D.stats.timerMin||0,fz:Object.keys(D.frozen).length,chal:D.chal.filter(x=>x.done).length}}
function checkBadges(silent){if(R.noChk)return;D.chal.forEach(ch=>{if(!ch.done&&chalCount(ch)>=ch.t){ch.done=todayIso();if(!silent)setTimeout(()=>celebrate('چالش «'+ch.n+'» تمام شد!'),900)}});const c=bctx();let n=0;BADGES.forEach(b=>{if(!D.badges[b.id]&&b.f(c)){D.badges[b.id]=todayIso();n++;if(!silent)setTimeout(()=>toast('نشان جدید: '+b.n),1700)}});const xp=c.comp*10+c.days*30+Math.floor(c.tm/10)+Object.keys(D.badges).length*50+D.chal.filter(x=>x.done).length*100,lv=Math.floor(Math.sqrt(xp/50))+1;D.stats.xp=xp;if(lv>(D.stats.lv||1)&&!silent)setTimeout(()=>{toast('سطح '+lv+' شد!');chime(true)},2600);D.stats.lv=lv;save()}
const BGOAL={first:['comp',1],day1:['days',1],s3:['best',3],s7:['best',7],s14:['best',14],s30:['best',30],c50:['comp',50],c200:['comp',200],d10:['days',10],h5:['hab',5],n7:['notes',7],tm:['tm',60],fz:['fz',1],chal:['chal',1]};
function nextBadge(){const c=bctx();let best=null;BADGES.forEach(b=>{if(D.badges[b.id])return;const g=BGOAL[b.id];if(!g)return;const n=Math.min(g[1],c[g[0]]||0),p=n/g[1];if(!best||p>best.p||(p===best.p&&g[1]<best.t))best={b:b,n:n,t:g[1],p:p}});return best}
function bdgTile(b){return '<div class="'+(D.badges[b.id]?'on':'')+'"><span>'+hi(b.e)+'</span><b>'+b.n+'</b><small>'+b.d+'</small></div>'}
function bdgCard(){const got=BADGES.filter(b=>D.badges[b.id]),nx=nextBadge();
 return '<div class="card"><h3 class="hrow">نشان‌ها <button class="lnk2" data-bdall="1">همه‌ی نشان‌ها <span class="num">('+got.length+' از '+BADGES.length+')</span>'+uiIcon('chev-l')+'</button></h3>'
 +(got.length?'<div class="bdg">'+got.map(bdgTile).join('')+'</div>':'<p class="fhint">هنوز نشانی نگرفته‌ای؛ اولین نشان نزدیک است.</p>')
 +(nx?'<div class="bnx"><span class="bnx-i">'+hi(nx.b.e)+'</span><div class="m"><div><b>نشان بعدی: '+nx.b.n+'</b><span class="num">'+nf(nx.n)+' از '+nf(nx.t)+'</span></div><small>'+nx.b.d+'</small><div class="bar"><i style="width:'+(nx.p*100).toFixed(1)+'%"></i></div></div></div>':'')+'</div>'}
function badgesSheet(){R.sheet={t:'bdg'};const n=BADGES.filter(b=>D.badges[b.id]).length;openSheet('<div class="sh"><span class="e">'+uiIcon('medal')+'</span><div><b>همه‌ی نشان‌ها</b><span class="num">'+n+' از '+BADGES.length+' به دست آمده</span></div></div><div class="bdg">'+BADGES.map(bdgTile).join('')+'</div>')}
/* ---------- celebration ---------- */
const QUOTES=['هر روز یک قدم کوچک؛ در آخر یک مسیر بزرگ.','امروز را بردی. فردا هم همین‌طور ادامه بده.','ثبات از استعداد قوی‌تر است.','کارِ امروزت، جایزه‌ی فردای توست.','عادت‌های خوب آرام‌آرام زندگی را عوض می‌کنند.','یک روز کامل دیگر و رکوردت بالاتر می‌رود.','به خودت افتخار کن؛ همه‌ی کارهای امروز انجام شد.','امروز همه‌ی کارها را انجام دادی؛ این یعنی تعهد واقعی.','یک روز کامل دیگر به نام تو ثبت شد.','وقتی همه‌ی عادت‌ها تیک می‌خورند، آرامش خاصی می‌آید؛ از آن لذت ببر.','امشب با خیال راحت بخواب؛ امروز را درست زندگی کردی.','این همان ثباتی است که زندگی را تغییر می‌دهد.','همه‌ی عادت‌هایت انجام شد؛ تو واقعاً قهرمانی.','هیچ بهانه‌ای امروز برنده نشد.','امروز را کامل بستی؛ فردا از همین‌جا شروع می‌کنی.','روزی که با همه‌ی کارها تمام می‌شود، ارزش یادآوری دارد.','این کارنامه‌ی امروز توست: کامل.','امروز نشان دادی که حرف و عملت یکی است.','زنجیره‌ات محکم‌تر شد؛ نگذار پاره شود.','وقتش است کمی به خودت پاداش بدهی.','همه‌ی کارها تمام شد؛ حالا استراحت حق توست.','تو از کسانی هستی که قولشان را نگه می‌دارند.','امروز یک روز عالی بود و تو ساختیش.','هر روز کامل، یک آجر محکم برای ساختمان آینده است.','نظمِ امروز، آزادیِ فرداست؛ آفرین!','به این حس خوب عادت کن؛ شایسته‌اش هستی.','کسی که تا آخر می‌رود، همین است.','همه‌ی مراحل را رفتی؛ خط پایان امروز مال توست.','سخت بود؟ شاید. ولی تمامش کردی.','روز کامل امروز پیامی است برای فردا: «من آماده‌ام».','چنین روزهایی تو را می‌سازند.','صد در صد! این اتفاق ساده‌ای نیست.','هر ستاره‌ی امروز را خودت به دست آوردی.','آدم‌های بزرگ روزهای کامل می‌سازند؛ مثل همین امروز.','چه روز درخشانی! یک نفس عمیق بکش و لذت ببر.','امروز بیش از آنچه فکر می‌کنی پیشرفت کردی.','تو الگوی خودِ فردایت هستی.','انضباط یعنی این: انجام دادن، حتی وقتی نمی‌خواهی.','هر روز کامل، پیوندی محکم‌تر با نسخه‌ی بهتر خودت.','هیچ تیکی جا نماند؛ به‌به!','با این روند، سال دیگر جای دیگری هستی.','امروز بی‌نقص بودی؛ و همین کافی است.','افتخار کن؛ از عهده‌ی همه‌ی کارها برآمدی.','روزت را برنده تمام کردی.','عادت‌هایت را می‌سازی و آن‌ها تو را می‌سازند.','یک روز دیگر، یک پله بالاتر.','همین روزهای کامل، یک زندگی کامل می‌سازند.','امروز به قولت وفادار ماندی؛ فردا هم می‌شود.','آرام و محکم، تمام شد.','هر وقت خسته شدی، یادت بیاید که امروز همه را انجام دادی.','نتیجه‌ی ثبات، روزهای کاملی مثل امروز است.','این انرژی را به فردا ببر.','هرچه کاشتی، دارد ریشه می‌دواند.','روز خوبی بود؛ خودت را تحسین کن!','امروز یک نفر به هدفش وفادار ماند؛ و آن تو بودی.','قشنگ بود! امشب حق داری سرحال باشی.','چرخه‌ی خوب ادامه دارد؛ فردا هم می‌توانی.','مثل ساعت دقیق عمل می‌کنی.','این روز کامل را به یاد بسپار و تکرارش کن.','امروز را بردی، و این برد مال خودت است.'];
function checkAllDone(){const T=todayIso();if(R.sel!==T||D.cel[T])return;const a=D.habits.filter(h=>active(h,T));if(!a.length||!a.every(h=>prog(h,T)>=1))return;D.cel[T]=1;save();setTimeout(celebrate,450)}
function celebrate(title){hideCheer();$('#celh').textContent=title||'همه‌ی عادت‌های امروز کامل شد!';chime(true);$('#celq').textContent=QUOTES[Math.floor(Math.random()*QUOTES.length)];$('#cel').classList.add('on');try{$('#cel [data-celx]').focus({preventScroll:true})}catch(e){}const cols=D.set.theme==='bee'?['#242a2d','#899395','#F2C94C','#81D8D0','#edf2f2']:['#ffd23f','#1fd1c1','#7ee8d2','#5bc0ff','#edeff3','#ffb547'];let h='';for(let i=0;i<70;i++)h+='<i style="left:'+(Math.random()*100)+'%;background:'+cols[i%cols.length]+';--dx:'+Math.round(Math.random()*160-80)+'px;--r:'+Math.round(Math.random()*720-360)+'deg;animation-delay:'+(Math.random()*.5).toFixed(2)+'s;animation-duration:'+(1.8+Math.random()*1.4).toFixed(2)+'s"></i>';$('#conf').innerHTML=h;setTimeout(()=>{$('#conf').innerHTML=''},4200);vib();checkBadges()}
/* ---------- reminders ---------- */
function hm(d){return pad(d.getHours())+':'+pad(d.getMinutes())}
function notify(t,b){toast(t+' — '+b);if(D.set.notif&&window.Notification&&Notification.permission==='granted'){try{new Notification(t,{body:b,tag:t+b})}catch(e){}}}
function toggleNotif(){if(D.set.notif){D.set.notif=false;save();render();return}
 if(!window.Notification){toast('این مرورگر از اعلان پشتیبانی نمی‌کند');return}
 try{Notification.requestPermission().then(p=>{if(p==='granted'){D.set.notif=true;save();render();toast('اعلان‌ها فعال شد')}else toast('اجازه‌ی اعلان داده نشد')}).catch(()=>toast('اعلان در این حالت در دسترس نیست'))}catch(e){toast('اعلان در این حالت در دسترس نیست')}}
const fired={};
function tick(){const now=new Date(),T=iso(now),t=hm(now);
 D.habits.forEach(h=>{if(h.rm&&h.rm===t&&active(h,T)&&prog(h,T)<1&&!D.frozen[T]){const k=h.id+T+t;if(!fired[k]){fired[k]=1;notify(h.n,'وقتش رسیده!')}}});
 if(D.set.nudge&&t>=D.set.nudgeT&&!fired['n'+T]){fired['n'+T]=1;if(!D.frozen[T]){const a=D.habits.filter(h=>active(h,T)&&prog(h,T)<1);if(a.length)notify('یادآور شبانه','هنوز '+a.length+' عادت امروز مانده')}}}
setInterval(tick,20000);
/* ---------- focus mode ---------- */
let wl=null;
function showFocus(id){const h=H(id);if(!h)return;if(D.timer&&D.timer.id!==id){toast('تایمر یک عادت دیگر در حال اجراست');return}
 if(!D.timer){D.timer={id:id,start:Date.now()};save()}
 R.focus=id;closeSheet();render();
 $('#foc').innerHTML='<span class="fe" aria-hidden="true">'+hi(h.e)+'</span><b class="fn">'+esc(h.n)+'</b><span class="rg fr" id="fring"><span id="fsv" aria-hidden="true"></span><b class="num" id="fcl" dir="ltr" role="timer" aria-label="زمان سپری‌شده"></b></span><p class="num fh" id="fh"></p><div class="two" style="width:100%;max-width:340px"><button class="btn t blk" data-fstop="1">'+uiIcon('stop')+'پایان و ثبت</button><button class="btn g blk" data-fclose="1">کوچک کردن</button></div>';
 $('#foc').classList.add('on');setInert(true);updFocus();try{const b=$('#foc [data-fstop]');if(b)b.focus({preventScroll:true})}catch(e){}
 try{if(navigator.wakeLock)navigator.wakeLock.request('screen').then(l=>{wl=l}).catch(()=>{})}catch(e){}}
function updFocus(){const h=H(R.focus);if(!h||!D.timer||!$('#fcl'))return;const ms=Date.now()-D.timer.start,T=iso(new Date(D.timer.start)),done=val(h.id,T)+ms/60000,p=Math.min(1,done/h.tg);
 $('#fcl').textContent=clock(ms);$('#fsv').innerHTML=ring(p,16);$('#fring').classList.toggle('full',p>=1);
 $('#fh').textContent=p>=1?'به هدف رسیدی! می‌توانی ادامه بدهی یا پایان بزنی':'تا رسیدن به هدف: '+fmin(Math.max(0,h.tg-done))}
function closeFocus(){R.focus=null;$('#foc').classList.remove('on');$('#foc').innerHTML='';if(!$('#bg').classList.contains('on'))setInert(false);try{if(wl){wl.release();wl=null}}catch(e){}}

/* ---------- sound ---------- */
let ac=null;
function chime(big){if(!D.set.snd)return;try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();const t0=ac.currentTime;(big?[523,659,784,1047]:[660,880]).forEach((f,i)=>{const o=ac.createOscillator(),g=ac.createGain(),t=t0+i*.11;o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(.15,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+.35);o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+.4)})}catch(e){}}
const MOTIV=['آفرین! یک قدم دیگر به هدفت نزدیک\u200cتر شدی.','عالی بود! همین ثبات است که تو را می\u200cسازد.','کارت درست بود؛ همین\u200cطور ادامه بده.','تمام شد! حق داری به خودت افتخار کنی.','هر روز یک قدم کوچک، آخرش یک تغییر بزرگ.','تو می\u200cتوانی، و داری ثابتش می\u200cکنی.','دمت گرم! امروز هم سنگ\u200cتمام گذاشتی.','یک پیروزی دیگر در کارنامه\u200cات ثبت شد.','استمرار از استعداد قوی\u200cتر است؛ ادامه بده.','همین حالا یک عادت خوب را محکم\u200cتر کردی.','«{n}» امروز مال توست!','بدون بهانه و بدون وقفه؛ این یعنی قهرمان.','کار را انجام دادی؛ حالا حس خوبش را بچش.','پیشرفت یعنی همین کارهای ساده که هر روز تکرار می\u200cشوند.','خودِ فردایت از تو ممنون است.','امروز هم به قولی که به خودت دادی عمل کردی.','این همان کاری است که آدم\u200cهای موفق هر روز می\u200cکنند.','کوچک شروع کردی، بزرگ ادامه می\u200cدهی.','انگیزه می\u200cآید و می\u200cرود، اما تو با عادت جلو می\u200cروی.','یک تیک دیگر؛ مسیرت روشن\u200cتر شد.','بابت «{n}» دستت درد نکند!','هیچ چیز ارزشمندتر از ادامه دادن نیست.','امروز بهتر از دیروز شدی.','همین قدم\u200cهای کوچک زندگی را عوض می\u200cکنند.','تمرکزت تحسین\u200cبرانگیز بود.','این انرژی را نگه دار!','وقتی ادامه می\u200cدهی، دیگر کسی جلودارت نیست.','یک بار دیگر ثابت کردی که می\u200cتوانی.','داری نسخه\u200cی بهتری از خودت را می\u200cسازی.','آرام و پیوسته؛ برنده همین است.','«{n}» انجام شد؛ بقیه\u200cاش هم شدنی است.','عالی! یک نفس عمیق و سراغ بعدی.','هر بار که تمامش می\u200cکنی، اعتمادبه\u200cنفست بیشتر می\u200cشود.','پشتکارت الهام\u200cبخش است.','امروز هم از کسانی بودی که تسلیم نشدند.','هرچه جلوتر می\u200cروی، راحت\u200cتر می\u200cشود.','این یعنی نظم، و نظم یعنی آزادی.','خسته نباشی! کار کوچکی نبود.','یک امتیاز دیگر برای تو، صفر برای بهانه\u200cها.','تو همین حالا از دیروزِ خودت جلوتری.','عادت\u200cها را تو می\u200cسازی، بعدش آن\u200cها تو را می\u200cسازند.','قشنگ بود! همین مسیر را ادامه بده.','امروز یک خشت دیگر روی ساختمان آینده\u200cات گذاشتی.','هر تیک، یک رأی به نسخه‌ی بهتر خودت است.','کارِ کوچک، اثرِ بزرگ؛ همین را ادامه بده.','امروز هم دست‌خالی برنگشتی.','همین الان ثابت کردی که حرفت را جدی می‌گیری.','آفرین بر اراده‌ات!','قدم‌های کوچک، پاهای محکم می‌سازند.','عالی پیش می‌روی؛ سرعتت را حفظ کن.','«{n}» هم رفت توی کارنامه‌ات!','این یکی هم از بهانه‌ها جلو زد.','تو برای مسیر ارزش قائلی، نه فقط نتیجه.','امروز هم یک گام جلوتر از دیروز.','خوب است که برای خودت وقت می‌گذاری.','ادامه بده؛ نتیجه‌اش را بعداً خواهی دید.','چه کار قشنگی! همین‌طور پیش برو.','وفاداری به خودت، بهترین سرمایه‌گذاری است.','هیچ‌کس جای تو این کار را نمی‌کند، و تو کردی.','دستت درد نکند؛ خودت را تشویق کن.','پیوسته بودن، سخت‌ترین و باارزش‌ترین کار است.','نظم امروز، آرامش فردا.','با «{n}» یک قدم محکم‌تر شدی.','هر بار که انجامش می‌دهی، مسیر هموارتر می‌شود.','تو سازنده‌ی زندگی‌ای هستی که می‌خواهی.','چه روز خوبی برای ثابت‌قدم ماندن!','این پیروزی کوچک، پایه‌ی پیروزی‌های بزرگ است.','بدون هیاهو، فقط با پیوستگی؛ و همین کافی است.','حالا می‌توانی با خیال راحت لبخند بزنی.','اراده‌ات را دوباره به رخ کشیدی.','کار امروز را همین امروز تمام کردی؛ بی‌نظیر!','استقامتت یک روز دیگر برنده شد.','رمز موفقیت همین است: ادامه دادن.','یک گام کوچک دیگر، یک روز بهتر.','لذتِ انجام‌دادن را حس کن؛ حقت است.','«{n}» حالا بخشی از روتین توست.','هر عادت خوب یک هدیه به آینده‌ی توست.','تلاش امروزت، حال خوب فردایت است.','خسته نباشی، قهرمان!','با این روند، هیچ هدفی دور نیست.','مثل یک حرفه‌ای عمل کردی.','از پس‌اش برآمدی!','تمام‌کردن یک مهارت است و تو در آن ماهری.','نگفتی «بعداً»، نگفتی «فردا»؛ گفتی «همین حالا».','هر روز که ادامه می‌دهی، عادتت قوی‌تر می‌شود.','خودت را دست‌کم نگیر؛ دیدی که شد؟','این حس خوب را به یاد بسپار؛ فردا هم می‌خواهیش.','همین سادگی، همین قدرت.','پیشرفت همیشه پرسروصدا نیست؛ مثل همین کار آرام است.','هنوز راه مانده، اما تو راه را بلدی.','به خودت بگو: آفرین!','امروز را با یک تیک دیگر زیباتر کردی.','کسی که شروع کند و ادامه دهد، بالاخره می‌رسد.','قدرتِ تکرار همین‌جاست.','چه ثباتی! ادامه بده.','هر روز کمی بهتر؛ شعارِ تو.','با «{n}» روزت رنگ و بوی دیگری گرفت.','بدون انگیزه هم انجامش دادی؛ این یعنی انضباط.','باز هم خودت را شگفت‌زده کردی.','دمت گرم؛ بقیه‌ی روز هم با همین انرژی.'];
let motBag=[],motLast=-1,cheerT=null;
function nextMot(){if(!motBag.length){motBag=MOTIV.map((_,i)=>i);for(let i=motBag.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[motBag[i],motBag[j]]=[motBag[j],motBag[i]]}if(motBag[motBag.length-1]===motLast){motBag.unshift(motBag.pop())}}motLast=motBag.pop();return MOTIV[motLast]}
function hideCheer(){clearTimeout(cheerT);const c=$('#cheer');if(c)c.classList.remove('on')}
function cheer(h){
 if(h&&h.ty==='bad')return;
 const T=todayIso(),sk=R.sel===T?streaks(h.id).cur:0,msg=nextMot().replace(/\{n\}/g,h.n);
 const dir=[[-48,-32],[0,-54],[48,-32],[58,6],[46,42],[0,56],[-46,42],[-58,6]];
 const sp=dir.map((q,i)=>'<i style="--dx:'+q[0]+'px;--dy:'+q[1]+'px;animation-delay:'+(.18+i*.03).toFixed(2)+'s'+(i%2?';background:var(--y)':'')+'"></i>').join('');
 const c=$('#cheer');c.style.setProperty('--c',habitColor(h));c.style.setProperty('--d','4.8s');
 c.innerHTML='<div class="chc"><span class="chb">'+sp+hi(h.e)+'<em>'+uiIcon('check')+'</em></span><div class="cht"><div class="cht1"><b>«'+esc(h.n)+'» کامل شد</b>'+(sk>=2?'<span class="chs num">'+uiIcon('🔥')+' '+sk+' روز پیاپی</span>':'')+'</div><p class="cht2">'+esc(msg)+'</p></div><span class="chw"><i class="chm"></i></span></div>';
 c.classList.add('on');clearTimeout(cheerT);cheerT=setTimeout(hideCheer,4800);chime(false);vib()}
/* ---------- steps (multi-step habits) ---------- */
function subOf(id,d){const h=H(id);return((D.sub[d]&&D.sub[d][id])||[]).filter(i=>h&&i<h.st.length)}
function chkSheet(h){const d=R.sel,ck=subOf(h.id,d);
 openSheet('<div class="sh"><span class="e">'+hi(h.e)+'</span><div><b>'+esc(h.n)+'</b><span class="num">'+WD[wd(d)]+' '+jl(d)+'</span></div></div><div class="big">'+rowHTML(h,ck.length,false)+'</div><div class="stl">'+h.st.map((s,i)=>'<button class="stp'+(ck.includes(i)?' on':'')+'" data-stp="'+i+'"><span class="bx">'+(ck.includes(i)?uiIcon('check'):'')+'</span>'+esc(s)+'</button>').join('')+'</div><div class="two"><button class="btn g" data-edit="'+h.id+'">✎ ویرایش عادت</button><button class="btn r" data-zero="'+h.id+'">↺ صفر کردن</button></div>'+shareBtn(h.id))}
function fillDone(h,d){if(h.ty==='chk'){if(!D.sub[d])D.sub[d]={};D.sub[d][h.id]=h.st.map((_,i)=>i)}setVal(h.id,d,h.tg)}
/* ---------- catch-up ---------- */
function missed(){const T=todayIso(),out=[];for(let i=1;i<=7;i++){const d=addDays(T,-i);if(D.frozen[d])continue;const hs=D.habits.filter(h=>h.ty!=='bad'&&active(h,d)&&prog(h,d)<1);if(hs.length)out.push({d:d,hs:hs})}return out}
function catchSheet(){const m=missed();R.sheet={t:'catch'};
 openSheet('<div class="sh"><span class="e">'+uiIcon('🕘')+'</span><div><b>جبران روزهای گذشته</b><span>هر کدام را که انجام داده بودی، بزن</span></div></div>'+(m.length?m.map(x=>'<div class="lbl num">'+WD[wd(x.d)]+' '+jl(x.d)+'</div><div class="cuw">'+x.hs.map(h=>'<button data-cu="'+h.id+'|'+x.d+'" style="--c:'+h.c+'">'+hi(h.e)+' '+esc(h.n)+'</button>').join('')+'</div>').join(''):'<div class="empty"><span class="em">'+uiIcon('✅')+'</span>همه‌ی 7 روز گذشته کامل است.</div>'))}
/* ---------- challenges ---------- */
let C=null;
function chalCount(c){let d=c.st,n=0;const T=todayIso();while(d<=T){const s=dayStat(d,c.hid);if(s.n&&s.done)n++;d=addDays(d,1)}return n}
function chalCard(){const items=D.chal.map(c=>{const h=H(c.hid);const n=c.done?c.t:Math.min(c.t,chalCount(c));return '<button class="ch" data-chal="'+c.id+'"><span class="e">'+(h?hi(h.e):uiIcon('🎯'))+'</span><div class="m"><div><b>'+esc(c.n)+'</b><span class="num">'+(c.done?uiIcon('check')+'تکمیل شد':n+' از '+c.t+' روز')+'</span></div><div class="bar"><i style="width:'+(n/c.t*100).toFixed(1)+'%"></i></div></div></button>'}).join('');
 return '<div class="card" style="margin-top:20px"><h3 class="hrow">چالش‌ها<button class="mini" data-chnew="1">'+uiIcon('plus')+'چالش جدید</button></h3>'+(items||'<p style="color:var(--mu);font-size:var(--fs-2);line-height:2">یک هدف چندروزه بساز، مثلاً «21 روز مطالعه».</p>')+'</div>'}
function syncC(){if(!C)return;if($('#cn'))C.n=$('#cn').value;if($('#chh'))C.hid=$('#chh').value;if($('#ct')&&$('#ct').value.trim()){const v=Math.round(num($('#ct').value));if(v>0)C.t=v}}
function chalSheet(){R.sheet={t:'chal'};const T=[7,14,21,30,60,100];
 openSheet('<div class="sh"><span class="e">'+uiIcon('🎯')+'</span><div><b>'+(C.id?'ویرایش چالش':'چالش جدید')+'</b></div></div>'
 +'<input id="cn" autocomplete="off" aria-label="اسم چالش" placeholder="اسم چالش (مثلاً 21 روز مطالعه)" maxlength="40" value="'+esc(C.n)+'">'
 +'<div class="lbl">کدام عادت؟</div><select id="chh" aria-label="عادت چالش">'+D.habits.map(h=>'<option value="'+h.id+'"'+(C.hid===h.id?' selected':'')+'>'+esc(h.n)+'</option>').join('')+'</select>'
 +'<div class="lbl">چند روز؟</div><div class="seg" style="flex-wrap:wrap">'+T.map(n=>'<button data-ct="'+n+'" class="num'+(C.t===n?' on':'')+'">'+n+'</button>').join('')+'</div><input id="ct" inputmode="numeric" autocomplete="off" aria-label="تعداد روز دلخواه" placeholder="یا عدد دلخواه" value="'+(C.t&&!T.includes(C.t)?C.t:'')+'" style="margin-top:10px">'
 +'<p style="color:var(--mu);font-size:var(--fs-1);line-height:1.9;margin-top:10px">هر روزی که آن عادت کامل شود، یک روز به چالش اضافه می‌شود؛ لازم نیست پشت‌سرهم باشد.</p>'
 +'<div class="two" style="margin-top:14px"><button class="btn blk" data-chsave="1">'+(C.id?'ذخیره':'شروع چالش')+'</button>'+(C.id?'<button class="btn r blk" data-chdel="1" style="flex:.55">حذف</button>':'')+'</div>')}
function openChal(id){if(!D.habits.length){toast('اول یک عادت بساز');return}const c=id&&D.chal.find(x=>x.id===id);C=c?{id:c.id,n:c.n,hid:c.hid,t:c.t}:{id:null,n:'',hid:D.habits[0].id,t:21};chalSheet()}
function saveChal(){syncC();const h=H(C.hid);if(!h){toast('یک عادت انتخاب کن');return}if(!(C.t>0)){toast('تعداد روز را مشخص کن');return}
 const n=C.n.trim()||(C.t+' روز '+h.n);
 if(C.id){const c=D.chal.find(x=>x.id===C.id);if(c){c.n=n;c.hid=C.hid;c.t=C.t;if(c.done&&chalCount(c)<c.t)c.done=null}}
 else D.chal.push({id:uid(),n:n,hid:C.hid,t:C.t,st:todayIso(),done:null});
 save();closeSheet();render();checkBadges();toast(C.id?'چالش ذخیره شد':'چالش شروع شد')}
/* ---------- heatmap ---------- */
function heatCard(f){const y=R.hy,T=todayIso();let days=[];for(let m=1;m<=12;m++)days=days.concat(monthDays(y,m));
 const first=wd(days[0]);const cols=[];let col=[];for(let i=0;i<first;i++)col.push(null);
 days.forEach(d=>{col.push(d);if(col.length===7){cols.push(col);col=[]}});if(col.length){while(col.length<7)col.push(null);cols.push(col)}
 let full=0;
 const html=cols.map(c=>{let lab='';c.forEach(d=>{if(d&&jp(d)[2]===1)lab=JM[jp(d)[1]-1]});
  return '<div class="hcol"><span class="hl2">'+lab+'</span>'+c.map(d=>{if(!d)return '<i class="hc hx"></i>';const st=dayStat(d,f);let k;
   if(d>T)k='fu';else if(st.fz)k='hz';else if(!st.n)k='hn';else if(st.p>=1){k='l4';full++}else if(st.p>=.67)k='l3';else if(st.p>=.34)k='l2';else if(st.p>0)k='l1';else k='l0';
   return '<i class="hc '+k+(d===T?' td':'')+'"></i>'}).join('')+'</div>'}).join('');
 return '<div class="card"><div class="mnav"><button data-yn="-1" aria-label="سال قبل">'+uiIcon('chev-r')+'</button><b class="num">نقشه‌ی سال '+y+'</b><button data-yn="1" aria-label="سال بعد">'+uiIcon('chev-l')+'</button></div><div class="hm" id="hm" role="img" aria-label="نقشه‌ی سال '+y+': '+full+' روز کامل">'+html+'</div><div class="hlg"><span>کمتر</span><i class="hc l0"></i><i class="hc l1"></i><i class="hc l2"></i><i class="hc l3"></i><i class="hc l4"></i><span>بیشتر</span></div><p class="hnote num" aria-hidden="true">'+full+' روز کامل در سال '+y+' · برای دیدن جزئیات هر روز، تقویم ماه را بزن</p></div>'}
function heatScroll(){const el=document.querySelector('.hc.td');if(el){const y=window.scrollY;try{el.scrollIntoView({inline:'center',block:'nearest'})}catch(e){}window.scrollTo(0,y)}}
/* ---------- monthly report ---------- */
function grade(r){return r>=.9?['عالی',uiIcon('🏆')]:r>=.75?['خیلی خوب',uiIcon('✨')]:r>=.5?['خوب',uiIcon('👍')]:r>=.25?['در مسیر',uiIcon('🌱')]:['شروع دوباره',uiIcon('💪')]}
function reportData(y,m){const days=monthDays(y,m),T=todayIso(),pm=m===1?[y-1,12]:[y,m-1];
 const r=rate(null,days),rp=rate(null,monthDays(pm[0],pm[1]));let perfect=0,comp=0;
 days.forEach(d=>{if(d>T)return;const s=dayStat(d,null);if(s.n&&s.done)perfect++;if(!s.fz)D.habits.forEach(h=>{if(h.ty!=='bad'&&active(h,d)&&prog(h,d)>=1)comp++})});
 const hs=D.habits.map(h=>({h:h,r:rate(h.id,days)})).filter(x=>days.some(d=>d<=T&&active(x.h,d)&&!D.frozen[d])).sort((a,b)=>b.r-a.r);
 const wk=[];let cur=[];days.forEach(d=>{if(wd(d)===0&&cur.length){wk.push(cur);cur=[]}cur.push(d)});if(cur.length)wk.push(cur);
 const wr=wk.map((w,i)=>({i:i+1,r:rate(null,w),has:w.some(d=>d<=T&&dayStat(d,null).n)})).filter(x=>x.has).sort((a,b)=>b.r-a.r);
 return{r:r,rp:rp,perfect:perfect,comp:comp,hs:hs,bw:wr[0]}}
function reportSheet(y,m){R.sheet={t:'rep'};const d=reportData(y,m),g=grade(d.r),dl=Math.round((d.r-d.rp)*100);
 openSheet('<div class="sh"><span class="e">'+g[1]+'</span><div><b>کارنامه‌ی '+JM[m-1]+' '+y+'</b><span>'+g[0]+'</span></div></div>'
 +'<div class="rate" style="margin-bottom:14px"><span class="rg'+(d.r>=1?' full':'')+(d.r<=0?' z':'')+'">'+ring(d.r,16)+'<b class="num">'+Math.round(d.r*100)+'%<small>میانگین ماه</small></b></span><span class="num" style="color:'+(dl>=0?'var(--t)':'#ff8a80')+'" class="trend">'+uiIcon(dl>=0?'trend-up':'trend-down')+Math.abs(dl)+'% نسبت به ماه قبل</span></div>'
 +'<div class="stats"><div class="stat"><span class="ic">'+uiIcon('✅')+'</span><b class="num">'+d.perfect+'<small>روز</small></b><span>روز کامل</span></div><div class="stat"><span class="ic">'+uiIcon('🎯')+'</span><b class="num">'+d.comp+'</b><span>تکمیل عادت</span></div>'
 +'<div class="stat"><span class="ic">'+uiIcon('💪')+'</span><b style="font-size:var(--fs-3)">'+(d.hs[0]?hi(d.hs[0].h.e)+' '+esc(d.hs[0].h.n):'—')+'</b><span>بهترین عادت</span></div><div class="stat"><span class="ic">'+uiIcon('📅')+'</span><b class="num" style="font-size:var(--fs-3)">'+(d.bw?'هفته‌ی '+d.bw.i:'—')+'</b><span>بهترین هفته</span></div></div>'
 +'<div class="lbl">به تفکیک عادت</div>'+d.hs.map(x=>'<div class="hb"><span class="e">'+hi(x.h.e)+'</span><div class="m"><div><span>'+esc(x.h.n)+'</span><b class="num">'+Math.round(x.r*100)+'%</b></div><div class="bar"><i style="width:'+(x.r*100).toFixed(1)+'%;background:'+habitColor(x.h)+'"></i></div></div></div>').join('')
 +'<button class="btn blk" data-rimg="1" style="margin-top:14px">'+uiIcon('🖼')+' ذخیره به‌صورت تصویر</button>')}
function dlFile(name,data,type){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type:type}));a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},600)}
function drawReport(y,m){const d=reportData(y,m),g=grade(d.r),th=THEMES[D.set.theme]||THEMES.gold;const W=1080,HH=1500,c=document.createElement('canvas');c.width=W;c.height=HH;const x=c.getContext('2d');
 const rr=(a,b,w,h,r)=>{x.beginPath();x.moveTo(a+r,b);x.arcTo(a+w,b,a+w,b+h,r);x.arcTo(a+w,b+h,a,b+h,r);x.arcTo(a,b+h,a,b,r);x.arcTo(a,b,a+w,b,r);x.closePath()};
 const bg=x.createLinearGradient(0,0,0,HH);bg.addColorStop(0,'#10212a');bg.addColorStop(1,'#050607');x.fillStyle=bg;x.fillRect(0,0,W,HH);
 const F='system-ui,Tahoma,"Segoe UI",sans-serif';x.direction='rtl';
 x.textAlign='right';x.fillStyle=th.y;x.font='800 66px '+F;x.fillText('کارنامه‌ی '+JM[m-1]+' '+y,W-80,150);
 x.fillStyle='#a9b4c8';x.font='600 38px '+F;x.fillText(g[0]+' '+g[1],W-80,215);
 const cx=W/2,cy=520,r=190;x.lineWidth=36;x.lineCap='round';x.strokeStyle='rgba(255,255,255,.12)';x.beginPath();x.arc(cx,cy,r,0,Math.PI*2);x.stroke();
 if(d.r>0){x.strokeStyle=d.r>=1?th.y:th.t;x.beginPath();x.arc(cx,cy,r,-Math.PI/2,-Math.PI/2+Math.PI*2*Math.min(1,d.r));x.stroke()}
 x.textAlign='center';x.fillStyle='#fff';x.font='800 120px '+F;x.fillText(Math.round(d.r*100)+'%',cx,cy+30);x.fillStyle='#a9b4c8';x.font='600 34px '+F;x.fillText('میانگین ماه',cx,cy+85);
 const dl=Math.round((d.r-d.rp)*100);x.fillStyle=dl>=0?th.t:'#ff8a80';x.font='700 36px '+F;x.fillText((dl>=0?'▲ ':'▼ ')+Math.abs(dl)+'% نسبت به ماه قبل',cx,790);
 const items=[['روز کامل',String(d.perfect)],['تکمیل عادت',String(d.comp)],['بهترین هفته',d.bw?'هفته‌ی '+d.bw.i:'—']],bw=290,gap=25;
 items.forEach((it,i)=>{const right=W-80-i*(bw+gap),left=right-bw;x.fillStyle='rgba(255,255,255,.07)';rr(left,850,bw,150,28);x.fill();x.fillStyle='#fff';x.font='800 52px '+F;x.textAlign='center';x.fillText(it[1],left+bw/2,925);x.fillStyle='#a9b4c8';x.font='600 28px '+F;x.fillText(it[0],left+bw/2,972)});
 d.hs.slice(0,6).forEach((it,i)=>{const y0=1070+i*62;x.textAlign='right';x.fillStyle='#fff';x.font='700 32px '+F;x.fillText(it.h.n,W-80,y0);x.textAlign='left';x.fillStyle='#a9b4c8';x.fillText(Math.round(it.r*100)+'%',80,y0);
  x.fillStyle='rgba(255,255,255,.1)';rr(80,y0+12,W-160,12,6);x.fill();if(it.r>0){x.fillStyle=habitColor(it.h);const w=Math.max(12,(W-160)*Math.min(1,it.r));rr(W-80-w,y0+12,w,12,6);x.fill()}});
 x.textAlign='center';x.fillStyle='#667085';x.font='600 26px '+F;x.fillText('ساخته‌شده با برنامه‌ی عادت‌ها',W/2,HH-50);
 c.toBlob(b=>{if(b){dlFile('report-'+y+'-'+pad(m)+'.png',b,'image/png');toast('تصویر کارنامه ذخیره شد')}else toast('ساخت تصویر ممکن نشد')})}
/* ---------- bad habits × budget ---------- */
const BKEY='bd-home-v1';
function budget(){try{const o=JSON.parse(localStorage.getItem(BKEY)||'null');if(o&&Array.isArray(o.tx)&&Array.isArray(o.cats))return o}catch(e){}return null}
const dayDiff=(a,b)=>Math.round((fromIso(b)-fromIso(a))/864e5);
const isIsoD=s=>/^\d{4}-\d{2}-\d{2}$/.test(String(s||''));
function savings(h){if(!h||h.ty!=='bad')return null;const T=todayIso(),sm=SM(h);let clean=0,slips=0,d=h.cr,guard=0;
 while(d<=T&&guard++<2000){if(active(h,d)&&!D.frozen[d]){const v=val(h.id,d);if(sm){if(prog(h,d)>=1)clean++;else slips+=v}else if(v>0)slips+=v;else clean++}d=addDays(d,1)}
 if(sm){const sv=smSave(h);return{mode:'smoke',amt:sv.amt,n:sv.n,per:smPer(sm),cut:sm.m==='cut',clean:clean,slips:slips}}
 if(h.bcat){const B=budget(),cat=B&&B.cats.find(c=>String(c.id)===String(h.bcat));
  if(cat){const amt=x=>{const v=num(String(x.a==null?'':x.a));return isFinite(v)?Math.abs(v):0};
   const out=B.tx.filter(x=>x&&x.t==='out'&&String(x.c)===String(h.bcat)&&isIsoD(x.d));
   const first=B.tx.reduce((m,x)=>x&&isIsoD(x.d)&&x.d<m?x.d:m,h.cr),ws=[addDays(h.cr,-90),first].sort()[1],span=dayDiff(ws,h.cr);
   const before=out.filter(x=>x.d>=ws&&x.d<h.cr).reduce((s,x)=>s+amt(x),0),after=out.filter(x=>x.d>=h.cr&&x.d<=T).reduce((s,x)=>s+amt(x),0),since=dayDiff(h.cr,T)+1;
   if(span>=7&&before>0){const avg=before/span;return{mode:'cat',cat:cat.n,amt:Math.max(0,Math.round(avg*since-after)),avg:avg,since:since,after:after,clean:clean,slips:slips}}
   return{mode:'cat',cat:cat.n,nodata:true,amt:h.cost>0?clean*h.cost:0,clean:clean,slips:slips}}}
 return h.cost>0?{mode:'cost',cost:h.cost,amt:clean*h.cost,lost:slips*h.cost,clean:clean,slips:slips}:{mode:'none',amt:0,clean:clean,slips:slips}}
function svText(s){if(!s)return '';const c='<span class="num">'+s.clean+'</span> روز '+(s.cut?'زیر سقف':'پاک');
 if(s.mode==='smoke')return s.per>0?'<span class="num">'+nf(s.n)+'</span> نخ '+(s.cut?'کمتر از قبل':'نکشیدی')+' × <span class="num">'+cp(Math.round(s.per))+'</span> تومان هر نخ':c+' · قیمت بسته را در ویرایش عادت بنویس';
 if(s.mode==='cat'&&!s.nodata)return c+' · میانگین روزانه‌ی «'+esc(s.cat)+'» قبل از ترک: <span class="num">'+cp(Math.round(s.avg))+'</span> تومان';
 if(s.mode==='cat')return c+' · در «بودجه» قبل از شروع ترک خرجی در «'+esc(s.cat)+'» ثبت نشده';
 if(s.mode==='cost')return c+' × <span class="num">'+cp(s.cost)+'</span> تومان'+(s.slips?' · <span class="num">'+s.slips+'</span> لغزش':'');
 return c+' · هزینه‌ی هر بار را در ویرایش عادت بنویس'}
function saveLine(h){const s=savings(h);if(!s)return '';
 return '<div class="svl"><span class="ico">'+uiIcon('💸')+'</span><div>'+(s.amt>0?'<b>با ترکش <span class="num">'+cp(s.amt)+'</span> تومان نگه داشتی</b>':'<b>'+(s.mode==='none'?'هنوز هزینه‌ای تعریف نشده':'هنوز پس‌اندازی حساب نشده')+'</b>')+'<small>'+svText(s)+'</small></div></div>'}
function savingsCard(f){const bs=D.habits.filter(h=>h.ty==='bad'&&(!f||h.id===f));if(!bs.length)return '';let tot=0;
 const rows=bs.map(h=>{const s=savings(h);tot+=s.amt;return '<div class="svr"><span class="e" style="color:'+habitColor(h)+'">'+hi(h.e)+'</span><div class="m"><b>'+esc(h.n)+'</b><small>'+svText(s)+'</small></div><b class="num amt">'+(s.amt>0?cp(s.amt):'—')+'</b></div>'}).join('');
 return '<div class="card"><h3>پس‌انداز از ترک‌ها</h3>'+(tot>0?'<p class="svt">'+uiIcon('💸')+' با ترک'+(bs.length>1?'شان':'ش')+' <b class="num">'+cp(tot)+'</b> تومان نگه داشتی</p>':'')+rows+'</div>'}
function badForm(){const B=budget(),cats=B?B.cats.filter(c=>c&&c.t!=='in'):[];
 return '<input id="fcost" inputmode="decimal" autocomplete="off" aria-label="هزینه‌ی هر بار" placeholder="به تومان، مثلاً 50000" value="'+esc(F.cost||'')+'">'
 +'<div class="lbl">یا وصل به دسته‌ی خرج در «بودجه»</div>'
 +(B?'<select id="fbc" aria-label="دسته‌ی خرج در بودجه"><option value="">— وصل نشده —</option>'+cats.map(c=>'<option value="'+esc(c.id)+'"'+(String(F.bcat)===String(c.id)?' selected':'')+'>'+esc((c.e?c.e+' ':'')+c.n)+'</option>').join('')+'</select><p class="fhint">با وصل کردن، میانگین خرجت در این دسته پیش از شروع ترک با بعدش مقایسه می‌شود. داده‌های بودجه فقط خوانده می‌شوند.</p>'
 :'<p class="fhint">اپ «بودجه» روی این مرورگر پیدا نشد؛ پس‌انداز با هزینه‌ی هر بار حساب می‌شود.</p>')
 +'<p class="fhint">در عادت ترک، هر لغزش را ثبت کن؛ روز بدون لغزش «روز پاک» است و رکورد پیاپی‌ات را می‌سازد.</p>'}

/* ---------- ترک سیگار (زیرمجموعه‌ی عادت «ترک») ---------- */
/* همه‌ی داده‌ها روی خود عادت در h.sm می‌مانند تا بکاپ، بازیابی و همگام‌سازی بدون تغییر منتقلشان کنند.
   h.sm = {m:'quit'|'cut', q:زمان ترک (ms), pd:نخ در روز قبل از ترک, pp:قیمت بسته, pk:نخ در بسته,
           cap:سقف شروع, st:کم کردن ۱ نخ هر N روز (0 = خاموش), cs:تاریخ شروع سقف, s:زمان شروع کم کردن (ms),
           ce:آخرین روز کم کردن پیش از رفتن سراغ ترک کامل, pre:نخ‌های نکشیده‌ی مرحله‌ی کم کردن,
           ev:[زمان هر نخ], cv:[{t,i,g}] هوس‌های ردشده, off:true وقتی پیش‌تنظیم خاموش شده} */
const DAY=864e5,LIFE_MIN=11;
const SM=h=>h&&h.ty==='bad'&&h.sm&&!h.sm.off?h.sm:null;
const smCut=(s,d)=>!!s&&(s.m==='cut'||(!!s.ce&&d<=s.ce));
function smCap(h,d){const s=SM(h);if(!s)return 0;let c=Math.max(0,Math.round(+s.cap||0));if(s.st>0&&s.cs){const n=Math.floor(dayDiff(s.cs,d)/s.st);if(n>0)c=Math.max(0,c-n)}return c}
function smCapNext(h){const s=SM(h);if(!s||!(s.st>0)||!s.cs)return null;const T=todayIso(),c=smCap(h,T);if(c<=0)return null;const k=Math.floor(dayDiff(s.cs,T)/s.st)+1,d=addDays(s.cs,k*s.st);return{d:d,cap:c-1,in:dayDiff(T,d)}}
const smPer=s=>s&&s.pk>0?(+s.pp||0)/s.pk:0;
function smLast(h){const s=SM(h);if(!s)return 0;let l=s.m==='quit'?(+s.q||0):(+s.s||0);(s.ev||[]).forEach(t=>{if(t>l)l=t});return l}
function smBest(h){const s=SM(h);if(!s||s.m!=='quit')return 0;const now=Date.now();let p=+s.q||now,b=0;(s.ev||[]).filter(t=>t>=p).sort((a,b)=>a-b).forEach(t=>{if(t-p>b)b=t-p;p=t});return Math.max(b,now-p)}
function smCount(h,from,to){let n=0;Object.keys(D.logs).forEach(d=>{if(d>=from&&d<=to)n+=val(h.id,d)});return n}
/* نخ‌هایی که نکشیدی: مقایسه با مصرف روزانه‌ی قبل از ترک */
function smPhase(h,s){const now=Date.now(),pd=+s.pd||0;
 if(s.m==='quit'){const q=+s.q||now,sl=(s.ev||[]).filter(t=>t>=q&&t<=now).length;return Math.max(0,pd*(now-q)/DAY-sl)}
 const st=+s.s||fromIso(h.cr).getTime(),from=iso(new Date(st));return Math.max(0,pd*(now-st)/DAY-smCount(h,from,todayIso()))}
function smNot(h){const s=SM(h);return s?(s.pre||0)+smPhase(h,s):0}
function smSave(h){const s=SM(h);if(!s)return null;const n=Math.floor(smNot(h));return{n:n,amt:Math.round(n*smPer(s)),life:n*LIFE_MIN}}
function durP(ms){ms=Math.max(0,ms);const m=Math.floor(ms/6e4);return{d:Math.floor(m/1440),h:Math.floor(m%1440/60),m:m%60,s:Math.floor(ms/1000)%60}}
function durText(ms){const p=durP(ms);const a=[];if(p.d)a.push('<span class="num">'+p.d+'</span> روز');if(p.h||p.d)a.push('<span class="num">'+p.h+'</span> ساعت');a.push('<span class="num">'+p.m+'</span> دقیقه');return a.join(' · ')}
function durShort(ms){const p=durP(ms);if(p.d)return p.d+' روز'+(p.h?' و '+p.h+' ساعت':'');if(p.h)return p.h+' ساعت'+(p.m?' و '+p.m+' دقیقه':'');return p.m?p.m+' دقیقه':'کمتر از یک دقیقه'}
function lifeShort(min){min=Math.round(min);if(min<60)return min+' دقیقه';const h=Math.round(min/60);return h<48?h+' ساعت':Math.round(h/24)+' روز'}
function lifeText(min){min=Math.round(min);if(min<60)return min+' دقیقه';const h=Math.floor(min/60);if(h<24)return h+' ساعت';const d=Math.floor(h/24),r=h%24;return d+' روز'+(r?' و '+r+' ساعت':'')}
const SM_TRG=[['coffee','قهوه'],['meal','بعد غذا'],['stress','استرس'],['friends','دوستان'],['bored','بی‌حوصلگی'],['drive','رانندگی']];
const SM_HEALTH=[
 [20,'20 دقیقه','ضربان قلب و فشار خون پایین می‌آید.'],
 [720,'12 ساعت','مونوکسید کربن خون به حد عادی برمی‌گردد.'],
 [90*1440,'2 هفته تا 3 ماه','گردش خون و کار ریه‌ها بهتر می‌شود.'],
 [270*1440,'1 تا 9 ماه','سرفه و تنگی نفس کم‌کم کمتر می‌شود.'],
 [365*1440,'1 سال','خطر بیماری عروق کرونر حدوداً نصفِ یک فرد سیگاری است.'],
 [5*365*1440,'5 سال','خطر سکته‌ی مغزی پایین می‌آید.'],
 [10*365*1440,'10 سال','خطر مرگ بر اثر سرطان ریه حدوداً نصف می‌شود.'],
 [15*365*1440,'15 سال','خطر بیماری قلبی مثل کسی است که سیگار نکشیده.']];
function smPrune(s){const lim=Date.now()-75*DAY,q=s.m==='quit'?(+s.q||0):Infinity;s.ev=(s.ev||[]).filter(t=>t>=lim||t>=q);if((s.cv||[]).length>400)s.cv=s.cv.slice(-400)}
function smModeLabel(s){return s.m==='quit'?'ترک کامل':'کم کردن تدریجی'}
function smRing(p,warn,inner){return '<span class="rg smr'+(warn?' warn':p>=1?' full':'')+(p<=0?' z':'')+'">'+ring(Math.min(1,p),16)+'<b>'+inner+'</b></span>'}
/* کارت خانه */
function smCard(h){const s=SM(h),T=todayIso(),col=habitColor(h),last=smLast(h),sv=smSave(h);
 const head='<div class="smk-h"><span class="ri" style="color:'+col+'">'+hi(h.e)+'</span><div class="smk-n"><b>'+esc(h.n)+'</b><small>'+smModeLabel(s)+'</small></div><button type="button" class="mb more-btn" data-more="'+h.id+'" aria-label="جزئیات '+esc(h.n)+'">'+uiIcon('more')+'</button></div>';
 let body,acts;
 if(s.m==='quit'){
  body='<div class="smk-t"><small>بدون سیگار</small><b data-smt="'+h.id+'">'+durText(Date.now()-last)+'</b></div>'
  +'<div class="smk-s"><div><b class="num">'+nf(sv.n)+'</b><small>نخ نکشیدی</small></div><div><b class="num">'+cp(sv.amt)+'</b><small>تومان نگه داشتی</small></div><div><b class="num">'+lifeShort(sv.life)+'</b><small>عمر برگشته (تقریبی)</small></div></div>';
  acts='<button class="btn g" data-smsos="'+h.id+'">'+uiIcon('wind')+'هوس کردم</button><button class="btn g" data-more="'+h.id+'">'+uiIcon('heart')+'بهبود بدن</button>'}
 else{const v=val(h.id,T),L=smLeft(h,v,T),cap=L.cap,over=L.over>0;
  body='<div class="smk-c">'+smRing(L.p,over,'<span class="num">'+L.rem+'</span>')+'<div class="smk-ci"><b'+(over?' class="warn"':'')+'>'+(over?'<span class="num">'+L.over+'</span> نخ بیشتر از سقف':'<span class="num">'+L.rem+'</span> نخ مونده از <span class="num">'+cap+'</span>')+'</b><small>امروز <span class="num">'+v+'</span> نخ کشیدی · سقف <span class="num">'+cap+'</span></small><small>از آخرین نخ: <span data-smt="'+h.id+'" data-f="s">'+durShort(Date.now()-last)+'</span></small><small>'+uiIcon('💸')+' <span class="num">'+cp(sv.amt)+'</span> تومان نگه داشتی</small></div></div>';
  acts='<button class="btn smadd" data-smadd="'+h.id+'"><span class="num">+1</span> نخ</button><button class="btn g" data-smsos="'+h.id+'">'+uiIcon('wind')+'هوس کردم</button>'}
 return '<div class="smk'+(s.m==='cut'&&val(h.id,T)>smCap(h,T)?' over':'')+'" style="--c:'+col+'" role="group" aria-label="'+esc(h.n)+'">'+head+body+'<div class="smk-a">'+acts+'</div></div>'}
/* برگه‌ی جزئیات */
function smStats(h){const s=SM(h),cv=s.cv||[];const c={};cv.forEach(x=>(x.g||[]).forEach(g=>c[g]=(c[g]||0)+1));
 const top=Object.keys(c).sort((a,b)=>c[b]-c[a]).slice(0,3).map(k=>{const t=SM_TRG.find(x=>x[0]===k);return t?t[1]+' <span class="num">('+c[k]+')</span>':''}).filter(Boolean);
 const avg=cv.filter(x=>x.i).length?Math.round(cv.filter(x=>x.i).reduce((a,x)=>a+x.i,0)/cv.filter(x=>x.i).length*10)/10:0;
 return '<div class="card smcv"><h3>'+uiIcon('wind')+' هوس‌هایی که رد کردی</h3><div class="smcv-r"><b class="num">'+cv.length+'</b><div><small>'+(cv.length?(top.length?'بیشترین دلیل: '+top.join('، '):'دلیلی ثبت نشده'):'هر بار هوس کردی، «هوس کردم» را بزن و دو دقیقه با تمرین تنفس همراه شو.')+'</small>'+(avg?'<small>میانگین شدت: <span class="num">'+avg+'</span> از <span class="num">5</span></small>':'')+'</div></div></div>'}
function smHealth(h){const ms=Date.now()-smLast(h),min=ms/6e4;
 return '<div class="card smh"><h3>'+uiIcon('heart')+' بهبود بدن</h3><ol class="smh-l">'+SM_HEALTH.map(x=>{const p=Math.min(1,min/x[0]),done=p>=1;
  return '<li class="'+(done?'ok':'')+'"><span class="smh-i">'+(done?uiIcon('check'):'<span class="num">'+Math.floor(p*100)+'%</span>')+'</span><div><b class="num">'+x[1]+'</b><span>'+x[2]+'</span><i class="smh-b"><i style="width:'+(p*100).toFixed(1)+'%"></i></i></div></li>'}).join('')+'</ol><p class="fhint">بر پایه‌ی جدول‌های عمومی WHO و CDC؛ زمان‌ها برای هر کس فرق دارد. این‌ها تقریبی‌اند و توصیه‌ی پزشکی نیستند.</p></div>'}
function smBars(h){const T=todayIso();const ds=[];for(let i=6;i>=0;i--)ds.push(addDays(T,-i));const s=SM(h);
 const mx=Math.max(1,+s.pd||0,...ds.map(d=>val(h.id,d)),...ds.map(d=>smCap(h,d)));
 return '<div class="card"><h3>7 روز اخیر</h3><div class="bars smb">'+ds.map(d=>{const v=val(h.id,d),c=smCap(h,d),ok=d<h.cr||v<=c;return '<div><span class="smb-v num">'+(d>=h.cr?v:'')+'</span><span class="smb-t"><i class="'+(d<h.cr?'z':ok?'f':'w')+'" style="height:'+Math.max(4,v/mx*100)+'%"></i>'+(d>=h.cr?'<em style="bottom:'+(c/mx*100)+'%" aria-hidden="true"></em>':'')+'</span><span class="num">'+jp(d)[2]+'</span></div>'}).join('')+'</div><p class="fhint smb-k"><span><i class="kf"></i>زیر سقف</span><span><i class="kw"></i>بیشتر از سقف</span><span><i class="kc"></i>سقف روز</span></p></div>'}
function smSheet(h){const s=SM(h),T=todayIso(),sv=smSave(h),last=smLast(h),sk=streaks(h.id),y=R.sheet&&R.sheet.t==='log'&&R.sheet.id===h.id?$('#sheet').scrollTop:0;R.sheet={t:'log',id:h.id};
 const head='<div class="sh"><span class="e" style="color:'+habitColor(h)+'">'+hi(h.e)+'</span><div><b>'+esc(h.n)+'</b><span>'+smModeLabel(s)+(s.m==='quit'?' · از '+jl(iso(new Date(+s.q)))+' ساعت <span class="num">'+hm(new Date(+s.q))+'</span>':'')+'</span></div></div>';
 let x='';
 if(s.m==='quit'){const p=durP(Date.now()-last);
  x+='<p class="smq-l">بدون سیگار</p><div class="smq" data-smb="'+h.id+'">'+[['d',p.d,'روز'],['h',p.h,'ساعت'],['m',p.m,'دقیقه'],['s',p.s,'ثانیه']].map(a=>'<div><b class="num" data-u="'+a[0]+'">'+a[1]+'</b><small>'+a[2]+'</small></div>').join('')+'</div>'
  +'<div class="stats sms"><div class="stat"><span class="ic">'+uiIcon('🚬')+'</span><b class="num">'+nf(sv.n)+'<small>نخ</small></b><span>نکشیدی</span></div>'
  +'<div class="stat"><span class="ic">'+uiIcon('💸')+'</span><b class="num">'+cp(sv.amt)+'<small>تومان</small></b><span>نگه داشتی</span></div>'
  +'<div class="stat"><span class="ic">'+uiIcon('hourglass')+'</span><b class="tx">'+lifeText(sv.life)+'</b><span>عمر برگشته (تقریبی، حدود 11 دقیقه برای هر نخ)</span></div>'
  +'<div class="stat"><span class="ic">'+uiIcon('🏆')+'</span><b class="tx">'+durShort(smBest(h))+'</b><span>بهترین رکورد بدون سیگار</span></div></div>'
  +'<div class="two smx"><button class="btn t blk" data-smsos="'+h.id+'">'+uiIcon('wind')+'هوس کردم</button><button class="btn g blk" data-smslip="'+h.id+'">یه نخ کشیدم</button></div>'
  +smHealth(h)}
 else{const v=val(h.id,T),L=smLeft(h,v,T),cap=L.cap,over=L.over>0,nx=smCapNext(h);
  x+='<div class="smc">'+smRing(L.p,over,'<span class="num">'+L.rem+'</span><small>نخ مونده</small>')+'<div class="smk-ci"><b'+(over?' class="warn"':'')+'>'+(over?'<span class="num">'+L.over+'</span> نخ بیشتر از سقف':L.rem===0?'سقف امروز پر شد؛ دیگه نکش':'<span class="num">'+L.rem+'</span> نخ مونده از <span class="num">'+cap+'</span>')+'</b><small>امروز <span class="num">'+v+'</span> نخ کشیدی · سقف <span class="num">'+cap+'</span></small><small>از آخرین نخ: <span data-smt="'+h.id+'" data-f="s">'+durShort(Date.now()-last)+'</span></small><small>'+(nx?'سقف از '+jl(nx.d)+' می‌شود <span class="num">'+nx.cap+'</span> نخ':s.st>0&&cap===0?'سقف به صفر رسیده؛ وقت ترک کامل است':'سقف ثابت است')+'</small></div></div>'
  +'<button class="btn blk smadd" data-smadd="'+h.id+'"><span class="num">+1</span> نخ</button>'
  +'<button class="btn t blk" data-smsos="'+h.id+'" style="margin-top:8px">'+uiIcon('wind')+'هوس کردم</button>'
  +'<div class="stats sms"><div class="stat"><span class="ic">'+uiIcon('💸')+'</span><b class="num">'+cp(sv.amt)+'<small>تومان</small></b><span>نگه داشتی، نسبت به روزی '+nf(+s.pd||0)+' نخ</span></div>'
  +'<div class="stat"><span class="ic">'+uiIcon('🚬')+'</span><b class="num">'+nf(sv.n)+'<small>نخ</small></b><span>کمتر از قبل</span></div>'
  +'<div class="stat"><span class="ic">'+uiIcon('🔥')+'</span><b class="num">'+sk.cur+'<small>روز</small></b><span>پیاپی زیر سقف</span></div>'
  +'<div class="stat"><span class="ic">'+uiIcon('🏆')+'</span><b class="num">'+sk.best+'<small>روز</small></b><span>بهترین رکورد</span></div></div>'
  +smBars(h)
  +'<button class="btn g blk" data-smswitch="'+h.id+'">'+uiIcon('flag')+'آماده‌ام: برو سراغ ترک کامل</button>'}
 x+=smStats(h);
 openSheet(head+x+'<div class="two" style="margin-top:12px"><button class="btn g" data-edit="'+h.id+'">'+uiIcon('edit')+'ویرایش</button>'+shareBtn(h.id).replace('btn g blk','btn g').replace(' style="margin-top:10px"','')+'</div>');
 if(y)$('#sheet').scrollTop=y}
function smRefresh(){if(R.sheet&&R.sheet.t==='log'){const h=H(R.sheet.id);if(h&&SM(h))smSheet(h)}}
/* +1 نخ با امکان برگرداندن */
function smAdd(id){const h=H(id),s=SM(h);if(!s)return;const now=Date.now(),d=iso(new Date(now));s.ev=s.ev||[];s.ev.push(now);smPrune(s);const b4=val(id,d),cap=smCap(h,d);setVal(id,d,b4+1);vib();render();smRefresh();
 R.smU={id:id,t:now,d:d};toastAct(!smCut(s,d)?'ثبت شد · امروز '+(b4+1)+' نخ':b4+1>cap?'ثبت شد · '+(b4+1-cap)+' نخ بیشتر از سقف':'ثبت شد · '+(cap-b4-1)+' نخ مونده از '+cap,'برگردان','data-smundo',5000)}
function smUndo(){const u=R.smU;R.smU=null;hideToast();if(!u)return;const h=H(u.id),s=SM(h);if(!s)return;const i=(s.ev||[]).lastIndexOf(u.t);if(i>-1)s.ev.splice(i,1);setVal(u.id,u.d,Math.max(0,val(u.id,u.d)-1));render();smRefresh();toast('برگشت خورد')}
function smSlip(id){const h=H(id);if(!SM(h))return;askSheet('یه نخ کشیدم','پیش میاد. ثبتش می‌کنیم و شمارنده از همین حالا دوباره شروع می‌شود. بهترین رکوردت و همه‌ی سابقه سر جایش می‌ماند.','ثبت کن',()=>{const s=SM(h),now=Date.now(),d=iso(new Date(now));s.ev=s.ev||[];s.ev.push(now);smPrune(s);setVal(id,d,val(id,d)+1);vib();closeSheet();render();smSheet(h);toast('ثبت شد. از همین حالا دوباره.')})}
function smSwitch(id){const h=H(id),s=SM(h);if(!s||s.m!=='cut')return;askSheet('رفتن سراغ ترک کامل','از همین لحظه شمارنده‌ی «بدون سیگار» شروع می‌شود. سابقه‌ی کم کردن، پس‌انداز تا امروز و هوس‌های ردشده حفظ می‌شوند.','شروع ترک کامل',()=>{s.pre=(s.pre||0)+smPhase(h,s);s.ce=todayIso();s.m='quit';s.q=Date.now();save();closeSheet();render();smSheet(h);toast('ترک کامل شروع شد')})}
/* هوس کردم: تنفس ۴-۴-۶ حدود دو دقیقه */
const BR=[['دم',4,'in'],['نگه دار',4,'hold'],['بازدم',6,'out']],BR_CYC=14,BR_N=9;
function sosSheet(id){const h=H(id);if(!SM(h))return;R.sheet={t:'sos',id:id};R.br={t0:Date.now(),i:0,g:[]};
 openSheet('<div class="sh"><span class="e">'+uiIcon('wind')+'</span><div><b>هوس کردم</b><span>هوس معمولاً چند دقیقه بیشتر نمی‌ماند</span></div></div>'
 +'<div class="brz" aria-live="polite"><div class="brc in" id="brc" aria-hidden="true"></div><div class="brt"><b id="brp">دم</b><span class="num" id="brn">4</span></div></div>'
 +'<p class="brr"><span id="brs">با ریتم دایره نفس بکش: 4 دم، 4 نگه دار، 6 بازدم</span> · <span class="num" id="brl">2:06</span></p>'
 +'<div class="lbl">شدت هوس (اختیاری)</div><div class="smi" role="group" aria-label="شدت هوس">'+[1,2,3,4,5].map(i=>'<button type="button" class="num" data-smi="'+i+'" aria-pressed="false">'+i+'</button>').join('')+'</div>'
 +'<div class="lbl">چی باعثش شد؟ (اختیاری)</div><div class="smg">'+SM_TRG.map(t=>'<button type="button" class="chip txt" data-smg="'+t[0]+'" aria-pressed="false">'+t[1]+'</button>').join('')+'</div>'
 +'<div class="two" style="margin-top:18px"><button class="btn t blk" data-smbeat="'+id+'">'+uiIcon('check')+'ردش کردم</button><button class="btn g blk" data-smbr="1">از نو</button></div>');brTick()}
function brTick(){const c=$('#brc');if(!c||!R.br||!R.sheet||R.sheet.t!=='sos')return;const el=(Date.now()-R.br.t0)/1000,tot=BR_CYC*BR_N,left=Math.max(0,Math.ceil(tot-el));
 const L=$('#brl');if(L)L.textContent=Math.floor(left/60)+':'+pad(left%60);
 if(el>=tot){c.className='brc done';$('#brp').textContent='آفرین';$('#brn').textContent='';$('#brs').textContent='دو دقیقه گذشت. اگر هوس رد شد، ثبتش کن.';return}
 let r=el%BR_CYC,k=0;while(r>=BR[k][1]){r-=BR[k][1];k++}const ph=BR[k];if(c.dataset.ph!==ph[2]){c.dataset.ph=ph[2];c.className='brc '+ph[2];$('#brp').textContent=ph[0]}
 $('#brn').textContent=String(Math.ceil(ph[1]-r))}
setInterval(brTick,250);
function smBeat(id){const h=H(id),s=SM(h);if(!s)return;s.cv=s.cv||[];const b=R.br||{};s.cv.push({t:Date.now(),i:b.i||0,g:(b.g||[]).slice()});smPrune(s);save();vib();R.br=null;closeSheet();render();toast('آفرین! '+s.cv.length+' هوس رد کردی')}
/* شمارنده‌ی زنده */
setInterval(()=>{const now=Date.now();document.querySelectorAll('[data-smt]').forEach(el=>{const h=H(el.dataset.smt);if(!h||!SM(h))return;const ms=now-smLast(h),t=el.dataset.f==='s'?durShort(ms):durText(ms);if(el.innerHTML!==t)el.innerHTML=t});
 document.querySelectorAll('[data-smb]').forEach(el=>{const h=H(el.dataset.smb);if(!h||!SM(h))return;const p=durP(now-smLast(h));el.querySelectorAll('[data-u]').forEach(b=>{const v=String(p[b.dataset.u]);if(b.textContent!==v)b.textContent=v})})},1000);
/* فرم: پیش‌تنظیم سیگار */
function smFormFrom(h){const s=h.sm;if(!s)return null;const q=new Date(+s.q||Date.now());return{on:!s.off,m:s.m||'quit',q:smLocal(q),pd:String(s.pd||''),pp:s.pp?String(s.pp):'',pk:String(s.pk||20),cap:String(s.cap!=null?s.cap:''),stOn:s.st>0,st:String(s.st>0?s.st:7)}}
function smLocal(d){return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())+'T'+pad(d.getHours())+':'+pad(d.getMinutes())}
function smFormNew(){return{on:true,m:'quit',q:smLocal(new Date()),pd:'',pp:'',pk:'20',cap:'',stOn:true,st:'7'}}
function smQHint(v){const t=Date.parse(v||'');if(!isFinite(t))return '';const d=new Date(t);return jl(iso(d))+' '+jp(iso(d))[0]+' · ساعت '+hm(d)}
function smForm(){const S=F.sm;const fld=(id,lab,v,ph,hint)=>'<label class="smf"><span>'+lab+'</span><input id="'+id+'" inputmode="decimal" autocomplete="off" placeholder="'+ph+'" value="'+esc(v)+'">'+(hint?'<small>'+hint+'</small>':'')+'</label>';
 let x='<div class="seg smm"><button type="button" data-fsmm="quit" class="'+(S.m==='quit'?'on':'')+'" aria-pressed="'+(S.m==='quit')+'">ترک کامل</button><button type="button" data-fsmm="cut" class="'+(S.m==='cut'?'on':'')+'" aria-pressed="'+(S.m==='cut')+'">کم کردن تدریجی</button></div>';
 if(S.m==='quit')x+='<p class="fhint">از یک لحظه‌ی مشخص کنار می‌گذاری؛ شمارنده‌ی بدون سیگار، پس‌انداز و بهبود بدن را می‌بینی.</p>'
  +'<label class="smf"><span>زمان ترک</span><input id="fsq" type="datetime-local" value="'+esc(S.q)+'"><small id="fsqh" class="num">'+smQHint(S.q)+'</small></label>'
  +'<div class="smf2">'+fld('fspd','قبلاً روزی چند نخ؟',S.pd,'مثلاً 15')+fld('fspk','نخ در هر بسته',S.pk,'20')+'</div>'
  +fld('fspp','قیمت هر بسته (تومان)',S.pp,'مثلاً 120000');
 else x+='<p class="fhint">هر نخ را با یک ضربه ثبت می‌کنی؛ روزی که زیر سقف بمانی روز موفق است و رکوردت را می‌سازد.</p>'
  +'<div class="smf2">'+fld('fspd','الان روزی چند نخ؟',S.pd,'مثلاً 15')+fld('fscap','سقف روزانه‌ی شروع',S.cap,'مثلاً 12')+'</div>'
  +'<div class="rw2 smst"><div class="tx"><b>کم کردن خودکار سقف</b><small>هر چند روز یک نخ از سقف کم شود (تا صفر)</small></div>'+sw('data-fsmst',S.stOn,'کم کردن خودکار سقف')+'</div>'
  +(S.stOn?fld('fsst','هر چند روز؟',S.st,'7'):'')
  +'<div class="smf2">'+fld('fspp','قیمت هر بسته (تومان)',S.pp,'مثلاً 120000')+fld('fspk','نخ در هر بسته',S.pk,'20')+'</div>';
 return x}
function smSync(){const S=F&&F.sm;if(!S)return;[['fsq','q'],['fspd','pd'],['fspp','pp'],['fspk','pk'],['fscap','cap'],['fsst','st']].forEach(a=>{const el=$('#'+a[0]);if(el)S[a[1]]=el.value})}
/* ساخت داده‌ی h.sm از فرم؛ داده‌های قبلی (ثبت‌ها، هوس‌ها) نگه داشته می‌شوند */
function smBuild(old){const S=F.sm,pd=num(S.pd),pp=S.pp.trim()?num(S.pp):0,pk=S.pk.trim()?num(S.pk):20;
 if(!(pd>0)){toast(S.m==='quit'?'بنویس قبلاً روزی چند نخ می‌کشیدی':'بنویس الان روزی چند نخ می‌کشی');return null}
 if(!(pp>=0)){toast('قیمت بسته باید عدد باشد');return null}if(!(pk>0)){toast('تعداد نخ در بسته باید بیشتر از صفر باشد');return null}
 const s=Object.assign({ev:[],cv:[]},old||{});delete s.off;s.pd=pd;s.pp=Math.round(pp);s.pk=Math.round(pk);
 if(S.m==='quit'){let t=Date.parse(S.q||'');if(old&&old.m==='quit'&&!old.off&&old.q&&smLocal(new Date(+old.q))===S.q)t=+old.q;if(!isFinite(t)){toast('زمان ترک را مشخص کن');return null}if(t>Date.now()+6e4){toast('زمان ترک نمی‌تواند در آینده باشد');return null}
  if(old&&old.m==='cut'&&!old.off){s.pre=(s.pre||0)+smPhase(H(F.id),old);s.ce=todayIso()}
  s.m='quit';s.q=t}
 else{const cap=num(S.cap),st=S.stOn?Math.round(num(S.st)):0;if(!(cap>=0)){toast('سقف روزانه را بنویس');return null}if(S.stOn&&!(st>0)){toast('فاصله‌ی کم کردن سقف را به روز بنویس');return null}
  const capChanged=!old||old.m!=='cut'||old.cap!==Math.round(cap)||(old.st||0)!==st;
  s.m='cut';s.cap=Math.round(cap);s.st=st;if(capChanged)s.cs=todayIso();if(!old||old.m!=='cut'||old.off){if(old&&old.m==='quit'&&!old.off)s.pre=(s.pre||0)+smPhase(H(F.id),old);s.s=Date.now()}}
 return s}
/* کارت اشتراکی */
function smShareLine(h){const s=SM(h);if(!s)return '';const sv=smSave(h);if(s.m==='quit'){const ms=Date.now()-smLast(h),d=Math.floor(ms/DAY);return (d>=1?d+' روز':durShort(ms))+' بدون سیگار'+(sv.amt>0?' · '+cp(sv.amt)+' تومان':'')}
 return streaks(h.id).cur+' روز زیر سقف'+(sv.amt>0?' · '+cp(sv.amt)+' تومان':'')}

/* ---------- weekly review ---------- */
const weekStart=d=>addDays(d,-wd(d));
const pct=n=>'\u200E'+n+'%\u200E';
function weekLabel(ws){const a=jp(ws),b=jp(addDays(ws,6));return a[2]+' '+JM[a[1]-1]+' تا '+b[2]+' '+JM[b[1]-1]}
const RVQ=['چی خوب پیش رفت؟','کجا گیر کردی؟','هدف هفته‌ی بعد'];
function reviewData(ws){const T=todayIso(),days=[];for(let i=0;i<7;i++){const d=addDays(ws,i);if(d<=T)days.push(d)}
 const end=days[days.length-1]||ws,r=rate(null,days);let perfect=0;days.forEach(d=>{const s=dayStat(d,null);if(s.n&&s.done)perfect++});
 const cnt=h=>days.filter(d=>active(h,d)&&!D.frozen[d]).length,mx=Math.max(0,...D.habits.map(cnt)),hs=D.habits.filter(h=>cnt(h)>=Math.min(2,mx)&&cnt(h)>0).map(h=>({h:h,r:rate(h.id,days)})).sort((a,b)=>b.r-a.r);
 const sk=D.habits.map(h=>({h:h,s:streaks(h.id,end).cur})).filter(x=>x.s>=2).sort((a,b)=>b.s-a.s).slice(0,3);
 return{days:days,r:r,perfect:perfect,best:hs[0]||null,worst:hs.length>1?hs[hs.length-1]:null,sk:sk,all:streaks(null,end).cur}}
function reviewCard(T){const ws=weekStart(T);if(wd(T)!==6||!D.habits.length||D.reviews[ws]||D.rvx[ws])return '';
 return '<div class="rvc"><span class="ico">'+uiIcon('🗓')+'</span><div class="tx"><b>وقت مرور هفته است</b><small>چند دقیقه به هفته‌ای که گذشت نگاه کن</small></div><button class="mini" data-rvopen="'+ws+'">شروع مرور</button><button class="rvx" data-rvx="'+ws+'" aria-label="پنهان کردن تا هفته‌ی بعد">'+uiIcon('✕')+'</button></div>'}
function reviewNotice(T){const ws=weekStart(T);if(wd(T)!==6||!D.habits.length||D.reviews[ws]||D.rvx[ws])return null;
 return{k:'rv',ico:'🗓',tx:'<span><b>وقت مرور هفته</b></span>',act:'<button class="mini ns-a" data-rvopen="'+ws+'">شروع مرور</button><button class="rvx" data-rvx="'+ws+'" aria-label="پنهان کردن تا هفته‌ی بعد">'+uiIcon('✕')+'</button>'}}
function rvItem(k){const x=D.reviews[k]||{},t=(x.a||x.c||x.b||'').replace(/\s+/g,' ').slice(0,70);return '<button class="nt" data-rvopen="'+k+'"><span class="e">'+uiIcon('🗓')+'</span><div><b class="num">'+weekLabel(k)+(x.r!=null?' · '+pct(x.r):'')+'</b><span>'+esc(t||'بدون متن')+'</span></div></button>'}
function reviewStatsCard(){const ks=Object.keys(D.reviews).sort().reverse().slice(0,6);
 return '<div class="card"><h3 class="hrow">مرور هفتگی<button class="mini" data-rvopen="">مرور این هفته</button></h3>'+(ks.length?ks.map(rvItem).join(''):'<p class="fhint">هر جمعه هفته‌ات را مرور کن: چی خوب بود، کجا گیر کردی و هدف هفته‌ی بعد.</p>')+'</div>'}
function reviewSheet(ws){const d=reviewData(ws),rv=D.reviews[ws]||{},T=todayIso();R.sheet={t:'rv',ws:ws};
 const past=Object.keys(D.reviews).filter(k=>k!==ws).sort().reverse().slice(0,8);
 const hb=(x,lab,ic)=>'<div class="stat"><span class="ic">'+uiIcon(ic)+'</span><b class="rvh">'+(x?hi(x.h.e)+' '+esc(x.h.n)+' <span class="num">'+pct(Math.round(x.r*100))+'</span>':'—')+'</b><span>'+lab+'</span></div>';
 const skl=d.sk.length?'<div class="rvs">'+d.sk.map(x=>'<span class="chip2" style="--c:'+habitColor(x.h)+'">'+hi(x.h.e)+' '+esc(x.h.n)+' <b class="num">'+uiIcon('🔥')+' '+x.s+'</b></span>').join('')+'</div>':'<p class="fhint">این هفته رکورد پیاپی‌ای بالای 2 روز نداشتی؛ هفته‌ی بعد از یک عادت شروع کن.</p>';
 openSheet('<div class="sh"><span class="e">'+uiIcon('🗓')+'</span><div><b>مرور هفتگی</b><span class="num">'+weekLabel(ws)+(ws===weekStart(T)?' · این هفته':'')+'</span></div></div>'
 +'<div class="rate" style="margin-bottom:14px"><span class="rg'+(d.r>=1?' full':'')+(d.r<=0?' z':'')+'">'+ring(d.r,16)+'<b class="num">'+Math.round(d.r*100)+'%<small>تکمیل هفته</small></b></span><div class="rvk"><div><b class="num">'+d.perfect+'</b><span>روز کامل</span></div><div><b class="num">'+d.all+'</b><span>رکورد پیاپی کل</span></div></div></div>'
 +'<div class="stats">'+hb(d.best,'بهترین عادت هفته','💪')+hb(d.worst,'نیازمند توجه','🌧')+'</div>'
 +'<div class="lbl">'+uiIcon('🔥')+' رکوردهای پیاپی</div>'+skl
 +RVQ.map((q,i)=>'<div class="lbl">'+q+'</div><textarea id="rq'+(i+1)+'" aria-label="'+q+'" class="rvq" maxlength="400" placeholder="'+['مثلاً هر روز صبح ورزش کردم','مثلاً شب‌ها دیر خوابیدم','مثلاً هر روز 20 دقیقه مطالعه'][i]+'">'+esc(rv['abc'[i]]||'')+'</textarea>').join('')
 +'<div class="two" style="margin-top:16px"><button class="btn blk" data-rvsave="1">'+(rv.t?'به‌روزرسانی مرور':'ذخیره‌ی مرور')+'</button><button class="btn g blk" data-rvshare="1">'+uiIcon('↗')+'کارت اشتراکی</button></div>'
 +(past.length?'<div class="lbl">مرورهای قبلی</div>'+past.map(rvItem).join(''):''))}
function saveReview(){const ws=R.sheet&&R.sheet.ws;if(!ws)return;const a=[1,2,3].map(i=>($('#rq'+i)||{value:''}).value.trim());
 if(!a.some(Boolean)){toast('حداقل به یکی از سؤال‌ها جواب بده');return}
 const d=reviewData(ws);D.reviews[ws]={a:a[0],b:a[1],c:a[2],r:Math.round(d.r*100),t:Date.now()};save();vib();render();reviewSheet(ws);toast('مرور هفته ذخیره شد')}

/* ---------- share card (story 1080×1920) ---------- */
function shareBtn(id){return '<button class="btn g blk" data-share="'+id+'" style="margin-top:10px">'+uiIcon('↗')+'کارت اشتراکی</button>'}
const SF='Vazirmatn,"Noto Sans Arabic",Tahoma,sans-serif';
function fontReady(){try{if(document.fonts&&document.fonts.load)return Promise.race([Promise.all([document.fonts.load('800 60px Vazirmatn'),document.fonts.load('500 30px Vazirmatn')]),new Promise(r=>setTimeout(r,2500))]).catch(()=>{})}catch(e){}return Promise.resolve()}
function cssV(n,fb){try{const v=getComputedStyle(document.documentElement).getPropertyValue(n).trim();return /^#|^rgb/.test(v)?v:fb}catch(e){return fb}}
function svgImg(svg,color,size){return new Promise(res=>{if(!svg||svg.indexOf('<svg')!==0){res(null);return}const s=svg.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" width="'+size+'" height="'+size+'" ').replace(/currentColor/g,color);const im=new Image();im.onload=()=>res(im);im.onerror=()=>res(null);im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s)})}
function cardBase(){const dark=document.documentElement.dataset.mode==='dark',th=THEMES[D.set.theme]||THEMES.gold;
 const P={dark:dark,y:cssV('--y',th.y),t:cssV('--t',th.t),bg:cssV('--bg',dark?'#101712':'#FFFBEB'),s1:cssV('--s1',dark?'#18221b':'#ffffff'),tx:cssV('--tx',dark?'#F4F1EA':'#1C1917'),mu:cssV('--mu',dark?'#A8A29E':'#78716C'),line:dark?'rgba(255,255,255,.10)':'rgba(28,25,23,.10)'};
 const W=1080,HH=1920,c=document.createElement('canvas');c.width=W;c.height=HH;const x=c.getContext('2d');
 x.fillStyle=P.bg;x.fillRect(0,0,W,HH);
 const g=x.createRadialGradient(W*.8,120,40,W*.8,120,1100);g.addColorStop(0,P.y.charAt(0)==='#'?hexA(P.y,dark?.28:.22):P.y);g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,W,HH);
 const g2=x.createRadialGradient(80,HH-80,40,80,HH-80,900);g2.addColorStop(0,P.t.charAt(0)==='#'?hexA(P.t,dark?.2:.14):P.t);g2.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g2;x.fillRect(0,0,W,HH);
 x.direction='rtl';x.textBaseline='alphabetic';
 const rr=(a,b,w,h,r)=>{x.beginPath();x.moveTo(a+r,b);x.arcTo(a+w,b,a+w,b+h,r);x.arcTo(a+w,b+h,a,b+h,r);x.arcTo(a,b+h,a,b,r);x.arcTo(a,b,a+w,b,r);x.closePath()};
 const fit=(t,w0,max,maxW)=>{let s=max;x.font=w0+' '+s+'px '+SF;while(s>28&&x.measureText(t).width>maxW){s-=4;x.font=w0+' '+s+'px '+SF}return s};
 const wrap=(t,maxW,maxL)=>{const ws=String(t||'').replace(/\s+/g,' ').trim().split(' '),L=[];let cur='';ws.forEach(w=>{const n=cur?cur+' '+w:w;if(x.measureText(n).width>maxW&&cur){L.push(cur);cur=w}else cur=n});if(cur)L.push(cur);if(L.length>maxL){L.length=maxL;L[maxL-1]=L[maxL-1].replace(/\s*\S+$/,'')+' …'}return L};
 return{W:W,HH:HH,c:c,x:x,P:P,rr:rr,fit:fit,wrap:wrap}}
async function cardBrand(k){const x=k.x,P=k.P,W=k.W;
 const leaf='<svg viewBox="0 0 40 40" fill="none"><path d="M20 32V19" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/><path d="M20 21c-7.8.2-12-3.8-12-10 7.7-.2 12 3.8 12 10Z" fill="currentColor"/><path d="M20 16c.2-6.5 4.2-10 10.5-10-.1 6.5-4.2 10-10.5 10Z" fill="currentColor"/><path d="M13 32h14" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/></svg>';
 const im=await svgImg(leaf,P.y,96);x.textAlign='center';x.fillStyle=P.tx;x.font='800 54px '+SF;const tw=x.measureText('عادت‌نگار').width;
 const total=tw+24+84,left=(W-total)/2;if(im)x.drawImage(im,left+tw+24,98,84,84);x.textAlign='right';x.fillText('عادت‌نگار',left+tw,160);
 x.textAlign='center';x.fillStyle=P.mu;x.font='500 34px '+SF;x.fillText('هر روز، کمی بهتر',W/2,226);
 x.fillStyle=P.mu;x.font='600 30px '+SF;x.fillText('عادت‌نگار · هر روز، کمی بهتر',W/2,k.HH-96)}
function dotState(h,d,T){if(d>T)return 'fu';if(D.frozen[d])return 'fz';if(h&&!active(h,d))return 'off';const st=dayStat(d,h?h.id:null);if(!st.n)return 'off';if(st.p>=1)return 'ok';if(st.p>0)return 'pt';return 'no'}
function drawDot(k,cx,cy,r,s,col){const x=k.x,P=k.P;x.beginPath();x.arc(cx,cy,r,0,Math.PI*2);
 if(s==='ok'){x.fillStyle=col;x.fill()}else if(s==='pt'){x.fillStyle=col.charAt(0)==='#'?hexA(col,.4):col;x.fill()}else if(s==='fz'){x.fillStyle=P.dark?'rgba(147,197,253,.45)':'rgba(59,130,246,.28)';x.fill()}
 else if(s==='no'){x.lineWidth=5;x.strokeStyle=P.dark?'rgba(255,255,255,.22)':'rgba(28,25,23,.2)';x.stroke()}
 else{x.fillStyle=P.dark?'rgba(255,255,255,.08)':'rgba(28,25,23,.07)';x.fill()}}
async function shareHabit(id){const h=H(id);if(!h)return;toast('در حال ساخت کارت…',1200);await fontReady();
 const k=cardBase(),x=k.x,P=k.P,W=k.W,T=todayIso(),col=habitColor(h),sk=streaks(h.id);await cardBrand(k);
 x.fillStyle=col.charAt(0)==='#'?hexA(col,P.dark?.22:.16):col;x.beginPath();x.arc(W/2,560,190,0,Math.PI*2);x.fill();
 x.lineWidth=6;x.strokeStyle=col.charAt(0)==='#'?hexA(col,.5):col;x.stroke();
 const im=await svgImg(HabitIcons.render(h.e),col,220);if(im)x.drawImage(im,W/2-110,450,220,220);else{x.textAlign='center';x.font='170px '+SF;x.fillStyle=P.tx;x.fillText(h.e,W/2,620)}
 x.textAlign='center';x.fillStyle=P.tx;k.fit(h.n,'800',96,900);x.fillText(h.n,W/2,880);
 x.fillStyle=P.mu;x.font='500 36px '+SF;x.fillText(SM(h)?tgText0(h):h.ty==='bad'?'ترک · '+tgText0(h):tgText0(h)+' · '+sched(h),W/2,950);
 const fire=await svgImg(uiIcon('🔥'),P.y,90);x.font='800 230px '+SF;const ns=String(sk.cur),nw=x.measureText(ns).width;x.fillStyle=P.y;x.fillText(ns,W/2-(fire?50:0),1200);if(fire)x.drawImage(fire,W/2+nw/2-20,1080,100,100);
 x.fillStyle=P.tx;x.font='700 46px '+SF;x.fillText(SM(h)&&SM(h).m==='cut'?'روز پیاپی زیر سقف':h.ty==='bad'?'روز پاک پیاپی':'روز پیاپی',W/2,1280);
 x.fillStyle=P.mu;x.font='500 34px '+SF;x.fillText('بهترین رکورد '+sk.best+' روز · '+sk.total+' روز موفق',W/2,1340);
 let svLine='';if(SM(h))svLine=smShareLine(h);else if(h.ty==='bad'){const s=savings(h);if(s&&s.amt>0)svLine='با ترکش '+cp(s.amt)+' تومان نگه داشتم'}const off=svLine?30:0;
 if(svLine){x.textAlign='center';x.fillStyle=P.t;x.font='700 36px '+SF;x.fillText(svLine,W/2,1392)}
 k.rr(90,1400+off,W-180,380-off,48);x.fillStyle=P.dark?'rgba(255,255,255,.05)':'rgba(255,255,255,.7)';x.fill();x.lineWidth=2;x.strokeStyle=P.line;x.stroke();
 x.textAlign='right';x.fillStyle=P.tx;x.font='700 36px '+SF;x.fillText('30 روز اخیر',W-140,1470+off);
 let ok=0;for(let i=0;i<30;i++){const d=addDays(T,-29+i),s=dotState(h,d,T);if(s==='ok')ok++;const row=Math.floor(i/10),c=i%10,cx=W-160-c*84,cy=1540+off+row*80;drawDot(k,cx,cy,28,s,col)}
 x.textAlign='left';x.fillStyle=P.mu;x.font='600 32px '+SF;x.fillText(ok+' از 30',140,1470+off);
 shareOut(k.c,'habit-'+todayIso()+'.png',h.n)}
function tgText0(h){if(SM(h))return SM(h).m==='quit'?'ترک کامل سیگار':'سقف امروز '+smCap(h,todayIso())+' نخ';if(h.ty==='bad')return h.cost>0?cp(h.cost)+' تومان هر بار':'بدون لغزش';if(h.ty==='chk')return h.st.length+' مرحله';return h.ty==='cnt'?nf(h.tg)+' بار':h.ty==='min'?fmin(h.tg):nf(h.tg)+(h.u?' '+h.u:'')}
async function shareReview(ws){ws=ws||weekStart(todayIso());const rvIn=[1,2,3].map(i=>($('#rq'+i)||{value:''}).value.trim()),rv=D.reviews[ws]||{};const goal=rvIn[2]||rv.c||'',good=rvIn[0]||rv.a||'';
 toast('در حال ساخت کارت…',1200);await fontReady();const d=reviewData(ws),k=cardBase(),x=k.x,P=k.P,W=k.W,T=todayIso();await cardBrand(k);
 x.textAlign='center';x.fillStyle=P.tx;x.font='800 96px '+SF;x.fillText('مرور هفته',W/2,420);x.fillStyle=P.mu;x.font='600 40px '+SF;x.fillText(weekLabel(ws),W/2,490);
 const cx=W/2,cy=760,r=190;x.lineWidth=40;x.lineCap='round';x.strokeStyle=P.dark?'rgba(255,255,255,.1)':'rgba(28,25,23,.08)';x.beginPath();x.arc(cx,cy,r,0,Math.PI*2);x.stroke();
 if(d.r>0){x.strokeStyle=d.r>=1?P.y:P.t;x.beginPath();x.arc(cx,cy,r,-Math.PI/2,-Math.PI/2+Math.PI*2*Math.min(1,d.r));x.stroke()}x.lineCap='butt';
 x.fillStyle=P.tx;x.font='800 120px '+SF;x.fillText(Math.round(d.r*100)+'%',cx,cy+40);x.fillStyle=P.mu;x.font='600 34px '+SF;x.fillText('تکمیل هفته',cx,cy+95);
 for(let i=0;i<7;i++){const dd=addDays(ws,i),s=dotState(null,dd,T),px=W-180-i*120;drawDot(k,px,1080,36,s,P.y);x.fillStyle=P.mu;x.font='600 30px '+SF;x.textAlign='center';x.fillText(WS[i],px,1160)}
 const line=(lab,v,y0,colr)=>{x.textAlign='right';x.fillStyle=P.mu;x.font='600 34px '+SF;x.fillText(lab,W-120,y0);x.textAlign='left';x.fillStyle=colr||P.tx;x.font='700 38px '+SF;let t=v||'—';while(t.length>4&&x.measureText(t).width>560)t=t.slice(0,-2);if(t!==(v||'—'))t+='…';x.fillText(t,120,y0)};
 x.direction='rtl';line('بهترین عادت',d.best?d.best.h.n+' · '+pct(Math.round(d.best.r*100)):'',1250);line('روز کامل',d.perfect+' روز',1315);line('رکورد پیاپی',d.all+' روز',1380,P.y);
 if(goal||good){x.font='600 40px '+SF;const GL=k.wrap(goal||good,W-280,4);k.rr(90,1430,W-180,120+GL.length*58,44);x.fillStyle=P.dark?'rgba(255,255,255,.05)':'rgba(255,255,255,.7)';x.fill();x.lineWidth=2;x.strokeStyle=P.line;x.stroke();
  x.textAlign='right';x.fillStyle=P.y;x.font='800 38px '+SF;x.fillText(goal?'هدف هفته‌ی بعد':'چی خوب پیش رفت',W-140,1500);x.fillStyle=P.tx;x.font='600 40px '+SF;GL.forEach((l,i)=>x.fillText(l,W-140,1570+i*58))}
 shareOut(k.c,'week-review-'+ws+'.png','مرور هفته')}
function shareOut(c,name,title){c.toBlob(b=>{if(!b){toast('ساخت تصویر ممکن نشد');return}const u=URL.createObjectURL(b);R.share={b:b,name:name,title:title,u:u};R.sheet={t:'shr'};
 const can=(()=>{try{return !!(navigator.canShare&&navigator.canShare({files:[new File([b],name,{type:'image/png'})]}))}catch(e){return false}})();
 openSheet('<div class="sh"><span class="e">'+uiIcon('↗')+'</span><div><b>کارت اشتراکی</b><span>برای استوری آماده است</span></div></div><img class="shimg" src="'+u+'" alt="پیش‌نمایش کارت اشتراکی">'
 +'<div class="two" style="margin-top:14px">'+(can?'<button class="btn blk" data-shgo="1">'+uiIcon('↗')+'اشتراک‌گذاری</button>':'')+'<button class="btn '+(can?'g ':'')+'blk" data-shdl="1">'+uiIcon('📥')+'ذخیره‌ی تصویر</button></div>')},'image/png')}
function shareGo(){const s=R.share;if(!s)return;const f=new File([s.b],s.name,{type:'image/png'});try{navigator.share({files:[f],title:s.title}).catch(e=>{if(!e||e.name!=='AbortError'){dlFile(s.name,s.b,'image/png');toast('تصویر ذخیره شد')}})}catch(e){dlFile(s.name,s.b,'image/png');toast('تصویر ذخیره شد')}}
/* ---------- csv ---------- */
function csvQ(s){return '"'+String(s).replace(/"/g,'""')+'"'}
function exportCsv(){const r=['تاریخ شمسی,تاریخ میلادی,عادت,مقدار,هدف,درصد'];Object.keys(D.logs).sort().forEach(d=>{const j=jp(d);Object.keys(D.logs[d]).forEach(id=>{const h=H(id);if(!h)return;const v=D.logs[d][id];const sm=SM(h);r.push([j[0]+'/'+pad(j[1])+'/'+pad(j[2]),d,csvQ(h.n),v,h.ty==='bad'?(sm&&smCut(sm,d)?smCap(h,d):0):h.tg,Math.round(pv(h,v,d)*100)].join(','))})});dlFile('habits-'+todayIso()+'.csv','\uFEFF'+r.join('\n'),'text/csv;charset=utf-8');toast('فایل CSV ذخیره شد')}
function parseCsvLine(l){const o=[];let c='',q=false;for(let i=0;i<l.length;i++){const ch=l[i];if(q){if(ch==='"'){if(l[i+1]==='"'){c+='"';i++}else q=false}else c+=ch}else if(ch==='"')q=true;else if(ch===','){o.push(c);c=''}else c+=ch}o.push(c);return o}
function importCsv(file){const rd=new FileReader();rd.onload=()=>{const lines=String(rd.result).replace(/^\uFEFF/,'').split(/\r?\n/).filter(Boolean);let ok=0,skip=0;R.noChk=true;
 lines.slice(1).forEach(l=>{const c=parseCsvLine(l),d=(c[1]||'').trim(),h=D.habits.find(x=>x.n===(c[2]||'').trim()),v=num(c[3]);if(/^\d{4}-\d{2}-\d{2}$/.test(d)&&h&&v>=0){setVal(h.id,d,v);ok++}else skip++});
 R.noChk=false;checkBadges(true);render();toast('وارد شد: '+ok+' ردیف'+(skip?' ('+skip+' ردیف نامعتبر یا بدون عادتِ هم‌نام)':''))};rd.readAsText(file)}
/* ---------- settings view ---------- */
function sw(attr,on,label){return '<button class="sw'+(on?' on':'')+'" '+attr+'="1" role="switch" aria-checked="'+!!on+'" aria-label="'+label+'"></button>'}
function uiIcon(key){const p={
'check':'<path d="m5 12.5 4.2 4.2L19 7"/>',
'chev-d':'<path d="m6 9 6 6 6-6"/>',
'chev-l':'<path d="m15 6-6 6 6 6"/>',
'chev-r':'<path d="m9 6 6 6-6 6"/>',
'up':'<path d="M12 19V5m-6 6 6-6 6 6"/>',
'down':'<path d="M12 5v14m-6-6 6 6 6-6"/>',
'trend-up':'<path d="m3 17 6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
'trend-down':'<path d="m3 7 6 6 4-4 8 8"/><path d="M15 17h6v-6"/>',
'edit':'<path d="m4 20 1-4.5L15.5 5a2.1 2.1 0 0 1 3 3L8 18.5 4 20Z"/><path d="m13.5 7 3 3"/>',
'reset':'<path d="M4 12a8 8 0 1 0 2.4-5.7L4 8.5"/><path d="M4 4v4.5h4.5"/>',
'play':'<path d="M8 5.5v13a1 1 0 0 0 1.5.9l10-6.5a1 1 0 0 0 0-1.7l-10-6.5A1 1 0 0 0 8 5.5Z"/>',
'stop':'<rect x="6" y="6" width="12" height="12" rx="2.5"/>',
'plus':'<path d="M12 5v14M5 12h14"/>',
'more':'<circle cx="6" cy="12" r="1.2" fill="currentColor"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/><circle cx="18" cy="12" r="1.2" fill="currentColor"/>',
'level':'<path d="m12 3 2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.3 6.8 19.1l1-5.8L3.5 9.2l5.9-.9L12 3Z"/>',
'medal':'<circle cx="12" cy="14" r="6"/><path d="m8.5 9.2-3-6.2h4.5l2 4m3.5 2.2 3-6.2H14l-2 4"/>',
'⚠':'<path d="M10.3 4.2 2.8 17.5A2 2 0 0 0 4.5 20h15a2 2 0 0 0 1.7-2.5L13.7 4.2a2 2 0 0 0-3.4 0Z"/><path d="M12 9v4m0 3h.01"',
'🌗':'<path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11Z"/><path d="M16 3v4M14 5h4"/>',
'🧩':'<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>',
'🎨':'<path d="M12 3a9 9 0 1 0 0 18h1.2a2 2 0 0 0 1.3-3.5 1.7 1.7 0 0 1 1.1-3h1.9A4.5 4.5 0 0 0 22 10c0-4-4.5-7-10-7Z"/><path d="M7.5 10h.01M10 7.5h.01M15 7.5h.01M17.5 10h.01"/>',
'🔔':'<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"/><path d="M10 21h4"/>',
'🌙':'<path d="M20.2 15.3A8.5 8.5 0 0 1 8.7 3.8 8.5 8.5 0 1 0 20.2 15.3Z"/>',
'⏰':'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 1.5M5 3 3 5M19 3l2 2M9 2h6"/>',
'📳':'<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M4 8v8M20 8v8M10 17h4"/>',
'🔊':'<path d="M4 10v4h4l5 4V6l-5 4H4Z"/><path d="M17 9a5 5 0 0 1 0 6M19 5a10 10 0 0 1 0 14"/>',
'💾':'<path d="M5 3h12l4 4v14H3V3h2Z"/><path d="M7 3v6h10V3M7 21v-8h10v8"/>',
'📥':'<path d="M12 3v11m0 0 4-4m-4 4-4-4"/><path d="M4 16v4h16v-4"/>',
'📤':'<path d="M12 15V4m0 0 4 4m-4-4-4 4"/><path d="M4 16v4h16v-4"/>',
'📊':'<path d="M4 20V10m5 10V4m5 16v-7m5 7V7"/><path d="M2 20h20"/>',
'🗑':'<path d="M4 7h16M10 11v6m4-6v6M6 7l1 14h10l1-14M9 7V4h6v3"/>',
'🏆':'<path d="M8 21h8m-4-4v4M7 4h10v5a5 5 0 0 1-10 0V4Z"/><path d="M7 6H4v2a4 4 0 0 0 4 4m9-6h3v2a4 4 0 0 1-4 4"/>',
'🔥':'<path d="M12 22a7 7 0 0 0 7-7c0-4-3-6-3-10-2 2-3 4-3 6-2-1-3-3-3-5-4 3-5 6-5 9a7 7 0 0 0 7 7Z"/><path d="M12 22a3 3 0 0 0 3-3c0-2-2-3-2-5-2 2-4 3-4 5a3 3 0 0 0 3 3Z"/>',
'✅':'<circle cx="12" cy="12" r="9"/><path d="m8 12 2.5 2.5L16 9"/>',
'📅':'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>',
'💪':'<path d="M6 8v8m12-8v8M3 10v4m18-4v4M6 12h12"/>',
'🕘':'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
'🎯':'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
'🖼':'<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9" r="1.5"/><path d="m21 15-5-5L5 20"/>',
'🌧':'<path d="M7 16a4 4 0 0 1 .7-8 5.5 5.5 0 0 1 10.7 1.4A3.5 3.5 0 0 1 18 16"/><path d="m9 19-1 2m6-2-1 2m6-2-1 2"/>'
,
'❄':'<path d="M12 2v20M4 7l16 10M20 7 4 17"/><path d="m9 4 3-2 3 2m-6 16 3 2 3-2M4 10 4 7l3-1m10 12 3-1v-3M20 10V7l-3-1M7 18l-3-1v-3"',
'⏱':'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6m-3 0v3"',
'🌱':'<path d="M12 21v-8"/><path d="M12 15c-5 0-8-2.8-8-7.5 4.8 0 8 2.7 8 7.5Z"/><path d="M12 11c0-4.7 3-7.5 8-7.5 0 4.7-3 7.5-8 7.5Z"/>',
'🎉':'<path d="m12 3 1.5 5.5L19 10l-5.5 1.5L12 17l-1.5-5.5L5 10l5.5-1.5L12 3Z"/><path d="m19 16 .7 2.3L22 19l-2.3.7L19 22l-.7-2.3L16 19l2.3-.7L19 16ZM5 2l.6 2.4L8 5l-2.4.6L5 8l-.6-2.4L2 5l2.4-.6L5 2Z"/>',
'🔍':'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
'📋':'<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M8 9h8M8 13h8M8 17h5"/>',
'📝':'<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9Z"/><path d="M14 3v6h6M8 13h8m-8 4h8"/>',
'✨':'<path d="m12 3 1.3 5.7L19 10l-5.7 1.3L12 17l-1.3-5.7L5 10l5.7-1.3L12 3ZM19 16l.7 2.3L22 19l-2.3.7L19 22l-.7-2.3L16 19l2.3-.7L19 16Z"/>',
'👍':'<path d="M7 10v11H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3Zm0 0 5-8a3 3 0 0 1 2 3v4h4a3 3 0 0 1 3 3l-2 7a3 3 0 0 1-3 2H7"/>',
'☁':'<path d="M7 18a4.5 4.5 0 0 1-.6-9A6 6 0 0 1 18 8.6 4.7 4.7 0 0 1 17.5 18Z"/><path d="M12 11v5m-2.2-2.2L12 16l2.2-2.2"/>',
'↗':'<path d="M12 15V3m0 0L8 7m4-4 4 4"/><path d="M8 11H6a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2h-2"/>',
'💸':'<rect x="2.5" y="6" width="19" height="12" rx="2"/><circle cx="12" cy="12" r="2.6"/><path d="M6 9.5v.01M18 14.5v.01"/>',
'🗓':'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/><path d="m9 15 2 2 4-4"/>',
'✕':'<path d="M6 6l12 12M18 6 6 18"/>',
'🔑':'<circle cx="8" cy="15" r="4"/><path d="m11 12 9-9m-3 3 3 3m-6 0 2 2"/>',
'🚬':'<path d="M2.5 13h13v4h-13z"/><path d="M15.5 13h3v4h-3m3.5-4.5v5M17 3.5c0 1.8 2 2 2 3.8S17 9.5 17 11"/>',
'wind':'<path d="M3 8h10a3 3 0 1 0-3-3M3 12h15a3 3 0 1 1-3 3M3 16h7"/>',
'heart':'<path d="M12 20s-7.5-4.6-7.5-10.2A4.2 4.2 0 0 1 12 7.3a4.2 4.2 0 0 1 7.5 2.5C19.5 15.4 12 20 12 20Z"/>',
'hourglass':'<path d="M6 3h12M6 21h12M7 3c0 4 5 6 5 9s-5 5-5 9M17 3c0 4-5 6-5 9s5 5 5 9"/>',
'flag':'<path d="M5 21V4m0 0h12l-2.5 4L17 12H5"/>'
};return '<svg class="ui-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'+(p[key]||'<circle cx="12" cy="12" r="8"/>')+'</svg>'}
function srow(ico,cls,title,sub,ctl){return '<div class="rw2"><span class="ico '+cls+'">'+uiIcon(ico)+'</span><div class="tx"><b>'+title+'</b>'+(sub?'<small>'+sub+'</small>':'')+'</div>'+(ctl||'')+'</div>'}
function sbtn(ico,cls,title,sub,attr){return '<button class="rw2" '+attr+'="1"><span class="ico '+cls+'">'+uiIcon(ico)+'</span><div class="tx"><b>'+title+'</b>'+(sub?'<small>'+sub+'</small>':'')+'</div><span class="ar">'+uiIcon('chev-l')+'</span></button>'}
function vSet(){
 const xp=D.stats.xp||0,lv=D.stats.lv||1,lo=50*(lv-1)*(lv-1),hi=50*lv*lv,p=Math.max(0,Math.min(1,(xp-lo)/(hi-lo))),nb=Object.keys(D.badges).length,mode=D.set.mode||'dark';
 const icoSeg='<div class="mseg">'+[['normal','عادی'],['line','خطی']].map(a=>'<button data-ic="'+a[0]+'" class="'+((D.set.ico||'normal')===a[0]?'on':'')+'" aria-pressed="'+((D.set.ico||'normal')===a[0])+'">'+a[1]+'</button>').join('')+'</div>';
 const modeSeg='<div class="mseg">'+[['dark','تاریک'],['light','روشن'],['auto','خودکار']].map(a=>'<button data-md="'+a[0]+'" class="'+(mode===a[0]?'on':'')+'" aria-pressed="'+(mode===a[0])+'">'+a[1]+'</button>').join('')+'</div>';
 const themes='<div class="ths">'+Object.keys(THEMES).map(k=>'<button data-th="'+k+'" class="'+(D.set.theme===k?'on':'')+'" aria-pressed="'+(D.set.theme===k)+'" style="--a:'+THEMES[k].y+';--b:'+(THEMES[k].tiffany||THEMES[k].t)+'" aria-label="تم '+THEMES[k].n+'"><i></i><span>'+THEMES[k].n+'</span></button>').join('')+'</div>';
 return '<div class="hd"><div class="ttl"><h1>تنظیمات</h1></div></div>'
 +'<div class="prof"><span class="av num">'+lv+'</span><div class="pi"><b>سطح '+lv+'</b><span class="num">'+xp+' امتیاز · '+nb+' نشان · '+Math.max(0,hi-xp)+' امتیاز تا سطح بعد</span><div class="bar"><i style="width:'+(p*100).toFixed(1)+'%"></i></div></div></div>'
 +'<div class="gt">ظاهر</div><div class="grp">'+srow('🌗','b','حالت نمایش','',modeSeg)+srow('🧩','t','سبک آیکن عادت‌ها','',icoSeg)+'<div class="rw2 wr"><span class="ico">'+uiIcon('🎨')+'</span><div class="tx"><b>رنگ اصلی</b></div>'+themes+'</div></div>'
 +'<div class="gt">یادآوری‌ها</div><div class="grp">'+srow('🔔','t','اعلان مرورگر','فقط وقتی برنامه باز یا در پس‌زمینه‌ی مرورگر است',sw('data-notif',D.set.notif,'اعلان'))+srow('level','y','جمله‌ی انگیزشی','هنگام باز کردن برنامه',sw('data-oq',D.set.oq!==false,'جمله‌ی انگیزشی'))+srow('🌙','b','یادآور شبانه','اگر عادتی ناتمام ماند',sw('data-nudge',D.set.nudge,'یادآور شبانه'))+(D.set.nudge?srow('⏰','g','ساعت یادآور','','<input type="time" id="nt" aria-label="ساعت یادآور شبانه" value="'+D.set.nudgeT+'">'):'')+'</div>'
 +'<div class="gt">بازخورد</div><div class="grp">'+srow('📳','g','لرزش','',sw('data-vib',D.set.vib,'لرزش'))+srow('🔊','g','صدا','موقع کامل شدن عادت',sw('data-snd',D.set.snd,'صدا'))+'</div>'
 +(window.HabitSync?HabitSync.settingsHTML():'')
 +'<div class="gt">داده‌ها</div><div class="grp">'+sbtn('💾','t','ذخیره‌ی بکاپ','فایل کامل برای نگهداری','data-bk')+sbtn('📥','t','بازیابی از بکاپ','','data-rs')+sbtn('📊','b','خروجی CSV','برای اکسل و گوگل‌شیت','data-csv')+sbtn('📤','b','واردکردن CSV','با همان قالب خروجی','data-csvin')+'</div>'
 +'<div class="gt">پاک‌سازی</div><div class="grp"><button class="rw2 dng" data-wipe="1"><span class="ico r">'+uiIcon('🗑')+'</span><div class="tx"><b>پاک کردن همه‌ی داده‌ها</b><small>این کار برگشت‌پذیر نیست</small></div></button></div>'
 +'<input type="file" id="rsf" accept=".json,application/json" hidden><input type="file" id="csvf" accept=".csv,text/csv" hidden>'
 +'<div class="ver">عادت‌ها · نسخه‌ی <span dir="ltr">1.6.1</span></div>'}
if(window.matchMedia)try{matchMedia('(prefers-color-scheme: light)').addEventListener('change',()=>{if((D.set.mode||'dark')==='auto')applyTheme()})}catch(e){}


/* ---------- جمله‌ی انگیزشی هنگام باز شدن ---------- */
const OPENQ=[
['تا رنج نبری، گنج میسر نشود.','سعدی'],
['توانا بود هر که دانا بود / ز دانش دل پیر برنا بود','فردوسی'],
['ز کوشش به هر چیز خواهی رسید / به هر کار، کوشش بباید کشید','فردوسی'],
['چو کوشش نباشد، تن زورمند / نیارد سرِ کامجویی به بند','فردوسی'],
['رهرو آن نیست که گه تند و گهی خسته رود / رهرو آن است که آهسته و پیوسته رود','سعدی'],
['قطره‌قطره جمع گردد، وانگهی دریا شود.','ضرب‌المثل'],
['ما همان چیزی هستیم که بارها انجامش می‌دهیم.','ویل دورانت'],
['لازم نیست عالی باشی تا شروع کنی؛ باید شروع کنی تا عالی شوی.','زیگ زیگلار'],
['انگیزه شروعت می‌کند، عادت نگهت می‌دارد.','جیم رون'],
['امروز همان روزی است که دیروز نگرانش بودی؛ ببین که از پسش برمی‌آیی.',''],
['یک درصد بهتر در روز، یعنی ۳۷ برابر بهتر در یک سال.','جیمز کلیر'],
['تو به سطح هدف‌هایت نمی‌رسی؛ به سطح سیستم‌هایت سقوط می‌کنی.','جیمز کلیر'],
['زنجیره را نشکن. فقط امروز را تیک بزن.',''],
['کار کوچکی که انجام شود، بهتر از کار بزرگی است که فقط برنامه‌اش ریخته شود.',''],
['نظم یعنی انتخاب بین چیزی که الان می‌خواهی و چیزی که بیشتر می‌خواهی.',''],
['هر بار که عادتی را انجام می‌دهی، به آدمی که می‌خواهی باشی رأی می‌دهی.','جیمز کلیر'],
['سختیِ امروز، قدرتِ فرداست.',''],
['آهسته رفتن عیبی ندارد؛ ایستادن عیب دارد.',''],
['اگر امروز کم داری، کم انجام بده؛ ولی انجام بده.',''],
['هیچ‌کس با یک روز ورزش قوی نشد، و هیچ‌کس با یک روز تنبلی شکست نخورد. تکرار مهم است.',''],
['بیدار شو، نفس بکش، شروع کن.',''],
['هر که را صبر نیست، حکمت نیست.','سعدی'],
['دیر آمدن بهتر از هرگز نیامدن است؛ امروز برگرد.',''],
['تو مجبور نیستی همه‌چیز را امروز درست کنی؛ فقط یک قدم.',''],
['بسیار سفر باید تا پخته شود خامی','سعدی'],
['سایه‌ی حق بر سر بنده بود / عاقبت جوینده یابنده بود','مولوی'],
['دست از طلب ندارم تا کام من برآید / یا تن رسد به جانان یا جان ز تن برآید','حافظ'],
['هر که نامخت از گذشت روزگار / نیز ناموزد ز هیچ آموزگار','رودکی'],
['هنر برتر از گوهر آمد پدید','فردوسی'],
['بیا تا جهان را به بد نسپریم / به کوشش همه دست نیکی بریم','فردوسی'],
['زندگی صحنه‌ی یکتای هنرمندی ماست / هر کسی نغمه‌ی خود خواند و از صحنه رود','ژاله اصفهانی'],
['خواستن، توانستن است.','ضرب‌المثل'],
['کار نیکو کردن از پُر کردن است.','ضرب‌المثل'],
['گر صبر کنی، ز غوره حلوا سازی.','ضرب‌المثل'],
['سفر هزار فرسنگی با یک گام آغاز می‌شود.','لائوتزو'],
['بهترین زمان کاشتن درخت بیست سال پیش بود؛ دومین بهترین زمان، همین حالاست.','ضرب‌المثل چینی'],
['از کسی که ده‌هزار ضربه را یک بار تمرین کرده نمی‌ترسم؛ از کسی می‌ترسم که یک ضربه را ده‌هزار بار تمرین کرده.','بروس لی'],
['شکست نخوردم؛ فقط ده‌هزار راه پیدا کردم که کار نمی‌کند.','توماس ادیسون'],
['نظم، پلِ میان هدف‌ها و دستاوردهاست.','جیم رون'],
['موفقیت، جمع تلاش‌های کوچکی است که روز به روز تکرار می‌شوند.','رابرت کولیر'],
['آنچه مرا نکشد، قوی‌ترم می‌کند.','نیچه'],
['سختی‌ها ذهن را قوی می‌کنند، همان‌طور که کار، بدن را.','سنکا'],
['به آنچه در اختیار توست بپرداز؛ بقیه را رها کن.','اپیکتتوس'],
['عادت‌ها بهره‌ی مرکبِ پیشرفت شخصی‌اند.','جیمز کلیر'],
['امروز فقط باید از دیروزِ خودت بهتر باشی، نه از بقیه.',''],
['انجام دادنِ ناقص، از انجام ندادنِ کامل بهتر است.',''],
['دو دقیقه شروع کن؛ بقیه‌اش خودش می‌آید.',''],
['کسی که هر روز کمی می‌رود، از کسی که گاهی می‌دود جلو می‌زند.',''],
['حالِ خوب را منتظر نمان؛ با کار، حال خوب می‌سازی.',''],
['هر روز یک آجر؛ آخرش یک دیوار.',''],
['تو داری آدمِ فردایت را می‌سازی. امروز خوب بسازش.',''],
['کوچک شروع کن، ولی شروع کن.',''],
['یک روز بد، یک زندگی بد نیست. برگرد سر مسیر.',''],
['هیچ موجی بی‌وقفه نیست؛ تو اما می‌توانی بی‌وقفه پارو بزنی.',''],
['نتیجه دیر می‌آید، ولی می‌آید. ادامه بده.',''],
['اراده تمام می‌شود؛ عادت می‌ماند. عادت بساز.',''],
['دو روز پشت سر هم جا نینداز؛ این تنها قانون است.',''],
['آدم‌های موفق انگیزه‌ی بیشتری ندارند؛ برنامه‌ی بهتری دارند.',''],
['امروز را برای خودت ثبت کن، نه برای کس دیگری.',''],
['سخت است؟ پس ارزشش را دارد.',''],
['تغییر بزرگ، از انتخاب‌های کوچکِ تکراری ساخته می‌شود.',''],
['وقتی دلت نمی‌خواهد، همان وقتی است که حساب می‌شود.',''],
['پیشرفت، خطی نیست؛ ولی جمع‌شدنی است.',''],
['به خودت قول بده و این بار پایش بمان.',''],
['خستگی را بشناس، ولی بهش فرمان نده.',''],
['آن کسی که می‌خواهی باشی، همین کار کوچک را امروز انجام می‌داد.',''],
['تیکِ امروز، اعتماد به نفسِ فرداست.',''],
['ذهنت را با یک کارِ تمام‌شده آرام کن.',''],
['کامل بودن لازم نیست؛ حاضر بودن لازم است.',''],
['هر صبح یک صفحه‌ی سفید است؛ بنویسش.',''],
['کم ولی همیشه، بهتر از زیاد ولی گاهی.',''],
['تو از بهانه‌هایت بزرگ‌تری.',''],
['آهسته باش، ولی نایست.',''],
['عادت خوب، هدیه‌ای است که به خودِ آینده‌ات می‌دهی.',''],
['اولین قدم همیشه سخت‌ترین است؛ بعدش فقط راه رفتن است.',''],
['امروز را از دست نده، فردا خودش می‌آید.',''],
['هر بار که ادامه می‌دهی، نسخه‌ی قوی‌ترِ خودت را تمرین می‌کنی.',''],
['بدنت را حرکت بده، ذهنت دنبالش می‌آید.',''],
['یک لیوان آب، یک صفحه کتاب، یک قدم پیاده‌روی؛ همین‌ها زندگی را عوض می‌کنند.',''],
['وقتی خسته شدی استراحت کن، نه اینکه تسلیم شوی.',''],
['جایی که هستی مهم نیست؛ جهتی که می‌روی مهم است.',''],
['با خودت مهربان باش، ولی سخت‌گیر هم بمان.',''],
['انگیزه مثل دوش گرفتن است؛ باید هر روز تکرارش کنی.','زیگ زیگلار'],
['سکوِ پرشِ فردا، کارِ امروز است.',''],
['شروع کردن، نیمی از کار است.','ضرب‌المثل'],
['هیچ‌وقت برای شروعِ دوباره دیر نیست.',''],
['ذره‌ذره، کوه می‌شود.',''],
['تو مسئولِ تلاشی، نه نتیجه. تلاشت را بکن.',''],
['امروز یک دلیل پیدا کن، نه یک بهانه.',''],
['پایداری یعنی برگشتن، حتی بعد از افتادن.',''],
['هر عادتی که امروز می‌کاری، فردا سایه‌اش را می‌بینی.',''],
['تمرکز روی سیستم، نه روی هدف.',''],
['زمان به هر حال می‌گذرد؛ بگذار به نفع تو بگذرد.',''],
['یک ساعت کمتر گوشی، یک ساعت بیشتر زندگی.',''],
['بهترین نسخه‌ی تو، از دلِ همین روزهای معمولی بیرون می‌آید.',''],
['اگر نمی‌توانی بدوی، راه برو؛ اگر نمی‌توانی راه بروی، بخز؛ ولی جلو برو.','مارتین لوتر کینگ'],
['هر روز، کمی بهتر.','عادت‌نگار'],
['قهرمان‌ها در روزهایی ساخته می‌شوند که کسی نگاهشان نمی‌کند.',''],
['کار امروز را به فردا نینداز.','ضرب‌المثل'],
['از جایی که هستی شروع کن، با هر چه داری، هر کاری که می‌توانی.','آرتور اش'],
['امشب به خودت بگو: امروز کم نگذاشتم.','']];
function openQuote(){
 if(D.set.oq===false)return;
 let bag=[];try{bag=JSON.parse(localStorage.getItem('habit-oq-bag101')||'[]')}catch(e){}
 bag=bag.filter(i=>i>=0&&i<OPENQ.length);
 if(!bag.length){bag=OPENQ.map((_,i)=>i);for(let i=bag.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[bag[i],bag[j]]=[bag[j],bag[i]]}}
 const k=bag.pop();try{localStorage.setItem('habit-oq-bag101',JSON.stringify(bag))}catch(e){}
 const q=OPENQ[k],H_=new Date().getHours(),gr=H_<5?'شب بخیر':H_<12?'صبح بخیر':H_<17?'روز بخیر':'عصر بخیر';
 const lines=q[0].split(' / ').map(esc).join('<br>');
 const c=$('#cheer');c.style.setProperty('--c','var(--prog)');c.style.setProperty('--d','6.5s');
 c.innerHTML='<div class="chc oq"><span class="chb">'+uiIcon('level')+'</span><div class="cht"><div class="cht1"><b>'+gr+'</b></div><p class="cht2 oqt">'+lines+'</p>'+(q[1]?'<p class="oqa">— '+esc(q[1])+'</p>':'')+'</div><span class="chw"><i class="chm"></i></span></div>';
 c.classList.add('on');clearTimeout(cheerT);cheerT=setTimeout(hideCheer,6500)}
let oqHid=0;document.addEventListener('visibilitychange',()=>{if(document.hidden)oqHid=Date.now();else if(oqHid&&Date.now()-oqHid>30*60e3){oqHid=0;setTimeout(openQuote,500)}});
applyTheme();checkBadges(true);render();setTimeout(tick,1500);
setTimeout(openQuote,700);

window.__app={D:()=>D,R:R,render:render,save:save,toast:toast,esc:esc,uiIcon:uiIcon,jl:jl,WD:WD,wd:wd,todayIso:todayIso,
 setD:o=>{D=norm(o);applyTheme();checkBadges(true);if(!R.sheet)render()},norm:norm,seed:seed,key:KEY};
if(window.HabitSync)HabitSync.init(window.__app);
})();

document.addEventListener('visibilitychange',()=>{if(document.hidden&&R.nt){clearTimeout(R.nt);R.nt=0;const x=$('#ntx');if(x)nSave(R.sel,x.value)}});
