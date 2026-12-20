const preferencesKey = 'labas-appearance-v1'
let displayName = ''
const preferences = document.getElementById('preferences')
const nickname = document.getElementById('nickname')
const nightChoice = document.getElementById('nightChoice')
let useDark = document.documentElement.classList.contains('night')
try {
  const saved = JSON.parse(localStorage.getItem(preferencesKey))
  if (typeof saved?.name === 'string') displayName = saved.name.slice(0, 32)
} catch {}
function renderAppearance(dark, name) {
  document.documentElement.classList.toggle('night', dark)
  document.querySelector('meta[name="theme-color"]').content = dark ? '#102220' : '#08795b'
  const label = name ? 'Labas, ' + name + '!' : 'Labas!'
  document.getElementById('greeting').textContent = label
  document.getElementById('greeting').title = label
  document.getElementById('sampleName').textContent = label
}
function openPreferences() {
  nickname.value = displayName
  nightChoice.checked = useDark
  preferences.showModal()
}
preferences.querySelector('form').oninput = () =>
  renderAppearance(nightChoice.checked, nickname.value.trim())
preferences.onclose = () => renderAppearance(useDark, displayName)
preferences.querySelector('form').onsubmit = (e) => {
  e.preventDefault()
  displayName = nickname.value.trim()
  useDark = nightChoice.checked
  try {
    localStorage.setItem(preferencesKey, JSON.stringify({ name: displayName, dark: useDark }))
  } catch {
    toast('Settings apply until you close this page. Browser storage is unavailable.')
  }
  preferences.close()
}
renderAppearance(useDark, displayName)
