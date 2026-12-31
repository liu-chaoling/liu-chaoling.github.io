const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)]
document.documentElement.classList.add('js')
const nav=$('nav'), menu=$('.menu'), links=all('nav a')
function setMenu(open){
  menu.setAttribute('aria-expanded',String(open))
  nav.classList.toggle('open',open)
}
menu.onclick=()=>setMenu(!nav.classList.contains('open'))
document.addEventListener('click',e=>{if(!e.target.closest('.menu'))setMenu(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){setMenu(false);menu.focus()}})
function scrollNav(){
  let current=links[0]
  for(const a of links) if($(a.hash).getBoundingClientRect().top<Math.min(innerHeight*.4,245)) current=a
  if(innerHeight+scrollY>=document.documentElement.scrollHeight-4) current=links.at(-1)
  for(const a of links) if(a!==current)a.removeAttribute('aria-current')
  current.setAttribute('aria-current','location')
}
window.addEventListener('scroll',scrollNav,{passive:true});window.addEventListener('resize',scrollNav)
scrollNav()
const choices=all('.choices button')
function selectCase(btn){
  choices.forEach(el=>{
    const selected=el===btn
    el.setAttribute('aria-pressed',String(selected))
    document.getElementById(el.getAttribute('aria-controls')).hidden=!selected
  })
}
function routeProject(scroll){
  const chosen=choices.find(b=>'#'+b.getAttribute('aria-controls')===location.hash)
  if(chosen) {
    selectCase(chosen)
    if(scroll) $('#projects').scrollIntoView({block:'start'})
  }
}
choices.forEach(btn=>btn.onclick=()=>{
  selectCase(btn)
  history.replaceState(null,'','#'+btn.getAttribute('aria-controls'))
})
all('.domain').forEach(link=>link.onclick=e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return
  e.preventDefault()
  history.pushState(null,'',link.hash)
  routeProject(true)
})
selectCase(choices[0])
window.addEventListener('hashchange',()=>routeProject(true))
routeProject(true)
let closeTimer
$('.copy').onclick=async()=>{
  let ok=false
  const a=$('.contact-links a')
  try{await navigator.clipboard.writeText(a.textContent);ok=true}
  catch{
    const r=document.createRange(), sel=getSelection()
    r.selectNodeContents(a);sel.removeAllRanges();sel.addRange(r)
    try{ok=document.execCommand('copy')}catch{}
    if(ok)sel.removeAllRanges()
  }
  $('#toast').textContent=ok?'邮箱已复制':'请复制选中的邮箱地址'
  clearTimeout(closeTimer);closeTimer=setTimeout(()=>$('#toast').textContent='',2500)
}
