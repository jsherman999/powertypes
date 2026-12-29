import {$, $$, icon, heading, fmt, segment, download, escape} from './ui.js'

let dataset, loading, interval
let mode='monthly', place='World', index=-1, unit='share', chosen=0
const colors=['#596c81','#ef8e45','#428be3','#9361ce','#efb023','#1ca59e','#81ad47','#b3866c','#9c92b2']
const monthNames='Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')
const dateText=key=>key.length===4?key:monthNames[Number(key.slice(5))-1]+' '+key.slice(0,4)
const rows=()=>dataset[mode].series[place]
const reading=(row,i)=> row[i+2]==null?null:row[i+2]*(unit==='share'?100/row[1]:1)
const label=(value,share)=>value==null?'—':value>0&&value<.05?(share?'<0.1%':fmt(value,3)+' TWh'):fmt(value,1)+(share?'%':' TWh')
const sourceLink=()=>`<a href="https://ember-energy.org/data/${mode}-electricity-data/" target="_blank" rel="noopener">Ember · ${mode} electricity data ${icon('external-link',13)}</a>`

async function load() {
  loading ??= fetch('./generation.json').then(res=>{
    if(!res.ok) throw new Error(res.status)
    return res.json()
  })
  dataset=await loading
}
export async function showData(preview=false) {
  const target=preview?$('#preview'):$('#app')
  target.innerHTML='<p class="loading">Loading generation data…</p>'
  try { await load() }
  catch {
    loading=null
    if(target.isConnected && (preview||location.hash==='#global')) target.innerHTML='<p class="loading">Generation data could not load. <button class="text accent" data-act="retry">Try again</button></p>'
    return
  }
  if (!target.isConnected || (!preview && location.hash!=='#global')) return
  if(preview) {
    const row=dataset.monthly.series.World.at(-1)
    const top=dataset.sources.map((name,i)=>({name,color:colors[i],share:row[2+i]/row[1]*100})).sort((a,b)=>b.share-a.share)
    target.innerHTML=heading('globe','Global generation mix',`<a class="text accent" href="#global">Explore data ${icon('arrow-right',16)}</a>`)+
      `<p>${dateText(row[0])} · ${fmt(row[1])} TWh generated worldwide · Ember</p>
      <div class="stack">${top.map(({name,color,share})=>`<div style="background:${color};width:${share}%" title="${name} ${fmt(share,1)}%"></div>`).join('')}</div>
      <div class="stack-labels">${top.map(({name,color,share})=>`<span><i class="dot" style="background:${color}"></i>${name} <b>${fmt(share,1)}%</b></span>`).join('')}</div>`
  } else renderGlobal()
}
function locationOptions() {
  const {regions,series}=dataset[mode]
  const options=names=>names.filter(n=>n!=='World').sort((a,b)=>a.localeCompare(b)).map(n=>`<option ${place===n?'selected':''}>${escape(n)}</option>`).join('')
  return `<option>World</option><optgroup label="Regions and groups">${options(regions)}</optgroup><optgroup label="Countries and economies">${options(Object.keys(series).filter(name=>!regions.includes(name)))}</optgroup>`
}
function renderGlobal() {
  stopPlayback()
  if (!dataset[mode].series[place]) place='World'
  if(index<0||index>=rows().length) index=rows().length-1
  $('#app').innerHTML=`<div class="page-title"><div><h1>Global electricity mix</h1>
    <p>Explore recorded generation across ${Object.keys(dataset[mode].series).length} countries, economies and regions.</p></div>
    <button class="outline" data-act="exportData">${icon('download',16)}Export CSV</button></div>
    <section class="card panel monitor">
      <div class="heading">
        <select aria-label="Country or region" id="place">${locationOptions()}</select>
        ${segment({monthly:'Monthly',yearly:'Annual'},mode,'frequency')}
      </div>
      <div class="monitor-head"><div><h2 id="total"></h2><p id="period"></p></div>
        ${segment({share:'Share',amount:'TWh'},unit,'unit')}</div>
      <div id="ranks">${dataset.sources.map((src,i)=>`<button class="rank" style="--color:${colors[i]}" data-act="trend" data-key="${i}">
        <span>${src}</span><div class="track"><div></div></div><b></b></button>`).join('')}</div>
      <div class="playback">
        <button class="primary" id="play" aria-label="Play history" data-act="play">${icon('play')}</button>
        <div><input id="timeline" type="range" aria-label="Generation period" min="0" max="${rows().length-1}" value="${index}"><div class="ticks"><span>${dateText(rows()[0][0])}</span><span>${dateText(rows().at(-1)[0])}</span></div></div>
        <button class="text accent" data-act="latest">Latest</button>
      </div>
      <p class="muted">${sourceLink()} · Snapshot ${dataset.asOf}. Coverage varies. A dash means the source was unreported. ${mode==='monthly'?'Annual records cover more countries.':''}</p>
    </section>
    <section class="card panel history">
      <div class="heading"><h2>${icon('chart-line',20)}Generation history</h2>
        <select id="trend" aria-label="Trend source">${dataset.sources.map((n,i)=>`<option value="${i}" ${i===chosen?'selected':''}>${n}</option>`).join('')}</select></div>
      <div class="chart" id="trend-chart"></div>
      <p>Choose a bar above to trace that source. Select a point in the chart to change the period.</p>
    </section>`
  $('#place').onchange=e=>{place=e.target.value;index=-1;renderGlobal()}
  $('#timeline').oninput=e=>{stopPlayback();index=Number(e.target.value);updateData()}
  $('#trend').onchange=e=>selectSource(Number(e.target.value))
  $('#trend-chart').onclick=e=>{
    const rect=$('#trend-chart').getBoundingClientRect()
    const ratio=(e.clientX-rect.left-50)/(rect.width-50)
    stopPlayback()
    index=Math.round(Math.min(1,Math.max(0,ratio))*(rows().length-1))
    updateData()
  }
  drawHistory()
  updateData()
}

