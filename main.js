document.body.classList.add('js')

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v))
}

// 1. Opening scroll choreography:
//    - 0.00 -> 0.04: "Hi, I am Sayam." alone, dino hidden
//    - 0.04 -> 0.36: Dino runs fast across full-width road to center; role & IITM line appear
//    - 0.36 -> 0.56: Dino stops at center watching & double/fast blinking
//    - 0.56 -> 0.94: Dino sprints off right; text rises, scales down, and vanishes
const openingTrack = document.querySelector('#opening')
const openingCopy = document.querySelector('#opening-copy')
const heroRole = document.querySelector('#hero-role')
const scrollCue = document.querySelector('#scroll-cue')
const dino = document.querySelector('#dino-runner')
const roadStage = document.querySelector('.road-stage')

// 2. Journey scroll choreography (dino walks & turns along SVG path across 4 steps)
const journeySection = document.querySelector('#journey')
const journeyBoard = document.querySelector('#journey-board')
const journeyDino = document.querySelector('#journey-dino')
const journeyOrient = document.querySelector('#journey-dino-orient')
const desktopSvg = document.querySelector('#journey-svg-desktop')
const desktopPath = document.querySelector('#journey-path-desktop')
const desktopArrows = document.querySelector('#journey-arrows-desktop')
const mobilePath = document.querySelector('#journey-motion-mobile')
const journeySteps = [...document.querySelectorAll('.j-step')]

let rafId = 0
let desktopMilestones = [0, 0.28, 0.65, 1]

function layoutJourneyDesktopPath() {
  if (!journeyBoard || !desktopSvg || window.innerWidth <= 960) return
  const bw = journeyBoard.clientWidth
  const bh = journeyBoard.clientHeight
  desktopSvg.setAttribute('viewBox', `0 0 ${bw} ${bh}`)

  const boxes = journeySteps.map(el => ({
    l: el.offsetLeft,
    r: el.offsetLeft + el.offsetWidth,
    t: el.offsetTop,
    b: el.offsetTop + el.offsetHeight,
    cy: el.offsetTop + el.offsetHeight * 0.5
  }))

  // Route strictly through the open center corridor so dino never overlaps any card
  const pad = 42
  const r = 16
  const xLeft = Math.max(boxes[0].r, boxes[2].r) + pad
  const xRight = Math.min(boxes[1].l, boxes[3].l) - pad
  const xMid = Math.round((xLeft + xRight) * 0.5)

  const y1 = Math.round(boxes[0].cy)
  const y2 = Math.round(boxes[1].cy)
  const yLane = Math.round((boxes[1].b + boxes[2].t) * 0.5)
  const y3 = Math.round(boxes[2].cy)
  const y4 = Math.round(boxes[3].cy)

  // Continuous path in open corridor:
  // Start outside Step 1 -> right to xMid -> down to y2 -> right to Step 2 edge ->
  // down outside Step 2 to yLane (or straight down xRight to y3 if y2 < y3) ->
  // left across open corridor to Step 3 edge -> down outside Step 3 to y4 -> right to Step 4 edge
  const d = [
    `M ${xLeft} ${y1}`,
    `H ${xMid - r} Q ${xMid} ${y1} ${xMid} ${y1 + r}`,
    `V ${y2 - r} Q ${xMid} ${y2} ${xMid + r} ${y2}`,
    `H ${xRight - r} Q ${xRight} ${y2} ${xRight} ${y2 + r}`,
    `V ${y3 - r} Q ${xRight} ${y3} ${xRight - r} ${y3}`,
    `H ${xLeft + r} Q ${xLeft} ${y3} ${xLeft} ${y3 + r}`,
    `V ${y4 - r} Q ${xLeft} ${y4} ${xLeft + r} ${y4}`,
    `H ${xRight}`
  ].join(' ')

  desktopPath.setAttribute('d', d)

  // Small chevron arrows pointing at Step 2, Step 3, and Step 4
  const arrows = [
    `M ${xRight - 10} ${y2 - 6} L ${xRight} ${y2} L ${xRight - 10} ${y2 + 6}`,
    `M ${xLeft + 10} ${y3 - 6} L ${xLeft} ${y3} L ${xLeft + 10} ${y3 + 6}`,
    `M ${xRight - 10} ${y4 - 6} L ${xRight} ${y4} L ${xRight - 10} ${y4 + 6}`
  ].join(' ')
  desktopArrows.setAttribute('d', arrows)

  // Approximate progress fractions where dino reaches Step 2, Step 3, Step 4
  desktopMilestones = [0, 0.34, 0.68, 0.96]
}

