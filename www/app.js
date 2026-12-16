'use strict';
const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)];
const {autoChecks,convertLegacy,dayDiff,toMin,ymd,pad,parse,dueOn,itemsFor,progress,fireKey,validateItem,validateBackup,validateShop,conflicts}=Logic;
const DAYN=['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'],WORD=[6,0,1,2,3,4,5];
const CATS={
 meal:{breakfast:['الإفطار','🍳'],snack1:['سناك الصباح','🍎'],lunch:['الغداء','🥗'],snack2:['سناك العصر','🥜'],dinner:['العشاء','🍲'],drink:['المشروبات','🍋']},
 skin:{am:['روتين الصباح','☀️'],pm:['روتين المساء','🌙']},
 hair:{shampoo:['شامبو','🧴'],conditioner:['بلسم','💧'],mask:['ماسك','🫧'],leavein:['ليف إن','✨'],serum:['سيروم','💫'],oil:['زيت','🌿'],treatment:['علاج','💆'],trim:['قص الأطراف','✂️']}};
const TYPEN={meal:'وجبة / مشروب',skin:'منتج عناية بالبشرة',hair:'عناية بالشعر',move:'تمرين',read:'قراءة',try:'حاجة جديدة'};
CATS.move={strength:['تمارين قوة منزلية','💪'],cardio:['كارديو','🏃‍♀️'],walk:['مشي','🚶‍♀️'],yoga:['يوجا وتمدد','🧘‍♀️']};
CATS.read={book:['كتاب','📖'],article:['مقال','📰'],learn:['تعلّم','🎓']};
CATS.try={food:['جديد في الأكل','🍽️'],place:['مكان جديد','📍'],skill:['مهارة','🎨'],kind:['لطف','💛'],other:['أخرى','✨']};
const PRE=`ارتدي ملابس مريحة وحذاءً رياضيًا مناسبًا، واختاري مكانًا آمنًا وأرضية غير زلقة.
اشربي كوب ماء قبل التمرين بساعة تقريبًا، وابقي الماء قريبًا منك.
تجنّبي الوجبات الثقيلة قبل التمرين بساعتين تقريبًا. وجبة خفيفة قبله مناسبة لمعظم الناس.
لو عندك إصابة أو مرض مزمن أو حمل أو لم تتمرني منذ فترة طويلة، استشيري الطبيب قبل البدء.
ابدئي بما تتحمّلينه وزيدي تدريجيًا. التمرين الصحيح أهم من العدد.
توقّفي فورًا لو شعرتِ بألم حاد أو دوخة أو ضيق في التنفس.`;
const WARM=`امشي في المكان ٢-٣ دقائق بإيقاع خفيف.
دوري الكتفين للخلف ١٠ مرات ثم للأمام ١٠ مرات.
دوري الذراعين دوائر صغيرة ثم أكبر.
دوري الورك ببطء ١٠ مرات لكل اتجاه.
اثني الركبتين بخفة (نصف سكوات بلا وزن) ١٠ مرات.
تنفّسي بعمق وبانتظام طوال الإحماء.`;
const COOL=`امشي ببطء ٣-٥ دقائق حتى يهدأ نبضك وتنفّسك.
تمدّدي الفخذ الأمامي ٢٠-٣٠ ثانية لكل ساق، دون ألم.
تمدّدي الفخذ الخلفي ٢٠-٣٠ ثانية لكل ساق.
تمدّدي السمانة والكتفين ٢٠-٣٠ ثانية لكل جهة.
تنفّسي بعمق ٥ مرات مع إرخاء الجسم.
اشربي ماءً، ويمكنك تناول وجبة خفيفة بعد التمرين.`;
const tp=(cat,name,goal,ing,steps,notes)=>({type:'move',cat,name,time:'17:30',days:[0,2,4],every:0,ing,steps,notes,kcal:'',pcat:'',goal,remind:true,pre:PRE,warm:WARM,cool:COOL,img:''});
const TPL=[
 tp('strength','تمرين منزلي للمبتدئين','٢٠-٢٥ دقيقة',[{n:'سكوات',q:'10-12',u:'مرة'},{n:'ضغط مائل (يدان على حائط أو طاولة ثابتة)',q:'8-10',u:'مرة'},{n:'جسر الأرداف',q:'12',u:'مرة'},{n:'اندفاع للأمام',q:'8',u:'لكل ساق'},{n:'بلانك',q:'20-30',u:'ثانية'}],
`سكوات: القدمان بعرض الكتفين. انزلي للخلف كأنك تجلسين على كرسي، الركبتان في اتجاه أصابع القدم، الظهر مستقيم، الكعبان ثابتان على الأرض. اصعدي بدفع الأرض بقدميك.
ضغط مائل: اليدان أسفل الكتفين، الجسم خط مستقيم من الرأس للكعبين، شدّي البطن. اثني الكوعين قريبًا من الجسم ثم ادفعي للأعلى.
جسر الأرداف: استلقي على الظهر، الركبتان مثنيتان والقدمان على الأرض. ارفعي الورك بعصر الأرداف حتى يصير الجسم خطًا مستقيمًا من الكتفين للركبتين دون تقوّس أسفل الظهر، ثم انزلي ببطء.
اندفاع: خطوة واسعة للأمام، انزلي حتى تنثني الركبتان قرب ٩٠ درجة، الركبة الأمامية فوق الكاحل والجذع مستقيم. ادفعي بالقدم الأمامية للعودة.
بلانك: الكوعان تحت الكتفين، الجسم خط مستقيم، شدّي البطن والأرداف، النظر للأرض ولا تحبسي النفس. ابدئي من الركبتين إن احتجتِ.`,
 'جولتان إلى ثلاث، وراحة ٣٠-٦٠ ثانية بين التمارين. الأعداد قابلة للتعديل حسب قدرتك.'),
 tp('walk','مشي سريع','٣٠ دقيقة',[],
`ابدئي بمشي هادئ ٥ دقائق، ثم زيدي السرعة حتى تتحدثي بصعوبة بسيطة.
الظهر مستقيم والنظر للأمام والكتفان مسترخيان، والذراعان تتحركان بحرية.
اخطي من الكعب إلى مقدمة القدم، بحذاء مريح.
اختمي بـ ٥ دقائق مشي هادئ.`,''),
 tp('yoga','تمدد ويوجا خفيفة','١٥ دقيقة',[{n:'القطة والبقرة',q:'8-10',u:'مرات'},{n:'وضع الطفل',q:'30-60',u:'ثانية'},{n:'تمدد الفخذ الخلفي جالسة',q:'30',u:'ثانية لكل ساق'}],
`القطة والبقرة: على اليدين والركبتين، اليدان تحت الكتفين والركبتان تحت الورك. مع الزفير قوّسي الظهر للأعلى وأنزلي الرأس، ومع الشهيق انزلي البطن وارفعي النظر برفق.
وضع الطفل: اجلسي على كعبيك، مدّي الذراعين للأمام وأرخي الجبهة على الأرض، وتنفّسي بعمق.
تمدد الفخذ الخلفي: ساق ممدودة وأخرى مثنية، انحني للأمام من الورك بظهر مستقيم حتى شدّ خفيف لا ألم.`,'لا تُجبري جسمك على أي وضع مؤلم.')];
const IDEAS=[{t:'جرّبي وصفة صحية جديدة',c:'food'},{t:'امشي في طريق مختلف عن المعتاد',c:'place'},{t:'اتصلي بصديقة لم تكلميها من فترة',c:'kind'},{t:'تعلّمي ٥ كلمات بلغة جديدة',c:'skill'},{t:'اكتبي ٣ أشياء ممتنّة لها اليوم',c:'other'},{t:'جرّبي مشروب أعشاب جديدًا',c:'food'},{t:'رتّبي ركنًا صغيرًا في بيتك',c:'other'},{t:'استمعي لبودكاست جديد',c:'skill'},{t:'ارسمي أو لوّني ١٠ دقائق',c:'skill'},{t:'قدّمي مجاملة صادقة لشخص',c:'kind'},{t:'تذوّقي فاكهة لم تأكليها من قبل',c:'food'},{t:'زوري مكانًا هادئًا قريبًا منك',c:'place'}];
const S={items:[],logs:{},meta:{settings:{goal:8,notif:false},notified:{},snooze:{},shop:[],chal:null},date:ymd(new Date()),tab:'home',care:'skin',rt:'am'};
const NATIVE=!!(window.Capacitor&&Capacitor.isNativePlatform&&Capacitor.isNativePlatform());
const PL=n=>window.Capacitor&&Capacitor.Plugins&&Capacitor.Plugins[n];
let nsig='';
let db,FB=null,pendImg='',dlgRes=null;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const catInfo=i=>(CATS[i.type]||{})[i.cat]||['','✨'];

/* ---------- IndexedDB ---------- */
function openDB(){return new Promise((res,rej)=>{const r=indexedDB.open('livaya',1);
 r.onupgradeneeded=()=>{const d=r.result;d.createObjectStore('items',{keyPath:'id'});d.createObjectStore('logs');d.createObjectStore('meta')};
 r.onsuccess=()=>{db=r.result;res()};r.onerror=()=>rej(r.error)})}
