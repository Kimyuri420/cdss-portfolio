(() => {
  const get = id => document.getElementById('eye-' + id)
  let approved = false
  const notify = message => { get('feedback').textContent = message }
  function setApproval(value) {
    approved = value
    get('approve').disabled = value
    get('approve').textContent = value ? '승인 완료' : '의료진 승인'
    get('status').textContent = value ? '승인 대기 0명' : '승인 대기 1명'
    get('approved').textContent = 'is_approved = ' + (value ? 'True' : 'False')
    notify(value ? '승인됐습니다. 다시 로그인해 보세요.' : '승인 전후에 로그인을 시도해 보세요.')
  }
  get('approve').onclick = () => setApproval(true)
  get('reset').onclick = () => setApproval(false)
  get('login').onclick = () => notify(approved ? '로그인 성공 · 의료진 대시보드에 접근할 수 있습니다.' : '로그인 보류 · 관리자 승인 대기 중입니다.')
  get('admin').onclick = () => notify('접근 제한 · 이 계정에는 관리자 권한이 없습니다.')

  // Saved test counts from ML_project_xgb_Diabetes.ipynb, not live inference.
  const counts = [[0,2576],[1,2558],[44,2114],[142,1405],[221,957],[248,867],[356,473],[424,231]]
  function update() {
    const [miss, falsePositive] = counts[get('threshold').selectedIndex]
    const hits = 501 - miss
    const pct = n => (100 * n).toFixed(2) + '%'
    get('miss').textContent = miss + '건'
    get('fp').textContent = falsePositive.toLocaleString('ko-KR') + '건'
    for (const [key, value] of [['recall', hits/501], ['precision', hits/(hits+falsePositive)]]) {
      get(key).textContent = pct(value)
      get(key + '-bar').value = value
    }
  }
  get('threshold').onchange = update
  update()
})()
