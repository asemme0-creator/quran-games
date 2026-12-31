import{load,esc,G}from'../gate.js';
const m=document.getElementById('m'),$=i=>document.getElementById(i),B=new URL('../',import.meta.url).href;let t;const msg=s=>{$('ms').textContent=s;clearTimeout(t);t=setTimeout(()=>$('ms').textContent='',3200)},ar=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]),OK=/^[^\s@,;<>/]+@[^\s@,;<>/]+\.[^\s@,;<>/]{2,}$/;
// ---- الباقات
const PL=[['5d','٥ أيام'],['7d','٧ أيام'],['1m','شهر'],['2m','شهران'],['3m','٣ شهور'],['4m','٤ شهور'],['5m','٥ شهور'],['6m','٦ شهور'],['12m','سنة'],['0','بلا نهاية']],PN=Object.fromEntries(PL),DAY=864e5;
// النهاية آخر اليوم، والشهر شهر تقويمي (٣١ يناير + شهر = آخر فبراير)
const expOf=(p,from=Date.now())=>{if(p==='0')return 0;const n=parseInt(p),d=new Date(from);if(p.endsWith('d'))d.setDate(d.getDate()+n);else{const g=d.getDate();d.setDate(1);d.setMonth(d.getMonth()+n);d.setDate(Math.min(g,new Date(d.getFullYear(),d.getMonth()+1,0).getDate()))}d.setHours(23,59,59,999);return+d};
const dt=x=>new Date(x).toLocaleDateString('ar-EG',{day:'numeric',month:'long',year:'numeric'}),sel=(a,v='1m')=>`<select ${a} aria-label="مدة الاشتراك">${PL.map(([k,t])=>`<option value="${k}" ${k===v?'selected':''}>${t}</option>`).join('')}</select>`,
 left=a=>a.exp?(a.exp-Date.now())/DAY:1/0,dn=n=>n<1?'ينتهي اليوم':n<2?'باقي يوم':n<3?'باقي يومان':n<11?`باقي ${ar(Math.floor(n))} أيام`:`باقي ${ar(Math.floor(n))} يومًا`,stt=a=>{const l=left(a);return!a.exp?['o','بلا نهاية']:l<=0?['x','انتهى في '+dt(a.exp)]:[l<4?'n':'g',`${dn(l)}، حتى ${dt(a.exp)}`]};
