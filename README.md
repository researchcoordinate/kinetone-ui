# @kinetone/ui

kinetone のアプリで共通に使う CSS を配るパッケージです。ファイルは `global.css` と、
その配色だけを切り出した `tokens.css` の 2 本で、JavaScript は入っていません。

これまで `src/ui/global.css` を各リポジトリにコピーしていたため、直しても配る手段がなく、
同じ残骸が複数のリポジトリに残っていました。ここを配布元にします。

**対象は明るい地の系統（A）だけです。**
測定系（chair-stand / one-leg-stand / stepping の測定）は、レクと取り違えないよう
意図的に暗い配色にしています。地の明暗が逆なので、`global.css` は使いません。

ただし **stepping のおさんぽ（index.html）は明るい地**で、測定と同じ成果物に入っています。
そこで v0.3.0 から配色だけを `tokens.css` に分けました（下の「配色だけ借りる」）。

**`mahjong` は測定系ではありません。**「楽しく鍛える」のコンテンツです。
暗い配色で始まったので [`docs/global-css-diff.md`](docs/global-css-diff.md) の
調査時点では暗い地の系統（B）に数えていますが、v0.1.1 でこのパッケージに移しました。

## 使い方

`package.json` に足します。バージョンはタグで固定します。

```json
{
  "dependencies": {
    "@kinetone/ui": "github:researchcoordinate/kinetone-ui#v0.1.0"
  }
}
```

アプリの入口（`src/App.tsx` など）で読み込みます。ゲーム固有の CSS より**先に**書いてください。
後から読んだ側が勝つので、順番を逆にすると上書きのつもりが効かなくなります。

```ts
import '@kinetone/ui/global.css'
import './ui/game.css'
```

これまで各アプリにあった `src/ui/global.css` は消して構いません。

## 入っているもの

### CSS 変数

| 変数 | 用途 |
| --- | --- |
| `--bg` / `--bg-2` | 地。`body` の線形グラデーションの薄い側と濃い側 |
| `--panel` | カードなど狭い面の地 |
| `--line` | 罫線 |
| `--text` | 本文 |
| `--text-dim` | 補助的な文字 |
| `--btn-bg` / `--btn-ink` | 主要アクションの面と文字 |
| `--accent-line` | 明るい地の上でアクセントを文字や線にするとき |
| `--accent` | 映像や景色の上（暗い面）で使う明るいアクセント |
| `--bad` | 異常や警告の枠線（`.alert` が使用） |
| `--fs-hero` / `--fs-xl` / `--fs-lg` / `--fs-md` / `--fs-sm` | 文字の大きさ。`clamp()` で画面幅に追従。いちばん小さい `--fs-sm` でも 20px 以上 |
| `--fs-floor` | 字の下限 20px。アプリで font-size を直に書くときは `max(var(--fs-floor), …)` |
| `--radius` | 角の丸み |

これらは `tokens.css` が大元で、`global.css` は先頭でそれを `@import` しています。

### 配色だけ借りる（`tokens.css`）

部品の CSS（`.btn`・`.card` など）は要らず、色と文字の大きさだけ使いたいアプリ向けです。

```ts
import '@kinetone/ui/tokens.css'
import './ui/global.css' // アプリ自前の CSS（暗い地の :root など）
```

`tokens.css` は `:root` と `:root[data-theme='light']` の両方に同じ値を置いています。
アプリ側が自前の `:root { … }` で暗い地を後から書いても、`<html data-theme="light">` の
ページではこちらが詳細度で勝つので、**明るい地の色をアプリに写し取らずに済みます。**
アプリ側の `[data-theme='light']` には、このパッケージに無い変数（そのアプリ固有のもの）だけを書き、
値は `var(--text)` などこちらの変数から作ってください。

`--content-width` はここでは定義していません。`.screen` が `var(--content-width, 900px)` で
読むだけなので、画面ごとに変えたいときにアプリ側で指定してください。

### 表紙の決まり（`title-cover.css`、v0.4.0 から）

全画面の絵（ピクト）と題名だけの表紙を、**スマホの縦（例 390×844）でも崩さない**ための CSS です。
`global.css` とは別のファイルで、色を持たないので測定系（暗い地）のアプリでも読めます。

2026-12-09 本人「スマホで表紙のピクトがズレるのはすべてのコンテンツがそうなっている気がする。
一律に修正し、決まりやテンプレートのようなものを作れないか」。各ゲームの表紙の絵はピクトの大きさを
**画面の高さ**で決めていたので、縦長の画面では肩や腕・左右の物が画面の外へ出て、題名も改行していました。

**決まり**

1. **絵の大きさは高さだけでなく幅からも決める。** 縦長の画面では、絵を「幅 ÷ `--kt-cover-aspect`」の
   高さの帯にして画面の下に置きます。絵の中は今までどおり canvas の高さで描けばよく、描く側は直しません。
   横長の画面では帯＝画面いっぱいなので、**見た目は変わりません。**