const tx=(s,m,f)=>new Promise((res,rej)=>{const t=db.transaction(s,m);const o=f(t.objectStore(s));t.oncomplete=()=>res(o&&o.result);t.onerror=()=>rej(t.error);t.onabort=()=>rej(t.error)});
const put=(s,v,k)=>tx(s,'readwrite',o=>k===undefined?o.put(v):o.put(v,k));
const del=(s,k)=>tx(s,'readwrite',o=>o.delete(k));
const getAll=s=>tx(s,'readonly',o=>o.getAll());
const getKeys=s=>tx(s,'readonly',o=>o.getAllKeys());
const getOne=(s,k)=>tx(s,'readonly',o=>o.get(k));
const clearS=s=>tx(s,'readwrite',o=>o.clear());
async function loadAll(){
 S.items=await getAll('items');
 const ks=await getKeys('logs'),vs=await getAll('logs');S.logs={};ks.forEach((k,i)=>S.logs[k]=vs[i]);
 for(const k of ['settings','notified','snooze','seeded','shop','chal']){const v=await getOne('meta',k);if(v!==undefined)S.meta[k]=v}
}
const saveMeta=k=>put('meta',S.meta[k],k);
const getLog=d=>S.logs[d]||(S.logs[d]={done:{},water:0});
const saveLog=d=>put('logs',S.logs[d],d);

/* ---------- UI helpers ---------- */
function toast(m,err){const t=$('#toast');t.textContent=m;t.className='on'+(err?' err':'');clearTimeout(toast.t);toast.t=setTimeout(()=>t.className='',2600)}
function sheet(h){const s=$('#sheet');s.innerHTML=`<div class="bd" data-a="close"></div><div class="pn">${h}</div>`;requestAnimationFrame(()=>s.classList.add('on'))}
function closeSheet(){const s=$('#sheet');s.classList.remove('on');setTimeout(()=>{if(!s.classList.contains('on'))s.innerHTML=''},300)}
function ask(msg,ok='تأكيد'){return new Promise(r=>{dlgRes=r;const d=$('#dlg');d.innerHTML=`<div class="bx"><p>${esc(msg)}</p><div class="btns"><button class="btn ghost" data-a="dlg" data-v="0">إلغاء</button><button class="btn warn" data-a="dlg" data-v="1">${esc(ok)}</button></div></div>`;d.classList.add('on')})}
function thumb(it,big){const e=catInfo(it)[1];return `<div class="th ${it.type}${big?' big':''}"><span>${e}</span>${it.img?`<img src="${it.img}" alt="" onerror="this.remove()">`:''}</div>`}
const freq=it=>it.once?('ليوم '+it.once):it.every>0?`كل ${it.every} يوم`:it.days.length===7?'يوميًا':WORD.filter(d=>it.days.includes(d)).map(d=>DAYN[d]).join('، ');
const nowHM=()=>{const n=new Date();return pad(n.getHours())+':'+pad(n.getMinutes())};

/* ---------- Views ---------- */
function row(it){const dn=!!getLog(S.date).done[it.id];
 return `<div class="row ${dn?'dn':''}" data-a="open" data-id="${it.id}">${thumb(it)}<div class="ri"><b>${esc(it.name)}</b><small>${catInfo(it)[0]}${it.remind?' 🔔':''}${it.sample?' · نموذج':''}</small></div><span class="tm">${it.time}</span><button class="ck" data-a="tog" data-id="${it.id}" aria-label="تم">${dn?'✓':''}</button></div>`}
