/*
 * 当たりの手ごたえ（hit-juice）。**数を数える「みんなで動く」レクの共通部品**
 * （2026-12-17 本人「プレイ中に点数や、少し派手なアクションを。もう少しゲーム感が欲しい」→ もぐらで試作 →
 * 「共通部品にして広げて」）。
 *
 * 入っているもの
 *   - 「+1」   … 当てた所に浮かんで消える（特別な物＝金色は大きく金字）
 *   - 続けて当てた数 … STREAK_GAP_SEC のうちに次を当てると 1 増える。**音の高さだけに使い、画面には出さない**
 *                    （途切れたことを見せると失敗の演出になる。CLAUDE.md 3 章「失敗の演出を作らない」）
 *   - 節目     … MILESTONE_EVERY（既定 10）ごとに「10匹！」と大きく出し、色とりどりの紙吹雪
 *   - 音       … 続けて当てるとドレミと上がる澄んだ音（playStreakNote）・節目のファンファーレ（playMilestone）
 *   - 帯の CSS … 数字がポンと弾む .hud-bump・残り 10 秒を大きくする .hud-time--last（global.css）
 *
 * 使い方（どのレクも同じ 4 か所）
 *   1. GameState に `juice: createJuice()` を持つ
 *   2. step() の中で、毎コマ `stepJuice(state.juice, dt)`。当てて数を増やしたら
 *      `const hit = juiceHit(state.juice, { x, y, gold, count: state.count })` を呼び、
 *      hit.streak と hit.milestone を StepResult に載せる（音は画面側で鳴らす）
 *   3. draw() のいちばん最後に `drawJuice(ctx, state.juice, { w, h, unit, font, unitLabel })`
 *   4. 画面側で、当てたら `playStreakNote(audioCtx, streak)`、節目なら `playMilestone(audioCtx)`
 *
 * **step() に入れてよい**: createJuice・juiceHit・stepJuice は canvas も DOM も音も時計も触らない
 * （乱数は rand を渡せる。CLAUDE.md 4.1）。drawJuice は canvas を触るので draw() から。
 * 数はみんなで 1 つ（CLAUDE.md 3 章）。節目も全員の数で数える。**数は減らさない。**
 * 値はどれも**暫定**（施設のテレビとスピーカーで決め直す）。
 */

/* ────────────────────────────────────────────────────────────
   値（どれも暫定）
   ──────────────────────────────────────────────────────────── */

/** 「+1」の文字（**仮の文言**） */
export const PLUS_TEXT = '+1'
/** 「+1」が出ている秒数 */
export const PLUS_FX_SEC = 1
/** 「+1」が消えるまでに浮かぶ高さ（画面の高さに対する比） */
const PLUS_RISE = 0.08
/** 「+1」の文字の大きさ（unit に対する比。unit は各レクの物の大きさの基準。ふつうは Math.min(w, h)） */
const PLUS_SIZE = 0.085
/** 金色の「+1」の大きさの倍率 */
const PLUS_GOLD_SCALE = 1.35
/** 「+1」の上限（古いものから外す） */
const MAX_PLUS = 12

/**
 * 続けて当てたとみなす間（秒）。この秒数のうちに次を当てれば、音が 1 つ上がる。
 * もぐらは 0.8〜1.4 秒ごとに出る。出てきた物を順に当てていれば続く長さ
 */
export const STREAK_GAP_SEC = 2.5

/** 節目の間隔（既定）。10・20・30… で祝う。数の増え方が速いレクは opts.every で変える */
export const MILESTONE_EVERY = 10
/** 節目の文字が出ている秒数 */
export const MILESTONE_FX_SEC = 1.8
/** 節目の文字の大きさ（unit に対する比） */
const MILESTONE_SIZE = 0.17
/**
 * 節目の文字の高さ（画面の高さに対する比）。**上の帯のすぐ下**。真ん中に出すと遊ぶ物を 2 秒近く隠す
 * （もぐらで確かめた）。各レクの絵に合わせて drawJuice の milestoneY で変えてよい
 */
export const MILESTONE_Y = 0.17
/** 節目の紙吹雪の枚数 */
const MILESTONE_CONFETTI_COUNT = 28
/** 紙吹雪の上限 */
const MAX_CONFETTI = MILESTONE_CONFETTI_COUNT * 2

