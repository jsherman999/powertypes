import {demo} from './demo.js'
import {plants, ids, simulate} from './model.js'
import {icon, fmt, dollars, compact, info, heading, segment, dot, closeBtn} from './ui.js'

export function fields(id) {
  const p=plants[id]
  return {
    mw: ['Plant capacity','MW',10,3000,10,'Rated electrical power before battery and transmission losses.'],
    cf: ['Capacity factor','%',1, id==='solar'?40:id==='wind'?70:100,1,'Average generation as a percentage of rated capacity, including outages and resource availability.'],
    life: ['Plant lifetime','years',10,100,1,'Operating years over which the plant recovers its construction costs.'],
    rate: ['Discount rate','%',0,15,0.5,'Annual cost of capital after inflation. A higher rate raises the price of long-lived investments.'],
    hours: ['Battery duration','hours',0,12,1,'Hours of energy storage at battery power. Zero removes the battery.'],
    years: ['Construction time','years',0,15,1,'Equal spending at the midpoint of each year before generation starts.'],
    capex: ['Construction cost','$/kW',100,25000,1,'Overnight build cost before interest and optional storage.'],
    fixed: ['Fixed O&M','$/kW/yr',0,500,0.01,'Annual operations and maintenance independent of generation.'],
    variable: ['Variable O&M','$/MWh',0,50,0.01,'Non-fuel expenses for each megawatt-hour generated.'],
    fuel: [p.heat?'Fuel price':'Nuclear fuel',p.heat?'$/MMBtu':'$/MWh',0,50,0.01,p.heat?`Heat input is ${p.heat} MMBtu per MWh of electricity.`:'Cost of nuclear fuel per megawatt-hour generated.'],
    waste: ['Extra disposal reserve','$/MWh',0,30,0.05,'Additional waste handling beyond existing fuel and O&M allowances. Zero adds no extra charge.'],
    retirement: ['Decommissioning','%',0,100,1,'Share of the initial construction cost spent on retirement and cleanup at the end of life.'],
    grid: ['Transmission fee','$/MWh',0,100,0.1,'Network charge per delivered megawatt-hour, excluding retail distribution.'],
    losses: ['Transmission losses','%',0,25,0.1,'Fraction of plant output lost on the way to the delivery point.'],
    batteryPower: ['Battery power','%',5,100,1,'Battery power as a percentage of generator nameplate capacity.'],
    batteryPrice: ['Battery cost','$/kWh',10,1500,1,'Installed storage cost per kilowatt-hour of energy capacity.'],
    batteryLife: ['Battery life','years',5,30,1,'Replacement interval at constant real cost, with no salvage credit.'],
    efficiency: ['Round-trip efficiency','%',50,100,1,'Share of charging energy returned to the grid.'],
    cycles: ['Charge cycles','per year',0,365,1,'Equivalent full charges per year, limited by total generation.'],
    batteryFixed: ['Battery O&M','$/kW/yr',0,150,1,'Annual maintenance per kilowatt of battery power.']
  }
}

export function controlKeys(id) {
  return ['mw','cf',plants[id].storage?'hours':'life','rate']
}
export function valueLabel(key, val, unit) {
  const n=fmt(val,Number.isInteger(val)?0:2)
  if(unit.startsWith('$')) return '$'+n+unit.slice(1)
  return n+(unit==='%'?'':' ')+(val===1?unit.replace(/s$/,''):unit)
}
function sliders(id,s) {
  const settings=fields(id)
  return controlKeys(id).map(key=>{
    const [label,unit,min,max,step,help]=settings[key]
    return `<div class="control"><div class="control-top"><div><label for="${key}">${label}</label>${info(help)}</div>
      <output for="${key}">${valueLabel(key,s[key],unit)}</output></div>
      <input type="range" id="${key}" min="${min}" max="${max}" step="${step}" value="${s[key]}" style="--fill:${100*(s[key]-min)/(max-min)}%">
    </div>`
  }).join('')
}
export function advanced(id,s) {
  const p=plants[id]
  const groups=[
    ['Plant and financing',['mw','cf','life','rate','capex','years']],
    ['Operation and disposal',['fixed','variable',...p.fuel?['fuel']:[],'waste','retirement']],
    ['Transmission',['grid','losses']]
  ]
  if (p.storage) groups.push(['Battery storage',['hours','batteryPower','batteryPrice','batteryFixed','batteryLife','efficiency','cycles']])
  const config=fields(id)
  return `<form id="edit"><div class="modal-head"><h2 id="modalTitle">${p.name} settings</h2><button type="button" class="icon" data-act="close" aria-label="Close">${icon('x')}</button></div>
    <div class="modal-body">${groups.map(([title,keys])=>`<fieldset><legend>${title}</legend><div class="edit-grid">${keys.map(k=>{
      const [label,unit,min,max,step,help]=config[k]
      return `<div><div class="edit-label"><label for="edit-${k}">${label}</label>${info(help).replace('<button','<button type="button"')}</div>
        <div class="field"><input id="edit-${k}" name="${k}" type="number" min="${min}" max="${max}" step="${keyStep(k, step)}" value="${s[k]}" required><span>${unit}</span></div></div>`
    }).join('')}</div></fieldset>`).join('')}
    <p>Changing transmission settings switches the price view to Delivered. Inputs apply to ${p.name.toLowerCase()} only. See Methodology for sources, units and assumptions.</p></div>
    <div class="modal-foot"><button type="button" class="text" data-act="close">Cancel</button><button class="primary" type="submit">Apply changes</button></div></form>`
}

