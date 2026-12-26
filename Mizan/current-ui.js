/* UI and local persistence for current accounts. No network calls. */
window.MizanLedgerUI=(()=>{
  'use strict';
  const L=window.MizanLedger,KEY='current-ledger-v1';
  const HEAD=['تاريخ الحركة','الرقم','النوع','البيان والتفاصيل','مدين','دائن','الرصيد','طبيعة الرصيد'];
  let book=null,error='',selected=null,from='',to='',channel=null;
  const ctrl=id=>document.getElementById(id);
  const button=(title,act,id='',primary=false)=>'<button type="button" class="btn'+(primary?'':' ghost')+'" data-act="ca-'+act+'"'+(id?' data-id="'+esc(id)+'"':'')+'>'+title+'</button>';
  const val=(amount,a)=>'<bdi dir="ltr">'+esc(L.exact(amount)+' '+a.currency)+'</bdi>';
  const bal=(n,a)=>val(Math.abs(n),a)+' <span>'+L.direction(n)+'</span>';
  const tableBalance=(n,a)=>L.exact(Math.abs(n))+' '+a.currency+' | '+L.direction(n);
  function readStored(v){if(!v)return L.empty();if(v.version!==1||!Array.isArray(v.accounts)||!Array.isArray(v.types))throw Error('تعذّر قراءة نسخة الحسابات الجارية. لم تُغيَّر البيانات.');return v;}
  async function load(){
    if(!L){error='تعذّر تحميل الحسابات الجارية. أعد فتح التطبيق.';return;}
    try{book=readStored(await idbGet(KEY));error='';}
    catch(e){error=e.message||'تعذّر فتح الحسابات الجارية.';}
    if(!channel&&typeof BroadcastChannel==='function'){
      channel=new BroadcastChannel('mizan-current-ledger-v1');
      channel.onmessage=async()=>{await load();if(currentView==='current-ledger'||currentView==='dashboard')render();};
    }
  }
  /* Store with a distinct key; read/latest mutation/write inside the same
     transaction, so old app tabs and simultaneous ledger writes do not overwrite it. */
  function change(fn){
    return new Promise((resolve,reject)=>{
      const tx=db.transaction(STORE,'readwrite'),store=tx.objectStore(STORE),r=store.get(KEY);
      let result,next,issue;
      r.onsuccess=()=>{try{next=readStored(r.result);result=fn(next);L.dashboard(next);store.put(next,KEY);}catch(e){issue=e;tx.abort();}};
      tx.oncomplete=()=>{book=next;channel?.postMessage('changed');resolve(result);};
      tx.onabort=()=>reject(issue||tx.error||Error('لم يتم الحفظ. راجع مساحة الجهاز.'));
    });
  }
  const account=()=>book?.accounts.find(a=>a.id===selected);
  function go(id){selected=id;from='';to='';currentView='current-ledger';render();}
  function dashboard(){
    if(!book?.accounts.length)return '';
    const rows=L.dashboard(book).map(x=>'<div><b>'+esc(x.currency)+'</b><span>مستحق لي <strong>'+val(x.due,x)+'</strong></span><span>مستحق للآخرين <strong>'+val(x.owed,x)+'</strong></span><span>الصافي <strong>'+val(Math.abs(x.due-x.owed),x)+'</strong> '+(x.due>x.owed?'مستحق لي':x.due<x.owed?'مستحق للآخرين':'متعادل')+'</span><span class="muted">'+x.count+' حساب</span></div>').join('');
    return '<section class="card ca-dashboard"><h3>الحسابات الجارية</h3><p class="muted small">أرصدة الحسابات الجارية، منفصلة عن الديون القديمة ودون تحويل العملات.</p><div class="ca-totals">'+rows+'</div>'+button('فتح الحسابات الجارية','home')+'</section>';
  }
  function overview(){
    const cards=book.accounts.map(a=>{const s=L.statement(a);return '<article class="card ca-account"><h3>'+esc(a.name)+'</h3><p class="muted small">'+esc(a.currency)+' · '+a.moves.length+' حركة</p><div class="ca-balance">'+bal(s.closing,a)+'</div>'+button('فتح الحساب','open',a.id)+'</article>';}).join('');
    return '<div class="toolbar">'+button('＋ حساب جارٍ جديد','new','',true)+button('أنواع الحركات','types')+button('نسخة الحسابات الجارية','backup-menu')+'</div>'+
      '<p class="muted small">سجل مستقل عن قائمة الديون القديمة. اختر عملة واحدة لكل حساب. لا يتم تعديل أرصدة النقد أو البنك تلقائياً.</p>'+
      (cards?'<div class="ca-cards">'+cards+'</div>':'<div class="card empty">لا توجد حسابات جارية بعد. أضف حساباً لبدء تسجيل الحركات.</div>');
  }
  const summary=(a,s)=>[['الرصيد الافتتاحي للفترة',bal(s.opening,a)],['إجمالي المدين',val(s.debit,a)],['إجمالي الدائن',val(s.credit,a)],['الرصيد الختامي',bal(s.closing,a)],['المبالغ المستلمة',val(s.received,a)],['التوريدات',val(s.supplies,a)]];
  const summaryBox=(a,s)=>'<div class="ca-summary">'+summary(a,s).map(([name,value])=>'<div class="card"><span class="muted small">'+name+'</span><strong>'+value+'</strong></div>').join('')+'</div>';
  function rowsHTML(a,s,actions){
    return '<div class="ca-table-wrap" tabindex="0" aria-label="كشف الحركات"><table class="ca-table"><thead><tr>'+HEAD.map(x=>'<th scope="col">'+x+'</th>').join('')+(actions?'<th scope="col">إجراءات</th>':'')+'</tr></thead><tbody>'+
      (s.rows.length?s.rows.map(r=>{const row=L.cells(a,r);return '<tr>'+row.map((v,i)=>'<td data-label="'+HEAD[i]+'">'+(i>=4&&i<=6?(v===null?'—':val(v,a)):esc(v))+'</td>').join('')+
        (actions?'<td class="ca-row-actions">'+button('تعديل','edit',r.id)+button('السجل والمرفقات','audit',r.id)+'<button type="button" class="btn ghost ca-delete-btn" data-act="ca-delete" data-id="'+esc(r.id)+'">حذف الحركة</button></td>':'')+'</tr>';}).join(''):
        '<tr><td colspan="'+(actions?9:8)+'" class="muted">لا توجد حركات في هذه الفترة.</td></tr>')+'</tbody></table></div>';
  }
  function view(){
    if(error||!book)return '<div class="card empty">'+esc(error||'جارٍ فتح الحسابات الجارية…')+'</div>';
    const a=account();if(!a)return overview();
    const total=L.statement(a);let filtered,periodError='';try{filtered=L.statement(a,from,to)}catch(e){periodError=e.message;}
    return '<div class="toolbar ca-account-actions">'+button('كل الحسابات','home')+button('＋ إضافة حركة مالية','post','',true)+'</div>'+
      '<section class="card ca-account-head"><h3>'+esc(a.name)+'</h3><div class="ca-balance">'+bal(total.closing,a)+'</div><div class="muted small">الرصيد الحالي · عملة الحساب: '+esc(a.currency)+' · '+a.moves.length+' حركة</div>'+
      '<dl><div><dt>تاريخ الإنشاء</dt><dd><bdi>'+esc(a.createdAt.slice(0,10))+'</bdi></dd></div><div><dt>تاريخ الرصيد الافتتاحي</dt><dd><bdi>'+esc(a.opened)+'</bdi></dd></div><div><dt>الرصيد الافتتاحي للحساب</dt><dd>'+bal(a.opening,a)+'</dd></div>'+
      (a.phone?'<div><dt>رقم الهاتف</dt><dd><bdi>'+esc(a.phone)+'</bdi></dd></div>':'')+'</dl>'+(a.description?'<p>'+esc(a.description)+'</p>':'')+'</section>'+
      '<section class="ca-statement"><h3>كشف الحساب</h3><div class="ca-filters"><label>من تاريخ<input id="caFrom" type="date" value="'+esc(from)+'"></label><label>إلى تاريخ<input id="caTo" type="date" value="'+esc(to)+'"></label><div class="toolbar">'+button('عرض الكل','clear')+(filtered?button('كشف PDF','pdf')+button('كشف Excel','xlsx'):'')+'</div></div>'+
      (periodError?'<p class="neg" role="alert">'+esc(periodError)+'</p>':summaryBox(a,filtered)+rowsHTML(a,filtered,true))+'</section>';
  }
  function bind(){
    const a=ctrl('caFrom'),b=ctrl('caTo');
    if(a)a.onchange=()=>{from=a.value;render();}; if(b)b.onchange=()=>{to=b.value;render();};
  }
  function modal(title,fields,fn,label,submitDisabled){
    let saving=false;
    openModal(title,fields,async data=>{
      if(saving)return false;saving=true;const submit=ctrl('modalSubmit');submit.disabled=true;
      try{await fn(data);closeModal();render();}finally{submit.disabled=submitDisabled?submitDisabled():false;saving=false;}
      return false;
    },label);
    ctrl('modalSubmit').hidden=false;
    const amount=ctrl('modalForm').elements.amount||ctrl('modalForm').elements.opening;
    if(amount){amount.inputMode='decimal';amount.dir='ltr';}
  }
  const field=(name,label,type='text',more={})=>({name,label,type,...more});
  const opts=xs=>xs.map(([value,label])=>({value,label}));
  const sides=opts([['credit','دائن (مستحق له)'],['debit','مدين (مستحق لي)']]);
  const newId=()=>window.crypto?.randomUUID?.()||uid();
  const now=()=>new Date().toISOString();
  function newAccount(){
    modal('حساب جارٍ جديد',[
      field('name','اسم الشخص أو المؤسسة','text',{required:true}),field('phone','رقم الهاتف (اختياري)','tel'),field('description','وصف الحساب (اختياري)','textarea'),
      field('currency','العملة','select',{options:currencyOptions(),placeholder:'اختر عملة الحساب',required:true}),
      field('opened','تاريخ الرصيد الافتتاحي','date',{value:todayISO(),required:true}),field('opening','الرصيد الافتتاحي','text',{value:'0'}),
      field('side','طبيعة الرصيد الافتتاحي','select',{options:sides,value:'credit'})
    ],async data=>{const a=await change(b=>L.createAccount(b,data,newId(),now()));selected=a.id;from='';to='';toast('تم إنشاء الحساب');});
  }
  function readOnly(title,html){openModal(title,[field('display','','html',{value:html})],()=>false);ctrl('modalSubmit').hidden=true;ctrl('modalCancel').focus();}
  function types(){readOnly('أنواع الحركات',button('＋ إضافة نوع','add-type','',true)+'<ul class="ca-types">'+book.types.map(t=>'<li><span>'+esc(t.label)+'</span><strong>'+L.sideName(t.side)+'</strong></li>').join('')+'</ul>');ctrl('modalBody').querySelector('[data-act="ca-add-type"]').onclick=addType;}
  function addType(){
    modal('إضافة نوع حركة',[
      field('label','اسم النوع','text',{required:true}),field('side','أثر الحركة','select',{options:opts([['credit','يزيد المبلغ المستحق له (دائن)'],['debit','يخفض المبلغ المستحق له (مدين)']]),required:true}),
      field('group','التصنيف في التقرير','select',{options:opts([['other','أخرى'],['received','مبالغ مستلمة (دائن فقط)'],['supply','توريدات (مدين فقط)']])})
    ],async d=>{if(d.group==='received'&&d.side!=='credit'||d.group==='supply'&&d.side!=='debit')throw Error('اختر تصنيفاً مناسباً لطبيعة الحركة.');await change(b=>L.addType(b,d,newId()));toast('تم حفظ النوع');});
  }
  const LIMIT=5*1024*1024;
  function pickAttachments(){
    const files=[...(ctrl('caFiles')?.files||[])];
    if(files.length>5)throw Error('يمكن إرفاق حتى 5 ملفات في كل مرة.');
    return files.map(f=>{
      if(!f.size||f.size>LIMIT)throw Error('يجب أن يكون حجم المرفق من 1 بايت إلى 5 ميغابايت.');
      return {id:newId(),name:f.name.slice(0,150),blob:f};
    });
  }
  function movement(id){
    const a=account(),m=id?a.moves.find(x=>x.id===id):null,r=m?L.current(m):null;
    const fields=[
      field('typeId','نوع الحركة','select',{required:true,value:r?.typeId||'',placeholder:'اختر نوع الحركة',options:book.types.map(t=>({value:t.id,label:t.label+' · '+L.sideName(t.side)}))}),
      field('amount','المبلغ ('+a.currency+')','text',{required:true,value:r?L.exact(r.amount):''}),
      field('date','تاريخ الحركة','date',{required:true,value:r?.date||todayISO()}),field('description','البيان','text',{required:true,value:r?.description||''}),
      field('ref','رقم المستند أو المرجع (اختياري)','text',{value:r?.ref||''}),field('notes','ملاحظات (اختياري)','textarea',{value:r?.notes||''}),
      field('files','','html',{value:'<label class="field"><span>مرفقات إضافية، حتى 5 ملفات (5 ميغابايت لكل ملف)</span><input id="caFiles" type="file" multiple></label>'})
    ];
    if(m)fields.push(field('reason','سبب التعديل (يظهر في السجل)','text',{required:true}));
    modal(m?'تعديل الحركة #'+m.number:'إضافة حركة مالية',fields,async data=>{
      const attachments=pickAttachments();
      await change(b=>L.post(b,a.id,data,{id:newId(),now:now(),attachments,editId:id||null,expected:m?.revisions.length}));
      if((from&&data.date<from)||(to&&data.date>to)){from='';to='';}
      toast(m?'تم التعديل وحفظ النسخة السابقة':'تم حفظ الحركة وتحديث الرصيد');
    });
  }
  function deletion(id){
    const a=account(),m=a?.moves.find(m=>m.id===id);if(!m)return;
    const expected=L.deletionSnapshot(a),r=L.current(m);
    const receipts=r.side==='debit'?a.moves.filter(x=>x!==m&&L.current(x).typeId==='cash-in').sort((x,y)=>L.current(y).date.localeCompare(L.current(x).date)||y.number-x.number):[];
    const row=x=>{const t=L.current(x);return '<div class="ca-delete-row"><strong><bdi>#'+x.number+'</bdi> '+esc(t.description)+'</strong><div class="small muted"><bdi>'+esc(t.date)+'</bdi> · '+esc(t.label)+' · '+val(t.amount,a)+'</div></div>';};
    const fields=[field('summary','','html',{value:'<div class="ca-delete-preview"><p class="small muted">الحساب: <strong>'+esc(a.name)+'</strong></p>'+row(m)+'</div>'})];
    if(receipts.length)fields.push(field('receipt','حركة استلام نقدي تُحذف أيضاً (اختياري)','select',{value:'',options:[{value:'',label:'حذف الحركة الأولى فقط'},...receipts.map(x=>{const t=L.current(x);return {value:x.id,label:'#'+x.number+' | '+t.date+' | '+L.exact(t.amount)+' '+a.currency+' | '+t.description};})],hint:'اختر الاستلام فقط لو يخص هذه الحركة وتريد حذفه من السجل أيضاً.'}));
    fields.push(field('impact','','html',{value:'<div id="caDeleteImpact" class="ca-delete-preview" aria-live="polite"></div>'}),field('confirmed','أؤكد حذف الحركات المحددة نهائياً','checkbox',{value:false}));
    let lastSelection='',valid=false;
    modal('حذف الحركة من السجل',fields,async d=>{
      if(!d.confirmed||!valid||String(d.receipt||'')!==lastSelection)throw Error('راجع الحركات والرصيد ثم أكّد الحذف.');
      let n;
      try{n=await change(b=>L.removeMovements(b,a.id,id,lastSelection,expected));}
      catch(err){valid=false;confirm.checked=false;confirm.disabled=true;throw err;}
      toast(n===1?'تم حذف الحركة وإعادة احتساب الرصيد':'تم حذف الحركتين وإعادة احتساب الرصيد');
    },'حذف نهائياً',()=>!valid||!confirm.checked);
    const form=ctrl('modalForm'),select=form.elements.receipt,confirm=form.elements.confirmed,submit=ctrl('modalSubmit'),impact=ctrl('caDeleteImpact');
    const update=()=>{
      lastSelection=select?.value||'';confirm.checked=false;submit.disabled=true;
      try{
        const plan=L.removalPreview(a,id,lastSelection);valid=true;confirm.disabled=false;
        const joined=plan.chosen.length===2, files=new Set(plan.chosen.flatMap(x=>x.revisions.flatMap(rev=>rev.attachments.map(f=>f.id)))).size;
        impact.innerHTML=(joined?row(plan.chosen[1]):'')+'<div class="ca-delete-balances"><div><span class="small muted">الرصيد قبل الحذف</span><strong>'+bal(plan.before,a)+'</strong></div><div><span class="small muted">الرصيد بعد الحذف</span><strong>'+bal(plan.after,a)+'</strong></div></div><p class="small muted">هذا رصيد الحساب بالكامل، وليس رصيد الفترة المختارة.</p><p class="ca-delete-warning small">'+(joined?'ستُحذف الحركتان المحددتان.':'ستُحذف حركة واحدة فقط. لا يُحذف أي استلام نقدي تلقائياً.')+(files?' تشمل الحركات المحددة '+files+' من المرفقات.':'')+' يُحذف معها سجل التعديلات من هذا الجهاز. النسخ الاحتياطية السابقة لا تتغيّر.</p>';
      }catch(e){valid=false;confirm.disabled=true;impact.textContent=e.message||'تعذّر حساب الأثر. لم يُحذف شيء.';}
    };
    if(select)select.onchange=update;
    confirm.onchange=()=>{submit.disabled=!confirm.checked||!valid;};
    update();
  }
  function audit(id){
    const a=account(),m=a.moves.find(x=>x.id===id);if(!m)return;
    const refs=new Map();
    const markup=m.revisions.map((r,i)=>'<section class="ca-audit"><strong>'+(!i?'الحركة الأصلية':'تعديل '+i)+'</strong><p>تاريخ الحركة: <bdi>'+esc(r.date)+'</bdi> · '+esc(r.label)+' · '+val(r.amount,a)+' '+L.sideName(r.side)+'</p><p>'+esc(r.description)+'</p>'+
      (r.ref?'<p>المرجع: '+esc(r.ref)+'</p>':'')+(r.notes?'<p>'+esc(r.notes)+'</p>':'')+(r.reason?'<p>سبب التعديل: '+esc(r.reason)+'</p>':'')+
      '<p class="muted small">'+(!i?'وقت التسجيل':'وقت التعديل')+': <bdi>'+esc(new Date(r.at).toLocaleString('ar-SA',{calendar:'gregory'}))+'</bdi></p>'+
      (r.attachments.map(f=>{refs.set(f.id,f);return '<button type="button" class="btn ghost" data-ca-file="'+esc(f.id)+'">تنزيل '+esc(f.name)+'</button>';}).join(''))+'</section>').reverse().join('');
    readOnly('سجل الحركة #'+m.number,markup);
    ctrl('modalBody').querySelectorAll('[data-ca-file]').forEach(b=>{b.onclick=()=>{const f=refs.get(b.dataset.caFile);if(f)downloadBlob(new Blob([f.blob],{type:'application/octet-stream'}),f.name);};});
  }
  function reportData(a,s){
    const title='كشف حساب: '+a.name,period=(s.from||'من البداية')+' إلى '+(s.to||'آخر حركة');
    const stat=[['الفترة',period],['العملة',a.currency],['الرصيد الافتتاحي للفترة',tableBalance(s.opening,a)],['إجمالي المدين',L.exact(s.debit)+' '+a.currency],['إجمالي الدائن',L.exact(s.credit)+' '+a.currency],['الرصيد الختامي',tableBalance(s.closing,a)],['المبالغ المستلمة',L.exact(s.received)+' '+a.currency],['التوريدات',L.exact(s.supplies)+' '+a.currency]];
    const rows=s.rows.map(r=>L.cells(a,r));return {title,stat,period,rows};
  }
  function pdf(a,s){
    const {title,period,rows}=reportData(a,s),R=window.MizanStatement;
    const balance=v=>[L.exact(Math.abs(v)),L.direction(v)];
    const data={name:a.name,period,currency:a.currency,stamp:R.issue(),
      totals:[balance(s.closing),[L.exact(s.debit)],[L.exact(s.credit)],balance(s.opening),[L.exact(s.received)],[L.exact(s.supplies)]],
      rows:rows.map(row=>row.map((v,i)=>v===null?'—':i>=4&&i<=6?L.exact(v):String(v)))};
    R.preload().catch(()=>{});
    openReportPreview(R.preview(data,esc),'',null,'ميزان-كشف-'+a.name,title,{pdfOnly:true,pdfRenderer:()=>R.pdf(data)});
  }
  function xlsx(a,s){
    const {title,period,rows}=reportData(a,s),amount=v=>v===null?null:{amount:L.exact(v)};
    if(!window.MizanLedgerWorkbook)throw Error('تعذّر تحميل تصدير Excel. أعد فتح التطبيق.');
    const output=[[title],['الفترة',period],['العملة',a.currency],['الرصيد الافتتاحي للفترة',amount(s.opening),L.direction(s.opening)],['إجمالي المدين',amount(s.debit)],['إجمالي الدائن',amount(s.credit)],['الرصيد الختامي',amount(s.closing),L.direction(s.closing)],['المبالغ المستلمة',amount(s.received)],['التوريدات',amount(s.supplies)],[],HEAD,...rows.map(row=>row.map((v,i)=>i>=4&&i<=6?amount(v):v))];
    downloadBlob(window.MizanLedgerWorkbook(output,[0,3,6,10]),pdfFileName('ميزان-كشف-'+a.name).replace(/\.pdf$/,'.xlsx'));
  }
  function backupMenu(){
    readOnly('نسخة الحسابات الجارية','<p>هذه النسخة المحلية تشمل كل الحركات ونسخ التعديلات والمرفقات. احتفظ بها في مكان آمن؛ الملف غير مشفّر.</p>'+
      '<div class="toolbar">'+button('تنزيل النسخة','backup','',true)+button('استعادة في سجل فارغ','restore')+'</div><input type="file" id="caRestoreFile" accept=".json,application/json" hidden>');
    ctrl('modalBody').querySelector('[data-act="ca-backup"]').onclick=()=>backup().catch(e=>toast(e.message||String(e),true));
    const file=ctrl('caRestoreFile');ctrl('modalBody').querySelector('[data-act="ca-restore"]').onclick=()=>file.click();
    file.onchange=async()=>{try{if(file.files[0])await restore(file.files[0]);}catch(e){toast(e.message||String(e),true);}finally{file.value='';}};
  }
  async function restore(file){
    if(file.size>200*1024*1024)throw Error('ملف النسخة الاحتياطية كبير جداً للاستعادة في هذا المتصفح.');
    let packet;try{packet=JSON.parse(await file.text());}catch{throw Error('ملف النسخة الاحتياطية غير صالح.');}
    if(packet?.app!=='MIZAN'||packet.kind!=='current-ledger-backup'||!packet.book||!packet.files)throw Error('اختر نسخة الحسابات الجارية.');
    const rebuilt=L.validateBackup(packet.book),blobs=new Map();
    for(const a of rebuilt.accounts)for(const m of a.moves)for(const r of m.revisions)for(const f of r.attachments){
      if(!blobs.has(f.id)){
        const v=Object.hasOwn(packet.files,f.id)?packet.files[f.id]:null;
        if(typeof v?.data!=='string'||v.data.length>Math.ceil(LIMIT/3)*4)throw Error('مرفق ناقص أو غير صالح في النسخة.');
        let raw;try{raw=atob(v.data);}catch{throw Error('مرفق غير صالح في النسخة.');}
        if(!raw.length||raw.length>LIMIT)throw Error('حجم مرفق غير صالح في النسخة.');
        const bytes=Uint8Array.from(raw,ch=>ch.charCodeAt(0));
        blobs.set(f.id,new Blob([bytes],{type:typeof v.mime==='string'?v.mime:'application/octet-stream'}));
      }
      f.blob=blobs.get(f.id);
    }
    if(!window.confirm('استعادة '+rebuilt.accounts.length+' حساب في السجل الفارغ؟ لن تتغير الديون القديمة أو الحسابات البنكية.'))return;
    await change(b=>{
      if(b.accounts.length||b.types.length!==L.empty().types.length)throw Error('الاستعادة متاحة فقط في سجل حسابات جارية فارغ. لم يتغير شيء.');
      b.accounts=rebuilt.accounts;b.types=rebuilt.types;
    });
    closeModal();go(null);toast('تمت استعادة الحسابات الجارية والمرفقات');
  }
  async function backup(){
    const fresh=readStored(await idbGet(KEY)),buffer=new Map();
    for(const a of fresh.accounts)for(const m of a.moves)for(const r of m.revisions)for(const f of r.attachments)if(!buffer.has(f.id)){
      const bytes=new Uint8Array(await f.blob.arrayBuffer());let ascii='';for(let i=0;i<bytes.length;i+=16384)ascii+=String.fromCharCode(...bytes.subarray(i,i+16384));buffer.set(f.id,{data:btoa(ascii),mime:f.blob.type});
    }
    const json=JSON.stringify({app:'MIZAN',kind:'current-ledger-backup',exportedAt:now(),book:fresh,files:Object.fromEntries(buffer)});
    download('mizan-current-accounts-'+todayISO()+'.json',json,'application/json');toast('تم تنزيل نسخة الحسابات الجارية والمرفقات');
  }
  async function action(act,id){
    switch(act){
      case 'home':return go(null);case 'open':return go(id);case 'new':return newAccount();case 'types':return types();case 'post':return movement();case 'edit':return movement(id);case 'audit':return audit(id);case 'delete':return deletion(id);
      case 'clear':from='';to='';return render();case 'backup-menu':return backupMenu();
      case 'pdf':return pdf(account(),L.statement(account(),from,to));case 'xlsx':return xlsx(account(),L.statement(account(),from,to));
    }
  }
  return {load,view,bind,action,dashboard};
})();
