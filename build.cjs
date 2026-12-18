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
Object.assign(audio, JSON.parse(read('audio.txt')), JSON.parse(read('music-audio.txt')))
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
  'merge',
  'sync',
  'mobile',
  'tracks',
  'music',
]
  .map((f) => read(f + '.js'))
  .join('\n;\n')
new Function(js)
const html = read('shell.html').replace(
  '/* STYLES */',
  () => read('grammar.css') + read('study.css') + read('music.css'),
)
const libs =
  read('vendor/qrcode.js') +
  '\n;if(window.RTCPeerConnection){\n' +
  read('vendor/peerjs.min.js').split('//# sourceMappingURL')[0] +
  '\n}\n'
fs.writeFileSync(
  'index.html',
  html +
    '<dialog id="dictionary"></dialog><script type="application/json" id="recordings">' +
    JSON.stringify(audio) +
    '</script>\n<script>' +
    libs +
    js +
    '\nshow()\nstartMobile()\n</script></html>\n',
)
console.log(Object.keys(audio).length + ' recordings')

const hash = require('crypto').createHash('sha256')
for (const f of [
  'index.html',
  'icon-180.png',
  'icon-192.png',
  'icon-512.png',
  'manifest.webmanifest',
  'offline.js',
])
  hash.update(fs.readFileSync(f))
fs.writeFileSync('sw.js', read('offline.js').replace('__BUILD__', hash.digest('hex').slice(0, 16)))
