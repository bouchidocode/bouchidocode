// Draws the animated SVGs used in README.md. No dependencies.
//   GITHUB_TOKEN=... node scripts/build.mjs [login]
import { writeFileSync, mkdirSync } from 'node:fs'

const LOGIN = process.argv[2] || 'bouchidocode'
const C = { bg: '#0b0809', line: '#2c2123', bone: '#efe8e1', ash: '#a0948f', red: '#ec2b36', deep: '#6d1219' }
const SANS = `font-family="-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif"`
const W = 840
const f = n => +n.toFixed(2)
let seed = 11
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)

const svg = (h, title, css, body, defs = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${h}" width="${W}" height="${h}" role="img" aria-label="${title}">
<title>${title}</title>
<style>${css}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}</style>
<defs><clipPath id="frame"><rect width="${W}" height="${h}" rx="14"/></clipPath>${defs}</defs>
<g clip-path="url(#frame)"><rect width="${W}" height="${h}" fill="${C.bg}"/>${body}</g>
</svg>\n`

const poly = pts => 'M' + pts.map(p => p.map(f).join(' ')).join('L') + 'Z'
const at = (r, deg) => [r * Math.cos((deg * Math.PI) / 180), r * Math.sin((deg * Math.PI) / 180)]
const move = (pts, x, y) => pts.map(p => [p[0] + x, p[1] + y])
// The khatam: the eight-pointed star that zellige is built from
const khatam = R => Array.from({ length: 16 }, (_, i) => at(i % 2 ? R * 0.7654 : R, i * 22.5))
const starPolygon = (n, k, R, off = 0) => {
  const gcd = (a, b) => (b ? gcd(b, a % b) : a)
  const g = gcd(n, k)
  return Array.from({ length: g }, (_, s) =>
    poly(Array.from({ length: n / g }, (_, i) => at(R, off + ((s + i * k) * 360) / n)))).join('')
}

/* ---------- hero ---------- */
function hero() {
  const H = 340, cx = 648, cy = 170
  const glyph = {
    Y: 'M0 0L22 28L44 0M22 28V64', O: 'M12 0H32L44 12V52L32 64H12L0 52V12Z',
    U: 'M0 0V52L12 64H32L44 52V0', S: 'M44 10L34 0H10L0 10V22L10 32H34L44 42V54L34 64H10L0 54',
    E: 'M44 0H0V64H44M0 32H34', F: 'M44 0H0V64M0 32H34',
  }
  const name = [...'YOUSSEF'].map((c, i) =>
    `<path class="ink" pathLength="1" style="animation-delay:${f(0.25 + i * 0.13)}s" transform="translate(${50 + i * 59} 98)" d="${glyph[c]}"/>`).join('')
  const rings = [
    [starPolygon(16, 7, 138), C.red, 1, 90, 1], [starPolygon(16, 5, 138, 11.25), C.bone, 0.7, 120, -1],
    [starPolygon(8, 3, 92), C.bone, 1.4, 60, 1], [poly(khatam(52)), C.red, 2.2, 40, -1],
    [starPolygon(8, 2, 28), C.bone, 1.4, 30, 1],
  ].map(([d, c, w, t, dir], i) =>
    `<g class="spin" style="animation-duration:${t}s;animation-direction:${dir > 0 ? 'normal' : 'reverse'}"><path class="ink" pathLength="1" style="animation-duration:3.2s;animation-delay:${f(0.2 + i * 0.3)}s" d="${d}" fill="none" stroke="${c}" stroke-width="${w}"/></g>`).join('')
  const embers = Array.from({ length: 34 }, () => {
    const t = 5 + rnd() * 7
    return `<circle class="ember" cx="${f(430 + rnd() * 410)}" cy="${H + 6}" r="${f(0.8 + rnd() * 1.7)}" fill="${rnd() > 0.35 ? C.red : C.bone}" style="--x:${f(rnd() * 90 - 45)}px;animation-duration:${f(t)}s;animation-delay:-${f(rnd() * t)}s"/>`
  }).join('')
  const roles = ['ML domain valuation', 'Trading and on-chain bots', 'Discord tools']
    .map((r, i) => `<text class="role r${i}" x="48" y="246" font-size="23" font-weight="600" fill="${C.red}" style="animation-delay:${i * 3}s">${r}</text>`).join('')
  const P = 60
  return svg(H, 'Youssef, full-stack developer from Morocco', `
