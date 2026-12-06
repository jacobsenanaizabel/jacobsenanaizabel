// Generates assets/terminal.svg: a clean, animated boot-log terminal with a pixel cat.
// Run: node scripts/build-terminal.mjs
import { writeFileSync, mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')

// palette
const BG = '#25253d'
const BAR = '#1f1f33'
const BORDER = '#34344f'
const TEXT = '#a6a6c4'
const MUTED = '#7c7c9c'
const GREEN = '#8fd19e'
const ORANGE = '#f2a65a'

const W = 860
const H = 470
const FONT = 15
const CHAR = FONT * 0.6 // monospace advance
const LINE = 21
const X0 = 38
const Y0 = 86

// Boot log. Each entry is one line; '' is a blank line.
// Segments: [text, color]. `bar: true` draws the filling progress bar.
const log = [
  [['Initializing ana.jacobsen ...']],
  [['Loading coffee ...']],
  [['Moving cats off the main thread ...']],
  { bar: true },
  '',
  [['Resolving latest blog posts ...']],
  [['Connecting to anajacobsen.com ...']],
  [['ok', GREEN]],
  '',
  [['Frontend: operational']],
  [['AI agents: orchestrated']],
  [['Tech lead @ Zenklub: engaged']],
  [['Women in tech: always']],
  '',
  [['✦', MUTED]],
  [
    ['ana.jacobsen v1.0', ORANGE],
    [' — ready.', TEXT],
  ],
  { prompt: 'Press Enter to continue ...' },
]

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const tspans = (segs) =>
  segs.map(([text, color = TEXT]) => `<tspan fill="${color}">${esc(text)}</tspan>`).join('')

const parts = []
const css = []
let t = 0.5 // seconds
let y = Y0

for (const entry of log) {
  if (entry === '') {
    y += LINE
    t += 0.15
    continue
  }
  const delay = `animation-delay:${t.toFixed(2)}s`

  if (entry.bar) {
    const cells = 22
    const fillDur = 1.6
    parts.push(
      `<g class="show" style="${delay}">` +
        `<text x="${X0}" y="${y}" fill="${TEXT}">[</text>` +
        `<rect x="${X0 + CHAR}" y="${y - FONT + 3}" width="${cells * CHAR}" height="${FONT}" fill="${MUTED}" opacity="0.18"/>` +
        `<rect class="fill" x="${X0 + CHAR}" y="${y - FONT + 3}" width="${cells * CHAR}" height="${FONT}" fill="${MUTED}"/>` +
        `<text x="${X0 + (cells + 1) * CHAR}" y="${y}" fill="${TEXT}">]</text>` +
        `<text class="show" style="animation-delay:${(t + fillDur).toFixed(2)}s" x="${X0 + (cells + 3) * CHAR}" y="${y}" fill="${GREEN}">done</text>` +
        `</g>`,
    )
    css.push(
      `.fill{transform-box:fill-box;transform-origin:left;transform:scaleX(0);animation:fill ${fillDur}s steps(${cells}) ${t.toFixed(2)}s forwards}` +
        `@keyframes fill{to{transform:scaleX(1)}}`,
    )
    t += fillDur + 0.4
  } else if (entry.prompt) {
    parts.push(
      `<text class="show" style="${delay}" x="${X0}" y="${y}" fill="${TEXT}">${esc(entry.prompt)} <tspan class="cursor">█</tspan></text>`,
    )
  } else {
    parts.push(`<text class="show" style="${delay}" x="${X0}" y="${y}">${tspans(entry)}</text>`)
    t += 0.28
  }
  y += LINE
}

// ---- pixel cat: monochrome body, green eyes, orange ears and nose ----
// K = body, P = inner ear, E = eye, N = nose, . = empty
const cat = [
  '.K..........K.',
  '.KK........KK.',
  '.KPK......KPK.',
  '.KKKKKKKKKKKK.',
  'KKKKKKKKKKKKKK',
  'KKKEEKKKKEEKKK',
  'KKKEEKKKKEEKKK',
  'KKKKKKNNKKKKKK',
  '.KKKKKKKKKKKK.',
  '..KKKKKKKKKK..',
  '..KKKKKKKKKK..',
  '.KKKKKKKKKKKK.',
  '.KKKKKKKKKKKK.',
  '.KKKKKKKKKKKK.',
  '.KKK.KKKK.KKK.',
]
const PX = 8
const catX = W - 14 * PX - 90
const catY = H - cat.length * PX - 70
const colors = { K: TEXT, P: ORANGE, E: GREEN, N: ORANGE }
const body = []
const eyes = []
cat.forEach((row, r) =>
  [...row].forEach((c, col) => {
    if (c === '.') return
    const rect = `<rect x="${catX + col * PX}" y="${catY + r * PX}" width="${PX}" height="${PX}" fill="${colors[c]}"/>`
    ;(c === 'E' ? eyes : body).push(rect)
  }),
)
const tailBaseX = catX + 13 * PX
const tailBaseY = catY + 13 * PX
const tail = [
  [0, 0],
  [1, 0],
  [2, -1],
  [3, -2],
  [3, -3],
  [3, -4],
  [4, -5],
]
  .map(
    ([dx, dy]) =>
      `<rect x="${tailBaseX + dx * PX}" y="${tailBaseY + dy * PX}" width="${PX}" height="${PX}" fill="${TEXT}"/>`,
  )
  .join('')

const catSvg =
  `<g class="show" style="animation-delay:${t.toFixed(2)}s">` +
  `<g class="tail" style="transform-origin:${tailBaseX}px ${tailBaseY + PX}px">${tail}</g>` +
  body.join('') +
  `<g class="eyes" style="transform-origin:0 ${catY + 6 * PX}px">${eyes.join('')}</g>` +
  `<rect x="${catX - 6}" y="${catY + cat.length * PX}" width="${14 * PX + 12 + 4 * PX}" height="2" fill="${BORDER}"/>` +
  `</g>`

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" shape-rendering="crispEdges" role="img" aria-label="Terminal boot log: ana.jacobsen v1.0 ready. Frontend, AI agents, tech lead at Zenklub. Blog at anajacobsen.com">
<title>ana@jacobsen ~ /profile</title>
<style>
text{font-family:ui-monospace,'SF Mono','Cascadia Code',Consolas,'Courier New',monospace;font-size:${FONT}px;white-space:pre}
.show{opacity:0;animation:show .01s linear forwards}
@keyframes show{to{opacity:1}}
.cursor{animation:blink 1.1s steps(1) infinite}
@keyframes blink{50%{opacity:0}}
.tail{animation:wag 1.4s steps(2) infinite}
@keyframes wag{50%{transform:rotate(-12deg)}}
.eyes{animation:blinkeye 4s steps(1) infinite}
@keyframes blinkeye{0%,92%{transform:scaleY(1)}93%,97%{transform:scaleY(.2)}}
${css.join('\n')}
@media (prefers-reduced-motion:reduce){.show{animation-delay:0s!important}.fill{animation:none;transform:none}.cursor,.tail,.eyes{animation:none}}
</style>
<rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="12" shape-rendering="geometricPrecision" fill="${BG}" stroke="${BORDER}" stroke-width="2"/>
<path shape-rendering="geometricPrecision" d="M2 13a11 11 0 0 1 11-11h${W - 26}a11 11 0 0 1 11 11v33H2z" fill="${BAR}"/>
<line x1="2" y1="46" x2="${W - 2}" y2="46" stroke="${BORDER}" stroke-width="1"/>
<g shape-rendering="geometricPrecision"><circle cx="26" cy="23" r="7" fill="#ff5f57"/><circle cx="50" cy="23" r="7" fill="#febc2e"/><circle cx="74" cy="23" r="7" fill="#28c840"/></g>
<text x="${W / 2}" y="28" fill="${MUTED}" text-anchor="middle">ana@jacobsen ~ /profile</text>
${parts.join('\n')}
${catSvg}
</svg>
`

mkdirSync(join(root, 'assets'), { recursive: true })
writeFileSync(join(root, 'assets', 'terminal.svg'), svg)
console.log(`assets/terminal.svg written (${svg.length} bytes, animation ends at ${t.toFixed(1)}s)`)
