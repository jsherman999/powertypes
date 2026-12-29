import {icon, fmt} from './ui.js'

// Instantaneous examples are independent of the annual financial model.
const setups={
  nuclear:['Reactor heat','%',100,80,'radiation','Fission','Steam turbine','Generator','Heat makes steam in a separate loop. The turbine turns the generator.'],
  coal:['Boiler heat','%',100,65,'flame','Combustion','Steam turbine','Generator','More heat raises steam flow and the mechanical power available to the generator.'],
  gas:['Fuel input','%',100,75,'fuel','Natural gas','Gas turbine','Generator','A second turbine uses steam from recovered exhaust heat. Both contribute to the total.'],
  hydro:['Water flow','%',100,65,'droplets','Reservoir','Water turbine','Generator','At a fixed water height, doubling flow roughly doubles power. Spilled water bypasses the turbine.'],
  geo:['Heat transfer','%',100,80,'thermometer-sun','Hot fluid','Vapor turbine','Generator','The geothermal fluid heats a separate working fluid, which expands through the turbine.'],
  solar:['Sunlight','W/m²',1000,750,'sun','Sunlight','PV cells','Inverter','The cells turn light into direct current. An inverter makes grid-compatible alternating current.'],
  wind:['Wind speed','m/s',30,10,'wind','Moving air','Rotor','Generator','Wind carries more energy as speed rises. Above rated speed, blade pitch limits power.']
}

export function fraction(id,input){
  if(id==='wind'){
    if(input<=3 || input>=25) return 0
    return Math.min(1,(input**3-3**3)/(12**3-3**3))
  }
  return input/setups[id][2]
}

export function demo(id,mw) {
  const [label,unit,max,val,symbol,source,middle,end,copy]=setups[id]
  const stage=(svg,title)=>`<div class="stage">${svg}<b>${title}</b></div>`
  const rotor=`<svg viewBox="0 0 48 48" width="37" height="37" class="rotor" aria-hidden="true">
    <circle cx="24" cy="24" r="22" fill="none" stroke="currentColor" stroke-width="1.2"/>
    ${Array.from({length:id==='wind'?3:8},(_,i)=>`<path transform="rotate(${i*(id==='wind'?120:45)} 24 24)" fill="currentColor" d="M22 24 Q16 12 25 4 L26 23Z"/>`).join('')}
    <circle cx="24" cy="24" r="4" stroke="white" fill="currentColor"/></svg>`
  return `<div class="demo" data-unit="${unit}" data-mw="${mw}">
    <div class="demo-flow">${stage(icon(symbol,32),source)}<i></i>${stage(id==='solar'?icon('solar-panel',32):rotor,middle)}<i></i>${stage(icon('activity',32),end)}<i></i>${stage(icon('utility-pole',32),'Grid')}</div>
    <div class="demo-power"><span>Instant output</span><strong id="instant"></strong></div>
    <div class="control-top"><label for="operate">${label}</label><output for="operate"></output></div>
    <input type="range" id="operate" min="0" max="${max}" step="${id==='solar'?10:1}" value="${val}">
    <p>${copy}</p><p>${id==='wind'?'Illustrative curve with 3 m/s cut-in, 12 m/s rated and 25 m/s shutdown.':'Illustrative steady state at fixed efficiency.'} Before storage and line losses. This control leaves annual costs unchanged.</p>
  </div>`
}

export function runDemo(id,el){
  const parent=el.closest('.demo')
  const val=+el.value
  const load=fraction(id,val)
  parent.style.setProperty('--duration',(1.8-1.45*load)+'s')
  parent.classList.toggle('off',load===0)
  el.style.setProperty('--fill',100*val/el.max+'%')
  parent.querySelector('output').textContent=val+(parent.dataset.unit==='%'?'':' ')+parent.dataset.unit
  parent.querySelector('#instant').textContent=fmt(load*Number(parent.dataset.mw),1)+' MW'
}