.ink{stroke-dasharray:1;animation:ink 1.1s cubic-bezier(.6,0,.2,1) backwards}
@keyframes ink{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
.spin{animation:spin linear infinite}@keyframes spin{to{transform:rotate(360deg)}}
.torch{animation:torch 16s ease-in-out infinite alternate}
@keyframes torch{0%{transform:translate(120px,280px)}35%{transform:translate(430px,60px)}70%{transform:translate(760px,250px)}100%{transform:translate(560px,120px)}}
.ember{opacity:0;animation:ember linear infinite}
@keyframes ember{0%{transform:none;opacity:0}12%{opacity:.9}70%{opacity:.5}100%{transform:translate(var(--x),-330px);opacity:0}}
.role{opacity:0;animation:role 9s infinite}.r0{opacity:1}
@keyframes role{0%{opacity:0;transform:translateY(12px)}5%,29%{opacity:1;transform:none}34%,100%{opacity:0;transform:translateY(-12px)}}
.breathe{animation:breathe 7s ease-in-out infinite alternate}@keyframes breathe{from{opacity:.55}to{opacity:1}}`,
  `<rect class="breathe" width="${W}" height="${H}" fill="url(#smoke)"/>
<rect width="${W}" height="${H}" fill="url(#tiles)" opacity=".13"/>
<g mask="url(#torch)"><rect width="${W}" height="${H}" fill="url(#tilesLit)"/></g>
<rect width="${W}" height="${H}" fill="url(#shade)"/>
${embers}<g transform="translate(${cx} ${cy})">${rings}</g>
<g fill="none" stroke="${C.bone}" stroke-width="9" stroke-linejoin="miter">${name}</g>
<text ${SANS} x="48" y="209" font-size="19" fill="${C.bone}">Full-stack developer from Morocco</text>
<g ${SANS}>${roles}</g>`,
  `<radialGradient id="smoke" cx=".77" cy=".5" r=".6"><stop stop-color="${C.deep}"/><stop offset=".55" stop-color="#2a0c10"/><stop offset="1" stop-color="${C.bg}"/></radialGradient>
<linearGradient id="shade"><stop stop-color="${C.bg}" stop-opacity=".8"/><stop offset=".6" stop-color="${C.bg}" stop-opacity="0"/></linearGradient>
<radialGradient id="glow"><stop stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
<mask id="torch" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><circle class="torch" r="190" fill="url(#glow)"/></mask>
${[['tiles', C.bone, 'none'], ['tilesLit', C.red, '#3a0d12']].map(([id, s, fill]) =>
    `<pattern id="${id}" width="${P}" height="${P}" patternUnits="userSpaceOnUse"><path d="${poly(move(khatam(P / 2), P / 2, P / 2))}" fill="${fill}" stroke="${s}"/><path d="${poly(move(khatam(P / 6), P / 2, P / 2))}" fill="none" stroke="${s}"/></pattern>`).join('')}`)
}

/* ---------- what I build ---------- */
function build() {
  const H = 236, cw = 256, gap = 12
  const card = (i, title, sub, art) => `<g transform="translate(${24 + i * (cw + gap)} 0)">${art}
<text x="0" y="186" font-size="18" font-weight="600" fill="${C.bone}">${title}</text><text x="0" y="209" font-size="14.5" fill="${C.ash}">${sub}</text></g>`
  // domain name being weighed, letter by letter
  const bars = [46, 70, 38, 84, 58, 30, 64, 50].map((h, i) =>
    `<rect class="bar" x="${i * 28}" y="${140 - h}" width="18" height="${h}" fill="${i === 3 ? C.red : '#4a2a2d'}" style="animation-delay:${f(i * 0.14)}s"/>`).join('')
  const domain = `${bars}<rect class="scan" x="-4" y="38" width="2" height="108" fill="${C.bone}"/>`
  // candles
  let p = 122
  const candles = Array.from({ length: 13 }, (_, i) => {
    const o = p, up = [1, 1, 0, 1, 0, 0, 1, 1, 1, 0, 1, 1, 1][i], d = 7 + rnd() * 8
    p += up ? -d : d
    const y = Math.min(o, p)
    return { x: i * 17.5, mid: (o + p) / 2, s: `<g class="candle" style="animation-delay:${f(i * 0.16)}s" stroke="${up ? C.bone : C.red}" fill="${up ? C.bone : C.red}"><path d="M${f(i * 17.5 + 5)} ${f(y - 7)}V${f(y + d + 7)}"/><rect x="${f(i * 17.5)}" y="${f(y)}" width="10" height="${f(d)}" stroke="none"/></g>` }
  })
  // chat
  const bubble = (y, w1, w2, bot, i) => `<g class="msg" style="animation-delay:${i * 0.9}s"><path d="${poly(move(khatam(13), 13, y + 13))}" fill="${bot ? C.red : '#4a3b3d'}"/>
<rect x="36" y="${y}" width="${w1}" height="8" rx="4" fill="${bot ? C.red : C.ash}"/><rect x="36" y="${y + 16}" width="${w2}" height="8" rx="4" fill="${C.bone}" opacity=".75"/></g>`
  return svg(H, 'What I build: domain valuation, trading and on-chain bots, Discord tools', `
.bar{transform-box:fill-box;transform-origin:bottom;animation:bar 4s ease-in-out infinite}
@keyframes bar{0%,100%{transform:none}50%{transform:scaleY(.55)}}
.scan{animation:scan 4s ease-in-out infinite alternate}@keyframes scan{to{transform:translateX(222px)}}
.candle{animation:candle 9s infinite backwards}@keyframes candle{0%{opacity:0;transform:translateY(10px)}4%,94%{opacity:1;transform:none}98%,100%{opacity:0}}
.msg{animation:msg 9s infinite backwards}@keyframes msg{0%{opacity:0;transform:translateY(14px)}5%,88%{opacity:1;transform:none}94%,100%{opacity:0}}`,
  `<path d="M${24 + cw - 6} 40V206M${24 + 2 * cw + gap - 6} 40V206" stroke="${C.line}"/><g ${SANS}>
${card(0, 'Domain valuation', 'ML pricing models', domain)}
${card(1, 'Trading bots', 'Markets and on-chain', candles.map(c => c.s).join(''))}
${card(2, 'Discord tools', 'Bots and utilities', bubble(34, 60, 150, 0, 0) + bubble(74, 48, 176, 1, 1) + bubble(114, 70, 112, 0, 2))}</g>`)
}

/* ---------- qima ---------- */
function qima() {
  const H = 250
  const car = 'M8 62C8 48 14 44 34 41L62 20C70 13 80 11 98 11H132C150 11 158 15 170 25L188 40C212 43 226 47 228 62V70H204A20 20 0 0 0 164 70H78A20 20 0 0 0 38 70H8Z'
  const wheel = x => `<g transform="translate(${x} 72)"><circle r="15" fill="${C.bg}" stroke="${C.bone}" stroke-width="2.5"/><path class="wheel" d="${poly(khatam(9))}" fill="none" stroke="${C.red}" stroke-width="1.6"/></g>`
  const x0 = 380, x1 = 790
  const mark = (x, t, a, d) => `<g class="pop" style="animation-delay:${d}s"><path d="M${x} 118V140" stroke="${C.bone}" stroke-width="2"/><text x="${x}" y="164" text-anchor="${a}" font-size="14.5" fill="${C.ash}">${t}</text></g>`
  return svg(H, 'Qima: used-car valuation for Morocco', `
.car{stroke-dasharray:1.02 1;animation:ink 2.4s ease-in-out backwards}@keyframes ink{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
.wheel{animation:spin 3s linear infinite}@keyframes spin{to{transform:rotate(360deg)}}
.road{stroke-dasharray:26 18;animation:road 1.1s linear infinite}@keyframes road{to{stroke-dashoffset:44}}
.bob{animation:bob 1.6s ease-in-out infinite alternate}@keyframes bob{to{transform:translateY(-2px)}}
.fill{transform-origin:${x0}px 0;animation:fill 1.6s .5s cubic-bezier(.2,.7,.2,1) backwards}@keyframes fill{from{transform:scaleX(0)}}
.pop{animation:pop .6s backwards}@keyframes pop{from{opacity:0;transform:translateY(8px)}}
.pin{animation:pin 9s ease-in-out infinite}@keyframes pin{0%,100%{transform:none}30%{transform:translateX(-62px)}65%{transform:translateX(74px)}}`,
  `<g transform="translate(56 78)"><g class="bob"><path class="car" pathLength="1" d="${car}" fill="none" stroke="${C.bone}" stroke-width="2.5" stroke-linejoin="round"/>
<path class="car" pathLength="1" d="M72 40L90 24H112V40ZM122 24H138C146 24 152 27 158 32L166 40H122Z" fill="none" stroke="${C.red}" stroke-width="2"/></g>${wheel(58)}${wheel(184)}
<path class="road" d="M-60 92H290" stroke="${C.ash}" stroke-width="2"/></g>
<g ${SANS}><text x="${x0}" y="66" font-size="28" font-weight="700" fill="${C.bone}">Qima</text><text x="${x1}" y="66" text-anchor="end" font-size="28" font-weight="700" fill="${C.red}">قيمة</text>
<rect x="${x0}" y="124" width="${x1 - x0}" height="10" fill="${C.line}"/><rect class="fill" x="${x0}" y="124" width="${x1 - x0}" height="10" fill="url(#heat)"/>
${mark(x0 + 1, 'Trade-in', 'start', 0.8)}${mark(585, 'Private sale', 'middle', 1.1)}${mark(x1 - 1, 'Dealer retail', 'end', 1.4)}
<g class="pin"><path d="${poly(move(khatam(12), 585, 104))}" fill="${C.red}"/></g>
<text x="${x0}" y="206" font-size="15.5" fill="${C.bone}">What a used car is worth in Morocco, and why.</text></g>`,
  `<linearGradient id="heat"><stop stop-color="${C.deep}"/><stop offset="1" stop-color="${C.red}"/></linearGradient>`)
}

/* ---------- a year of commits ---------- */
async function calendar() {
  const r = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { authorization: `Bearer ${process.env.GITHUB_TOKEN}`, 'content-type': 'application/json', 'user-agent': 'profile-readme' },
    body: JSON.stringify({ query: 'query($l:String!){user(login:$l){contributionsCollection{contributionCalendar{totalContributions weeks{contributionDays{contributionCount date weekday}}}}}}', variables: { l: LOGIN } }),
  })
  const j = await r.json()
  if (!j.data?.user) throw new Error('GitHub API: ' + JSON.stringify(j))
  return j.data.user.contributionsCollection.contributionCalendar
}
function year(cal) {
  const H = 346, days = cal.weeks.flatMap(w => w.contributionDays)
  const max = Math.max(1, ...days.map(d => d.contributionCount))
  const A = [12.7, 2.9], B = [-9, 5.2], O = [92, 92], s = 0.84
  const ramp = ['#231a1c', '#4d141a', '#86191f', '#c0232c', '#ff4a4f']
  const shade = (hex, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(hex.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('')
  const pt = (w, d, z) => `${f(O[0] + w * A[0] + d * B[0])} ${f(O[1] + w * A[1] + d * B[1] - z)}`
  const cols = cal.weeks.map((wk, w) => {
    const cells = wk.contributionDays.map(({ contributionCount: n, weekday: d }) => {
      const k = Math.sqrt(n / max), z = n ? 5 + k * 82 : 2
      const c = ramp[n ? Math.min(4, 1 + Math.floor(k * 4)) : 0], a = w + s, b = d + s
      return `<path fill="${shade(c, 0.62)}" d="M${pt(w, b, z)}L${pt(a, b, z)}L${pt(a, b, 0)}L${pt(w, b, 0)}Z"/><path fill="${shade(c, 0.4)}" d="M${pt(a, d, z)}L${pt(a, b, z)}L${pt(a, b, 0)}L${pt(a, d, 0)}Z"/><path fill="${c}" d="M${pt(w, d, z)}L${pt(a, d, z)}L${pt(a, b, z)}L${pt(w, b, z)}Z"/>`
    }).join('')
    return `<g class="in" style="animation-delay:${f(w * 0.025)}s"><g class="wave" style="animation-delay:${f(2 + w * 0.06)}s">${cells}</g></g>`
  }).join('')
  let run = 0, best = 0
  for (const d of days) best = Math.max(best, (run = d.contributionCount ? run + 1 : 0))
  const stat = (x, v, l) => `<text x="${x}" y="294" font-size="27" font-weight="700" fill="${C.bone}">${v}</text><text x="${x}" y="317" font-size="14.5" fill="${C.ash}">${l}</text>`
  const total = cal.totalContributions.toLocaleString('en-US')
  return svg(H, `${total} contributions in the last year`, `
.in{animation:in .9s cubic-bezier(.2,.8,.2,1) backwards}@keyframes in{from{opacity:0;transform:translateY(46px)}}
.wave{animation:wave 7s ease-in-out infinite}@keyframes wave{0%,16%,100%{transform:none}8%{transform:translateY(-11px)}}`,
  `${cols}<g ${SANS}>${stat(36, total, 'contributions, last year')}${stat(262, days.filter(d => d.contributionCount).length, 'active days')}${stat(412, best + ' days', 'longest streak')}</g>`)
}

mkdirSync('assets', { recursive: true })
const out = { hero: hero(), build: build(), qima: qima(), year: year(await calendar()) }
for (const [k, v] of Object.entries(out)) { writeFileSync(`assets/${k}.svg`, v); console.log(k, (v.length / 1024).toFixed(0) + ' KB') }
