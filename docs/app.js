import {runDemo} from './demo.js'
import {plants, ids, defaults} from './model.js'
import {icon, $, $$, closeBtn} from './ui.js'
import {explorer, fields, valueLabel, results, ledger, advanced, tour, scene} from './explorer.js'
import {compare, exportComparison} from './compare.js'
import {methodology, impacts} from './method.js'
import {showData, dataAction, stopPlayback} from './global.js'

const states=Object.fromEntries(ids.map(key=>[key, defaults(key)]))
let id='nuclear', basis='plant', metric='lcoe'
const app=$('#app'), modal=$('#modal'), tip=$('#tip')
const page=()=>['#compare','#global'].includes(location.hash)?location.hash:'#explore'
let dark=false
try { dark=localStorage.getItem('pt-theme')==='dark' } catch {}
function theme() {
  document.documentElement.classList.toggle('dark',dark)
  $('#theme').innerHTML=icon(dark?'sun':'moon',20)
  $('#theme').setAttribute('aria-label',dark?'Switch to light mode':'Switch to dark mode')
}
function update() {
  $('#results').innerHTML=results(id,states[id],basis)
}
function render() {
  stopPlayback()
  const route=page()
  $$('nav a').forEach(el=>{
    if(el.hash===route) {
      el.setAttribute('aria-current','page')
      document.title='PowerTypes · '+el.textContent
    } else el.removeAttribute('aria-current')
  })
  if(route==='#global') return showData()
  if(route==='#compare') {
    app.innerHTML=compare(states,basis,metric)
    $('#metric').onchange=e=>{metric=e.target.value;render();$('#metric').focus({preventScroll:true})}
  } else {
    const tabScroll=$('.plant-tabs')?.scrollLeft||0
    app.innerHTML=explorer(id,states[id])
    const tabs=$('.plant-tabs')
    tabs.scrollLeft=tabScroll
    const active=$('[aria-pressed="true"]',tabs)
    if(active.offsetLeft-tabs.scrollLeft+active.offsetWidth>innerWidth || active.offsetLeft<tabs.scrollLeft) {
      tabs.scrollLeft=active.offsetLeft-tabs.offsetWidth/2+active.offsetWidth/2
    }
    update()
    showData(true)
  }
}

function openModal(content,kind='') {
  hideTip()
  modal.className=kind
  modal.innerHTML=content
  if(!modal.open) modal.showModal()
  modal.scrollTop=0
  modal.querySelector('.modal-body')?.scrollTo(0,0)
}
function showTip(el) {
  if(!el) return
  const parent=modal.open?modal:document.body
  parent.append(tip)
  tip.textContent=el.dataset.tip
  tip.hidden=false
  const rect=el.getBoundingClientRect()
  const top=rect.top-tip.offsetHeight-9
  tip.style.top=(top>6?top:rect.bottom+9)+'px'
  tip.style.left=Math.max(8,Math.min(innerWidth-tip.offsetWidth-8,rect.left+rect.width/2-tip.offsetWidth/2))+'px'
}
function hideTip() { tip.hidden=true }
document.addEventListener('pointerover',e=>{const el=e.target.closest('[data-tip]');if(el&&e.pointerType!=='touch') showTip(el)})
document.addEventListener('pointerout',e=>{if(e.target.closest('[data-tip]')) hideTip()})
document.addEventListener('focusin',e=>{if(e.target.matches(':focus-visible')) showTip(e.target.closest('[data-tip]'))})
document.addEventListener('focusout',hideTip)
document.addEventListener('scroll',hideTip,true)
document.addEventListener('keydown',e=>{if(e.key==='Escape') hideTip()})
modal.addEventListener('close',()=>{hideTip();document.body.append(tip);modal.replaceChildren()})
modal.addEventListener('click',e=>{
  if(e.target!==modal) return
  const r=modal.getBoundingClientRect()
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) modal.close()
})
modal.addEventListener('submit',e=>{
  e.preventDefault()
  for(const [key,value] of new FormData(e.target)) {
    if ((key==='grid'||key==='losses') && states[id][key]!==Number(value)) basis='grid'
    states[id][key]=Number(value)
  }
  modal.close()
  render()
})
app.addEventListener('input',e=>{
  const el=e.target
  if(!el.matches('.sliders input')) return
  const key=el.id
  states[id][key]=Number(el.value)
  el.style.setProperty('--fill',100*(el.value-el.min)/(el.max-el.min)+'%')
  $('output[for="'+key+'"]').textContent=valueLabel(key,+el.value,fields(id)[key][1])
  update()
})
document.addEventListener('click',e=>{
  hideTip()
  const help=e.target.closest('.info')
  if(help) return showTip(help)
  const el=e.target.closest('[data-act]')
  if(!el) return
  const {act,key}=el.dataset
  switch(act) {
    case 'close': modal.close();break
    case 'plant':
      id=key
      if(page()!=='#explore') location.hash='#explore'
      else {render();$('.plant-tabs [aria-pressed="true"]').focus({preventScroll:true})}
      break
    case 'reset': states[id]=defaults(id);render();break
    case 'basis':
      basis=key
      if(page()==='#compare') render()
      else update()
      break
    case 'advanced': openModal(advanced(id,states[id]));break
    case 'ledger': openModal(ledger(id,states[id]));break
    case 'impacts': openModal(impacts(id));break
    case 'tour':
      openModal(tour(id,Number(key),states[id].mw),'walkthrough')
      if($('#operate')){
        runDemo(id,$('#operate'))
        $('#operate').oninput=e=>runDemo(id,e.target)
        $('#operate').focus({preventScroll:true})
        break
      }
      $('.modal-foot .primary').focus({preventScroll:true})
      break
    case 'expand':
      openModal(`<div class="modal-head"><h2 id="modalTitle">${plants[id].title}</h2>${closeBtn}</div>${scene(id)}`,'wide')
      break
    case 'method': openModal(methodology());break
    case 'theme':
      dark=!dark
      try {localStorage.setItem('pt-theme',dark?'dark':'light')} catch {}
      theme()
      break
    case 'export': exportComparison(states,basis);break
    case 'retry': showData(page()==='#explore');break
    default: dataAction(act,key)
  }
})
window.addEventListener('hashchange',()=>{modal.close();render();window.scrollTo(0,0)})
$$('[data-icon]').forEach(el=>el.outerHTML=icon(el.dataset.icon))
theme()
render()