/*
  紙吹雪の動き。**風船わりの花吹雪・もぐらの紙吹雪と同じ値**（あちらで見た目を合わせたもの）。
  上向きに広く噴き上げ、空気に押されて横の勢いが消え、左右にゆらゆらしながらゆっくり落ちる。
*/
const CONFETTI_LIFE_SEC = 3.5
const CONFETTI_SPREAD = 0.8
const CONFETTI_SPEED = 0.35
const CONFETTI_SPEED_JITTER = 0.55
const CONFETTI_SPIN = 8
const CONFETTI_DRAG = 1.8
const CONFETTI_FALL = 0.12
const CONFETTI_SWAY = 0.05
const CONFETTI_FLIP_RATE = 5
/** 紙吹雪の 1 枚の大きさ（unit に対する比）と、消え始める寿命 */
const CONFETTI_SIZE = 0.022
const CONFETTI_FADE = 0.25

/*
  色。canvas の上でだけ使う（CSS の色ではない）。
  文字は白に近い色に濃い縁取り（映像が明るくても暗くても読める）。金は風船わり・もぐらの金（#ffd54a）。
  紙吹雪はクラッカーのようなはっきりした色。白・クリーム色（お葬式の紙に見える）と、野原に溶ける緑は入れない。
*/
const TEXT_COLORS = { fill: '#fff8e8', edge: '#5a3a1a' }
const GOLD_TEXT_COLORS = { fill: '#ffd54a', edge: '#5a3a1a' }
const CONFETTI_COLORS = ['#ff4d5e', '#ff9a1f', '#ffd54a', '#3d7dff', '#29c4f0', '#a45cff', '#ff5fae']
const CONFETTI_BACK = 'rgba(0, 0, 0, 0.15)'

/** 文字が出てすぐ、少し大きく出てから戻る（ポンと出る）。倍率と、その長さ（寿命の割合） */
const TEXT_POP = 1.35
const TEXT_POP_PART = 0.2
/** 文字が消え始める寿命 */
const TEXT_FADE = 0.3
/** 文字の傾き（ラジアン）。漫画の描き文字らしく少し傾ける */
const TEXT_TILT = -0.14
/** 縁取りの太さ（文字の大きさに対する比） */
const TEXT_EDGE_WIDTH = 0.22

/** 画面の文字と同じ書体（@kinetone/ui の global.css の body の写し。canvas は CSS の書体を引き継がない） */
export const JUICE_FONT =
  "'Hiragino Maru Gothic ProN', 'Hiragino Kaku Gothic ProN', 'Yu Gothic', YuGothic, Meiryo, sans-serif"

/* ────────────────────────────────────────────────────────────
   状態（step() の中で使う）
   ──────────────────────────────────────────────────────────── */

/**
 * @param {{ every?: number }} [opts] every … 節目の間隔（既定 MILESTONE_EVERY）
 */
export function createJuice(opts = {}) {
  return {
    every: opts.every ?? MILESTONE_EVERY,
    pluses: [],
    milestone: null,
    confetti: [],
    streak: 0,
    sinceHit: 0,
  }
}

/**
 * 当てた。数（count）を増やした**あと**に呼ぶ。
 * @param {object} j createJuice() の状態
 * @param {{ x?: number, y?: number, gold?: boolean, count: number, rand?: () => number }} hit
 *   x, y … 「+1」を出す所（画面の正規化座標）。省略すると「+1」は出さない（当てた場所が無いレク）
 *   count … 増やしたあとの数（みんなで 1 つ）
 * @returns {{ streak: number, milestone: number | null }} streak … 続けて当てた数（1 から）。
 *   milestone … 節目に届いたらその数、届かなければ null
 */
export function juiceHit(j, hit) {
  const rand = hit.rand ?? Math.random
  j.streak++
  j.sinceHit = 0
  if (typeof hit.x === 'number' && typeof hit.y === 'number') {
    j.pluses.push({ x: hit.x, y: hit.y, life: 1, gold: hit.gold === true })
    if (j.pluses.length > MAX_PLUS) j.pluses.splice(0, j.pluses.length - MAX_PLUS)
  }
  let milestone = null
  if (hit.count > 0 && hit.count % j.every === 0) {
    milestone = hit.count
    j.milestone = { n: hit.count, life: 1 }
    burst(j, rand)
  }
  return { streak: j.streak, milestone }
}