function updateOpening() {
  const rect = openingTrack.getBoundingClientRect()
  const scrollable = Math.max(1, openingTrack.offsetHeight - window.innerHeight)
  const p = clamp(-rect.top / scrollable, 0, 1)

  const stageW = roadStage.clientWidth || window.innerWidth
  const dinoW = dino.offsetWidth || 98
  const centerPos = (stageW - dinoW) * 0.5

  if (p < 0.04) {
    dino.style.opacity = '0'
    dino.dataset.pose = 'hidden'
    dino.dataset.stride = 'stand'
  } else if (p < 0.36) {
    const runT = (p - 0.04) / 0.32
    const x = -dinoW + runT * (centerPos + dinoW)
    dino.style.opacity = String(clamp(runT * 5, 0, 1))
    dino.style.transform = `translate3d(${x.toFixed(1)}px, 0, 0)`
    dino.dataset.pose = 'running'
    dino.dataset.stride = Math.floor(p * 190) % 2 === 0 ? 'a' : 'b'
  } else if (p < 0.56) {
    dino.style.opacity = '1'
    dino.style.transform = `translate3d(${centerPos.toFixed(1)}px, 0, 0)`
    dino.dataset.pose = 'watching'
    dino.dataset.stride = 'stand'
  } else {
    const exitT = (p - 0.56) / 0.38
    const x = centerPos + exitT * (stageW - centerPos + dinoW)
    dino.style.opacity = String(clamp(1 - (exitT - 0.8) * 5, 0, 1))
    dino.style.transform = `translate3d(${x.toFixed(1)}px, 0, 0)`
    dino.dataset.pose = 'running'
    dino.dataset.stride = Math.floor(p * 195) % 2 === 0 ? 'a' : 'b'
  }

  heroRole.classList.toggle('is-visible', p >= 0.22)
  if (scrollCue) scrollCue.classList.toggle('is-hidden', p >= 0.04)

  if (p <= 0.56) {
    openingCopy.style.transform = 'translate3d(0, 0, 0) scale(1)'
    openingCopy.style.opacity = '1'
  } else {
    const vanishT = clamp((p - 0.56) / 0.34, 0, 1)
    const y = -vanishT * 110
    const scale = 1 - vanishT * 0.34
    const opacity = 1 - vanishT
    openingCopy.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0) scale(${scale.toFixed(3)})`
    openingCopy.style.opacity = opacity.toFixed(3)
  }
}

function updateJourney() {
  if (!journeyBoard || !journeyDino) return
  const isMobile = window.innerWidth <= 960
  const svgPath = isMobile ? mobilePath : desktopPath
  if (!isMobile && !desktopPath.getAttribute('d')) layoutJourneyDesktopPath()
  const svgEl = svgPath.closest('svg')
  const vb = svgEl.viewBox.baseVal

  const bRect = journeyBoard.getBoundingClientRect()
  const vh = window.innerHeight
  const p = clamp((vh * 0.72 - bRect.top) / Math.max(1, bRect.height * 0.85), 0, 1)

  const totalLen = svgPath.getTotalLength()
  if (!totalLen) return
  const dist = p * totalLen
  const pt = svgPath.getPointAtLength(dist)
  const ptNext = svgPath.getPointAtLength(Math.min(totalLen, dist + 6))
  const ptPrev = svgPath.getPointAtLength(Math.max(0, dist - 6))

  const sx = (isMobile ? 88 : bRect.width) / (vb.width || bRect.width)
  const sy = bRect.height / (vb.height || bRect.height)
  const px = pt.x * sx
  const py = pt.y * sy

  journeyDino.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0)`

  const dx = ptNext.x - ptPrev.x
  const dy = ptNext.y - ptPrev.y
  if (Math.abs(dy) > Math.abs(dx) * 1.15) {
    const facingLeft = !isMobile && p > 0.34 && p < 0.68
    journeyOrient.style.transform = facingLeft ? 'scaleX(-1) rotate(90deg)' : 'rotate(90deg)'
  } else if (dx < -0.5) {
    journeyOrient.style.transform = 'scaleX(-1)'
  } else {
    journeyOrient.style.transform = 'scaleX(1)'
  }

  journeyDino.dataset.stride = Math.floor(p * 36) % 2 === 0 ? 'a' : 'b'

  const thresholds = isMobile ? [0, 0.25, 0.56, 0.88] : desktopMilestones
  journeySteps.forEach((step, idx) => {
    step.classList.toggle('is-reached', p >= thresholds[idx])
  })
}

function updateScrollAnimations() {
  rafId = 0
  if (reducedMotion) return
  updateOpening()
  updateJourney()
}

function scheduleUpdate() {
  if (!rafId) rafId = requestAnimationFrame(updateScrollAnimations)
}

if (!reducedMotion) {
  layoutJourneyDesktopPath()
  updateScrollAnimations()
  window.addEventListener('scroll', scheduleUpdate, { passive: true })
  window.addEventListener('resize', () => {
    layoutJourneyDesktopPath()
    scheduleUpdate()
  }, { passive: true })

  if (scrollCue) {
    scrollCue.onclick = event => {
      event.preventDefault()
      const scrollable = Math.max(1, openingTrack.offsetHeight - window.innerHeight)
      window.scrollTo({ top: Math.round(scrollable * 0.46), behavior: 'smooth' })
    }
  }
}