2. **題名は幅でも抑え、改行しない。** 大きさは「横長での大きさ」と「幅 ÷ 字数」の小さいほう。`white-space: nowrap`。
3. **字は 20px より小さくしない**（`--fs-floor`。2026-12-12 に全画面の下限を 20px と決めた）。
4. 帯の上の空いた所には表紙の地（`.kt-cover` の `background`）が見えるので、絵の空の色に合わせておく。
5. 新しい表紙を作ったら、スマホの縦（390×844）と横長（1280×720）の両方で開いて確かめる。

```ts
import '@kinetone/ui/global.css'
import '@kinetone/ui/title-cover.css'
import './ui/game.css'
```

```tsx
<div className="title-full kt-cover" style={{ '--kt-cover-aspect': 1.3 } as CSSProperties}>
  <canvas className="title-demo kt-cover-stage" />
  <h1 className="title-full__name kt-cover-name">風船わり</h1>
</div>
```

| 変数 | 既定 | 意味 |
| --- | --- | --- |
| `--kt-cover-aspect` | `1.2` | 絵がはみ出さずに収まる、いちばん細い「幅 ÷ 高さ」。ピクトの両脇に物が並ぶ絵は大きめに |
| `--kt-cover-name-size` | `clamp(56px, 13vh, 160px)` | 横長での題名の大きさ。各ゲームがこれまで書いていた値 |
| `--kt-cover-chars` | `5` | 題名のいちばん長いときの字数 |

詳細度を 2 段（`.kt-cover .kt-cover-stage`）にしてあるので、ゲームの `.title-demo { inset: 0 }` と
読み込む順に関係なく、こちらが勝ちます。

### 素の要素

`*` の `box-sizing`、`html` / `body` / `#root` の高さと余白、`body` の地・文字色・書体。

### クラス

| クラス | 用途 |
| --- | --- |
| `.screen` | 画面全体。左右の余白で読みやすい幅を作る（`max-width` を使わない理由は CSS 内のコメント参照） |
| `.screen--title` | 表紙。文字を中央にそろえる（左上はサムネイルの番号や「ホームへもどる」が乗る） |
| `.brand` | ブランド表記 |
| `.title` | 見出し |
| `.subtitle` | 副見出し |
| `.note` | 利用者に読ませる文章 |
| `.card` | カード |
| `.btn` | ボタン。`.btn--huge` / `:focus-visible` / `:disabled` を含む |
| `.alert` | 異常の通知 |

### 冒頭のコメント

`global.css` の先頭 18 行は、配色をこう決めた理由の記録です。加齢による見え方
（瞳孔が縮む、眼内で光が散る、コントラスト感度が落ちる）に基づいています。
**色を足すときは必ず読んでください。** 消さないでください。

## 入っていないもの

共通に置けなかったものです。同名で意味の違うものを共通に置くと、片方を直したときに
もう片方が壊れます。

### `.stage`

`transform: scaleX(-1)`（左右反転）を掛けるかどうかがリポジトリで割れています。
鏡像にするかは、そのアプリが利用者に何を見せているか次第なので、共通の答えがありません。
各アプリの `src/ui/game.css` に置いてください。

### `.meter`

kinetone-tree では「動き量メーター」、kinetone-kikyu では「気球の高度ゲージ」で、
名前が同じだけの別物です。共通に置くと事故ります。各アプリの `src/ui/game.css` に置いてください。

### ゲーム固有のクラス

`.bloom` / `.sound-off` / `.hold` / `.hold__fill` など。そのゲームにしか出てこないものは
共通ではありません。各アプリの `src/ui/game.css` に置いてください。

**ゲーム固有のものを書く場所は、各アプリの `src/ui/game.css` です。**
このパッケージに足すのは、明るい地の系統のすべてのアプリで同じ見た目・同じ意味になるものだけです。

## 削除した CSS 変数

**以前は `global.css` にありましたが、どのアプリからも参照されていなかったので消しました。**
「無いのはうっかりではなく、意図」という記録としてここに残します。足し直す前に下を読んでください。

| 変数 | 元の値 | 削除した理由 |
| --- | --- | --- |
| `--panel-solid` | `#fffdf9` | どのアプリも参照していませんでした。値が `--panel` と同一で、名前だけが別にありました |
| `--good` | `#0e7a52` | 共通の CSS からは参照されていませんでした（下記の但し書き参照） |
| `--warn` | `#a8410a` | 同上 |
| `--accent-ink` | `#2a1a00` | 同上。`--accent` の上に載せる文字色ですが、載せているアプリがありませんでした |

`--bad` は `.alert` が使っているので残しています。

**但し書き:** `--good` / `--warn` / `--accent-ink` は、kinetone-atodashi-janken の
`src/ui/game.css` だけが参照しています（○×の色分けなど、あのゲーム固有の表現です）。
共通ではないので、このパッケージには戻さず、**kinetone-atodashi-janken 側の `game.css` の
`:root` に自前で定義してください。**

