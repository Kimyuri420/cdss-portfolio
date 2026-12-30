const app = document.querySelector('#app')
const dates = ['2026.01.12','2026.03.16','2026.06.22']
const people = [
  ['가온','P-001',[[32,58,82,76],[49,50,80,73],[64,43,78,71]]],
  ['나래','P-002',[[27,38,90,82],[35,56,88,81],[31,68,87,80]]],
  ['다온','P-003',[[57,36,85,75],[45,31,86,76],[29,23,87,78]]],
  ['라온','P-004',[[36,42,94,80],[23,39,93,82],[38,46,90,79]]]
]
let selected = 0, visit = 2, approved = false, account = '의료진 01'
let logs = ['의료진 02 · 가입 신청','의료진 01 · 로그인']
const button = (action,label,cls='') => `<button data-action="${action}" class="${cls}">${label}</button>`
const stats = entries => '<div class="stats">'+entries.map(([key,value])=>`<div class="box">${key}<strong>${value}</strong></div>`).join('')+'</div>'
function show(role,html) {
  document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('active',b.dataset.action===role))
  app.innerHTML=html
  app.focus({preventScroll:true})
  window.scrollTo(0,0)
}
function login() {
  show('login',`<div class="box login"><small>DEMO ACCOUNT</small><h1>체험 계정 선택</h1>
  <p>의료진 01로 검사 기록을 살펴보거나 관리자 계정으로 의료진 02의 가입을 승인해 보세요.</p>
  ${button('doctor','의료진 01 · 진료실 열기','primary')}
  ${button('second','의료진 02 · '+(approved?'승인 완료':'승인 대기'))}
  ${button('admin','관리자 · 계정 관리')}
  <p id="message" role="status"></p></div>`)
}
function admin() {
  show('admin',`<div class="row"><div><small>SYSTEM ADMIN</small><h1>관리자 대시보드</h1></div>${button('reset','체험 초기화')}</div>
  ${stats([['등록 계정','7명'],['분석 이력','12건'],['승인 대기',approved?'0명':'1명']])}
  <div class="split"><div class="box"><h2>의료진 계정 관리</h2>
  <div class="row line">의료진 01 <span class="badge">승인 완료</span></div>
  <div class="row line">의료진 02 <span class="badge ${approved?'':'wait'}">${approved?'승인 완료':'승인 대기'}</span></div>
  <p>의료진을 승인해도 관리자 권한은 부여되지 않습니다.</p>
  <div class="actions">${approved?button('second','의료진 02로 체험 로그인','primary'):button('approve','의료진 02 승인','primary')}${button('login','계정 전환')}</div></div>
  <div class="box log"><small>SESSION LOG</small><h2>시스템 활동 기록</h2>
  ${logs.slice(0,6).map(l=>'<div class="line">'+l+'</div>').join('')}</div></div>`)
}
function chart(rows){
  const x=i=>54+i*229, y=v=>160-v*1.38
  return `<svg class="chart" viewBox="0 0 565 205" role="img" aria-label="검사별 당뇨병과 고혈압 예시 점수 추이">
  ${[0,25,50,75,100].map(v=>`<path d="M40 ${y(v)}H540" stroke="#dae7e9" stroke-dasharray="4 3"/><text x="30" text-anchor="end" y="${y(v)+5}" fill="#56717b" font-size="13">${v}</text>`).join('')}
  ${dates.map((d,i)=>`<text x="${x(i)}" y="189" text-anchor="middle" fill="#435d6b" font-size="14">${d}</text>`).join('')}
  ${['#027b75','#525eb9'].map((color,k)=>`<g fill="${color}"><polyline points="${rows.map((r,i)=>x(i)+','+y(r[k])).join(' ')}" stroke="${color}" stroke-width="3" fill="none"/>
  ${rows.map((r,i)=>`<circle cx="${x(i)}" cy="${y(r[k])}" r="5" stroke="white" stroke-width="2"/>`).join('')}</g>`).join('')}</svg>`
}
function cards(rows,i) {
  return '<div class="split">'+['당뇨병','고혈압'].map((name,k)=>{
    const value=rows[i][k], diff=i?value-rows[i-1][k]:0
    return `<div class="box ${k?'blue':'teal'}"><b>${name} · 예시 점수</b><div class="score">${value} <small>/ 100</small></div><div class="track"><i style="width:${value}%"></i></div><span class="sub">${i?'직전 검사 대비 '+(diff>0?'+':'')+diff+'점':'첫 검사'}</span></div>`
  }).join('')+'</div>'
}
function doctor() {
  const [name,id,rows]=people[selected]
  show('doctor',`<div class="row"><div><small>CLINIC / ${account}</small><h1>환자별 검사 이력</h1></div><span class="badge">가상 환자 4명 · OCT 검사 12건</span></div>
  <div class="grid"><aside class="box"><h2>환자 목록</h2>
  <input type="search" aria-label="환자명 또는 ID 검색" placeholder="환자명 또는 ID 검색">
  <div id="people">${people.map(([n,p],i)=>button('pick'+i,`<span class="avatar">${n[0]}</span><span>${n}<span class="sub">${p}</span></span>`,'person '+(i===selected?'active':''))).join('')}</div>
  <p hidden id="empty">일치하는 가상 환자가 없습니다.</p></aside>
  <div><div class="box"><div class="row"><h2>${name} · ${id}</h2><select aria-label="검사일 선택">${dates.map((d,i)=>`<option value="${i}" ${i===visit?'selected':''}>${d}${i===2?' · 최신':''}</option>`).reverse().join('')}</select></div>
  ${cards(rows,visit)}
  <div class="actions">${button('report','분석 리포트 보기 →','primary')}<span class="sub">선택한 검사의 수치와 변수별 기여도</span></div></div>
  <div class="box"><h2>전체 검사 추이</h2><div class="legend"><span class="teal">● 당뇨병</span><span class="blue">● 고혈압</span></div>${chart(rows)}</div></div></div>`)
}
function report(){
  const [name,id,rows]=people[selected],r=rows[visit]
  show('doctor',`<div class="row"><div><small>EYE TO AI / SAMPLE REPORT</small><h1>${name} · OCT 분석 리포트</h1><p>${id} · ${dates[visit]} · 가상 검사 자료</p></div>
  <div class="actions">${button('return','← 검사 이력')}${button('print','인쇄 / PDF 저장','primary')}</div></div>
  ${cards(rows,visit)}
  <div class="split"><div class="box"><h2>선택한 검사 수치</h2>
  <div class="row line">망막신경섬유층 평균 두께 <b>${r[2]} μm</b></div>
  <div class="row line">신경절세포층 평균 두께 <b>${r[3]} μm</b></div>
  <p>팀 서비스가 사용한 안구 특징 21개 중 두 항목을 예시로 표시합니다.</p></div>
  <div class="box"><h2>당뇨병 점수의 구성 예시</h2><p>SHAP 설명 방식을 보여 주기 위한 가상 기여도입니다.</p>
  ${[['기준 점수',40],['신경절세포층 두께',r[0]-36],['나머지 변수 합계',-4],['예시 점수',r[0]]].map(([k,v],i)=>`<div class="row line">${k}<b>${i>0&&i<3&&v>0?'+':''}${v}점</b></div>`).join('')}</div></div>
  <p class="line">이 리포트의 수치와 기여도는 모두 시연용이며 실제 검사나 질환 예측 결과가 아닙니다.</p>`)
}
app.oninput=e=>{
  if(e.target.type!=='search')return
  const q=e.target.value.trim().toLowerCase()
  const list=[...app.querySelectorAll('.person')]
  list.forEach((b,i)=>b.hidden=!people[i].slice(0,2).join(' ').toLowerCase().includes(q))
  document.querySelector('#empty').hidden=list.some(b=>!b.hidden)
}
app.onchange=e=>{if(e.target.tagName==='SELECT'){visit=Number(e.target.value);doctor()}}
document.addEventListener('click',e=>{
  const action=e.target.closest('button')?.dataset.action
  if(!action)return
  if(action.startsWith('pick')){selected=Number(action.slice(4));visit=2;doctor();return}
  switch(action){
    case 'login':login();break
    case 'admin':admin();break
    case 'approve':approved=true;logs.unshift('관리자 · 의료진 02 승인');admin();break
    case 'reset':location.reload();break
    case 'second':
      if(!approved){document.querySelector('#message').textContent='승인 대기 중입니다. 관리자 계정에서 먼저 승인해 주세요.';return}
    case 'doctor':
      account=action==='second'?'의료진 02':'의료진 01'
      logs.unshift(account+' · 로그인');doctor();break
    case 'report':report();break
    case 'return':doctor();break
    case 'print':window.print();break
  }
})
if(location.hash==='#login')login()
else if(location.hash==='#admin')admin()
else doctor()