// 3. Scroll-triggered chapter color shifts + section reveals
const chapters = [...document.querySelectorAll('.chapter')]
function syncChapterColor() {
  const probe = window.innerHeight * 0.45
  let activeTheme = 'stone'
  for (const ch of chapters) {
    const r = ch.getBoundingClientRect()
    if (r.top <= probe && r.bottom >= probe * 0.4) {
      activeTheme = ch.dataset.theme || 'stone'
    }
  }
  if (document.body.dataset.chapter !== activeTheme) {
    document.body.dataset.chapter = activeTheme
  }
}
syncChapterColor()
window.addEventListener('scroll', syncChapterColor, { passive: true })

const revealTargets = [...document.querySelectorAll('.reveal-block, #closing')]
if (!reducedMotion && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver(
    entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in')
          io.unobserve(entry.target)
        }
      }
    },
    { threshold: 0.14 }
  )
  for (const el of revealTargets) io.observe(el)
} else {
  for (const el of revealTargets) el.classList.add('is-in')
}

// 4. Copy IITM email button
const copyBtn = document.querySelector('.copy-btn')
if (copyBtn) {
  copyBtn.onclick = async () => {
    const value = copyBtn.dataset.copy
    try {
      await navigator.clipboard.writeText(value)
      copyBtn.textContent = 'Copied'
      window.setTimeout(() => { copyBtn.textContent = 'Copy' }, 1800)
    } catch {
      copyBtn.textContent = value
    }
  }
}

// 5. Direct Gmail web compose redirect with pre-filled To, Subject, and Body
const gmailForm = document.querySelector('#gmail-form')
if (gmailForm) {
  gmailForm.onsubmit = event => {
    event.preventDefault()
    const subject = gmailForm.subject.value.trim() || 'Internship opportunity'
    const body = gmailForm.body.value.trim()
    const params = new URLSearchParams({
      view: 'cm',
      fs: '1',
      to: '24f2007156@ds.study.iitm.ac.in',
      su: subject,
      body
    })
    window.open('https://mail.google.com/mail/u/0/?' + params.toString(), '_blank', 'noopener')
  }
}

// 6. Project screenshot switchers & modal viewer
const dialog = document.querySelector('dialog')
const viewer = dialog.querySelector('.viewer')
let changeScreen
dialog.querySelector('.close').onclick = () => dialog.close()
dialog.querySelector('.previous').onclick = () => changeScreen(-1)
dialog.querySelector('.next').onclick = () => changeScreen(1)
dialog.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault()
    changeScreen(event.key === 'ArrowLeft' ? -1 : 1)
  }
})
dialog.onclick = event => {
  if (event.target !== dialog) return
  const rect = dialog.getBoundingClientRect()
  if (event.clientX < rect.left || event.clientX > rect.right ||
      event.clientY < rect.top || event.clientY > rect.bottom) dialog.close()
}

for (const project of document.querySelectorAll('article.case')) {
  const title = project.querySelector('h3').textContent
  const shot = project.querySelector('.shot')
  const image = shot.querySelector('img')
  const options = [...project.querySelectorAll('.switch button')]
  let active = 0

  function select(index) {
    active = (index + options.length) % options.length
    const option = options[active]
    const { shot: name, caption } = option.dataset
    const sample = ['student', 'company', 'admin', 'analytics'].includes(name)
    const label = title + ' | ' + option.textContent
    options.forEach(item => item.setAttribute('aria-pressed', String(item === option)))
    const src = 'assets/projects/' + name + '.webp'
    if (image.getAttribute('src') !== src) {
      image.src = src
      if (!reducedMotion) {
        image.animate([{ opacity: 0.45 }, { opacity: 1 }], { duration: 200 })
      }
    }
    image.alt = caption + (sample ? ' Sample data.' : '')
    shot.setAttribute('aria-label', 'Enlarge ' + label + ' screenshot')
    if (dialog.open) {
      dialog.querySelector('strong').textContent = label
      const enlarged = viewer.querySelector('img')
      enlarged.src = image.src
      enlarged.alt = image.alt
      viewer.scrollTo(0, 0)
      dialog.querySelector('span').textContent = image.alt
    }
  }
  options.forEach((option, i) => { option.onclick = () => select(i) })
  let touchStart
  shot.addEventListener('touchstart', e => {
    touchStart = e.touches.length === 1 ? e.touches[0] : null
  }, { passive: true })
  shot.addEventListener('touchend', e => {
    if (!touchStart) return
    const end = e.changedTouches[0]
    const dx = end.clientX - touchStart.clientX
    const dy = end.clientY - touchStart.clientY
    touchStart = null
    if (Math.abs(dx) > Math.max(40, Math.abs(dy) * 1.5)) {
      if (e.cancelable) e.preventDefault()
      select(active + (dx < 0 ? 1 : -1))
    }
  }, { passive: false })
  shot.onclick = () => {
    changeScreen = step => select(active + step)
    dialog.showModal()
    select(active)
  }
}
