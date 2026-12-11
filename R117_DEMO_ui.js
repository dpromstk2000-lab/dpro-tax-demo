(() => {
 'use strict';
 const ROUTES={"cases":"R117_DEMO_owner.html?demo=1&view=cases","documents":"R117_DEMO_owner.html?demo=1&view=documents","appointments":"R117_DEMO_owner.html?demo=1&view=appointments","inquiries":"R117_DEMO_owner.html?demo=1&view=inquiries","tasks":"R117_DEMO_owner.html?demo=1&view=tasks","staff":"R117_DEMO_owner.html?demo=1&view=staff","settings":"R117_DEMO_owner.html?demo=1&view=settings","dashboard":"R117_DEMO_owner.html?demo=1","clients":"R117_DEMO_owner.html?demo=1&view=clients","ipad":"R117_DEMO_owner-ipad.html?demo=1","member":"R117_DEMO_member.html?demo=1","booking":"R117_DEMO_index.html?demo=1&view=booking","inquiry":"R117_DEMO_index.html?demo=1&view=inquiry","systemcheck":"R117_DEMO_system-check.html?demo=1"};
const DEFAULTS={"R117_DEMO_index.html":"booking","R117_DEMO_owner.html":"dashboard","R117_DEMO_member.html":"member","R117_DEMO_owner-ipad.html":"ipad","R117_DEMO_system-check.html":"systemcheck"};
const basename=()=>location.pathname.split('/').pop();
const permitted=()=>new URLSearchParams(location.search).get('demo')==='1';
const parseRoute=()=>{
  const file=basename(); const qs=new URLSearchParams(location.search);
  if(!Object.hasOwn(DEFAULTS,file))return 'booking';
  const v=qs.get('view');
  if(file==='R117_DEMO_owner.html'&&['clients',"cases","documents","appointments","inquiries","tasks","staff","settings"].includes(v))return v;
  if(file==='R117_DEMO_index.html'&&v==='inquiry')return 'inquiry';
  return DEFAULTS[file];
};
if(!permitted()){
  const main=document.getElementById('main');
  main.innerHTML='<section class="panel blocked"><h1>デモ専用の確認画面です</h1><p>この画面はデモ専用です。URLに demo=1 が指定されていないため、処理を開始しません。</p><a class="btn" href="R117_DEMO_index.html?demo=1">安全な架空デモを開く</a></section>';
  document.querySelector('#navigation').hidden=true;
  document.querySelector('#reset-demo').hidden=true;
  return;
}

 const engine=window.DPRO_TAX_DEMO_ENGINE;
 if(!engine||typeof engine.createDemoSession!=='function'){document.getElementById('main').textContent='安全なデモエンジンを読み込めませんでした。';return;}
 const session=engine.createDemoSession();
 const get=(s)=>document.querySelector(s);
 const esc=(v)=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const state={view:parseRoute(),auth:false,bookingDate:'',message:null};
 const admin=(path,opt={})=>session.request(path,{adminKey:'1234',...opt});
 const local=(path,opt={})=>session.request(path,opt);
 const meta={cases:["案件・申告進捗", "架空データのみ。このタブ内で操作を体験できます。"],documents:["資料依頼・提出確認", "架空データのみ。このタブ内で操作を体験できます。"],appointments:["面談予約・電話受付", "架空データのみ。このタブ内で操作を体験できます。"],inquiries:["相談・問い合わせ", "架空データのみ。このタブ内で操作を体験できます。"],tasks:["タスク・期限", "架空データのみ。このタブ内で操作を体験できます。"],staff:["職員管理", "架空データのみ。このタブ内で操作を体験できます。"],settings:["事務所・予約設定", "架空データのみ。このタブ内で操作を体験できます。"],systemcheck:['システム確認','この架空デモはサーバーに接続しません。'],dashboard:['管理ダッシュボード','架空の事務所・顧問先・案件を操作します。'],clients:['顧問先管理','架空の顧問先を登録・確認できます。'],ipad:['iPad 現場操作','実業務データに触れずタスク完了を試せます。'],member:['顧問先マイページ','架空の顧問先の表示のみを体験します。'],booking:['WEB面談予約','予約枠は30分固定。予約は実際には成立しません。'],inquiry:['お問い合わせ','送信されず、このタブ内だけに記録されます。']};
 const secured=['dashboard','clients','ipad','systemcheck',"cases","documents","appointments","inquiries","tasks","staff","settings"];
 const statusJP={received:'受付',checking:'確認中',waiting_documents:'資料待ち',staff_review:'職員確認',final_review:'最終確認',on_hold:'保留',confirmed:'確定',open:'対応中',waiting_office:'事務所対応待ち',closed:'終了',not_notified:'未通知',todo:'未着手',in_progress:'対応中',new:'新着',requested:'受付',completed:'完了',cancelled:'取消',resolved:'解決済み',active:'契約中'};
 const label=(status)=>statusJP[status]||status; 
 function message(s='',error=false){state.message=s?{s,error}:null;}
 function head(view){const [name,desc]=meta[view];return `<div class="top"><div><h1>${name}</h1><p class="sub">${desc}</p></div><span class="pill">架空データのみ</span></div>`;}
 function rows(items,fn){return items.length?`<div class="rows">${items.map(fn).join('')}</div>`:'<div class="empty">現在表示する架空データはありません。</div>';}
 function banner(){return '<p class="warning">実際の氏名・電話番号・メールアドレス・税務資料は入力しないでください。変更はタブ内に限られ、サーバーには保存・送信されません。画面を再読み込みすると初期状態に戻ります。</p>';}
 const opt=(values,current)=>values.map(([value,text])=>`<option value="${esc(value)}" ${String(value)===String(current)?'selected':''}>${esc(text)}</option>`).join('');
 const field=(label,id,content)=>`<div class="field"><label for="${id}">${label}</label>${content}</div>`;
 const sel=(id,values,current)=>`<select id="${id}">${opt(values,current)}</select>`;
 const submit=(label)=>`<button type="submit" class="btn">${label}</button>`;
 const times=Array.from({length:48},(_,i)=>{const t=String(Math.floor(i/2)).padStart(2,'0')+':'+(i%2?'30':'00');return [t,t]});
 const action=(kind,id,status,text)=>`<button type="button" class="btn alt" data-manage-kind="${kind}" data-manage-id="${esc(id)}" data-manage-status="${status}">${text}</button>`;
 const section=(title,body)=>`<section class="panel"><h2>${title}</h2>${body}</section>`;
 const form=(id,fields,button)=>`<form id="${id}">${fields}${submit(button)}</form>`;
 const currentJst=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Tokyo',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
 const clientSelect=snap=>sel('manage-client',snap.clients.map(c=>[c.id,c.legal_name]));
 function management(snap){
   const list=(items,fn)=>rows(items,fn);
   const item=(title,detail,actions='')=>`<div class="item"><div><b>${esc(title)}</b><div class="help">${esc(detail)}</div></div><div class="manage-actions">${actions}</div></div>`;
   let view=state.view, body='';
   if(view==='cases')body=section('案件一覧',list(snap.cases,c=>item(c.title,label(c.status)+'・進捗 '+(c.progress_percent||0)+'%',action('cases',c.id,'in_progress','対応中')+action('cases',c.id,'completed','完了'))))+section('架空案件を登録',form('manage-case',field('顧問先','manage-client',clientSelect(snap))+field('案件名','manage-title',sel('manage-title',[['確定申告（架空）','確定申告（架空）'],['決算確認（架空）','決算確認（架空）']])),'架空案件を登録'));
   if(view==='documents')body=section('資料依頼一覧',list(snap.document_requests,c=>item(c.title,label(c.status),action('documents',c.id,'completed','確認済み（模擬）')+action('documents',c.id,'cancelled','終了'))))+section('資料依頼を作成',form('manage-document',field('顧問先','manage-client',clientSelect(snap))+field('依頼名','manage-title',sel('manage-title',[['架空の決算資料（見本）','架空の決算資料（見本）'],['架空の申告資料（見本）','架空の申告資料（見本）']])),'架空の依頼を登録'))+'<p class="warning">実ファイル・書類提出・通知・差戻し履歴は利用できません。</p>';
   if(view==='appointments')body=section('面談予約一覧',list(snap.appointments,c=>item(c.purpose||'架空の面談',(c.requested_start_at||'').slice(0,16).replace('T',' ')+'　'+label(c.status),action('appointments',c.id,'confirmed','確定')+action('appointments',c.id,'completed','完了')+action('appointments',c.id,'cancelled','取消'))))+'<p class="help">新規の架空予約は左メニュー「面談予約」から登録できます。実電話受付・日時変更は本体のみ。</p>';
   if(view==='inquiries')body=section('相談・問い合わせ一覧',list(snap.inquiries,c=>item(c.subject,label(c.status),action('inquiries',c.id,'open','対応中')+action('inquiries',c.id,'resolved','解決'))));
   if(view==='tasks')body=section('タスク一覧',list(snap.tasks,c=>item(c.title,label(c.status),action('tasks',c.id,'in_progress','対応中')+action('tasks',c.id,'completed','完了')+action('tasks',c.id,'cancelled','取消'))))+section('タスクを登録',form('manage-task',field('顧問先','manage-client',clientSelect(snap))+field('タスク名','manage-title',sel('manage-title',[['月次確認（架空）','月次確認（架空）'],['期限確認（架空）','期限確認（架空）']]))+field('期限日','manage-due',`<input type="date" id="manage-due" value="${currentJst()}" required>`),'架空タスクを登録'));
   if(view==='staff')body=section('職員一覧',list(snap.staff,c=>item(c.display_name,({staff:'担当者',reviewer:'確認者',manager:'管理者',owner:'代表'}[c.role]||'担当者')+'・'+(c.is_active?'有効':'無効'),action('staff',c.id,c.is_active?'false':'true',c.is_active?'無効化':'有効化'))))+section('職員登録',form('manage-staff',field('架空の職員名','manage-staff-name',sel('manage-staff-name',[['サンプル職員Ｂ（架空）','サンプル職員Ｂ（架空）'],['サンプル職員Ｃ（架空）','サンプル職員Ｃ（架空）']]))+field('権限（模擬）','manage-staff-role',sel('manage-staff-role',[['staff','担当者'],['reviewer','確認者'],['manager','管理者'],['owner','代表']])),'架空職員を登録'))+'<p class="help">本物の認証・権限は変更されません。</p>';
   if(view==='settings'){
    const o=admin('/api/admin/settings');const days=['日','月','火','水','木','金','土'];
    const profile=section('事務所情報',form('manage-profile',field('事務所名（架空）','manage-office',sel('manage-office',[['DPRO TAX 体験デモ事務所','DPRO TAX 体験デモ事務所'],['サンプル会計事務所Ｂ（架空）','サンプル会計事務所Ｂ（架空）']],o.office.office_name))+field('予約受付日数','manage-days',`<input id="manage-days" type="number" min="1" max="365" value="${o.office.booking_open_days}" required>`)+`<p class="help">所在地：${esc(o.office.address)}　電話：${esc(o.office.phone)}　メール：${esc(o.office.email)}（事務所名に対応した架空の連絡先）</p>`,'事務所・予約設定を保存'));
    const hours=section('曜日別受付時間',o.business_hours.filter(x=>x.weekday>=1&&x.weekday<=5).map(x=>`<form class="manage-hours" data-weekday="${x.weekday}" id="hours-${x.weekday}"><h3>${days[x.weekday]}曜日</h3><div class="manage-fields">${field('受付','active-'+x.weekday,sel('active-'+x.weekday,[['true','営業'],['false','休業']],x.active))}${field('開始','open-'+x.weekday,sel('open-'+x.weekday,times,x.open))}${field('終了','close-'+x.weekday,sel('close-'+x.weekday,times,x.close))}</div>${submit('受付時間を保存')}</form>`).join('')+'<p class="help">土日・祝日・年末年始は安全なDEMO仕様で固定休業。</p>');
    const closed=section('休業日・特別時間',form('manage-closed',field('対象日','manage-date',`<input id="manage-date" type="date" min="${currentJst()}" value="${currentJst()}" required>`)+field('設定','manage-type',sel('manage-type',[['closed','終日休業'],['special','特別受付時間']]))+field('開始','manage-open',sel('manage-open',times,'09:00'))+field('終了','manage-close',sel('manage-close',times,'17:00')),'休業日・特別時間を登録')+list(o.closed_dates,c=>item(c.date,c.type==='closed'?'終日休業':c.open+'〜'+c.close,action('closed',c.date,'remove','取消'))));
    const services=section('面談メニュー',list(o.services,c=>item(c.service_name,(c.is_public?'公開':'非公開')+'・30分',action('service',c.service_name,c.is_public?'false':'true',c.is_public?'非公開にする':'公開する'))));
    body=profile+services+hours+closed;
   }
   return head(view)+body+banner();
 }
 function render(){
  window.DPRO_TAX_TOUR?.close();
  document.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-current',b.dataset.view===state.view?'page':'false'));
  get('#login-state').textContent=state.auth?'管理デモログイン中':'体験モード';
  const root=get('#main');let html='';
  if(state.message)html=`<div role="status" class="msg ${state.message.error?'error':''}">${esc(state.message.s)}</div>`;
  if(secured.includes(state.view)&&!state.auth){
   root.innerHTML=html+`<section class="panel login">${head(state.view)}<h2>管理画面の体験コード</h2><p class="sub">公開デモの操作に使うコードは <strong>1234</strong> です。</p><form id="auth-form"><div class="field"><label for="pin">体験コード</label><input type="password" id="pin" inputmode="numeric" autocomplete="off" maxlength="20" required></div><button class="btn" type="submit">体験デモを開く</button></form></section>`;
   return;
  }
  const snap=session.snapshot();
  if(["cases", "documents", "appointments", "inquiries", "tasks", "staff", "settings"].includes(state.view))html+=management(snap);
  if(state.view==='dashboard'){
   const data=admin('/api/admin/dashboard');
   html+=head('dashboard')+`<p class="help" id="demo-office-name">${esc(data.office.office_name)}</p><div class="cards"><div class="stat"><span>顧問先</span><strong id="count-clients">${data.counts.clients}</strong></div><div class="stat"><span>進行中案件</span><strong>${data.counts.cases}</strong></div><div class="stat"><span>タスク</span><strong>${data.counts.tasks}</strong></div><div class="stat"><span>お問い合わせ</span><strong>${data.open_inquiries.length}</strong></div></div><div class="cols"><section class="panel"><h2>案件一覧</h2>${rows(snap.cases,c=>`<div class="item"><b>${esc(c.title)}</b><span>${esc(label(c.status))}</span></div>`)}</section><section class="panel"><h2>今日のタスク</h2>${rows(snap.tasks,t=>`<div class="item"><b>${esc(t.title)}</b><span>${esc(label(t.status))}</span></div>`)}</section></div>`+banner();
  }
  if(state.view==='systemcheck'){
   const data=admin('/api/admin/system-check');
   html+=head('systemcheck')+`<section class="panel"><h2>完全架空デモの動作条件</h2><p class="warning">ここは実際のCloudflare・Supabase・LINEの稼働確認画面ではありません。架空データエンジンの状態のみ表示します。</p><div class="rows"><div class="item"><b>データ保存先</b><span>このタブのメモリ内</span></div><div class="item"><b>共有DB／Storage／LINE</b><span>未接続</span></div><div class="item"><b>外部API通信</b><span>ブラウザーCSPで禁止</span></div><div class="item"><b>実業務・本番確認</b><span>未検証・操作不可</span></div><div class="item"><b>デモエンジン</b><span>${esc(data.mode)}</span></div></div></section>`;
  }
  if(state.view==='clients'){
   html+=head('clients')+`<div class="cols"><section class="panel"><h2>顧問先一覧</h2>${rows(snap.clients,c=>`<div class="item"><div><b>${esc(c.legal_name)}</b><div class="help">${esc(c.client_code)}</div></div><span class="tag">架空</span></div>`)}</section><section class="panel"><h2>架空の顧問先を登録</h2><form id="client-form"><div class="field"><label for="client-name">サンプル事務所名</label><input id="client-name" maxlength="80" value="サンプル企業Ｃ（架空）" required></div><button class="btn" type="submit">架空の顧問先を登録</button></form><p class="help">このブラウザータブ内でだけ件数が増えます。</p></section></div>`+banner();
  }
  if(state.view==='ipad'){
   const data=admin('/api/demo/ipad');
   html+=head('ipad')+`<div class="cols"><section class="panel"><h2>タスク確認・完了</h2>${rows(data.tasks,t=>`<div class="item"><div><b>${esc(t.title)}</b><div class="help">状態：${esc(label(t.status))}</div></div><button type="button" class="btn alt" data-task-id="${esc(t.id)}" ${t.status==='completed'?'disabled':''}>完了</button></div>`)}</section><section class="panel"><h2>予約・問い合わせの確認</h2><div class="stat"><span>体験予約数</span><strong>${data.appointments.length}</strong></div><div class="stat"><span>体験お問い合わせ数</span><strong>${data.inquiries.length}</strong></div><p class="help">実LINE送信・添付ファイル確認・月次最終承認はできません。</p></section></div>`;
  }
  if(state.view==='member'){
   const data=local('/api/demo/member-preview');
   html+=head('member')+`<section class="panel"><h2>顧問先：${esc(data.client.legal_name)}</h2><p class="help">LINEの本人認証を代行しない、表示専用プレビューです。</p><div class="cols"><div><h2>現在の案件</h2>${rows(data.cases,c=>`<div class="item"><b>${esc(c.title)}</b><span>${esc(label(c.status))}</span></div>`)}</div><div><h2>資料依頼（見本）</h2>${rows(data.document_requests,r=>`<div class="item"><b>${esc(r.title)}</b><span>${esc(label(r.status))}</span></div>`)}</div></div><p class="warning">ファイルの閲覧・アップロード、本人情報の変更、実LINE連携は無効です。</p></section>`;
  }
  if(state.view==='booking'){
   const dates=local('/api/demo/dates').dates;
   if(!dates.includes(state.bookingDate))state.bookingDate=dates[0]||'';
   const slots=local('/api/demo/slots?date='+encodeURIComponent(state.bookingDate)).slots;
   html+=head('booking')+`<div class="cols"><section class="panel"><h2>面談日時を選ぶ</h2><form id="booking-form"><div class="field"><label for="booking-date">日付（営業日）</label><select id="booking-date">${dates.map(d=>`<option value="${esc(d)}" ${d===state.bookingDate?'selected':''}>${esc(d)}</option>`).join('')}</select></div><div class="field"><label for="booking-time">空き枠（30分）</label><select id="booking-time">${slots.map(s=>`<option value="${esc(s.time)}">${esc(s.time)}〜</option>`).join('')}</select></div><div class="field"><label for="booking-purpose">架空の相談内容</label><select id="booking-purpose">${opt(snap.services.filter(x=>x.is_public).map(x=>[x.service_name,x.service_name]))}</select></div><button class="btn" type="submit" ${slots.length?'':'disabled'}>架空の予約を登録</button></form><p class="help">土日・祝日・年末年始・設定した休業日・受付時間外・過去時刻・予約済みの枠は選べません。</p></section><section class="panel"><h2>このタブの体験予約</h2>${rows(snap.appointments,a=>`<div class="item"><div><b>${esc((a.requested_start_at||'').slice(0,16).replace('T',' '))}</b><div class="help">${esc(a.purpose||'面談（架空）')}</div></div><span class="tag">${esc(label(a.status))}</span></div>`)}</section></div>`+banner();
  }
  if(state.view==='inquiry'){
   html+=head('inquiry')+`<div class="cols"><section class="panel"><h2>架空のお問い合わせ</h2><form id="inquiry-form"><div class="field"><label for="inquiry-type">相談区分</label><select id="inquiry-type"><option value="tax_consultation">税務</option><option value="accounting">会計</option><option value="other">その他</option></select></div><div class="field"><label for="inquiry-subject">件名</label><input id="inquiry-subject" maxlength="80" value="架空の税務相談" required></div><div class="field"><label for="inquiry-body">問い合わせ内容（架空）</label><textarea id="inquiry-body" maxlength="360" required>架空のサンプル相談です。</textarea></div><button class="btn" type="submit">架空の問い合わせを登録</button></form></section><section class="panel"><h2>このタブの問い合わせ履歴</h2>${rows(snap.inquiries,i=>`<div class="item"><div><b>${esc(i.subject)}</b><p class="help">${esc(i.body)}</p></div><span class="tag">${esc(label(i.status))}</span></div>`)}</section></div>`+banner();
  }
  root.innerHTML=html;
 }
 get('#navigation').addEventListener('click',e=>{
  const a=e.target.closest('a[data-view]'); if(!a)return;
  // Same-origin, closed route map: no arbitrary URLs or API integrations.
  const view=a.dataset.view;
  if(!(view in ROUTES)||a.getAttribute('href')!==ROUTES[view])return;
  e.preventDefault();window.DPRO_TAX_TOUR?.close();history.pushState({r117:true},'',ROUTES[view]);
  state.view=view;message();render();
 });
 window.addEventListener('popstate',()=>{
  window.DPRO_TAX_TOUR?.close();
  if(!permitted()){location.reload();return;}
  state.view=parseRoute();message();render();
 });
 get('#reset-demo').addEventListener('click',()=>location.reload());
 get('#main').addEventListener('change',e=>{if(e.target.id==='booking-date'){state.bookingDate=e.target.value;message();render()}});
 get('#main').addEventListener('click',e=>{const a=e.target.closest('[data-manage-kind]');if(a){
   if(!state.auth)return;const {manageKind:k,manageId:id,manageStatus:status}=a.dataset;
   try{if(k==='staff')admin('/api/demo/manage/staff',{method:'PATCH',body:{id,is_active:status==='true'}});
    else if(k==='closed')admin('/api/demo/manage/closed',{method:'POST',body:{date:id,type:'remove'}});
    else if(k==='service')admin('/api/demo/manage/service',{method:'PATCH',body:{service_name:id,is_public:status==='true'}});
    else if(k==='documents')admin('/api/demo/manage/document',{method:'PATCH',body:{id,status}});
    else if(['cases','appointments','inquiries','tasks'].includes(k))admin('/api/admin/'+k+'/'+id,{method:'PATCH',body:k==='cases'?{status,progress_percent:status==='completed'?100:60}:{status}});
    else throw Error('操作できません。');message('架空データを更新しました。');}catch(err){message(err.message,true)}render();return;}
  const b=e.target.closest('[data-task-id]');if(!b)return;try{admin('/api/demo/ipad/tasks/'+b.dataset.taskId,{method:'PATCH',body:{status:'completed'}});message('タスク完了を架空データへ反映しました。')}catch(err){message(err.message,true)}render()});
 get('#main').addEventListener('submit',e=>{
  e.preventDefault();try {
   if(e.target.id.startsWith('manage-')||e.target.classList.contains('manage-hours')){
    if(!state.auth)throw Error('体験コードが必要です。');const val=id=>get('#'+id).value;
    const post=(kind,body,method='POST')=>admin('/api/demo/manage/'+kind,{method,body});
    if(e.target.classList.contains('manage-hours')){const weekday=Number(e.target.dataset.weekday);post('hours',{weekday,active:val('active-'+weekday)==='true',open:val('open-'+weekday),close:val('close-'+weekday)},'PATCH');}
    else switch(e.target.id){
     case 'manage-profile':post('profile',{office_name:val('manage-office'),booking_open_days:Number(val('manage-days'))},'PATCH');break;
     case 'manage-closed':post('closed',{date:val('manage-date'),type:val('manage-type'),open:val('manage-open'),close:val('manage-close')});break;
     case 'manage-staff':post('staff',{display_name:val('manage-staff-name'),role:val('manage-staff-role')});break;
     case 'manage-document':post('document',{client_id:val('manage-client'),title:val('manage-title')});break;
     case 'manage-case':admin('/api/admin/cases',{method:'POST',body:{client_id:val('manage-client'),title:val('manage-title'),case_type:'other',priority:'normal'}});break;
     case 'manage-task':admin('/api/admin/tasks',{method:'POST',body:{client_id:val('manage-client'),title:val('manage-title'),due_at:val('manage-due'),priority:'normal'}});break;
     default:throw Error('操作できません。');
    }message('架空データを保存しました。このタブ内で反映しました。');render();return;
   }
   switch(e.target.id){
    case 'auth-form': {if(get('#pin').value!=='1234')throw Error('コードが違います。公開デモの体験コードを入力してください。');state.auth=true;message('架空データ専用の管理デモを開きました。');break;}
    case 'client-form':admin('/api/admin/clients',{method:'POST',body:{legal_name:get('#client-name').value.trim(),business_type:'corporation'}});message('架空の顧問先を登録しました。');break;
    case 'booking-form':local('/api/demo/booking',{method:'POST',body:{date:get('#booking-date').value,time:get('#booking-time').value,purpose:get('#booking-purpose').value}});message('架空の予約を登録しました。実際の予約は行われません。');break;
    case 'inquiry-form':local('/api/demo/inquiry',{method:'POST',body:{category:get('#inquiry-type').value,subject:get('#inquiry-subject').value,body:get('#inquiry-body').value}});message('架空のお問い合わせを登録しました。送信は行われません。');break;
    default:throw Error('このフォームはデモでは利用できません。');
   }
  }catch(err){message(err.message||String(err),true)}render();
 });
 render();
 if(window.DPRO_TAX_SUPPORT && window.DPRO_TAX_TOUR){
  const begin=()=>window.DPRO_TAX_TOUR.start(state.view,state.auth);
  window.DPRO_TAX_SUPPORT.mount({host:document.querySelector('.layout>aside'),current:()=>state.view,begin});
  if(new URLSearchParams(location.search).get('support')==='1'){
   const u=new URL(location.href);u.searchParams.delete('support');history.replaceState(history.state,'',u.pathname+u.search+u.hash);
   begin();
  }
 }
})();
