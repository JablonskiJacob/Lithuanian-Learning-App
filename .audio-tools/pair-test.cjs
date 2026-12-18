const { JSDOM } = require('jsdom')
const { PeerServer } = require('peer')
const rtc = require('@roamhq/wrtc')
const assert = require('node:assert/strict')
const fs = require('fs')
Object.assign(rtc.RTCIceCandidate.prototype, { foundation: null, relayProtocol: null })
const port = 21000 + Math.floor(Math.random() * 10000)
const server = PeerServer({ port, host: '127.0.0.1', path: '/test' })
const html = fs.readFileSync('index.html', 'utf8')
function instance(hash = '') {
  const d = new JSDOM(html, {
    url: 'https://example.test/app/' + hash,
    runScripts: 'dangerously',
    beforeParse(w) {
      w.HTMLElement.prototype.scrollIntoView = w.scrollTo = () => {}
      Object.defineProperty(w, 'crypto', { value: crypto })
      Object.assign(w, {
        TextEncoder,
        TextDecoder,
        fetch,
        WebSocket,
        RTCPeerConnection: rtc.RTCPeerConnection,
        RTCSessionDescription: rtc.RTCSessionDescription,
        RTCIceCandidate: rtc.RTCIceCandidate,
        ArrayBuffer,
        Uint8Array,
        confirm: () => true,
      })
    },
  })
  const w = d.window
  const Lib = w.Peer
  w.Peer = class extends Lib {
    constructor(id, options) {
      super(id, {
        ...options,
        host: '127.0.0.1',
        port,
        secure: false,
        path: '/test',
        config: { iceServers: [] },
        debug: 1,
      })
    }
  }
  return w
}
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
async function until(test) {
  for (let i = 0; i < 360; i++) {
    if (test()) return
    await wait(100)
  }
  throw Error('Timed out')
}
let a, b
;(async () => {
  a = instance()
  a.eval("state.done.push(0);state.custom.push(['Labai gerai','Very good']);earn('vocab',6);makePair()")
  assert.equal(a.document.getElementById('invite').open, true)
  const secret = a.eval('pairing.secret')
  await until(() => a.eval('syncSession.peer?.open'))
  assert.ok(a.document.querySelector('#pairCode svg'))
  b = instance('#pair=' + secret)
  assert.equal(b.location.hash, '')
  b.eval("state.done.push(2);earn('vocab',10);document.getElementById('pairForm').requestSubmit()")
  await until(() => a.eval('!!pairing.last') && b.eval('!!pairing.last'))
  for (const w of [a, b]) {
    assert.equal(w.eval('state.days[date()]'), 16)
    assert.equal(w.eval('state.custom[0][1]'), 'Very good')
    assert.equal(w.eval('state.done.join()'), '0,2')
    assert.ok(!w.eval('JSON.stringify(state)').includes(secret))
  }
  b.eval("state.custom=[];g.solved['0-0']=true;earn('grammar',2)")
  await until(() => a.eval("state.custom.length===0&&state.days[date()]===18&&g.solved['0-0']"))
  a.eval('stopSync()')
  b.eval('stopSync()')
  await wait(1000)
  a.eval("earn('vocab',4)")
  b.eval("earn('vocab',6)")
  a.eval('connectPair()')
  await until(() => a.eval('syncSession.peer?.open'))
  b.eval('connectPair()')
  await until(() => a.eval('state.days[date()]===28') && b.eval('state.days[date()]===28'))
  await wait(900)
  assert.equal(a.eval('state.days[date()]'), 28)
  assert.equal(b.eval('state.days[date()]'), 28)
  a.eval('unpair()')
  assert.equal(a.eval('localStorage.getItem(syncSlot)'), null)
  console.log(
    'PASS local PeerJS + WebRTC · QR pairing, concurrent XP, phrases, grammar, deletion, reconnect, unlink',
  )
  process.exit(0)
})().catch((e) => {
  console.error(e, a?.eval('syncMessage'), b?.eval('syncMessage'))
  process.exit(1)
})
