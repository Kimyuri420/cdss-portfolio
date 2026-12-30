(() => {
  const get = id => document.getElementById('eye-' + id)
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

