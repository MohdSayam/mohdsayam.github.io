const root = document.documentElement
const theme = document.querySelector('.theme')
const preference = matchMedia('(prefers-color-scheme: dark)')
function updateTheme() {
  const dark = root.dataset.theme ? root.dataset.theme === 'dark' : preference.matches
  theme.classList.toggle('dark', dark)
  theme.setAttribute('aria-label', dark ? 'Use light mode' : 'Use dark mode')
}
updateTheme()
preference.addEventListener('change', updateTheme)
theme.onclick = () => {
  root.dataset.theme = theme.classList.contains('dark') ? 'light' : 'dark'
  try { localStorage.setItem('sayam-theme', root.dataset.theme) } catch {}
  updateTheme()
}

const menu = document.querySelector('#menu')
const toggle = document.querySelector('.nav-toggle')
function setMenu(open) {
  menu.classList.toggle('open', open)
  toggle.setAttribute('aria-expanded', String(open))
}
toggle.onclick = () => {
  const opening = !menu.classList.contains('open')
  setMenu(opening)
  if (opening) menu.querySelector('a').focus({ preventScroll: true })
}
document.addEventListener('click', event => {
  if (!toggle.contains(event.target)) setMenu(false)
})
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.classList.contains('open')) {
    setMenu(false)
    toggle.focus()
  }
})
document.addEventListener('focusin', event => {
  if (!toggle.contains(event.target) && !menu.contains(event.target)) setMenu(false)
})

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
    const label = title + ' · ' + option.textContent
    options.forEach(item => item.setAttribute('aria-pressed', String(item === option)))
    const src = 'assets/projects/' + name + '.webp'
    if (image.getAttribute('src') !== src) {
      image.src = src
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
        image.animate([{ opacity: .45 }, { opacity: 1 }], { duration: 230 })
      }
    }
    image.alt = caption + (sample ? ' Sample data.' : '')
    shot.setAttribute('aria-label', 'Enlarge ' + label)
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