const idea=()=>{const d=parse(S.date);return IDEAS[(Math.floor((d-new Date(d.getFullYear(),0,0))/864e5)+(S.ideaOff||0))%IDEAS.length]};
function ideaCard(){const i=idea(),has=S.items.some(x=>x.once===S.date&&x.name===i.t);return `<div class="card"><b>🌟 حاجة جديدة اليوم</b><p>${esc(i.t)}</p><div class="btns">${has?'<span class="chip s">مضافة لليوم ✓</span>':'<button class="btn" data-a="idea">جرّبيها اليوم</button>'}<button class="btn ghost" data-a="idea2">فكرة تانية</button></div></div>`}
function vHome(){
 const d=parse(S.date),today=S.date===ymd(new Date()),all=itemsFor(S.items,d),p=progress(S.items,S.logs[S.date],d),l=getLog(S.date),g=S.meta.settings.goal;
 const hr=new Date().getHours(),gr=hr<12?'صباح الخير':hr<18?'نهارك سعيد':'مساء الخير';
 const dl=d.toLocaleDateString('ar',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
 const meals=all.filter(i=>i.type==='meal'),care=all.filter(i=>i.type==='skin'||i.type==='hair'),hab=all.filter(i=>['move','read','try'].includes(i.type));
 const up=today?all.filter(i=>i.remind&&i.time>nowHM()&&!l.done[i.id]).slice(0,3):[];
 const list=a=>a.length?a.map(row).join(''):'<p class="empty">لا يوجد شيء مجدول</p>';
 return `<div class="brand"><b>LIVAYA</b><small>Live well. Care daily.</small></div>
 ${S.items.some(i=>i.sample)?`<div class="note">🌿 البيانات الحالية <b>نموذجية</b> للتجربة. عدّليها أو احذفيها من «المزيد».</div>`:''}
 <div class="card hero"><div><h2>${today?gr:'مراجعة يوم سابق'}</h2><p>${dl}</p>
 <div class="dnav"><button data-a="day" data-n="-1" aria-label="اليوم السابق">›</button><button data-a="day" data-n="1" aria-label="اليوم التالي">‹</button>${today?'':'<button style="width:auto;padding:0 12px;font-size:14px" data-a="day" data-n="0">اليوم</button>'}</div>
 <p>${p.done} من ${p.total} مكتملة</p></div><div class="ring" style="--p:${p.pct}"><b>${p.pct}%</b></div></div>
 ${chalCard()}
 ${up.length?`<div class="card"><b>التذكيرات القادمة</b><div class="chips" style="margin-top:8px">${up.map(i=>`<span class="chip s" data-a="open" data-id="${i.id}">${i.time} · ${esc(i.name)}</span>`).join('')}</div></div>`:''}
 <div class="card water"><button data-a="wat" data-n="-1" aria-label="أقل">−</button><div class="ri"><b>💧 الماء: ${l.water} / ${g} أكواب</b><div class="bar"><i style="width:${Math.min(100,l.water/g*100)}%"></i></div><small class="mu">${(l.water*0.25).toFixed(2).replace(/\.?0+$/,'')} لتر (الكوب ٢٥٠ مل)</small></div><button data-a="wat" data-n="1" aria-label="أكثر">+</button></div>
 <div class="card" data-a="shop" style="cursor:pointer"><b>🛒 المستلزمات الناقصة: ${SL().filter(x=>!x.done).length}</b><p class="mu" style="margin:2px 0 0">اضغطي لعرض القايمة</p></div>
 <div class="sec"><h3>وجبات اليوم</h3></div>${list(meals)}
 <div class="sec"><h3>عناية اليوم</h3></div>${list(care)}
 <div class="sec"><h3>عاداتي اليوم</h3></div>${list(hab)}${ideaCard()}
 <button class="fab" data-a="quick" aria-label="إضافة سريعة">+</button>`}
function vMeals(){
 const d=parse(S.date),start=new Date(d);start.setDate(d.getDate()-((d.getDay()+1)%7));
 const wk=[...Array(7)].map((_,i)=>{const x=new Date(start);x.setDate(start.getDate()+i);return x});
 const day=itemsFor(S.items,d).filter(i=>i.type==='meal'),kc=day.reduce((s,i)=>s+(Number(i.kcal)||0),0);
 return `<h2>التغذية</h2><div class="week">${wk.map(x=>`<button class="${ymd(x)===S.date?'on':''}" data-a="setday" data-d="${ymd(x)}"><small>${DAYN[x.getDay()]}</small><b>${x.getDate()}</b></button>`).join('')}</div>
 ${kc?`<p class="mu">إجمالي السعرات المُدخلة لهذا اليوم: ${kc}</p>`:''}
 ${Object.entries(CATS.meal).map(([k,v])=>{const a=day.filter(i=>i.cat===k);return `<div class="sec"><h3>${v[1]} ${v[0]}</h3><button class="add" data-a="new" data-type="meal" data-cat="${k}">+ إضافة</button></div>${a.length?a.map(row).join(''):'<p class="empty">لا شيء بعد</p>'}`}).join('')}`}
function crow(it,i,n){return `<div class="row" data-a="open" data-id="${it.id}">${thumb(it)}<div class="ri"><b>${esc(it.name)}</b><small>${catInfo(it)[0]}${it.pcat?' · '+esc(it.pcat):''} · ${it.time}</small><small>${it.goal?'🎯 '+esc(it.goal)+' · ':''}${freq(it)}${it.remind?' 🔔':''}${it.sample?' · نموذج':''}</small></div><div class="mv"><button data-a="mv" data-id="${it.id}" data-dir="-1" ${i?'':'disabled'} aria-label="أعلى">▲</button><button data-a="mv" data-id="${it.id}" data-dir="1" ${i<n-1?'':'disabled'} aria-label="أسفل">▼</button></div></div>`}
const grp=it=>S.items.filter(x=>x.type===it.type&&(it.type!=='skin'||x.cat===it.cat)).sort((a,b)=>(a.order||0)-(b.order||0));
const careSeg=()=>`<div class="seg">${[['skin','البشرة'],['hair','الشعر'],['habit','عاداتي']].map(([k,l])=>`<button class="${S.care===k?'on':''}" data-a="care" data-v="${k}">${l}</button>`).join('')}</div>`;
function vHabit(){
 const sec=(t,ty,cat,extra)=>{const a=S.items.filter(i=>i.type===ty).sort((x,y)=>(x.order||0)-(y.order||0));return `<div class="sec"><h3>${t}</h3><span>${extra||''}<button class="add" data-a="new" data-type="${ty}" data-cat="${cat}">+ إضافة</button></span></div>${a.length?a.map((it,i)=>crow(it,i,a.length)).join(''):'<p class="empty">لا شيء بعد</p>'}`};
 return `<h2>العناية</h2>${careSeg()}${sec('💪 التمارين','move','strength','<button class="add" data-a="tpl">من قالب</button>')}${sec('📖 القراءة','read','book')}${sec('🌟 حاجة جديدة','try','food')}`}
function vCare(){
 if(S.care==='habit')return vHabit();
 const sk=S.care==='skin',list=sk?S.items.filter(i=>i.type==='skin'&&i.cat===S.rt).sort((a,b)=>(a.order||0)-(b.order||0)):S.items.filter(i=>i.type==='hair').sort((a,b)=>(a.order||0)-(b.order||0));
 const cf=sk?conflicts(S.items).filter(m=>true):[];
 return `<h2>العناية</h2>${careSeg()}
 ${sk?`<div class="seg"><button class="${S.rt==='am'?'on':''}" data-a="rt" data-v="am">☀️ الصباح</button><button class="${S.rt==='pm'?'on':''}" data-a="rt" data-v="pm">🌙 المساء</button></div>`:''}
 ${cf.map(m=>`<div class="warn-box">⚠️ ${esc(m)}</div>`).join('')}
 <div class="sec"><h3>${sk?CATS.skin[S.rt][0]:'روتين الشعر'}</h3><button class="add" data-a="new" data-type="${sk?'skin':'hair'}" data-cat="${sk?S.rt:'shampoo'}">+ إضافة</button></div>
 ${list.length?list.map((it,i)=>crow(it,i,list.length)).join(''):'<p class="empty">أضيفي أول خطوة لروتينك</p>'}
 <p class="mu" style="font-size:13px">التنبيهات إرشادية عامة وليست نصيحة طبية. استشيري مختصة عند وجود حساسية أو حالة جلدية.</p>`}
const SL=()=>S.meta.shop||(S.meta.shop=[]);
function vShop(){
 const L=SL(),miss=L.filter(x=>!x.done).length;
 const sec=(t,c)=>{const a=L.filter(x=>x.cat===c).sort((x,y)=>x.done-y.done);return `<div class="sec"><h3>${t}</h3><button class="add" data-a="shopnew" data-cat="${c}">+ إضافة</button></div>${a.length?a.map(x=>`<div class="row ${x.done?'dn':''}" data-a="shopedit" data-id="${x.id}"><div class="ri"><b>${esc(x.name)}</b><small>${esc([x.qty,x.note].filter(Boolean).join(' · '))}</small></div><button class="ck" data-a="shoptog" data-id="${x.id}" aria-label="تم الشراء">${x.done?'✓':''}</button></div>`).join(''):'<p class="empty">لا شيء ناقص ✨</p>'}`};
 return `<div class="brand"><button class="add" data-a="tab" data-t="more">› رجوع</button></div><h2>🛒 المستلزمات</h2><p class="mu">${miss?miss+' ناقص':'كل شيء متوفر'}</p>${sec('🍽️ الطعام','food')}${sec('🧴 العناية (بشرة وشعر)','care')}<div class="btns"><button class="btn" data-a="shopshare">مشاركة الناقص</button><button class="btn ghost" data-a="shopclear">مسح المشتراة</button></div>`}
let SF=null;
function shopForm(b){
 SF=Object.assign({name:'',qty:'',cat:'food',note:''},b);
 sheet(`<h2>${SF.id?'تعديل':'إضافة'} مستلزم</h2><label>الاسم<input id="s-name" maxlength="60" value="${esc(SF.name)}"></label>
 <div class="two"><label>الكمية (اختياري)<input id="s-qty" maxlength="30" value="${esc(SF.qty)}"></label><label>النوع<select id="s-cat"><option value="food" ${SF.cat==='food'?'selected':''}>طعام</option><option value="care" ${SF.cat==='care'?'selected':''}>عناية</option></select></label></div>
 <label>ملاحظة (ماركة، مكان الشراء…)<input id="s-note" maxlength="80" value="${esc(SF.note)}"></label>
 <div class="btns"><button class="btn" data-a="shopsave">حفظ</button>${SF.id?'<button class="btn warn" data-a="shopdel">حذف</button>':''}<button class="btn ghost" data-a="close">إلغاء</button></div>`)}
const CT=[['أناقة ومظهر','لبس مرتب، تنسيق ألوان، واهتمام بالتفاصيل','تنسيق قطعة واحدة بعناية'],['العناية الشخصية','بشرة، شعر، نظافة ورائحة جميلة','غسل الوجه وترطيبه'],['القرآن والطاعات','ورد قرآن، صلاة، أذكار ودعاء','أذكار الصباح أو المساء'],['القراءة','١٠ صفحات على الأقل','صفحتان فقط'],['التعلم والتطوير','٣٠ دقيقة تعلّم أو مهارة جديدة','١٠ دقائق'],['الأكل والتغذية','وجبات مغذية ومنتظمة واهتمام بصحتك','وجبة مغذية واحدة وماء'],['الابتسامة والتفاؤل','ابتسمي، كوني لطيفة، وابتعدي عن التشاؤم','ابتسامة وكلمة طيبة'],['ترتيب الحياة','ترتيب المكان والمهام والاهتمام بالتفاصيل','ترتيب ركن واحد ٥ دقائق'],['الحركة والنشاط','مشي أو حركة لمدة ٢٠ دقيقة','٥ دقائق مشي أو تمدد'],['الراحة والنوم','نوم كافٍ ووقت هادئ لنفسك','١٠ دقائق راحة هادئة']];
const CQ=['لا تنتظري أن تصبح حياتك مثالية لتبدئي الاهتمام بنفسك.','أنتِ تستحقين أن تعيشي حياة تحبين تفاصيلها.','كل عادة جميلة تبنينها اليوم هي هدية لنفسك في المستقبل.','كوني أنيقة في مظهرك وكلامك وتصرفاتك.','لا تسمحي ليوم سيئ أن يقنعك أن حياتك كلها سيئة.','اقتربي من الله، واطمئني، وابذلي الأسباب.','لا تقارني نفسك بأحد، قارني نفسك بمن كنتِ بالأمس.','التغيير الحقيقي يحدث في الأيام التي لا يراكِ فيها أحد.','اهتمي بنفسك لأنك تستحقين، لا لتثبتي شيئًا لأحد.','خطوة صغيرة باستمرار أقوى من حماس كبير ينقطع.'];
const CH=()=>S.meta.chal||(S.meta.chal={start:'2026-12-05',checks:{},notes:{},remind:false,time:'09:00'});
const cday=d=>dayDiff(parse(d),parse(CH().start))+1;
const cdate=n=>{const x=parse(CH().start);x.setDate(x.getDate()+n-1);return ymd(x)};
const ceff=d=>{const m=CH().checks[d]||[],au=autoChecks(S.items,S.logs[d],parse(d));return {m,au,all:[...new Set([...m,...au])]}};
const csel=()=>{const td=ymd(new Date()),N=cday(td);return S.cd||(N<1?CH().start:N>60?cdate(60):td)};
function chalCard(){const n=cday(ymd(new Date())),e=ceff(ymd(new Date())).all.length,t=n<1?`يبدأ بعد ${1-n} يوم`:n>60?'اكتمل التحدي 🎉':`اليوم ${n} من 60 · ${e}/10`;
 return `<div class="card" data-a="chal" style="cursor:pointer"><b>🌿 أنا.. نسخة أجمل</b><p class="mu" style="margin:2px 0 6px">${t}</p><div class="bar"><i style="width:${n>60?100:n<1?0:e*10}%"></i></div></div>`}
function vChal(){
 const c=CH(),td=ymd(new Date()),N=cday(td),sel=csel(),n=cday(sel),e=ceff(sel),sc=e.all.length,v=S.cv||'today';
 let tot=0,beau=0,gold=0,el=0,wk=0;
 for(let k=1;k<=60;k++){const d=cdate(k);if(d>td)break;el++;const s=ceff(d).all.length;tot+=s;if(s>=7)beau++;if(s===10)gold++;if(N-k<7&&s>=7)wk++}
 const pct=el?Math.round(tot/(el*10)*100):0;
 const seg=`<div class="seg">${[['today','اليوم'],['cal','٦٠ يوم'],['note','مذكراتي'],['set','⚙️']].map(([k,l])=>`<button class="${v===k?'on':''}" data-a="cview" data-v="${k}">${l}</button>`).join('')}</div>`;
 const head=`<div class="brand"><button class="add" data-a="tab" data-t="home">› رجوع</button><small>${beau} يوم جميل · ${wk}/7 هذا الأسبوع</small></div><h2>أنا.. نسخة أجمل 🌿</h2><div class="card"><b>${N<1?'يبدأ بعد '+(1-N)+' يوم':N>60?'اكتمل التحدي 🎉':'اليوم '+N+' من 60'}</b><div class="bar"><i style="width:${Math.min(100,Math.max(0,N)/60*100)}%"></i></div><small class="mu">متوسط إنجازك ${pct}% · ${gold} يوم ذهبي 🏆</small></div>${seg}`;
 const dtl=parse(sel).toLocaleDateString('ar',{weekday:'long',day:'numeric',month:'long'});
 const nav=`<div class="dnav"><button data-a="cnav" data-n="-1" aria-label="السابق">›</button><b style="flex:1;text-align:center">${n>=1&&n<=60?'اليوم '+n+' · ':''}${dtl}</b><button data-a="cnav" data-n="1" aria-label="التالي">‹</button></div>`;
 let body='';
 if(v==='today'){
  const miss=sel===td&&n>1&&n<=60&&ceff(cdate(n-1)).all.length<7;
  const msg=sc>=10?'🏆 يوم ذهبي! كل المهام اكتملت.':sc>=7?'🌷 يوم جميل! خدي لحظة تقدّري نفسك.':miss?'امبارح عدّى.. ولا يهمك، النهارده صفحة جديدة 🤍':'خطوة صغيرة النهارده تكفي، والحد الأدنى بيتحسب ✨';
  const order=Array.from({length:10},(_,i)=>(((i+n*3)%10)+10)%10),focus=order.filter(i=>!e.all.includes(i)).slice(0,3);
  const trow=i=>{const on=e.all.includes(i),au=e.au.includes(i);return `<div class="row ${on?'dn':''}" data-a="ctog" data-i="${i}"><div class="ri"><b>${CT[i][0]}</b><small>${CT[i][1]}</small><small>🌱 الحد الأدنى كافٍ: ${CT[i][2]}${au?' · ✨ تلقائي من LIVAYA':''}</small></div><button class="ck" aria-label="تم">${on?'✓':''}</button></div>`};
  body=`${nav}<div class="note">${msg}</div><p class="mu" style="text-align:center">«${CQ[(((n-1)%10)+10)%10]}»</p><h3>🎯 ابدئي بالأقرب لك (${sc}/10)</h3>${focus.length?focus.map(trow).join(''):'<p class="empty">كل المهام اكتملت 🎉</p>'}<button class="add" data-a="cmore">${S.cAll?'إخفاء':'عرض'} باقي المهام</button>${S.cAll?order.filter(i=>!focus.includes(i)).map(trow).join(''):''}<p class="mu" style="font-size:13px">المهام المرتبطة (العناية، القراءة، الأكل، الحركة) تُحسب تلقائيًا لما تنجزيها في LIVAYA.</p>`;
 }else if(v==='cal'){
  body=`<div class="cgrid">${Array.from({length:60},(_,i)=>{const k=i+1,d=cdate(k),s=d>td?-1:ceff(d).all.length;return `<button data-a="cpick" data-d="${d}" class="${s>=10?'gold':s>=7?'done':''} ${d===sel?'sel':''} ${s<0?'fut':''}">${k}</button>`}).join('')}</div><p class="mu">أخضر = يوم جميل (٧ مهام أو أكثر) · ذهبي = كل المهام</p>`;
 }else if(v==='note'){
  body=`${nav}<label for="cnote">مذكرتي ${n>=1&&n<=60?'ليوم '+n:''}</label><textarea id="cnote" rows="9" placeholder="حاجة حلوة حصلت، فكرة اتعلمتيها، أو حاجة عايزة تحسنيها">${esc(c.notes[sel]||'')}</textarea><small class="mu" id="csaved">يتم الحفظ تلقائيًا على هذا الجهاز</small>`;
 }else{
  body=`<div class="card"><label>تاريخ بداية التحدي<input id="c-start" type="date" value="${c.start}"></label><label>موعدي مع نفسي (تذكير يومي)<input id="c-time" type="time" value="${c.time}"></label><label><span><input id="c-rem" type="checkbox" ${c.remind?'checked':''}> تفعيل التذكير اليومي</span></label><p class="mu" style="font-size:13px">التذكير يحتاج تفعيل التنبيهات من «المزيد».</p><div class="btns"><button class="btn" data-a="csave">حفظ</button><button class="btn ghost" data-a="cfromtoday">ابدئي من اليوم</button></div></div><div class="card"><b>📥 استيراد من تطبيق my best 60</b><p class="mu">اختاري ملف my-best-60-backup.json. يتم دمج تقدمك ومذكراتك دون حذف شيء.</p><div class="btns"><button class="btn ghost" data-a="cimport">اختيار الملف</button></div><input id="cimp" type="file" accept="application/json,.json" hidden></div>`;
 }
 return head+body}
let ct;function onCNote(e){const c=CH(),d=csel(),t=e.target.value;if(t.trim())c.notes[d]=t;else delete c.notes[d];clearTimeout(ct);ct=setTimeout(async()=>{await saveMeta('chal');const s=$('#csaved');if(s)s.textContent='اتحفظت مذكرتك ✓'},500)}
async function onCImport(e){
 const f=e.target.files[0];e.target.value='';if(!f)return;
 let o;try{o=JSON.parse(await f.text())}catch(_){return toast('الملف ليس JSON صالحًا',1)}
 const c=convertLegacy(o,CH().start);if(typeof c==='string')return toast(c,1);
 if(!await ask(`سيتم دمج ${Object.keys(c.checks).length} يومًا من my best 60 (بدءًا من ${CH().start}). لن يُحذف شيء. متابعة؟`,'دمج'))return;
 const h=CH();for(const [d,a] of Object.entries(c.checks))h.checks[d]=[...new Set([...(h.checks[d]||[]),...a])];
 for(const [d,t] of Object.entries(c.notes))if(!h.notes[d])h.notes[d]=t;
 await saveMeta('chal');render();toast('تم الدمج ✓')}
function vStats(){
 const g=S.meta.settings.goal,t=new Date(),days=[...Array(7)].map((_,i)=>{const x=new Date(t);x.setDate(t.getDate()-6+i);return x});
 const P=days.map(x=>progress(S.items,S.logs[ymd(x)],x)),W=days.map(x=>(S.logs[ymd(x)]||{}).water||0);
 const td=progress(S.items,S.logs[ymd(t)],t),dn=(f)=>{const it=itemsFor(S.items,t).filter(f),l=S.logs[ymd(t)]||{done:{}};return [it.filter(i=>l.done[i.id]).length,it.length]};
 const m=dn(i=>i.type==='meal'),c=dn(i=>i.type==='skin'||i.type==='hair'),hb=dn(i=>['move','read','try'].includes(i.type)),good=P.filter(p=>p.total&&p.pct>=80).length;
 return `<h2>التقدم</h2><div class="card hero"><div><b>اليوم</b><p>الوجبات: ${m[0]}/${m[1]}</p><p>العناية: ${c[0]}/${c[1]}</p><p>العادات: ${hb[0]}/${hb[1]}</p><p>الاستمرارية: ${good} من ٧ أيام بإنجاز ٨٠٪ أو أكثر</p></div><div class="ring" style="--p:${td.pct}"><b>${td.pct}%</b></div></div>
 <div class="card"><b>الإنجاز آخر ٧ أيام</b><div class="cols">${P.map((p,i)=>`<div><i style="height:${p.pct}%"></i>${days[i].getDate()}</div>`).join('')}</div></div>
 <div class="card"><b>الماء (الهدف ${g} أكواب)</b><div class="cols w">${W.map((w,i)=>`<div><i style="height:${Math.min(100,w/g*100)}%"></i>${w}</div>`).join('')}</div></div>
 <div class="card"><label for="rv" style="margin:0">مراجعة يوم سابق</label><input id="rv" type="date" max="${ymd(t)}" value="${S.date}"><div class="btns"><button class="btn" data-a="review">عرض اليوم</button></div></div>`}
function vMore(){
 const st=S.meta.settings,perm='Notification' in window?Notification.permission:'unsupported';
 const pl=NATIVE?{granted:st.notif?'مفعّلة ✅':'غير مفعّلة بعد',denied:'',default:'',unsupported:''}:{granted:'مفعّلة ✅',denied:'مرفوضة — فعّليها من إعدادات المتصفح للموقع',default:'غير مفعّلة بعد',unsupported:'غير مدعومة في هذا المتصفح'}[perm];
 const pst=NATIVE?(st.notif?'مفعّلة ✅':'غير مفعّلة بعد'):pl;
 return `<h2>المزيد</h2>
 <div class="card"><b>🔔 التنبيهات</b><p>الحالة: ${pst}</p><div class="btns"><button class="btn" data-a="notif">تفعيل التنبيهات</button><button class="btn ghost" data-a="ntest">تجربة تنبيه</button></div>
 <div class="note" style="margin-top:12px">${NATIVE?'<b>في تطبيق الأندرويد:</b> التنبيهات مجدولة على نظام الهاتف وتصل حتى لو التطبيق مغلق. لو لم تصل: اسمحي بالتنبيهات والمنبّهات الدقيقة، واستثني LIVAYA من توفير البطارية. التنبيه يصل حتى لو أنجزتِ المهمة قبله.':''}<br><b>حدود مهمة (النسخة المتصفح):</b><br>• التنبيهات تصل عندما يكون التطبيق مفتوحًا أو يعمل في الخلفية.<br>• إن أغلقتِ التطبيق تمامًا أو أوقفه النظام (توفير البطارية)، قد تتأخر التنبيهات أو لا تصل، فالمتصفحات لا تضمن جدولة محلية بلا خادم.<br>• عند فتح التطبيق تظهر التنبيهات الفائتة خلال آخر ١٥ دقيقة فقط.<br>• للأمور المهمة (مثل مواعيد المكملات من طبيبك) استخدمي أيضًا منبّه الهاتف.<br>• الإصدار الأصلي (APK) لاحقًا سيدعم جدولة أكثر موثوقية.</div></div>
 <div class="card" data-a="chal" style="cursor:pointer"><b>🌿 تحدي ٦٠ يوم — أنا.. نسخة أجمل</b><p class="mu">المهام اليومية والتقويم والمذكرات</p></div>
 <div class="card" data-a="shop" style="cursor:pointer"><b>🛒 المستلزمات الناقصة</b><p class="mu">قايمة الطعام ومنتجات العناية</p></div>
 <div class="card"><b>💧 هدف الماء اليومي</b><div class="two"><input id="goal" type="number" min="1" max="30" value="${st.goal}"><button class="btn" data-a="goal">حفظ الهدف</button></div></div>
 <div class="card"><b>💾 النسخ الاحتياطي</b><p class="mu">كل بياناتك محفوظة على هذا الجهاز فقط. صدّري نسخة بانتظام.</p><div class="btns"><button class="btn" data-a="export">تصدير JSON</button><button class="btn ghost" data-a="import">استيراد</button></div><input id="imp" type="file" accept="application/json,.json" hidden></div>
 <div class="card"><b>🧹 البيانات</b><div class="btns"><button class="btn ghost" data-a="delsample">حذف البيانات النموذجية</button><button class="btn warn" data-a="wipe">حذف كل شيء</button></div></div>
 <p class="empty">LIVAYA · Live well. Care daily.<br>الإصدار ١ — يعمل دون اتصال بعد أول تحميل</p>`}
const hash=s=>{let h=7;for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))|0;return Math.abs(h)%2147483000};
async function syncNative(){
 const ln=PL('LocalNotifications');if(!NATIVE||!ln||!S.meta.settings.notif)return;
 const list=S.items.filter(i=>i.remind),sig=JSON.stringify(list.map(i=>[i.id,i.name,i.time,i.days,i.every,i.start,i.cat]).concat([[CH().remind,CH().time]]));
 if(sig===nsig)return;nsig=sig;
 try{
  const p=await ln.getPending();if(p.notifications.length)await ln.cancel({notifications:p.notifications.map(n=>({id:n.id}))});
  const ns=[];
  for(const it of list){const [h,m]=it.time.split(':').map(Number),body=catInfo(it)[0]+' • '+it.time;
   if(it.every>0){let c=0;for(let k=0;k<400&&c<8;k++){const x=new Date();x.setDate(x.getDate()+k);x.setHours(h,m,0,0);if(x>new Date()&&dueOn(it,x)){ns.push({id:hash(it.id+'|'+x.getTime()),title:it.name,body,schedule:{at:x,allowWhileIdle:true}});c++}}}
   else for(const d of it.days)ns.push({id:hash(it.id+'|d'+d),title:it.name,body,schedule:{on:{weekday:d+1,hour:h,minute:m},allowWhileIdle:true}});
  }
  if(CH().remind){const [h,m]=CH().time.split(':').map(Number);for(let d=0;d<7;d++)ns.push({id:hash('chal|d'+d),title:'موعدي مع نفسي 🌿',body:'خطوة صغيرة النهارده تكفي.',schedule:{on:{weekday:d+1,hour:h,minute:m},allowWhileIdle:true}})}
  for(let i=0;i<ns.length;i+=60)await ln.schedule({notifications:ns.slice(i,i+60)});
 }catch(e){console.error(e);nsig=''}
}
function render(){const v={home:vHome,meals:vMeals,care:vCare,stats:vStats,more:vMore,shop:vShop,chal:vChal}[S.tab];$('#app').innerHTML=v();$$('#nav button').forEach(b=>b.classList.toggle('on',b.dataset.t===({shop:'more',chal:'home'}[S.tab]||S.tab)));$('#imp')?.addEventListener('change',onImport);$('#cnote')?.addEventListener('input',onCNote);$('#cimp')?.addEventListener('change',onCImport);syncNative()}

