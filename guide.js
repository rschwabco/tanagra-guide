const menu = document.querySelector('#menu')
const nav = document.querySelector('nav')
const links = [...nav.querySelectorAll('a')]
const sections = links.map(a => document.querySelector(a.hash))
function showMenu(open) {
  menu.setAttribute('aria-expanded', String(open))
  nav.classList.toggle('open', open)
}
menu.onclick = () => showMenu(!nav.classList.contains('open'))
nav.onclick = e => { if (e.target.closest('a')) showMenu(false) }

let current
function update() {
  const atBottom = window.innerHeight + scrollY >= document.documentElement.scrollHeight - 3
  const index = atBottom ? sections.length - 1 : Math.max(0, sections.findLastIndex(el => el.getBoundingClientRect().top < 136))
  if (links[index] === current) return
  current?.removeAttribute('aria-current')
  current = links[index]
  current.setAttribute('aria-current', 'location')
  const y = current.offsetTop - nav.scrollTop
  if (y < 0 || y > nav.clientHeight - 42) nav.scrollTop = current.offsetTop - nav.clientHeight / 2
}
document.addEventListener('scroll', update, {passive:true})
window.addEventListener('resize', update)
window.addEventListener('load', update)
update()

const dialog = document.querySelector('dialog')
const query = dialog.querySelector('input')
const results = dialog.querySelector('#results')
const pages = sections.map((heading, i) => {
  const title = i ? heading.textContent : 'Overview'
  const parts = []
  if (!i) parts.push(heading.textContent)
  for (let el=heading.nextElementSibling; el && !/^H[23]$/.test(el.tagName); el=el.nextElementSibling) parts.push(el.textContent)
  const text = parts.join(' ').replace(/\s+/g, ' ').trim()
  return {title, text, key: (title+' '+links[i].textContent+' '+text).toLowerCase(), url: links[i].hash}
})
function search() {
  const terms = query.value.trim().toLowerCase().split(/\s+/)
  const matches = pages.filter(p => terms.every(t => p.key.includes(t)))
  matches.sort((a,b) => Number(b.title.toLowerCase().includes(terms[0])) - Number(a.title.toLowerCase().includes(terms[0])))
  results.replaceChildren()
  for (const {title,text,url} of matches) {
    const link = document.createElement('a')
    link.href = url
    link.textContent = title
    const preview = document.createElement('span')
    const i = Math.max(0, text.toLowerCase().indexOf(terms[0])-48)
    preview.textContent = (i ? '…' : '') + text.slice(i,i+134) + (text.length>i+134 ? '…' : '')
    link.append(preview)
    link.onclick = () => dialog.close()
    results.append(link)
  }
  if (!matches.length) {
    const empty = document.createElement('p')
    empty.textContent = 'No matching sections. Try “baseline”, “agent” or “voice”.'
    results.append(empty)
  }
  results.scrollTop = 0
}
function start() {
  showMenu(false)
  query.value = ''
  search()
  dialog.showModal()
  query.focus()
}
document.querySelector('#find').onclick = start
query.oninput = search
query.onkeydown = e => {
  if (e.key === 'Enter') { e.preventDefault(); results.querySelector('a')?.click() }
  if (e.key === 'ArrowDown') { e.preventDefault(); results.querySelector('a')?.focus() }
}
results.onkeydown = e => {
  if (e.key === 'ArrowDown') { e.preventDefault(); e.target.nextElementSibling?.focus() }
  if (e.key === 'ArrowUp') { e.preventDefault(); (e.target.previousElementSibling || query).focus() }
}
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') showMenu(false)
  if (!dialog.open && (e.key === '/' || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k'))) {
    e.preventDefault()
    start()
  }
})