function keyStep(k,step) {
  return ['capex','fixed','variable','waste','grid','losses','fuel','batteryPrice','batteryFixed'].includes(k)?0.01:step
}

export function scene(id,step=-1) {
  const p=plants[id]
  return `<div class="scene ${step>=0?'touring':''}">
    <img src="./assets/${id}.webp" alt="Illustration of a ${p.type.toLowerCase()} beside a river" fetchpriority="high">
    ${step<0?`<div class="scene-title"><h1>${p.title}</h1><p>${p.type}</p></div>`:''}
    ${p.steps.map(([x,y,,title],i)=>`<button class="spot ${i===step?'current':''}" data-act="tour" data-key="${i}" style="left:${x}%;top:${y}%" aria-label="Explore ${title}" data-tip="${title}">${step<0?icon('plus',16):i+1}</button>`).join('')}
    ${step<0?`<div class="scene-tools">
      <button class="how" data-act="tour" data-key="0">${icon('circle-play',20)}How it works</button>
      <button class="expand" data-act="expand" aria-label="Expand illustration" data-tip="Expand illustration">${icon('maximize-2',18)}</button>
    </div>`:''}
  </div>`
}

export function tour(id,step,mw) {
  const p=plants[id]
  if(step===4) return `<div class="modal-head"><h2 id="modalTitle">Run the plant · ${p.name}</h2>${closeBtn}</div>
    <div class="modal-body">${demo(id,mw)}</div>
    <div class="modal-foot"><button class="text" data-act="tour" data-key="3">${icon('arrow-left')}Walkthrough</button><button class="primary" data-act="close">Finish ${icon('check')}</button></div>`
  const [,,,title,text]=p.steps[step]
  return `<div class="modal-head"><h2 id="modalTitle">How it works · ${p.name}</h2>${closeBtn}</div>
    <div class="modal-body tour">${scene(id,step)}
    <div class="flow">${p.steps.map(([,,,label],i)=>`<button aria-label="${label}" data-act="tour" data-key="${i}" class="${i===step?'active':''}">${icon(p.steps[i][2],24)}</button>`).join('<span></span>')}</div>
    <div class="step-copy"><h3>${step+1}. ${title}</h3><p>${text}</p></div></div>
    <div class="modal-foot"><button class="text" data-act="tour" data-key="${step-1}" ${step===0?'disabled':''}>${icon('arrow-left')}Back</button>
    ${step<3?'<button class="text accent" data-act="tour" data-key="4">Run the plant</button>':'<span>4 / 4</span>'}<button class="primary" data-act="tour" data-key="${step+1}">${step===3?'Run the plant':'Next step'}${icon(step===3?'play':'arrow-right',16)}</button></div>`
}

export function explorer(id,s) {
  return `<div class="plant-tabs" role="group" aria-label="Select plant type">
    ${ids.map(key=>`<button data-act="plant" data-key="${key}" style="--color:${plants[key].color}" aria-pressed="${id===key}">${icon(plants[key].icon,22)}${plants[key].name}</button>`).join('')}
  </div>
  <div class="overview">
    ${scene(id)}
    <section class="card controls">
      ${heading('sliders-horizontal','Plant controls',`<button class="text reset" data-act="reset">${icon('rotate-ccw',15)}Reset</button>`)}
      <div class="sliders">${sliders(id,s)}</div>
      <button class="advanced" data-act="advanced">Advanced settings ${icon('chevron-right',17)}</button>
    </section>
  </div>
  <div id="results"></div>
  <section id="preview" class="card panel"></section>`
}

