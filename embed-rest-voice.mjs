// voice/rest.mp3 を rest-voice.js の REST_VOICE_URL に埋め込み直す（npm run embed）
import { readFileSync, writeFileSync } from 'node:fs'
const b64 = readFileSync(new URL('./voice/rest.mp3', import.meta.url)).toString('base64')
const p = new URL('./rest-voice.js', import.meta.url)
const s = readFileSync(p, 'utf8').replace(/'data:audio\/mpeg;base64,[^']*'/, `'data:audio/mpeg;base64,${b64}'`)
writeFileSync(p, s)
