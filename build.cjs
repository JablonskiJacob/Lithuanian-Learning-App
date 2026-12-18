const fs = require('fs'),
  read = (f) =>
    fs
      .readFileSync(f, 'utf8')
      .replace(/^\uFEFF/, '')
      .replace(/\r\n/g, '\n')
const audio = JSON.parse(
  read('.audio-tools/original.html').split('id="recordings">')[1].split('</script>')[0],
)
const words = Function(read('scenes.js') + ';return scenes')()
  .flat()
  .map((s) => s.split('|')[0].replaceAll('*', ''))
words.forEach((w, i) => (audio[w] = fs.readFileSync('.audio-tools/g' + i + '.mp3').toString('base64')))
Object.assign(audio, JSON.parse(read('audio.txt')))
const js = [
  'content',
  'app',
  'scenes',
  'chapters',
  'grammar',
  'progress',
  'dashboard',
  'dictionary',
  'culture',
  'drills',
]
  .map((f) => read(f + '.js'))
  .join('\n;\n')
new Function(js)
const html = read('shell.html').replace('/* STYLES */', () => read('grammar.css') + read('study.css'))
fs.writeFileSync(
  'index.html',
  html +
    '<dialog id="dictionary"></dialog><script type="application/json" id="recordings">' +
    JSON.stringify(audio) +
    '</script>\n<script>' +
    js +
    '\nshow()\n</script></html>\n',
)
console.log(Object.keys(audio).length + ' recordings')