function drawHistory() {
  const data=rows().map(row=>reading(row,chosen))
  const max=Math.max(...data.map(v=>v??0)) || 1
  let path='',gap=true
  data.forEach((v,i)=>{
    if(v==null) { gap=true; return }
    const x=i*900/(data.length-1||1)
    path+=`${gap?'M':'L'}${x},${190-180*v/max} `
    gap=false
  })
  const chart=$('#trend-chart')
  chart.style.setProperty('--color',colors[chosen])
  chart.dataset.max=max
  chart.innerHTML=`<div class="chart-area">${[0,.25,.5,.75,1].map(f=>`<div class="gridline" style="bottom:${f*100}%"><span>${fmt(f*max,max<10?2:1)}${unit==='share'?'%':''}</span></div>`).join('')}
    <svg viewBox="0 0 900 200" preserveAspectRatio="none" role="img" aria-label="${dataset.sources[chosen]} generation in ${unit==='share'?'percent':'TWh'}"><path d="${path}" fill="none" stroke="currentColor" stroke-width="2.5" vector-effect="non-scaling-stroke" stroke-linejoin="round"></path></svg>
    <div class="cursor"></div><div class="reading-dot"></div></div>
    <div class="ticks"><span>${dateText(rows()[0][0])}</span><b id="trend-value"></b><span>${dateText(rows().at(-1)[0])}</span></div>`
}
function updateData() {
  const row=rows()[index]
  const share=unit==='share'
  const list=dataset.sources.map((_,i)=>reading(row,i))
  const max=Math.max(...list,0.001)
  const order=list.map((v,i)=>i).sort((a,b)=>(list[b]??-1)-(list[a]??-1))
  $('#total').textContent=fmt(row[1],row[1]<10?3:1)+' TWh'
  $('#period').textContent=place+' · '+dateText(row[0])
  $$('.rank').forEach((el,i)=>{
    el.style.setProperty('--rank',order.indexOf(i))
    el.setAttribute('aria-pressed',i===chosen)
    $('.track div',el).style.width=(list[i]||0)/max*100+'%'
    $('b',el).textContent=label(list[i],share)
  })
  const fraction=index/(rows().length-1||1)*100+'%'
  $('#timeline').value=index
  $('#timeline').style.setProperty('--fill',fraction)
  $('#timeline').setAttribute('aria-valuetext',dateText(row[0]))
  $('#trend-value').textContent=dateText(row[0])+' · '+label(list[chosen],share)
  $('.cursor').style.left=$('.reading-dot').style.left=fraction
  $('.reading-dot').hidden=list[chosen]==null
  $('.reading-dot').style.bottom=list[chosen]/Number($('#trend-chart').dataset.max)*100+'%'
}
function selectSource(i) {
  chosen=i
  $('#trend').value=i
  drawHistory()
  updateData()
}
export function stopPlayback() {
  clearInterval(interval)
  interval=null
  if($('#play')){
    $('#play').innerHTML=icon('play')
    $('#play').setAttribute('aria-label','Play history')
  }
}
export function dataAction(act,key) {
  if(act==='frequency') {
    const lastPlace=place
    mode=key
    index=-1
    renderGlobal()
    if(lastPlace!==place) {
      const note=document.createElement('p')
      note.className='coverage'
      note.textContent=lastPlace+' has no monthly records. Showing World instead.'
      $('.monitor .heading').after(note)
    }
  }
  if(act==='unit') {unit=key;renderGlobal()}
  if(act==='trend') {
    selectSource(+key)
    $('.history').scrollIntoView({block:'nearest'})
  }
  if(act==='latest') {stopPlayback();index=rows().length-1;updateData()}
  if(act==='play') {
    if(interval) return stopPlayback()
    if(index===rows().length-1) index=0
    updateData()
    $('#play').innerHTML=icon('pause')
    $('#play').setAttribute('aria-label','Pause history')
    interval=setInterval(()=>{
      if(index<rows().length-1) index++
      updateData()
      if(index===rows().length-1) stopPlayback()
    },850)
  }
  if(act==='exportData') download(place+'-'+mode,[
    ['Period','Total TWh',...dataset.sources.map(src=>src+' TWh')], ...rows()
  ])
}
