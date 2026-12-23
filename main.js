document.body.classList.add('js')

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches

// 1. Opening scroll choreography:
//    - 0.00 -> 0.06: "Hi, I am Sayam." alone
//    - 0.06 -> 0.38: B&W sketched dino runs fast from left to center; role line appears
//    - 0.38 -> 0.56: Dino stops at center watching user (and blinks)
//    - 0.56 -> 0.94: Dino continues running off right; text glides upward, shrinks, and vanishes
const openingTrack = document.querySelector('#opening')
const openingCopy = document.querySelector('#opening-copy')
const heroRole = document.querySelector('#hero-role')
const dino = document.querySelector('#dino-runner')
const roadStage = document.querySelector('.road-stage')

let rafId = 0

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v))
}

function updateOpening() {
  rafId = 0
  if (reducedMotion) return

  const rect = openingTrack.getBoundingClientRect()
  const scrollable = Math.max(1, openingTrack.offsetHeight - window.innerHeight)
  const p = clamp(-rect.top / scrollable, 0, 1)

  const stageW = roadStage.clientWidth || window.innerWidth
  const dinoW = dino.offsetWidth || 98
  const centerPos = (stageW - dinoW) * 0.5

  // Road + Dino animation
  if (p < 0.05) {
    dino.style.opacity = '0'
    dino.dataset.pose = 'hidden'
    dino.dataset.stride = 'stand'
  } else if (p < 0.38) {
    const runT = (p - 0.05) / 0.33
    const x = -dinoW + runT * (centerPos + dinoW)
    dino.style.opacity = String(clamp(runT * 4, 0, 1))
    dino.style.transform = `translate3d(${x.toFixed(1)}px, 0, 0)`
    dino.dataset.pose = 'running'
    dino.dataset.stride = Math.floor(p * 110) % 2 === 0 ? 'a' : 'b'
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
    dino.dataset.stride = Math.floor(p * 120) % 2 === 0 ? 'a' : 'b'
  }

  // Subtitle reveal once dino starts crossing toward center
  heroRole.classList.toggle('is-visible', p >= 0.24)

  // Center text rises, scales down, and fades out after watching pause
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

function scheduleOpening() {
  if (!rafId) rafId = requestAnimationFrame(updateOpening)
}

if (!reducedMotion) {
  updateOpening()
  window.addEventListener('scroll', scheduleOpening, { passive: true })
  window.addEventListener('resize', scheduleOpening, { passive: true })
}

// 2. Scroll-triggered chapter color shifts + section reveals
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

// 3. Copy IITM email button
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

// 4. Direct Gmail web compose redirect with pre-filled To, Subject, and Body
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

// 5. Project screenshot switchers & modal viewer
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

for (const project of document.querySelectorAll('article')) {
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
