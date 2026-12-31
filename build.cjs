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
const js =
  read('profile.mjs').replace('export function', 'function') +
  '\n' +
  read('cloud.js') +
  '\n;' +
  [
    'course',
    'content',
    'app',
    'appearance',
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
    'lane',
  ]
    .map((f) => read(f + '.js'))
    .join('\n;\n')
new Function(js)
const html = read('shell.html').replace(
  '/* STYLES */',
  () => read('grammar.css') + read('study.css') + read('music.css') + read('appearance.css') + read('lane.css'),
)
const libs =
  read('vendor/qrcode.js') +
  '\n;if(window.RTCPeerConnection){\n' +
  read('vendor/peerjs.min.js').split('//# sourceMappingURL')[0] +
  '\n}\n'
fs.writeFileSync(
  'index.html',
  html +
    '<dialog id="cloudPanel" aria-label="Progress storage"></dialog><dialog id="dictionary"></dialog><script type="application/json" id="recordings">' +
    JSON.stringify(audio) +
    '</script>\n<script>' +
    libs +
    js +
    '\nshow()\nstartMobile()\nstartCloud()\n</script></html>\n',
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

// The tracked build and GitHub Pages never opt into D1. Only deploy the public allowlist.
const id = process.env.LEARN_D1_DATABASE_ID?.trim()
if (id && !/^[\da-f]{8}(-[\da-f]{4}){3}-[\da-f]{12}$/i.test(id))
  throw Error('Invalid LEARN_D1_DATABASE_ID')
const marker = 'const cloudBuild = false'
const page = read('index.html')
if (!page.includes(marker)) throw Error('Cloud feature gate missing')
fs.mkdirSync('dist', { recursive: true })
for (const f of ['icon-180.png', 'icon-192.png', 'icon-512.png', 'manifest.webmanifest']) {
  fs.copyFileSync(f, 'dist/' + f)
}
fs.writeFileSync('dist/index.html', id ? page.replace(marker, 'const cloudBuild = true') : page)
fs.writeFileSync(
  'dist/sw.js',
  read('sw.js').replace(
    /(const cacheName = prefix \+ ')([^']+)/,
    (_, start, version) => start + version + (id ? '-cloud' : '-browser'),
  ),
)
fs.writeFileSync(
  'wrangler.json',
  JSON.stringify(
    {
      name: 'sensed-learn',
      main: 'worker.mjs',
      compatibility_date: '2025-09-09',
      assets: { directory: './dist', binding: 'ASSETS', run_worker_first: ['/cloud/*'] },
      d1_databases: id
        ? [{ binding: 'LEARN_DB', database_name: 'labas-progress', database_id: id }]
        : [],
      keep_vars: true,
    },
    null,
    2,
  ),
)
console.log(id ? 'Private sync build for learn.sensed.fyi' : 'Browser-only bootstrap · no D1 binding')