足し直したくなったときは、まず「これは全アプリで同じ意味になるか」を確かめてください。
1 つのアプリだけが使うなら、そのアプリの `game.css` が置き場所です。

**裏付け:** どの変数がどのリポジトリで参照されていなかったかは、
[`docs/global-css-diff.md`](docs/global-css-diff.md) の「4.1 参照されていない CSS 変数」に
リポジトリごとの一覧があります（`--panel-solid` は 11 本中 8 本で未参照、など）。
このパッケージを切り出す前に 19 リポジトリを横断で調べた記録で、
`.stage` と `.meter` を共通に入れなかった理由の実データもそこにあります。

## 色を足すときの決まり

地に対して、本文は 4.5:1、大きな文字でも 3:1 を必ず超えること。
高齢者はコントラスト感度が落ちるので、規格ぎりぎりではなく余裕を持たせてください。
既存の変数のコメントに実測のコントラスト比を書いてあります。足すときも同じように書いてください。

## 休憩の読み上げ（rest-voice）

結果画面の「少し、休憩しましょう。」は、**全レクでここの部品を読みます**（v0.5.0・2026-12-10）。
文言・声（`voice/rest.mp3` を `rest-voice.js` に埋め込んだもの）・読むタイミングがここ 1 か所にあるので、
各リポジトリで rest.mp3 を作ったり、読む処理を書いたりしません。

```ts
import { REST_TEXT, REST_VOICE_URL, scheduleRestVoice } from '@kinetone/ui/rest-voice'

// 案内音声の一覧に足す（voice.ts）。mp3 も文言もここから
recordings.rest = REST_VOICE_URL
texts.rest = REST_TEXT

// 結果画面に入ったら（React なら useEffect の中で）。前の読み上げが終わってから 1 回だけ読む
useEffect(() => {
  if (phase !== 'result') return
  return scheduleRestVoice({ play: () => playVoice('rest'), isSpeaking, onSpeakingChange })
}, [phase])
```

- 声は各レクの案内音声と**同じ `<audio>` で鳴らす**（iPad は要素を使い回さないと 2 つ目から鳴らない）。
- 「終わった」の知らせが届かなくても、結果画面に入ってから `REST_MAX_WAIT_MS`（12 秒・暫定）たったら必ず 1 回読む（v0.6.0・2026-12-12）。
  締めの声がとても長いゲームは `maxWaitMs` で延ばす。
- 声を直すときは `voice/rest.mp3` を差し替えて `npm run embed` を打ち、版を上げる。各レクはタグを上げるだけ。

## 当たりの手ごたえ（hit-juice）

数を数える「みんなで動く」レクの遊ぶ画面に、**ゲームらしい手ごたえ**を足す部品です（v0.8.0・2026-12-17。もぐらで試作して本人確認）。

- 当てた所に「+1」が浮かんで消える（特別な物＝金色は大きく金字）
- 続けて当てると、当たりの音に重ねて澄んだ音がドレミと上がる（2.5 秒あくと黙ってドに戻る。**画面には出さない**）
- 10 個ごと（`every` で変えられる）に「10匹！」と大きく出し、色とりどりの紙吹雪とファンファーレ
- 上の帯の数字がポンと弾む（`.hud-bump`）・残り 10 秒は残り時間を大きく（`.hud-time--last`）。CSS は global.css にある

```ts
import { createJuice, drawJuice, juiceHit, playMilestone, playStreakNote, stepJuice, LAST_SEC } from '@kinetone/ui/hit-juice'

// game.ts（step() に入れてよい。canvas も音も時計も触らない）
state.juice = createJuice()                      // createState() で
stepJuice(state.juice, dt)                        // step() で毎コマ
state.count++
const hit = juiceHit(state.juice, { x, y, gold, count: state.count, rand })  // 当てたとき
result.streaks.push(hit.streak); if (hit.milestone !== null) result.milestone = hit.milestone
drawJuice(ctx, state.juice, { w, h, unit, unitLabel: '匹' })              // draw() のいちばん最後

// App.tsx（音は画面側で。AudioContext は audio.ts のもの）
for (const n of streaks) playStreakNote(audioCtx, n)
if (milestone !== null) playMilestone(audioCtx)

// 帯
<b key={hud.count} className={hud.count > 0 ? 'hud-bump' : undefined}>{hud.count}</b>
<span key={hud.left <= LAST_SEC ? Math.ceil(hud.left) : 'time'}
      className={hud.left <= LAST_SEC ? 'hud-time hud-time--last' : 'hud-time'}>残り{minSec(hud.left)}</span>
```

- **守ること**: 数は減らさない。失敗の音や文字を出さない。続けて当てた数は画面に出さない。「ラストスパート」など急かす言葉を足さない（CLAUDE.md 3 章）。
- 節目の文字は上の帯のすぐ下（`MILESTONE_Y` 0.17）に出す。遊ぶ物を隠すレクは `milestoneY` で動かす。
- 「+1」と「○匹！」は仮の文言。値はどれも暫定。