function metric(symbol,color,label,value,unit,caption,help) {
  return `<section class="card metric" style="--color:${color}">
    <div class="metric-label"><span>${icon(symbol,19)}</span>${label}${info(help)}</div>
    <div class="value">${value} <small>${unit}</small></div><p>${caption}</p>
  </section>`
}
const palette = {
  construction: ['Construction','#087f73'], storage:['Battery capital','#8662d5'],
  maintenance:['Operations & maintenance','#548ef1'],fuel:['Fuel','#f3ac3a'],
  waste:['Disposal reserve','#e67f6d'],retirement:['Decommissioning','#a78bdc'],grid:['Transmission','#45bed0']
}
function breakdown(r,basis) {
  const grid=basis==='grid'
  const energy=grid?r.delivered:r.sent
  const total=grid?r.fullGrid:r.lcoe
  let offset=0
  const list=Object.entries(r.parts).filter(([k,v])=>v>0 && (grid||k!=='grid')).map(([k,v])=>{
    const [label,color]=palette[k]
    const value=v/energy
    const pct=value/total*100
    const start=offset
    offset+=pct
    return {label,color,value,pct,start}
  })
  return `<div class="break-body"><div class="donut">
    <svg viewBox="0 0 120 120" role="img" aria-label="Shares of levelized cost">${list.map(item=>`<circle cx="60" cy="60" r="51" fill="none" stroke="${item.color}" pathLength="100" stroke-width="14" stroke-dasharray="${Math.max(item.pct*0.6,item.pct-.35)} 100" stroke-dashoffset="${-item.start}" transform="rotate(-90 60 60)"><title>${item.label} · ${fmt(item.pct,1)}%</title></circle>`).join('')}</svg>
    <div><b>${dollars(total)}</b><span>per MWh</span></div></div>
    <div class="legend">${list.map(({label,color,value,pct})=>`<div>${dot(color)}<span>${label}</span><b>${dollars(value)}</b><small>${fmt(pct,1)}%</small></div>`).join('')}</div></div>`
}
export function ledger(id,s) {
  const r=simulate(id,s)
  const group=(name,rows)=>`<h3>${name}</h3><dl>${rows.map(([label,value])=>`<div><dt>${label}</dt><dd>${value}</dd></div>`).join('')}</dl>`
  return `<div class="modal-head"><h2 id="modalTitle">${plants[id].name} cost details</h2>${closeBtn}</div>
  <div class="modal-body ledger">
    ${group('Construction and retirement',[
      ['Plant construction',compact(r.overnight)],['Construction financing',compact(r.opening-r.overnight)],
      ...r.batteryMW?[['Initial battery',compact(r.storageBuild)],['Replacement batteries, present value',compact(r.storagePV-r.storageBuild)]]:[],
      ['Decommissioning at end of life',compact(r.retirement)],['Annual capital recovery and retirement',compact(r.annualFull-r.annualRun)]
    ])}
    ${group('Annual operation',[
      ['Fixed operations and maintenance',compact(s.mw*1000*s.fixed)],['Variable operations and maintenance',compact(s.variable*r.generated)],
      ...r.batteryMW?[['Battery maintenance',compact(r.batteryMW*1000*s.batteryFixed)]]:[],
      ['Fuel',compact(r.parts.fuel)],['Extra disposal reserve',compact(r.parts.waste)],['Annual running cost',compact(r.annualRun)]
    ])}
    ${group('Output and delivery',[
      ['Annual generation',fmt(r.generated)+' MWh'],...r.batteryMW?[['Battery charging',fmt(r.charge)+' MWh'],['Battery discharged',fmt(r.discharged)+' MWh']]:[],
      ['Sent to grid',fmt(r.sent)+' MWh'],['Transmission losses',fmt(r.sent-r.delivered)+' MWh'],['Delivered',fmt(r.delivered)+' MWh'],
      ['Annual transmission charge',compact(r.parts.grid)],['Annualized total with transmission',compact(r.annualFull+r.parts.grid)]
    ])}
    <table><thead><tr><th>Cost per MWh</th><th>At plant</th><th>Delivered</th></tr></thead><tbody><tr><th>With build</th><td>${dollars(r.lcoe)}</td><td>${dollars(r.fullGrid)}</td></tr><tr><th>Production only</th><td>${dollars(r.operating)}</td><td>${dollars(r.runGrid)}</td></tr></tbody></table>
    <p>In cents per kWh, the delivered price is <strong>${fmt(r.fullGrid/10,2)}¢</strong> including construction and <strong>${fmt(r.runGrid/10,2)}¢</strong> for production and transmission alone.</p>
    <p>Delivered prices account for ${s.losses}% line losses plus ${dollars(s.grid)}/MWh. Customize these assumptions under Advanced settings.</p>
  </div>`
}
export function results(id,s,basis) {
  const p=plants[id], r=simulate(id,s), grid=basis==='grid'
  const energy=grid?r.delivered:r.sent
  const unit=energy>=1e6?'TWh':'GWh'
  const gwh=energy/(unit==='TWh'?1e6:1e3)
  const lcoe=grid?r.fullGrid:r.lcoe
  const run=grid?r.runGrid:r.operating
  return `<div class="metrics">
    ${metric('zap','#057f75',grid?'Delivered output':'Average output',fmt(energy/8760,energy<876000?1:0),'MW',fmt(gwh,2)+' '+unit+' per year',grid?'Average power after storage and transmission losses.':'Annual plant output after storage losses, averaged over 8,760 hours.')}
    ${metric('hard-hat','#397ae0','Construction cost',compact(r.construction),'',dollars(r.construction/(s.mw*1000),0)+' per kW','Initial construction and any battery before financing. Replacement costs enter the levelized price separately.')}
    ${metric('chart-no-axes-column','#8056cc','Levelized cost',dollars(lcoe),'/ MWh',grid?'Build and grid included':'Including construction','All annualized investment, maintenance, fuel, disposal and retirement per MWh. Delivered mode adds grid costs and losses.')}
    ${metric('coins','#d68b1b','Production cost',dollars(run),'/ MWh',grid?'Grid included, no build':'Excluding construction','Annual operations, maintenance, fuel and extra waste reserves per MWh. Excludes build, replacement and retirement capital. Delivered mode adds grid costs and losses.')}
  </div>
  <div class="lower">
    <section class="card panel breakdown">
      ${heading('chart-pie','Cost breakdown', segment({plant:'At plant',grid:'Delivered'},basis,'basis'))}
      ${breakdown(r,basis)}
      <div class="panel-foot"><span>${grid?`${dollars(s.grid)}/MWh fee · ${s.losses}% line losses`:compact(r.annualRun)+' annual running cost'}</span>
        <button class="text accent" data-act="ledger">Cost details ${icon('arrow-right',16)}</button></div>
    </section>
    <section class="card panel environment">
      ${heading('leaf','Environmental impact',info('Life-cycle greenhouse gas benchmarks from IPCC AR5. Storage adds a manufacturing estimate and conversion losses. Values are per kWh at the plant.'))}
      <div class="carbon"><b>${fmt(r.intensity,p.storage?1:0)}</b> g CO₂e/kWh <span>${fmt(r.tonnes)} t CO₂e/yr</span></div>
      <div class="scale"><i style="left:${Math.min(100,r.intensity/10)}%"></i></div>
      <div class="ticks"><span>0</span><span>500</span><span>1,000 g</span></div>
      <p>${p.impact}</p>
      <div class="panel-foot"><button data-act="impacts" class="text accent">Benefits and trade-offs ${icon('arrow-right',16)}</button></div>
    </section>
  </div>
  ${p.storage?`<section class="card panel battery">${heading('battery-charging','Battery storage','<button class="text accent" data-act="advanced">Edit storage</button>')}
  ${s.hours?`<div class="battery-grid"><div>Power<b>${fmt(r.batteryMW,1)} MW</b></div><div>Energy capacity<b>${fmt(r.batteryMWh,1)} MWh</b></div><div>Charged annually<b>${fmt(r.charge)} MWh</b></div><div>Returned annually<b>${fmt(r.discharged)} MWh</b></div></div>
  <p>${fmt(r.charge-r.discharged)} MWh lost per year at ${s.efficiency}% round-trip efficiency. ${r.packs-1} replacement${r.packs===2?'':'s'} over ${s.life} years. Storage shifts generation and cannot guarantee uninterrupted power.</p>`:'<p>No battery in this scenario. Increase battery duration to add storage.</p>'}
  </section>`:''}`
}