/** 毎コマ呼ぶ。飾りの歳を取らせ、間があいたら続けて当てた数を黙って 0 に戻す */
export function stepJuice(j, dt) {
  j.sinceHit += dt
  if (j.sinceHit > STREAK_GAP_SEC) j.streak = 0

  for (const p of j.pluses) p.life -= dt / PLUS_FX_SEC
  j.pluses = j.pluses.filter((p) => p.life > 0)

  if (j.milestone) {
    j.milestone.life -= dt / MILESTONE_FX_SEC
    if (j.milestone.life <= 0) j.milestone = null
  }

  for (const p of j.confetti) {
    const drag = Math.min(1, CONFETTI_DRAG * dt)
    p.vx *= 1 - drag
    p.vy += (CONFETTI_FALL - p.vy) * drag
    p.x += (p.vx + Math.sin(p.flip) * CONFETTI_SWAY) * dt
    p.y += p.vy * dt
    p.rot += p.spin * dt
    p.flip += dt * CONFETTI_FLIP_RATE
    p.life -= dt / CONFETTI_LIFE_SEC
  }
  j.confetti = j.confetti.filter((p) => p.life > 0 && p.y < 1.1)
}

/** 節目の紙吹雪。節目の文字の所から左右へ噴き上げる */
function burst(j, rand) {
  for (let i = 0; i < MILESTONE_CONFETTI_COUNT && j.confetti.length < MAX_CONFETTI; i++) {
    const a = -Math.PI / 2 + (rand() - 0.5) * 2 * Math.PI * CONFETTI_SPREAD
    const sp = CONFETTI_SPEED + rand() * CONFETTI_SPEED_JITTER
    j.confetti.push({
      x: 0.5 + (rand() - 0.5) * 0.3,
      y: MILESTONE_Y,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp,
      rot: rand() * Math.PI * 2,
      spin: (rand() - 0.5) * CONFETTI_SPIN,
      flip: rand() * Math.PI * 2,
      color: (rand() * CONFETTI_COLORS.length) | 0,
      life: 1,
    })
  }
}

/* ────────────────────────────────────────────────────────────
   描く（draw() のいちばん最後に呼ぶ）
   ──────────────────────────────────────────────────────────── */

/**
 * @param {CanvasRenderingContext2D} ctx
 * @param {object} j createJuice() の状態
 * @param {{ w: number, h: number, unit?: number, font?: string, unitLabel?: string,
 *           plusDy?: number, milestoneY?: number }} opts
 *   unit … 大きさの基準（画素。既定 Math.min(w, h)）
 *   unitLabel … 節目の文字の数え方（「匹」「個」など。画面の帯と同じもの）。「10匹！」になる
 *   plusDy … 「+1」を当てた所から上へずらす量（画面の高さに対する比。既定 0.06）。物の絵に重ならない所へ
 *   milestoneY … 節目の文字の高さ（画面の高さに対する比。既定 MILESTONE_Y）
 */
export function drawJuice(ctx, j, opts) {
  const { w, h } = opts
  const unit = opts.unit ?? Math.min(w, h)
  const font = opts.font ?? JUICE_FONT
  const plusDy = (opts.plusDy ?? 0.06) * h
  const my = (opts.milestoneY ?? MILESTONE_Y) * h

  for (const p of j.pluses) {
    const rise = (1 - p.life) * PLUS_RISE * h
    const size = PLUS_SIZE * unit * (p.gold ? PLUS_GOLD_SCALE : 1)
    drawPopText(ctx, PLUS_TEXT, p.x * w, p.y * h - plusDy - rise, size, p.life, p.gold ? GOLD_TEXT_COLORS : TEXT_COLORS, font)
  }

  for (const p of j.confetti) {
    const size = CONFETTI_SIZE * unit * Math.min(1, p.life / CONFETTI_FADE)
    // 紙吹雪の y は節目の文字の高さから噴き上げる。文字の高さを変えたら、その差だけずらして描く
    const y = p.y * h + (my - MILESTONE_Y * h)
    drawConfettiPiece(ctx, p.x * w, y, size, p.rot, p.flip, CONFETTI_COLORS[p.color])
  }

  if (j.milestone) {
    const text = `${j.milestone.n}${opts.unitLabel ?? ''}！`
    drawPopText(ctx, text, w / 2, my, MILESTONE_SIZE * unit, j.milestone.life, GOLD_TEXT_COLORS, font)
  }
}