const RULES=`rules_version = '2';
service cloud.firestore {
  match /databases/{db}/documents {
    function mail() { return request.auth.token.email.lower(); }
    function signed() { return request.auth != null && request.auth.token.email_verified == true; }
    function admin() { return signed() && mail() == 'ADMIN_EMAIL'; }
    function listed(e) { return exists(/databases/\$(db)/documents/allow/\$(e)); }
    // الاشتراك: exp وقت النهاية، وصفر أو غير موجود يعني بلا نهاية
    function live(e) {
      let d = get(/databases/\$(db)/documents/allow/\$(e)).data;
      return d.get('exp', 0) == 0 || d.get('exp', 0) > request.time.toMillis();
    }
    function allowed() { return admin() || (signed() && listed(mail()) && live(mail())); }
    match /allow/{e} {
      allow read, write: if admin();
      allow get: if signed() && mail() == e;
    }
    match /meta/v2 { allow get: if signed(); }
    match /secret/key { allow get: if allowed(); allow write: if admin(); }
    match /req/{e} {
      allow read, delete: if admin();
      allow create, update: if signed() && mail() == e
        && request.resource.data.keys().hasOnly(['name', 'at'])
        && request.resource.data.name is string && request.resource.data.name.size() <= 60
        && request.resource.data.at is number;
    }
  }
}
`,CON='https://console.firebase.google.com/project/'+self.FBC.projectId+'/firestore/rules';
const f=await load();let q='',ft='a',pick='1m';
const run=(b,fn,s)=>async()=>{b.disabled=true;try{await fn();msg(s);await draw()}catch(e){b.disabled=false;msg('لم تتم العملية. تأكد من الإنترنت. '+(e.code||''))}};
const draw=async()=>{const u=await f.user();if(!u){m.innerHTML=`<div class="p"><h1>إدارة مشكاة</h1><p>ادخل بحسابك أنت.</p><button class="b g" id="in">${G} الدخول بحساب Google</button></div>`;$('in').onclick=async()=>{try{await f.login()}catch(e){msg(e.code||'تعذر الدخول')}draw()};return}
 const d=await f.admin();if(!d){m.innerHTML=`<div class="p"><h1>هذه الصفحة للمعلم فقط</h1><p>أنت داخل بحساب:</p><p class="em" dir="ltr">${esc(u.email)}</p><button class="b" id="ot">حساب آخر</button><a class="b y" href="${B}">الموقع</a></div>`;$('ot').onclick=async()=>{await f.logout();draw()};return}
 const k=await f.key(),A=d.allow.sort((a,b)=>(left(a)<=0)-(left(b)<=0)||(a.exp||9e15)-(b.exp||9e15)||(b.at||0)-(a.at||0)),CN={a:A.length,n:A.filter(a=>left(a)>0&&left(a)<4).length,x:A.filter(a=>left(a)<=0).length},R=d.req.filter(r=>!A.some(a=>a.id===r.id)).sort((a,b)=>b.at-a.at),ls=()=>A.filter(a=>(a.name+' '+a.id).toLowerCase().includes(q)&&(ft==='a'||ft==='x'&&left(a)<=0||ft==='n'&&left(a)>0&&left(a)<4));
 m.innerHTML=`<div class="hd"><h1>إدارة مشكاة</h1><a class="b s y" href="${B}">افتح الموقع</a></div>${k?'':`<section class="p new"><h2>تجهيز أول مرة</h2><p>الصق مفتاح الموقع هنا، مرة واحدة فقط:</p><input id="ky" dir="ltr" autocomplete="off" aria-label="مفتاح الموقع"><button class="b w" id="ks">احفظ المفتاح</button></section>`}${d.old?`<section class="p new"><h2>خطوة واحدة لتشغيل الباقات</h2><p>قواعد الحماية القديمة لا تعرف مدة الاشتراك، فلن يُقفل الموقع حتى تحدّثها:</p><ol><li>اضغط «انسخ القواعد الجديدة».</li><li>اضغط «افتح صفحة القواعد».</li><li>امسح المكتوب كله، والصق الجديد، ثم اضغط Publish.</li><li>ارجع هنا واضغط «تم».</li></ol><button class="b s w" id="rc">انسخ القواعد الجديدة</button><a class="b s y" target="_blank" rel="noopener" href="${CON}">افتح صفحة القواعد</a><button class="b s" id="rd">تم</button></section>`:''}
 ${R.length?`<section class="p new"><h2>طلبات جديدة (${ar(R.length)})</h2>${R.map(r=>`<div class="it"><div><b>${esc(r.name)}</b><span dir="ltr">${esc(r.id)}</span></div><label class="pl">${sel('data-pl')}</label><button class="b s w" data-ok="${esc(r.id)}">وافق</button><button class="b s r" data-no="${esc(r.id)}">ارفض</button></div>`).join('')}</section>`:''}
 <section class="p"><h2>أضف معلمًا أو طالبًا</h2><input id="nm" maxlength="60" placeholder="الاسم" aria-label="الاسم"><textarea id="ml" dir="ltr" rows="2" placeholder="name@gmail.com" aria-label="الإيميل"></textarea><small>تستطيع لصق إيميلات كثيرة مرة واحدة، كل إيميل في سطر.</small><fieldset class="pk"><legend>مدة الاشتراك</legend>${PL.map(([k,t])=>`<label><input type="radio" name="pk" value="${k}" ${k===pick?'checked':''}><span>${t}</span></label>`).join('')}</fieldset><p id="pe"></p><button class="b w" id="ad">أضف</button></section>
 <section class="p"><div class="hd"><h2>المسموح لهم (${ar(A.length)})</h2><button class="b s" id="sh">انسخ رسالة الدعوة</button></div>${A.length>7?`<input id="se" placeholder="ابحث بالاسم أو الإيميل" aria-label="بحث" value="${esc(q)}">`:''}<div class="fl">${[['a','الكل'],['n','ينتهي قريبًا'],['x','انتهى']].map(([k,t])=>`<button class="b s" data-f="${k}" aria-pressed="${ft===k}">${t} (${ar(CN[k])})</button>`).join('')}</div><div id="li"></div></section>`;
 const lst=()=>{$('li').innerHTML=ls().map(a=>`<div class="it"><div><b>${esc(a.name||'بدون اسم')}</b><span dir="ltr">${esc(a.id)}</span><em class="${stt(a)[0]}">${stt(a)[1]}</em></div><button class="b s w" data-rn="${esc(a.id)}">${a.exp?'جدّد':'حدّد مدة'}</button><button class="b s r" data-de="${esc(a.id)}">احذف</button></div>`).join('')||(A.length?'<p>لا يوجد أحد هنا.</p>':'<p>لا يوجد أحد بعد.</p>');$('li').querySelectorAll('[data-rn]').forEach(b=>b.onclick=()=>{const it=b.closest('.it'),o=it.querySelector('.rn');if(o)return o.remove();$('li').querySelectorAll('.rn').forEach(x=>x.remove());const a=A.find(x=>x.id===b.dataset.rn),on=a.exp&&left(a)>0,p=document.createElement('div');p.className='rn';p.innerHTML=`${sel('',PN[a.plan]&&a.plan!=='0'?a.plan:'1m')}${on?'<label class="ck"><input type="checkbox"> ابدأ من اليوم بدل الإضافة على الباقي</label>':''}<p></p><button class="b s w" data-go>احفظ</button>${left(a)>0?'<button class="b s r" data-st>أوقفه الآن</button>':''}`;it.append(p);const s=p.querySelector('select'),c=p.querySelector('input'),e=()=>expOf(s.value,on&&!c.checked?a.exp:Date.now()),sh=()=>p.querySelector('p').textContent=e()?'ينتهي في '+dt(e()):'بلا نهاية';s.onchange=sh;if(c)c.onchange=sh;sh();const g=p.querySelector('[data-go]'),z=p.querySelector('[data-st]');g.onclick=run(g,()=>f.renew(a.id,e(),s.value),'حُفظ الاشتراك.');if(z)z.onclick=()=>{if(z.dataset.c)return run(z,()=>f.renew(a.id,Date.now()-1000,a.plan||''),'أُوقف الاشتراك. يُقفل الموقع عنده خلال ساعات.')();z.dataset.c=1;z.textContent='تأكيد الإيقاف؟'}});$('li').querySelectorAll('[data-de]').forEach(b=>b.onclick=()=>{if(b.dataset.c)return run(b,()=>f.del(b.dataset.de),'حُذف. سيُقفل الموقع عنده خلال ساعات.')();b.dataset.c=1;b.textContent='تأكيد الحذف؟';setTimeout(()=>{if(b.isConnected){delete b.dataset.c;b.textContent='احذف'}},4000)})};lst();if($('se'))$('se').oninput=e=>{q=e.target.value.trim().toLowerCase();lst()};
 m.querySelectorAll('[data-ok]').forEach(b=>b.onclick=run(b,()=>{const p=b.closest('.it').querySelector('[data-pl]').value;return f.add(b.dataset.ok,R.find(r=>r.id===b.dataset.ok).name,expOf(p),p)},'أُضيف. يستطيع الدخول الآن.'));m.querySelectorAll('[data-no]').forEach(b=>b.onclick=run(b,()=>f.delReq(b.dataset.no),'رُفض الطلب.'));
 $('ad').onclick=()=>{const e=[...new Set($('ml').value.split(/[\s,;،]+/).filter(Boolean).map(x=>x.toLowerCase()))],bad=e.filter(x=>!OK.test(x));if(!e.length)return $('ml').focus();if(bad.length)return msg('راجع هذا الإيميل: '+bad[0]);const nw=e.filter(x=>!A.some(a=>a.id===x)),k=e.length-nw.length;if(!nw.length)return msg('موجود بالفعل. اضغط «جدّد» بجانب اسمه.');run($('ad'),async()=>{for(const x of nw)await f.add(x,e.length===1?$('nm').value.trim():'',expOf(pick),pick)},(nw.length>1?'أُضيف '+ar(nw.length)+' إيميلات.':'أُضيف. يستطيع الدخول الآن.')+(k?` و${ar(k)} موجود من قبل.`:''))()};
 const pe=()=>$('pe').textContent=pick==='0'?'يبقى مفتوحًا حتى تحذفه.':'ينتهي في '+dt(expOf(pick));pe();m.querySelectorAll('[name=pk]').forEach(r=>r.onchange=()=>{pick=r.value;pe()});m.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{ft=b.dataset.f;m.querySelectorAll('[data-f]').forEach(x=>x.setAttribute('aria-pressed',x===b));lst()});
 if($('rc')){$('rc').onclick=()=>navigator.clipboard.writeText(RULES.replace('ADMIN_EMAIL',u.email)).then(()=>msg('نُسخت القواعد. الصقها مكان القديمة.'));$('rd').onclick=async()=>{await draw();msg($('rc')?'القواعد لم تتغير بعد. قد يحتاج النشر دقيقة.':'تم! الباقات تعمل الآن.')}}
 if($('ks'))$('ks').onclick=()=>{const v=$('ky').value.trim();if(!/^[A-Za-z0-9+/]{43}=$/.test(v))return msg('المفتاح غير كامل. انسخه كله.');run($('ks'),()=>f.setKey(v),'حُفظ المفتاح.')()};
 $('sh').onclick=()=>navigator.clipboard.writeText('السلام عليكم 🌙\nموقع «مشكاة»: ألعاب القرآن والسبورة وتعليم الحروف.\nافتح الرابط من كروم، واضغط «الدخول بحساب Google» بنفس الإيميل الذي أرسلته لي:\n'+B).then(()=>msg('نُسخت الرسالة. الصقها في واتساب.'))};
draw().catch(e=>{m.innerHTML=`<div class="p"><p>تعذر الاتصال. تأكد من الإنترنت ثم حدّث الصفحة.</p><small dir="ltr">${esc(e.code||e.message||'')}</small></div>`});