/* ---------- Detail & form ---------- */
const lines=t=>(t||'').split('\n').map(x=>x.trim()).filter(Boolean);
const ol=(a,t='ol')=>`<${t}>${a.map(x=>`<li>${esc(x)}</li>`).join('')}</${t}>`;
const mvTop=it=>`${lines(it.pre).length?`<div class="warn-box"><b>⚠️ قبل التمرين</b>${ol(lines(it.pre),'ul')}</div>`:''}${lines(it.warm).length?`<h3>🔥 الإحماء (٥-١٠ دقائق)</h3>${ol(lines(it.warm))}`:''}`;
const mvBot=it=>`${lines(it.cool).length?`<h3>🌿 التهدئة والتمدد بعد التمرين</h3>${ol(lines(it.cool))}`:''}<p class="mu" style="font-size:13px">إرشادات عامة وليست بديلًا عن نصيحة الطبيب أو المدرّبة. توقّفي عند الألم الحاد أو الدوخة.</p>`;
function detail(id){
 const it=S.items.find(i=>i.id===id);if(!it)return;
 const due=dueOn(it,parse(S.date)),dn=!!getLog(S.date).done[id],steps=(it.steps||'').split('\n').map(s=>s.trim()).filter(Boolean);
 sheet(`${thumb(it,1)}<h2 style="margin-bottom:4px">${esc(it.name)}</h2>
 <div class="chips"><span class="chip">${catInfo(it)[0]}</span><span class="chip">🕒 ${it.time}</span><span class="chip">${freq(it)}</span>${it.kcal?`<span class="chip">${esc(it.kcal)} سعرة</span>`:''}${it.pcat?`<span class="chip">${esc(it.pcat)}</span>`:''}${it.goal?`<span class="chip">🎯 ${esc(it.goal)}</span>`:''}<span class="chip">${it.remind?'🔔 تذكير':'🔕 بلا تذكير'}</span>${it.sample?'<span class="chip s">نموذج</span>':''}</div>
 ${it.type==='move'?mvTop(it):''}
 ${it.ing.length?`<h3>${{skin:'المكونات الفعالة',move:'التمارين والتكرار'}[it.type]||'المكونات والكميات'}</h3><table class="tbl">${it.ing.map(g=>`<tr><td>${esc([g.q,g.u].filter(Boolean).join(' ')||'—')}</td><td>${esc(g.n)}</td></tr>`).join('')}</table>`:''}
 ${steps.length?`<h3>${it.type==='meal'?'طريقة التحضير':it.type==='move'?'طريقة الأداء الصحيحة':'طريقة الاستخدام'}</h3><ol>${steps.map(s=>`<li>${esc(s)}</li>`).join('')}</ol>`:''}
 ${it.type==='move'?mvBot(it):''}
 ${it.notes?`<h3>ملاحظات</h3><p>${esc(it.notes)}</p>`:''}
 <div class="btns">${due?`<button class="btn" data-a="tog" data-id="${id}">${dn?'تراجع عن الإنجاز':'تم ✓'}</button>`:''}${due&&it.remind&&!dn&&S.date===ymd(new Date())?`<button class="btn ghost" data-a="snz" data-id="${id}">غفوة ١٠ د</button>`:''}</div>
 ${['meal','skin','hair'].includes(it.type)?`<div class="btns"><button class="btn ghost" data-a="shopadd" data-id="${id}">🛒 ${it.type==='meal'?'أضيفي المكونات للمستلزمات':'خلص المنتج — أضيفيه للمستلزمات'}</button></div>`:''}
 <div class="btns"><button class="btn ghost" data-a="edit" data-id="${id}">تعديل</button><button class="btn ghost" data-a="dup" data-id="${id}">نسخ</button><button class="btn warn" data-a="rm" data-id="${id}">حذف</button></div>`)}
