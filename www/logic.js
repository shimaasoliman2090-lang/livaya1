(function(root){
'use strict';
const pad=n=>String(n).padStart(2,'0');
const ymd=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const parse=s=>{const [a,b,c]=s.split('-').map(Number);return new Date(a,b-1,c)};
const dayDiff=(a,b)=>Math.round((Date.UTC(a.getFullYear(),a.getMonth(),a.getDate())-Date.UTC(b.getFullYear(),b.getMonth(),b.getDate()))/864e5);
const toMin=t=>{const [h,m]=t.split(':').map(Number);return h*60+m};
function dueOn(it,d){
  if(it.once)return ymd(d)===it.once;
  if(it.every>0){const diff=dayDiff(d,parse(it.start));return diff>=0&&diff%it.every===0}
  return (it.days||[]).includes(d.getDay());
}
function itemsFor(items,d){
  return items.filter(i=>dueOn(i,d)).sort((a,b)=>a.time.localeCompare(b.time)||(a.order||0)-(b.order||0));
}
function progress(items,log,d){
  const l=itemsFor(items,d),done=l.filter(i=>log&&log.done&&log.done[i.id]).length;
  return {total:l.length,done,pct:l.length?Math.round(done/l.length*100):0};
}
function fireKey(it,now,log,notified){
  if(!it.remind||!dueOn(it,now))return null;
  if(log&&log.done&&log.done[it.id])return null;
  const diff=toMin(pad(now.getHours())+':'+pad(now.getMinutes()))-toMin(it.time);
  if(diff<0||diff>15)return null;
  const k=ymd(now)+'|'+it.id+'|'+it.time;
  return notified&&notified[k]?null:k;
}
function validateItem(it){
  if(!it||typeof it!=='object')return 'عنصر غير صالح';
  if(typeof it.name!=='string'||!it.name.trim())return 'الاسم مطلوب';
  if(it.name.length>60)return 'الاسم طويل جدًا';
  if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(it.time||''))return 'الوقت غير صالح';
  if(!['meal','skin','hair','move','read','try'].includes(it.type))return 'نوع غير صالح';
  if(!Array.isArray(it.days)||it.days.some(d=>!Number.isInteger(d)||d<0||d>6))return 'الأيام غير صالحة';
  if(!Number.isInteger(it.every||0)||(it.every||0)<0||it.every>365)return 'التكرار بالأيام غير صالح';
  if(it.once&&!/^\d{4}-\d{2}-\d{2}$/.test(it.once))return 'تاريخ غير صالح';
  if(!(it.every>0)&&!it.once&&it.days.length===0)return 'اختاري يومًا واحدًا على الأقل أو حددي تكرارًا بالأيام';
  if(it.every>0&&!/^\d{4}-\d{2}-\d{2}$/.test(it.start||''))return 'تاريخ البداية مفقود';
  if(!Array.isArray(it.ing))return 'المكونات غير صالحة';
  for(const g of it.ing){if(!g||typeof g.n!=='string'||!g.n.trim())return 'اسم المكوّن مطلوب';}
  if(it.kcal!==''&&it.kcal!=null&&(!(Number(it.kcal)>=0)))return 'السعرات يجب أن تكون رقمًا';
  return '';
}
function autoChecks(items,log,d){
  const done=(log&&log.done)||{},due=itemsFor(items,d),isD=i=>!!done[i.id],out=[],any=f=>due.some(i=>f(i)&&isD(i));
  if(any(i=>i.type==='skin'||i.type==='hair'))out.push(1);
  if(any(i=>i.type==='read'&&i.cat!=='learn'))out.push(3);
  if(any(i=>i.type==='read'&&i.cat==='learn'))out.push(4);
  const m=due.filter(i=>i.type==='meal');if(m.length&&m.filter(isD).length>=Math.ceil(m.length/2))out.push(5);
  if(any(i=>i.type==='move'))out.push(8);
  return out;
}
const TM=/^([01]\d|2[0-3]):[0-5]\d$/,DT=/^\d{4}-\d{2}-\d{2}$/;
function validateChal(c){
  if(!c||typeof c!=='object'||!DT.test(c.start||''))return 'بيانات التحدي غير صالحة';
  if(!c.checks||typeof c.checks!=='object'||!c.notes||typeof c.notes!=='object')return 'بيانات التحدي غير صالحة';
  for(const k of Object.keys(c.checks)){const a=c.checks[k];if(!DT.test(k)||!Array.isArray(a)||a.some(x=>!Number.isInteger(x)||x<0||x>9))return 'مهام التحدي غير صالحة'}
  for(const k of Object.keys(c.notes))if(!DT.test(k)||typeof c.notes[k]!=='string')return 'مذكرات التحدي غير صالحة';
  if(c.time!==undefined&&!TM.test(c.time))return 'وقت تذكير التحدي غير صالح';
  return '';
}
function convertLegacy(o,start){
  if(!o||typeof o!=='object'||!o.checks||typeof o.checks!=='object')return 'هذا ليس ملف نسخة من my best 60';
  const at=n=>{const d=parse(start);d.setDate(d.getDate()+n-1);return ymd(d)},checks={},notes={};
  for(const k of Object.keys(o.checks)){const n=Number(k),a=o.checks[k];
    if(!Number.isInteger(n)||n<1||n>60||!Array.isArray(a)||a.some(x=>!Number.isInteger(x)||x<0||x>9))return 'بيانات الأيام غير صالحة';
    checks[at(n)]=[...new Set(a)];}
  if(o.notes&&typeof o.notes==='object')for(const k of Object.keys(o.notes)){const n=Number(k),t=o.notes[k];
    if(!Number.isInteger(n)||n<1||n>60||typeof t!=='string'||t.length>20000)return 'المذكرات غير صالحة';
    if(t.trim())notes[at(n)]=t;}
  return {checks,notes,time:TM.test(o.time||'')?o.time:''};
}
function validateShop(l){
  if(!Array.isArray(l))return 'قائمة المستلزمات غير صالحة';
  const ids=new Set();
  for(const x of l){
    if(!x||typeof x.id!=='string'||ids.has(x.id))return 'معرّف مستلزم غير صالح';ids.add(x.id);
    if(typeof x.name!=='string'||!x.name.trim()||x.name.length>60)return 'اسم مستلزم غير صالح';
    if(!['food','care'].includes(x.cat))return 'فئة مستلزم غير صالحة';
    if(typeof x.done!=='boolean')return 'حالة مستلزم غير صالحة';
  }
  return '';
}
function validateBackup(o){
  if(!o||typeof o!=='object'||o.app!=='LIVAYA')return 'هذا ليس ملف نسخة احتياطية من LIVAYA';
  if(!Number.isInteger(o.version)||o.version>1)return 'إصدار النسخة غير مدعوم';
  if(!Array.isArray(o.items))return 'قائمة العناصر مفقودة';
  const ids=new Set();
  for(const it of o.items){
    const e=validateItem(it);if(e)return 'عنصر غير صالح: '+e;
    if(typeof it.id!=='string'||ids.has(it.id))return 'معرّف مكرر أو مفقود';
    ids.add(it.id);
  }
  if(!o.logs||typeof o.logs!=='object')return 'سجل الإنجاز مفقود';
  for(const k of Object.keys(o.logs)){
    const l=o.logs[k];
    if(!/^\d{4}-\d{2}-\d{2}$/.test(k)||!l||typeof l.done!=='object'||!(l.water>=0))return 'سجل غير صالح بتاريخ '+k;
  }
  if(o.settings&&!(o.settings.goal>=1&&o.settings.goal<=30))return 'هدف الماء غير صالح';
  if(o.chal!==undefined){const e=validateChal(o.chal);if(e)return e}
  if(o.shop!==undefined){const e=validateShop(o.shop);if(e)return e}
  return '';
}
const RET=/ريتينول|ريتينويد|retinol|retinoid|tretinoin|adapalene/i;
const ACID=/aha|bha|glycolic|salicylic|lactic|mandelic|جليكوليك|ساليسيليك|لاكتيك|حمض|فيتامين\s*c|فيتامين\s*سي|vitamin\s*c|ascorbic|بنزويل|benzoyl/i;
function conflicts(items){
  const out=[],sk=items.filter(i=>i.type==='skin');
  const txt=i=>[i.name,i.pcat,...(i.ing||[]).map(g=>g.n)].join(' ');
  const overlap=(a,b)=>a.every>0||b.every>0||a.days.some(d=>b.days.includes(d));
  for(const rt of ['am','pm']){
    const g=sk.filter(i=>i.cat===rt);
    for(const a of g)for(const b of g){
      if(a.id<b.id&&overlap(a,b)&&((RET.test(txt(a))&&ACID.test(txt(b)))||(RET.test(txt(b))&&ACID.test(txt(a))))){
        out.push(`«${a.name}» و«${b.name}» في نفس الروتين وقد يكونان من المكونات الفعالة القوية معًا. يُفضّل فصلهما في أيام مختلفة، واسألي مختصة/مختصًا إن كانت بشرتك حساسة.`);
      }
    }
  }
  return out;
}
const api={ymd,pad,parse,dayDiff,toMin,dueOn,itemsFor,progress,fireKey,validateItem,validateBackup,validateShop,validateChal,convertLegacy,autoChecks,conflicts};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.Logic=api;
})(typeof self!=='undefined'?self:this);
