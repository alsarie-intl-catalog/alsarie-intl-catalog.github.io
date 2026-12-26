/* Mizan current accounts. Amounts are integer minor units. Credit is from
   the counterparty's account perspective: positive means we owe them. */
(function(root,factory){
  const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;
  else root.MizanLedger=api;
})(globalThis,function(){
  'use strict';
  const defaults=[
    ['cash-in','استلام نقدي','credit','received'],['bank-in','تحويل بنكي مستلم','credit','received'],
    ['owed','إضافة مبلغ مستحق له','credit','other'],['credit-adjust','تسوية تزيد المستحق له','credit','other'],
    ['supply','توريد أصناف أو بضائع','debit','supply'],['service','تقديم خدمة','debit','other'],
    ['cash-out','سداد مبلغ له','debit','other'],['bank-out','تحويل بنكي صادر','debit','other'],
    ['debit-adjust','خصم أو تسوية تخفض المستحق له','debit','other']
  ].map(([id,label,side,group])=>({id,label,side,group}));
  const empty=()=>({version:1,accounts:[],types:defaults.map(t=>({...t}))});
  const fail=m=>{throw Error(m)};
  const str=(v,n)=>{const s=String(v??'').trim().normalize('NFC');if(s.length>n)fail('نص أطول من الحد المسموح: '+n+' حرفاً.');return s;};
  const key=v=>String(v??'').normalize('NFKC').toLowerCase().replace(/[\u0610-\u061a\u0640\u064b-\u065f]/g,'').replace(/\s+/g,' ').trim();
  function date(v){
    if(typeof v!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(v))fail('أدخل تاريخاً صالحاً.');
    const t=Date.parse(v+'T00:00:00Z');if(!Number.isFinite(t)||new Date(t).toISOString().slice(0,10)!==v)fail('أدخل تاريخاً صالحاً.');return v;
  }
  function minor(v,zero=false){
    const s=String(v??'').trim().replace(/[٠-٩۰-۹]/g,c=>String('٠١٢٣٤٥٦٧٨٩۰۱۲۳۴۵۶۷۸۹'.indexOf(c)%10)).replace(/٫/g,'.');
    if(!/^\d{1,12}(?:\.\d{1,2})?$/.test(s))fail('أدخل مبلغاً صحيحاً بمنزلتين عشريتين على الأكثر.');
    const [a,b='']=s.split('.');const n=Number(a)*100+Number(b.padEnd(2,'0'));
    if(!zero&&!n)fail('المبلغ يجب أن يكون أكبر من صفر.');return n;
  }
  function sum(a,b){const n=a+b;if(!Number.isSafeInteger(n))fail('تجاوز الإجمالي الحد العددي المدعوم.');return n;}
  const exact=n=>{const u=Math.abs(n);return (n<0?'-':'')+String(Math.floor(u/100))+'.'+String(u%100).padStart(2,'0');};
  const sideName=s=>s==='credit'?'دائن':'مدين';
  const direction=n=>n>0?'مستحق له':n<0?'مستحق لي':'متعادل';
  function createAccount(book,data,id,now){
    const name=str(data.name,100);if(!name)fail('اكتب اسم الشخص أو المؤسسة.');
    const currency=String(data.currency||'').trim().toUpperCase();if(!/^[A-Z]{3}$/.test(currency))fail('اختر عملة صحيحة.');
    const opened=date(data.opened);const opening=minor(data.opening||0,true)*(data.side==='debit'?-1:1);
    if(book.accounts.some(a=>key(a.name)===key(name)&&a.currency===currency))fail('يوجد حساب بهذا الاسم في نفس العملة.');
    const a={id,name,currency,phone:str(data.phone,40),description:str(data.description,240),opened,createdAt:now,opening,next:1,moves:[]};
    book.accounts.push(a);return a;
  }
  function addType(book,data,id){
    const label=str(data.label,70),side=data.side;
    if(!label||!['credit','debit'].includes(side))fail('اكتب اسم النوع وحدد أثره على الرصيد.');
    if(book.types.some(t=>key(t.label)===key(label)))fail('يوجد نوع حركة بهذا الاسم.');
    const group=['credit:received','debit:supply'].includes(side+':'+data.group)?data.group:'other';
    const t={id,label,side,group};book.types.push(t);return t;
  }
  const current=m=>m.revisions[m.revisions.length-1];
  const signed=r=>r.side==='credit'?r.amount:-r.amount;
  const sortRows=(a,b)=>a.date.localeCompare(b.date)||a.number-b.number;
  const sameCore=(a,b)=>a.date===b.date&&a.side===b.side&&a.typeId===b.typeId&&a.amount===b.amount&&key(a.description)===key(b.description);
  function post(book,accountId,data,{id,now,attachments=[],editId=null,expected=null}={}){
    const a=book.accounts.find(x=>x.id===accountId);if(!a)fail('الحساب غير موجود.');
    const m=editId?a.moves.find(x=>x.id===editId):null;if(editId&&!m)fail('الحركة غير موجودة.');
    if(m&&m.revisions.length!==expected)fail('تم تعديل الحركة في نافذة أخرى. افتحها مرة ثانية لمراجعة النسخة الحالية.');
    const t=book.types.find(x=>x.id===data.typeId);if(!t)fail('اختر نوع الحركة.');
    const day=date(data.date);if(day<a.opened)fail('تاريخ الحركة لا يمكن أن يسبق تاريخ الرصيد الافتتاحي.');
    const description=str(data.description,240);if(!description)fail('اكتب بيان الحركة.');
    const reason=str(data.reason,240);if(m&&!reason)fail('اكتب سبب تعديل الحركة لحفظه في السجل.');
    const old=m?current(m):null;
    const r={typeId:t.id,label:t.label,side:t.side,group:t.group,date:day,amount:minor(data.amount),description,
      ref:str(data.ref,80),notes:str(data.notes,800),at:now,reason,attachments:[...(old?.attachments||[]),...attachments]};
    for(const other of a.moves){
      if(other===m)continue;
      const q=current(other);
      if(r.ref&&key(r.ref)===key(q.ref))fail('رقم المستند أو المرجع مستخدم في حركة أخرى.');
      if(sameCore(r,q)&&!(r.ref&&q.ref&&key(r.ref)!==key(q.ref)))fail('توجد حركة مطابقة. راجع الكشف؛ إذا كان المستندان مختلفين أضف مرجعاً فريداً لكل حركة.');
    }
    if(!m&&(!Number.isSafeInteger(a.next)||a.next<1||a.next>=Number.MAX_SAFE_INTEGER))fail('بلغ رقم الحركة الحد المدعوم.');
    const candidate=m?{...m,revisions:[...m.revisions,r]}:{id,number:a.next,revisions:[r]};
    statement({...a,moves:m?a.moves.map(x=>x===m?candidate:x):[...a.moves,candidate]});
    if(m)m.revisions.push(r);else{a.moves.push(candidate);a.next++}return m||candidate;
  }
  function statement(a,from='',to=''){
    if(from)date(from);if(to)date(to);if(from&&to&&from>to)fail('بداية الفترة بعد نهايتها.');
    const containsOpening=(!from||from<=a.opened)&&(!to||to>=a.opened);
    let opening=(!to||to>=a.opened)?a.opening:0,balance=opening;
    let credit=0,debit=0,received=0,supplies=0;
    const rows=[];
    for(const r of a.moves.map(m=>({...current(m),id:m.id,number:m.number,edits:m.revisions.length-1})).sort(sortRows)){
      if(to&&r.date>to)break;
      balance=sum(balance,signed(r));
      if(from&&r.date<from){opening=balance;continue;}
      if(r.side==='credit')credit=sum(credit,r.amount);else debit=sum(debit,r.amount);
      if(r.group==='received')received=sum(received,r.amount);
      if(r.group==='supply')supplies=sum(supplies,r.amount);
      rows.push({...r,balance});
    }
    return {opening,credit,debit,received,supplies,closing:balance,rows,containsOpening,from,to};
  }
  function dashboard(book){
    const out=new Map();
    for(const a of book.accounts){
      const n=statement(a).closing,v=out.get(a.currency)||{currency:a.currency,owed:0,due:0,count:0};
      if(n>0)v.owed=sum(v.owed,n);else v.due=sum(v.due,-n);v.count++;out.set(a.currency,v);
    }
    return [...out.values()].sort((a,b)=>a.currency.localeCompare(b.currency));
  }
  function cells(a,r){
    return [r.date,'#'+r.number,r.label,r.description+(r.ref?' | مرجع: '+r.ref:'')+(r.notes?' | '+r.notes:'')+
      (r.attachments.length?' | مرفقات: '+r.attachments.length:'')+(r.edits?' | تعديلات: '+r.edits:''),
      r.side==='debit'?r.amount:null,r.side==='credit'?r.amount:null,r.balance,direction(r.balance)];
  }
  function deletionSnapshot(a){
    return JSON.stringify(a);
  }
  function removalPreview(a,moveId,receiptId=''){
    const main=a?.moves.find(m=>m.id===moveId);
    if(!main)fail('الحركة غير موجودة. لم يُحذف شيء.');
    const chosen=[main];
    if(receiptId){
      const receipt=a.moves.find(m=>m.id===receiptId);
      if(!receipt||receipt===main||current(main).side!=='debit'||current(receipt).typeId!=='cash-in'||current(receipt).side!=='credit')
        fail('اختر حركة استلام نقدي من نفس الحساب. لم يُحذف شيء.');
      chosen.push(receipt);
    }
    const ids=new Set(chosen.map(m=>m.id)), remaining=a.moves.filter(m=>!ids.has(m.id));
    return {before:statement(a).closing,after:statement({...a,moves:remaining}).closing,chosen,remaining};
  }
  function removeMovements(book,accountId,moveId,receiptId,expected){
    const a=book.accounts.find(a=>a.id===accountId);
    if(!a||typeof expected!=='string'||deletionSnapshot(a)!==expected)
      fail('تغيّر الحساب بعد المعاينة. أغلق النافذة وافتح الحذف مرة أخرى. لم يُحذف شيء.');
    const plan=removalPreview(a,moveId,receiptId);
    // Preserve the sequence high-water mark and all other movement numbers.
    a.moves=plan.remaining;
    return plan.chosen.length;
  }
  function validateBackup(book){
    const bad=()=>fail('سجل الحسابات الجارية في النسخة ناقص أو غير صالح.');
    const list=v=>Array.isArray(v)?v:bad();
    const id=v=>typeof v==='string'&&/^[A-Za-z0-9-]{1,100}$/.test(v)?v:bad();
    const text=(v,n)=>typeof v==='string'&&v.length<=n?v:bad();
    const stamp=v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}T/.test(v)&&Number.isFinite(Date.parse(v))?v:bad();
    const int=(v,min)=>Number.isSafeInteger(v)&&v>=min?v:bad();
    const polarity=v=>v==='credit'||v==='debit'?v:bad();
    const grouping=(g,s)=>g==='other'||g==='received'&&s==='credit'||g==='supply'&&s==='debit'?g:bad();
    const unique=(set,v)=>{if(set.has(v))bad();set.add(v);return v;};
    if(book?.version!==1)bad();
    const typeIds=new Set(),typeLabels=new Set();
    const types=list(book.types).map(t=>{
      const side=polarity(t.side),label=text(t.label,70);if(!key(label))bad();unique(typeLabels,key(label));
      return {id:unique(typeIds,id(t.id)),label,side,group:grouping(t.group,side)};
    });
    for(const d of defaults){const t=types.find(t=>t.id===d.id);if(!t||t.label!==d.label||t.side!==d.side||t.group!==d.group)bad();}
    const accIds=new Set(),accNames=new Set();
    const accounts=list(book.accounts).map(a=>{
      const currency=text(a.currency,3);if(!/^[A-Z]{3}$/.test(currency))bad();
      const name=text(a.name,100);if(!key(name))bad();unique(accNames,key(name)+':'+currency);
      const opened=date(a.opened),opening=int(a.opening,-Number.MAX_SAFE_INTEGER), moveIds=new Set();
      let prevNumber=0;
      const moves=list(a.moves).map(m=>{
        const number=int(m.number,1);if(number<=prevNumber)bad();prevNumber=number;
        const revisions=list(m.revisions).map((r,j)=>{
          const typeId=id(r.typeId),t=types.find(t=>t.id===typeId);if(!t||t.side!==r.side||t.group!==r.group||t.label!==r.label)bad();
          const day=date(r.date),description=text(r.description,240),reason=text(r.reason,240);
          if(day<opened||!description.trim()||(j&&!reason.trim()))bad();
          const fileIds=new Set();
          const attachments=list(r.attachments).map(f=>({id:unique(fileIds,id(f.id)),name:text(f.name,150)}));
          return {typeId,label:t.label,side:t.side,group:t.group,date:day,amount:int(r.amount,1),description,
            ref:text(r.ref,80),notes:text(r.notes,800),at:stamp(r.at),reason,attachments};
        });
        if(!revisions.length)bad();return {id:unique(moveIds,id(m.id)),number,revisions};
      });
      const next=int(a.next,1);if(next<=prevNumber)bad();
      return {id:unique(accIds,id(a.id)),name,currency,phone:text(a.phone,40),description:text(a.description,240),opened,createdAt:stamp(a.createdAt),opening,next,moves};
    });
    const clean={version:1,accounts,types};dashboard(clean);return clean;
  }
  return {empty,minor,exact,date,sideName,direction,createAccount,addType,current,post,statement,dashboard,cells,validateBackup,deletionSnapshot,removalPreview,removeMovements};
});