/** 縁取りした太い文字。出てすぐポンと大きく、終わりに薄れて消える */
function drawPopText(ctx, text, x, y, size, life, colors, font) {
  const age = 1 - life
  const pop = age < TEXT_POP_PART ? TEXT_POP - (TEXT_POP - 1) * (age / TEXT_POP_PART) : 1
  const alpha = life < TEXT_FADE ? life / TEXT_FADE : 1
  if (alpha <= 0) return
  ctx.save()
  ctx.globalAlpha *= alpha
  ctx.translate(x, y)
  ctx.rotate(TEXT_TILT)
  ctx.scale(pop, pop)
  ctx.font = `900 ${Math.round(size)}px ${font}`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.lineJoin = 'round'
  ctx.strokeStyle = colors.edge
  ctx.lineWidth = size * TEXT_EDGE_WIDTH
  ctx.strokeText(text, 0, 0)
  ctx.fillStyle = colors.fill
  ctx.fillText(text, 0, 0)
  ctx.restore()
}

/** 紙吹雪の 1 枚。横幅を cos で縮めて、ひらひら裏返って見せる */
function drawConfettiPiece(ctx, x, y, size, rot, flip, color) {
  const sx = Math.cos(flip)
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(rot)
  ctx.scale(sx, 1)
  ctx.fillStyle = color
  ctx.fillRect(-size / 2, -size * 0.3, size, size * 0.6)
  if (sx < 0) {
    ctx.fillStyle = CONFETTI_BACK
    ctx.fillRect(-size / 2, -size * 0.3, size, size * 0.6)
  }
  ctx.restore()
}

/* ────────────────────────────────────────────────────────────
   音（画面側で鳴らす。AudioContext は各レクの audio.ts のものを渡す）
   ──────────────────────────────────────────────────────────── */

/**
 * 続けて当てたときの音階（Hz）。ド・レ・ミ・ファ・ソ・ラ・シ・ド（C5〜C6）。8 つ目からは上のドのまま。
 * 高齢の方に聞き取りやすいよう 1100 Hz までに収めた
 */
const STREAK_NOTES = [523, 587, 659, 698, 784, 880, 988, 1047]
const STREAK_GAIN = 0.16
const STREAK_LEN_SEC = 0.3
/** 各レクの当たりの音のあとに鳴るよう、少し遅らせる */
const STREAK_DELAY_SEC = 0.04
/** 節目のファンファーレ。ソ・ド・ミ・ソと上がり、最後に ド・ミ・ソ を同時に響かせる（金色の駆け上がりと聞き分ける） */
const FANFARE_RUN = [392, 523, 659, 784]
const FANFARE_CHORD = [523, 659, 784]
const FANFARE_GAP_SEC = 0.1
const FANFARE_RUN_LEN_SEC = 0.18
const FANFARE_CHORD_LEN_SEC = 0.9
const FANFARE_GAIN = 0.16
const ATTACK_SEC = 0.006
const SILENT_GAIN = 0.0001

function tone(ac, type, hz, lenSec, gainPeak, delaySec) {
  const t0 = ac.currentTime + delaySec
  const osc = ac.createOscillator()
  const gain = ac.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(hz, t0)
  gain.gain.setValueAtTime(SILENT_GAIN, t0)
  gain.gain.exponentialRampToValueAtTime(gainPeak, t0 + ATTACK_SEC)
  gain.gain.exponentialRampToValueAtTime(SILENT_GAIN, t0 + lenSec)
  osc.connect(gain).connect(ac.destination)
  osc.start(t0)
  osc.stop(t0 + lenSec + 0.02)
}

/**
 * 続けて当てたときの音。何回目かでドレミと上がる。各レクの当たりの音に重ねて鳴らす。
 * @param {AudioContext | null | undefined} ac
 * @param {number} streak juiceHit() が返した streak（1 から）
 */
export function playStreakNote(ac, streak) {
  if (!ac) return
  const hz = STREAK_NOTES[Math.min(Math.max(streak, 1), STREAK_NOTES.length) - 1]
  tone(ac, 'sine', hz, STREAK_LEN_SEC, STREAK_GAIN, STREAK_DELAY_SEC)
}

/** 節目のファンファーレ */
export function playMilestone(ac) {
  if (!ac) return
  FANFARE_RUN.forEach((hz, i) => tone(ac, 'triangle', hz, FANFARE_RUN_LEN_SEC, FANFARE_GAIN, i * FANFARE_GAP_SEC))
  const at = FANFARE_RUN.length * FANFARE_GAP_SEC
  for (const hz of FANFARE_CHORD) tone(ac, 'triangle', hz, FANFARE_CHORD_LEN_SEC, FANFARE_GAIN, at)
}

/** 残り時間を大きく見せ始める秒数（帯の .hud-time--last を付ける）。**暫定。** */
export const LAST_SEC = 10