function ingRow(g={n:'',q:'',u:''}){return `<div class="ing"><input class="in" placeholder="المكوّن" value="${esc(g.n)}"><input class="iq" placeholder="الكمية" value="${esc(g.q)}"><input class="iu" placeholder="الوحدة" list="units" value="${esc(g.u)}"><button type="button" data-a="rmi" aria-label="حذف">✕</button></div>`}
function form(base){
 const mv=base.type==='move'&&!base.id&&base.pre===undefined;
 const it=Object.assign({name:'',time:'08:00',days:[0,1,2,3,4,5,6],ing:[],steps:'',notes:'',remind:true,kcal:'',pcat:'',every:0,img:'',goal:'',pre:'',warm:'',cool:''},mv?{pre:PRE,warm:WARM,cool:COOL}:{},base);FB=it;pendImg=it.img||'';
 const sk=it.type==='skin',mt=it.type==='move',pl=it.type==='read'||it.type==='try';
 const nl={read:'اسم الكتاب أو المقال',try:'الفكرة',move:'اسم التمرين'}[it.type]||'الاسم',sl={meal:'طريقة التحضير',move:'طريقة الأداء الصحيحة'}[it.type]||'طريقة الاستخدام';
 const ta=(id,l,v,r)=>`<label>${l}<textarea id="${id}" rows="${r}">${esc(v)}</textarea></label>`;
 sheet(`<h2>${it.id?'تعديل':'إضافة'} — ${TYPEN[it.type]}</h2>
 <label>${nl}<input id="f-name" maxlength="60" value="${esc(it.name)}"></label>
 <div class="two"><label>الفئة<select id="f-cat">${Object.entries(CATS[it.type]).map(([k,v])=>`<option value="${k}" ${k===it.cat?'selected':''}>${v[0]}</option>`).join('')}</select></label><label>الوقت<input id="f-time" type="time" value="${it.time}"></label></div>
 ${mt||it.type==='read'?`<label>${mt?'المدة أو الهدف (مثال: ٣٠ دقيقة)':'هدف اليوم (صفحات أو دقائق)'}<input id="f-goal" maxlength="40" value="${esc(it.goal)}"></label>`:''}
 ${sk?`<label>نوع المنتج (غسول، سيروم…)<input id="f-pcat" value="${esc(it.pcat)}"></label>`:''}
 ${it.type==='meal'?`<label>السعرات (اختياري)<input id="f-kcal" type="number" min="0" value="${esc(it.kcal)}"></label>`:''}
 ${mt?ta('f-pre','⚠️ توصيات قبل التمرين (سطر لكل توصية)',it.pre,5)+ta('f-warm','🔥 الإحماء (سطر لكل حركة)',it.warm,5):''}
 ${pl?'':`<label>${sk?'المكونات الفعالة':mt?'التمارين (الاسم / العدد / الوحدة)':'المكونات والكميات'}</label><div id="ings">${it.ing.map(ingRow).join('')}</div><button class="add" data-a="addi" type="button">+ ${mt?'تمرين':'مكوّن'}</button>
 <datalist id="units">${['جرام','مل','حبة','مرة','ثانية','دقيقة','ملعقة صغيرة','ملعقة كبيرة','كوب','شريحة','قطرات','بخّات'].map(u=>`<option value="${u}">`).join('')}</datalist>
 ${ta('f-steps',sl+' (سطر لكل خطوة)',it.steps,4)}`}
 ${mt?ta('f-cool','🌿 التهدئة والتمدد بعد التمرين (سطر لكل خطوة)',it.cool,5):''}
 ${ta('f-notes',pl?'ملاحظات (ما أعجبني، تفاصيل…)':'ملاحظات',it.notes,2)}
 ${it.once?`<p class="mu">مهمة ليوم واحد: ${it.once}</p>`:`<label>أيام التكرار</label><div class="days">${WORD.map(d=>`<label><input type="checkbox" class="dy" value="${d}" ${it.days.includes(d)?'checked':''}>${DAYN[d]}</label>`).join('')}</div>
 <label>أو كل عدد من الأيام (اختياري، يتجاوز الأيام أعلاه)<input id="f-every" type="number" min="0" max="365" value="${it.every||''}"></label>`}
 <label><span><input id="f-rem" type="checkbox" ${it.remind?'checked':''}> تذكير في الوقت المحدد</span></label>
 <label>صورة (اختياري)<input id="f-img" type="file" accept="image/*"></label><div id="f-prev">${pendImg?thumb({...it,img:pendImg},1):''}</div>
 ${pendImg?'<button class="add" data-a="rmimg" type="button">إزالة الصورة</button>':''}
 <div class="btns"><button class="btn" data-a="save">حفظ</button><button class="btn ghost" data-a="close">إلغاء</button></div>`);
 $('#f-img').addEventListener('change',async e=>{const f=e.target.files[0];if(!f)return;try{pendImg=await readImg(f);$('#f-prev').innerHTML=thumb({...FB,img:pendImg},1)}catch(_){toast('تعذّرت قراءة الصورة',1)}});
}
function readImg(f){return new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const s=Math.min(1,640/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=im.width*s;c.height=im.height*s;c.getContext('2d').drawImage(im,0,0,c.width,c.height);res(c.toDataURL('image/jpeg',.8))};im.onerror=rej;im.src=r.result};r.onerror=rej;r.readAsDataURL(f)})}
async function saveForm(){
 const v=id=>($(id)||{}).value||'',every=parseInt(v('#f-every'))||0;
 const ing=$$('.ing').map(r=>({n:$('.in',r).value.trim(),q:$('.iq',r).value.trim(),u:$('.iu',r).value.trim()})).filter(g=>g.n||g.q||g.u);
 const it={...FB,name:v('#f-name').trim(),cat:v('#f-cat'),time:v('#f-time'),pcat:v('#f-pcat').trim(),kcal:v('#f-kcal'),ing,steps:v('#f-steps').trim(),notes:v('#f-notes').trim(),goal:v('#f-goal').trim(),pre:v('#f-pre').trim(),warm:v('#f-warm').trim(),cool:v('#f-cool').trim(),days:$$('.dy:checked').map(x=>+x.value),every,remind:$('#f-rem').checked,img:pendImg,sample:false};
 it.start=every>0?(FB.every===every&&FB.start?FB.start:ymd(new Date())):FB.start;
 const err=validateItem(it);if(err)return toast(err,1);
 if(!it.id){it.id=uid();it.order=Math.max(0,...grp(it).map(x=>x.order||0))+1}
 await put('items',it);const i=S.items.findIndex(x=>x.id===it.id);i<0?S.items.push(it):S.items[i]=it;
 delete S.meta.snooze[it.id];saveMeta('snooze');
 closeSheet();render();toast('تم الحفظ ✓');tick();
}

/* ---------- Actions ---------- */
const A={
 tab(d){S.tab=d.t;render();scrollTo(0,0)},
 close(){closeSheet()},
 dlg(d){$('#dlg').classList.remove('on');dlgRes&&dlgRes(d.v==='1')},
 open(d){detail(d.id)},
 async tog(d){const l=getLog(S.date);l.done[d.id]?delete l.done[d.id]:l.done[d.id]=true;await saveLog(S.date);closeSheet();render()},
 day(d){const n=+d.n;if(!n)S.date=ymd(new Date());else{const x=parse(S.date);x.setDate(x.getDate()+n);if(x>new Date())return toast('لا يمكن تجاوز اليوم',1);S.date=ymd(x)}render()},
 setday(d){S.date=d.d;render()},
 async wat(d){const l=getLog(S.date);l.water=Math.max(0,Math.min(40,l.water+ +d.n));await saveLog(S.date);render()},
 quick(){sheet(`<h2>ماذا تريدين أن تضيفي؟</h2><div class="btns" style="flex-direction:column"><button class="btn" data-a="new" data-type="meal" data-cat="breakfast">🍳 وجبة أو مشروب</button><button class="btn" data-a="new" data-type="skin" data-cat="am">🧴 خطوة عناية بالبشرة</button><button class="btn" data-a="new" data-type="hair" data-cat="shampoo">💆 عناية بالشعر</button><button class="btn" data-a="new" data-type="move" data-cat="strength">💪 تمرين</button><button class="btn" data-a="new" data-type="read" data-cat="book">📖 قراءة</button><button class="btn" data-a="new" data-type="try" data-cat="food">🌟 حاجة جديدة</button></div>`)},
 new(d){form({type:d.type,cat:d.cat})},
 chal(){S.tab='chal';S.cd=null;render();scrollTo(0,0)},
 cview(d){S.cv=d.v;render()},
 cpick(d){S.cd=d.d;S.cv='today';render();scrollTo(0,0)},
 cnav(d){const k=cday(csel())+ +d.n;if(k<1||k>60)return;const x=cdate(k);if(x>ymd(new Date()))return toast('لسه ما جاش اليوم ده',1);S.cd=x;render()},
 cmore(){S.cAll=!S.cAll;render()},
 async ctog(d){const sel=csel(),e=ceff(sel),i=+d.i;if(sel>ymd(new Date()))return toast('لسه ما جاش اليوم ده',1);if(e.au.includes(i))return toast('اتحسبت تلقائيًا من LIVAYA ✨');const c=CH(),a=c.checks[sel]||[];c.checks[sel]=a.includes(i)?a.filter(x=>x!==i):[...a,i];await saveMeta('chal');render()},
 async csave(){const st=$('#c-start').value,t=$('#c-time').value;if(!/^\d{4}-\d{2}-\d{2}$/.test(st))return toast('تاريخ البداية غير صالح',1);if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(t))return toast('الوقت غير صالح',1);const c=CH();c.start=st;c.time=t;c.remind=$('#c-rem').checked;S.cd=null;await saveMeta('chal');nsig='';render();toast('تم الحفظ ✓')},
 async cfromtoday(){if(!await ask('ضبط بداية التحدي على اليوم؟ تقدّمك المسجّل يبقى على تواريخه.','ضبط'))return;CH().start=ymd(new Date());S.cd=null;await saveMeta('chal');render();toast('تم ✓')},
 cimport(){$('#cimp').click()},
 shop(){S.tab='shop';render();scrollTo(0,0)},
 shopnew(d){shopForm({cat:d.cat})},
 shopedit(d){shopForm(SL().find(x=>x.id===d.id))},
 async shopsave(){const name=$('#s-name').value.trim();if(!name)return toast('الاسم مطلوب',1);const L=SL(),o={...SF,name,qty:$('#s-qty').value.trim(),cat:$('#s-cat').value,note:$('#s-note').value.trim()};if(o.id){L[L.findIndex(x=>x.id===o.id)]=o}else{L.push({...o,id:uid(),done:false})}await saveMeta('shop');closeSheet();render();toast('تم الحفظ ✓')},
 async shopdel(){if(!await ask('حذف هذا المستلزم؟','حذف'))return;S.meta.shop=SL().filter(x=>x.id!==SF.id);await saveMeta('shop');closeSheet();render();toast('تم الحذف')},
 async shoptog(d){const x=SL().find(i=>i.id===d.id);x.done=!x.done;await saveMeta('shop');render()},
 async shopclear(){const n=SL().filter(x=>x.done).length;if(!n)return toast('لا توجد مشتريات للمسح');if(!await ask(`مسح ${n} من المستلزمات المشتراة؟`,'مسح'))return;S.meta.shop=SL().filter(x=>!x.done);await saveMeta('shop');render()},
 async shopadd(d){const it=S.items.find(i=>i.id===d.id),L=SL(),want=it.type==='meal'?it.ing.map(g=>({name:g.n,qty:[g.q,g.u].filter(Boolean).join(' '),cat:'food'})):[{name:it.name,qty:'',cat:'care'}];if(!want.length)return toast('لا توجد مكونات لإضافتها',1);let n=0;for(const w of want){if(L.some(x=>!x.done&&x.cat===w.cat&&x.name===w.name))continue;L.push({id:uid(),...w,note:'',done:false});n++}await saveMeta('shop');toast(n?`أُضيف ${n} للمستلزمات ✓`:'موجود بالفعل في المستلزمات')},
 async shopshare(){const m=SL().filter(x=>!x.done);if(!m.length)return toast('لا يوجد ناقص');const g=c=>m.filter(x=>x.cat===c).map(x=>'• '+x.name+(x.qty?' — '+x.qty:'')).join('\n'),txt='🛒 مستلزماتي (LIVAYA)'+(g('food')?'\n\nالطعام:\n'+g('food'):'')+(g('care')?'\n\nالعناية:\n'+g('care'):'');try{const sh=PL('Share');if(NATIVE&&sh)await sh.share({title:'مستلزماتي',text:txt});else if(navigator.share)await navigator.share({text:txt});else{await navigator.clipboard.writeText(txt);toast('تم نسخ القايمة ✓')}}catch(e){if(e&&e.name!=='AbortError')toast('تعذّرت المشاركة',1)}},
 tpl(){sheet(`<h2>اختاري قالب تمرين</h2>${TPL.map((t,i)=>`<div class="row" data-a="usetpl" data-i="${i}">${thumb(t)}<div class="ri"><b>${esc(t.name)}</b><small>${esc(t.goal)}</small></div></div>`).join('')}<p class="mu" style="font-size:13px">القوالب قابلة للتعديل بالكامل.</p>`)},
 usetpl(d){const t=TPL[+d.i];form({...t,ing:t.ing.map(g=>({...g}))})},
 async idea(){const i=idea(),it={id:uid(),type:'try',cat:i.c,name:i.t,time:'12:00',days:[],every:0,once:S.date,ing:[],steps:'',notes:'',kcal:'',pcat:'',goal:'',remind:false,sample:false,img:'',order:Date.now()%100000};await put('items',it);S.items.push(it);render();toast('أُضيفت لليوم ✓')},
 idea2(){S.ideaOff=(S.ideaOff||0)+1;render()},
 edit(d){form(S.items.find(i=>i.id===d.id))},
 async dup(d){const o=S.items.find(i=>i.id===d.id),c={...o,ing:o.ing.map(g=>({...g})),id:uid(),name:o.name+' (نسخة)',order:(o.order||0)+1,sample:false};await put('items',c);S.items.push(c);closeSheet();render();toast('تم النسخ ✓')},
 async rm(d){const o=S.items.find(i=>i.id===d.id);if(!await ask(`حذف «${o.name}» نهائيًا؟ سيُلغى تذكيرها أيضًا.`,'حذف'))return;await del('items',d.id);S.items=S.items.filter(i=>i.id!==d.id);delete S.meta.snooze[d.id];saveMeta('snooze');closeSheet();render();toast('تم الحذف')},
 addi(){$('#ings').insertAdjacentHTML('beforeend',ingRow())},
 rmi(d,el){el.closest('.ing').remove()},
 rmimg(){pendImg='';$('#f-prev').innerHTML=''},
 save:saveForm,
 care(d){S.care=d.v;render()},rt(d){S.rt=d.v;render()},
 async mv(d){const it=S.items.find(i=>i.id===d.id),g=grp(it),i=g.indexOf(it),j=i+ +d.dir;if(j<0||j>=g.length)return;[g[i],g[j]]=[g[j],g[i]];for(let k=0;k<g.length;k++){g[k].order=k+1;await put('items',g[k])}render()},
 review(){const v=$('#rv').value;if(!v||v>ymd(new Date()))return toast('اختاري تاريخًا صالحًا',1);S.date=v;S.tab='home';render()},
 async goal(){const n=parseInt($('#goal').value);if(!(n>=1&&n<=30))return toast('الهدف بين ١ و ٣٠ كوبًا',1);S.meta.settings.goal=n;await saveMeta('settings');render();toast('تم حفظ الهدف ✓')},
 async notif(){
 if(NATIVE){const ln=PL('LocalNotifications');if(!ln)return toast('إضافة التنبيهات غير متاحة',1);const r=await ln.requestPermissions(),ok=r.display==='granted';S.meta.settings.notif=ok;await saveMeta('settings');nsig='';render();return toast(ok?'تم تفعيل التنبيهات ✓':'لم يتم منح الإذن',!ok)}
if(!('Notification' in window))return toast('المتصفح لا يدعم التنبيهات',1);const p=await Notification.requestPermission();S.meta.settings.notif=p==='granted';await saveMeta('settings');render();toast(p==='granted'?'تم تفعيل التنبيهات ✓':'لم يتم منح الإذن',p!=='granted')},
 async ntest(){
 if(NATIVE){const ln=PL('LocalNotifications');if(!ln)return toast('إضافة التنبيهات غير متاحة',1);if((await ln.checkPermissions()).display!=='granted')return toast('فعّلي التنبيهات أولًا',1);await ln.schedule({notifications:[{id:1,title:'LIVAYA',body:'هذا تنبيه تجريبي',schedule:{at:new Date(Date.now()+3000),allowWhileIdle:true}}]});return toast('سيصلك التنبيه بعد ثوانٍ')}
if(!('Notification' in window)||Notification.permission!=='granted')return toast('فعّلي التنبيهات أولًا',1);notify({id:'test',name:'LIVAYA',time:nowHM(),type:'meal',cat:'drink'},'هذا تنبيه تجريبي')},
 async snz(d){await snooze(d.id);closeSheet()},
 async export(){const o={app:'LIVAYA',version:1,exported:new Date().toISOString(),items:S.items,logs:S.logs,settings:S.meta.settings,shop:SL(),chal:CH()};if(NATIVE){const fs=PL('Filesystem'),sh=PL('Share');if(fs&&sh){const name=`livaya-backup-${ymd(new Date())}.json`;await fs.writeFile({path:name,data:JSON.stringify(o,null,1),directory:'CACHE',encoding:'utf8'});const u=await fs.getUri({path:name,directory:'CACHE'});await sh.share({title:'نسخة LIVAYA الاحتياطية',url:u.uri,dialogTitle:'احفظي النسخة'});return}}
const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(o,null,1)],{type:'application/json'}));a.download=`livaya-backup-${ymd(new Date())}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);toast('تم تصدير النسخة ✓')},
 import(){$('#imp').click()},
 async delsample(){if(!S.items.some(i=>i.sample))return toast('لا توجد بيانات نموذجية');if(!await ask('حذف كل العناصر النموذجية؟ عناصرك الخاصة لن تتأثر.','حذف'))return;for(const i of S.items.filter(i=>i.sample))await del('items',i.id);S.items=S.items.filter(i=>!i.sample);render();toast('تم الحذف')},
 async wipe(){if(!await ask('سيتم حذف كل العناصر وسجل الإنجاز نهائيًا. صدّري نسخة احتياطية أولًا إن لزم.','حذف كل شيء'))return;await clearS('items');await clearS('logs');S.items=[];S.logs={};S.meta.shop=[];await saveMeta('shop');S.meta.chal=null;await saveMeta('chal');render();toast('تم حذف كل البيانات')}
};
document.addEventListener('click',e=>{const t=e.target.closest('[data-a]');if(t&&A[t.dataset.a]){try{const r=A[t.dataset.a](t.dataset,t);r&&r.catch&&r.catch(x=>{console.error(x);toast('حدث خطأ، حاولي مجددًا',1)})}catch(x){console.error(x);toast('حدث خطأ، حاولي مجددًا',1)}}});
async function onImport(e){
 const f=e.target.files[0];e.target.value='';if(!f)return;
 let o;try{o=JSON.parse(await f.text())}catch(_){return toast('الملف ليس JSON صالحًا',1)}
 const err=validateBackup(o);if(err)return toast(err,1);
 if(!await ask(`سيتم استبدال بياناتك الحالية بـ ${o.items.length} عنصرًا من النسخة. متابعة؟`,'استبدال'))return;
 await clearS('items');await clearS('logs');for(const i of o.items)await put('items',i);for(const k of Object.keys(o.logs))await put('logs',o.logs[k],k);
S.meta.shop=o.shop||[];await saveMeta('shop');if(o.chal){S.meta.chal=o.chal;await saveMeta('chal')}
 if(o.settings){S.meta.settings={...S.meta.settings,goal:o.settings.goal};await saveMeta('settings')}
 await loadAll();render();toast('تمت الاستعادة ✓');
}

/* ---------- Notifications ---------- */
async function notify(it,body){
 const o={body:body||`${catInfo(it)[0]} • ${it.time}`,tag:it.id,icon:'icons/icon-192.png',badge:'icons/icon-192.png',dir:'rtl',lang:'ar',data:{id:it.id},actions:[{action:'done',title:'تم ✓'},{action:'snooze',title:'غفوة ١٠ د'}]};
 try{const r=await navigator.serviceWorker.ready;await r.showNotification(it.name,o)}catch(_){try{new Notification(it.name,o)}catch(__){}}
}
async function snooze(id){S.meta.snooze[id]=Date.now()+10*60000;await saveMeta('snooze');toast('سيُذكّرك بعد ١٠ دقائق')}
let ticking=false;
async function tick(){
 if(NATIVE)return;
 if(ticking||!('Notification' in window)||Notification.permission!=='granted')return;ticking=true;
 try{
  const now=new Date(),td=ymd(now),n=S.meta.notified;let ch=false;
  for(const k of Object.keys(n))if(!k.startsWith(td)){delete n[k];ch=true}
  for(const it of S.items){const k=fireKey(it,now,S.logs[td],n);if(k){n[k]=1;ch=true;await notify(it)}}
  const cc=CH(),ck=td+'|chal',nn=cday(td);if(cc.remind&&nn>=1&&nn<=60&&!n[ck]){const df=toMin(pad(now.getHours())+':'+pad(now.getMinutes()))-toMin(cc.time);if(df>=0&&df<=15){n[ck]=1;ch=true;await notify({id:'chal',name:'موعدي مع نفسي 🌿',time:cc.time,type:'try',cat:'other'},'خطوة صغيرة النهارده تكفي')}}
  for(const id of Object.keys(S.meta.snooze)){if(S.meta.snooze[id]<=Date.now()){const it=S.items.find(i=>i.id===id);delete S.meta.snooze[id];await saveMeta('snooze');if(it&&!(S.logs[td]&&S.logs[td].done[id]))await notify(it,'تذكير بعد الغفوة')}}
  if(ch)await saveMeta('notified');
 }finally{ticking=false}
}
async function handleAct(m){
 if(!m||!m.id)return;
 if(m.act==='done'){const td=ymd(new Date()),l=getLog(td);l.done[m.id]=true;await saveLog(td);render();toast('تم تسجيل الإنجاز ✓')}
 if(m.act==='snooze')await snooze(m.id);
}

/* ---------- Sample data & boot ---------- */
function seed(){
 const all=[0,1,2,3,4,5,6],o=i=>i,g=(n,q,u)=>({n,q,u}),t=ymd(new Date()),f=new Date();f.setDate(f.getDate()+56);
 const m=(cat,name,time,ing,steps,notes='')=>({type:'meal',cat,name,time,days:all,every:0,ing,steps,notes,kcal:'',remind:true,sample:true});
 const s=(cat,name,time,pcat,ing,steps,days=all,notes='')=>({type:'skin',cat,name,time,pcat,days,every:0,ing,steps,notes,kcal:'',remind:true,sample:true});
 const h=(cat,name,time,days,steps,ing=[],every=0,start)=>({type:'hair',cat,name,time,days,every,start,ing,steps,notes:'',kcal:'',remind:true,sample:true});
 const L=[
  m('breakfast','فطور البيض والأفوكادو','08:00',[g('بيض','2','حبة'),g('أفوكادو','½','حبة'),g('خيار','1','حبة'),g('طماطم','1','حبة'),g('زيت زيتون','1','ملعقة صغيرة')],'اسلقي البيض ٨ دقائق\nقطّعي الأفوكادو والخيار والطماطم\nقدّميها في طبق مع رشة زيت زيتون','مثال قابل للتعديل'),
  m('drink','ماء بالليمون','10:30',[g('ماء','250','مل'),g('ليمون','2','شريحة')],'اعصري الليمون أو ضعي الشرائح في الماء\nقدّميه باردًا'),
  m('snack1','زبادي بالتوت واللوز','11:30',[g('زبادي','150','جرام'),g('توت','50','جرام'),g('لوز','10','حبات')],'ضعي الزبادي في وعاء\nأضيفي التوت واللوز'),
  m('lunch','سلطة دجاج مشوي','14:00',[g('صدر دجاج','150','جرام'),g('خس','2','كوب'),g('طماطم كرزية','8','حبات'),g('زيت زيتون','1','ملعقة كبيرة')],'تبّلي الدجاج واشويه ٦ دقائق لكل جهة\nقطّعيه وضعيه فوق الخضار'),
  m('dinner','شوربة خضار دافئة','20:00',[g('جزر','1','حبة'),g('كوسا','1','حبة'),g('بصل','½','حبة'),g('ماء أو مرق','2','كوب')],'قطّعي الخضار\nاسلقيها ٢٠ دقيقة\nاهرسي جزءًا منها للقوام'),
  s('am','غسول لطيف','07:30','غسول',[g('غسول لطيف للوجه','','')],'بلّلي الوجه\nدلّكي ٣٠ ثانية\nاشطفي بماء فاتر'),
  s('am','سيروم فيتامين C','07:35','سيروم',[g('فيتامين C','','')],'ضعي ٢-٣ قطرات على بشرة جافة\nانتظري دقيقة',undefined,'جرّبيه على منطقة صغيرة أولًا'),
  s('am','مرطب','07:40','مرطب',[g('مرطب خفيف','','')],'وزّعي طبقة رقيقة على الوجه والرقبة'),
  s('am','واقي الشمس SPF 50','07:45','واقي شمس',[g('واقي شمس','','')],'ضعي كمية كافية كخطوة أخيرة\nأعيدي الوضع كل ساعتين عند التعرض للشمس'),
  s('pm','غسول الوجه','21:30','غسول',[g('غسول لطيف','','')],'أزيلي المكياج أولًا إن وُجد\nاغسلي الوجه جيدًا'),
  s('pm','سيروم هيالورونيك','21:35','سيروم',[g('حمض الهيالورونيك','','')],'ضعيه على بشرة رطبة قليلًا'),
  s('pm','مرطب الليل','21:40','مرطب',[g('كريم مرطب','','')],'دلّكي بلطف حتى يمتص'),
  h('shampoo','غسل الشعر','18:00',[1,4],'بلّلي الشعر جيدًا\nدلّكي فروة الرأس بالشامبو\nاشطفي جيدًا',[g('شامبو لطيف','','')]),
  h('conditioner','البلسم','18:10',[1,4],'وزّعيه على الأطوال والأطراف\nاتركيه ٣ دقائق ثم اشطفي',[g('بلسم','','')]),
  h('mask','ماسك الشعر الأسبوعي','19:00',[0],'ضعي الماسك على الشعر الرطب\nاتركيه ١٥-٢٠ دقيقة\nاشطفي بماء فاتر',[g('ماسك مغذٍّ','','')]),
  h('trim','تذكير قص الأطراف','17:00',[],'احجزي موعد قص الأطراف',[],56,ymd(f)),
 ...TPL.slice(0,1).map(t=>({...t,sample:true})),
 {type:'read',cat:'book',name:'قراءة اليوم',time:'21:00',days:all,every:0,ing:[],steps:'',notes:'',goal:'١٠ صفحات',remind:true,sample:true}
 ];
 return L.map((x,i)=>({...x,id:uid()+i,order:i+1,img:'',pcat:x.pcat||'',notes:x.notes||''}));
}
async function boot(){
 await openDB();await loadAll();
 if(!S.meta.seeded&&!S.items.length){S.items=seed();for(const i of S.items)await put('items',i)}
 S.meta.seeded=true;await saveMeta('seeded');
 navigator.storage&&navigator.storage.persist&&navigator.storage.persist();
 if('serviceWorker' in navigator){navigator.serviceWorker.register('service-worker.js').catch(()=>{});navigator.serviceWorker.addEventListener('message',e=>handleAct(e.data))}
 render();setTimeout(()=>$('#splash').classList.add('off'),700);
 const q=new URLSearchParams(location.search);if(q.get('act')){await handleAct({act:q.get('act'),id:q.get('id')});history.replaceState(null,'',location.pathname)}
 setInterval(tick,20000);document.addEventListener('visibilitychange',()=>{if(!document.hidden){tick();if(S.tab==='home')render()}});tick();
}
boot().catch(e=>{console.error(e);$('#splash').classList.add('off');$('#app').innerHTML='<div class="card"><h2>تعذّر فتح التخزين</h2><p>المتصفح منع قاعدة البيانات المحلية. جرّبي الخروج من وضع التصفح الخفي ثم أعيدي التحميل.</p></div>'});
