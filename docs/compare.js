import {simulate, ids, plants} from './model.js'
import {icon,fmt,compact,dollars,segment,heading,download} from './ui.js'

const options={lcoe:'Levelized cost',operating:'Production cost',construction:'Construction cost',intensity:'Life-cycle emissions',average:'Average output',capex:'Build cost per kW'}
const values = (states,basis) => ids.map(id=>{
  const s=states[id],r=simulate(id,s)
  const label=plants[id].name+(plants[id].storage && s.hours ? ' + '+s.hours+'h':'')
  return {id,label, ...r,capex:r.construction/(s.mw*1000),
    ...(basis==='grid'?{average:r.delivered/8760,lcoe:r.fullGrid,operating:r.runGrid}:{})}
})
export function compare(states,basis,metric) {
  const data=values(states,basis).sort((a,b)=>(metric==='average'?-1:1)*(a[metric]-b[metric]))
  const max=data.at(metric==='average'?0:-1)[metric]
  const display={lcoe:v=>dollars(v)+'/MWh',operating:v=>dollars(v)+'/MWh',construction:compact,intensity:v=>fmt(v,1)+' g/kWh',average:v=>fmt(v,1)+' MW',capex:v=>dollars(v,0)+'/kW'}
  return `<div class="page-title"><div><h1>Compare plants</h1><p>Each plant uses its own settings from the explorer.</p></div>
    <button class="outline" data-act="export">${icon('download',16)}Export CSV</button></div>
    <section class="panel card compare">
      <div class="heading"><select id="metric" aria-label="Comparison metric">${Object.entries(options).map(([key,name])=>`<option value="${key}" ${key===metric?'selected':''}>${name}</option>`).join('')}</select>
      ${segment({plant:'At plant',grid:'Delivered'},basis,'basis')}</div>
      <div class="compare-bars">${data.map(({id,label,[metric]:v})=>`<button class="compare-bar" style="--color:${plants[id].color}" data-act="plant" data-key="${id}">
        <span>${icon(plants[id].icon,20)}${label}</span><div class="track"><div style="width:${max>0?v/max*100:0}%"></div></div>
        <b>${display[metric](v)}</b>${icon('chevron-right',16)}</button>`).join('')}</div>
      <p>Choose a plant to change its settings. Delivered mode includes grid losses and fees in power prices and adjusts output for losses. Build cost and carbon intensity stay at the plant.</p>
    </section>
    <section class="panel card compare-table">${heading('layers','Scenario details')}
      <div class="table-scroll"><table><thead><tr><th>Plant</th><th>Capacity</th><th>Factor</th><th>Lifetime</th><th>Build</th><th>With build</th><th>Production</th><th>CO₂e</th></tr></thead>
      <tbody>${data.map(r=>`<tr><th>${r.label}</th><td>${fmt(states[r.id].mw)} MW</td><td>${states[r.id].cf}%</td><td>${states[r.id].life} yr</td><td>${compact(r.construction)}</td><td>${dollars(r.lcoe)}</td><td>${dollars(r.operating)}</td><td>${fmt(r.intensity,1)} g</td></tr>`).join('')}</tbody></table></div>
      <p>Electricity costs in 2023 US dollars per MWh. Life-cycle CO₂e in grams per kWh. Storage durations refer to rated battery power. Equal energy costs do not imply equal reliability or delivery at the same time of day.</p>
    </section>`
}
export function exportComparison(states,basis) {
  const keys=Object.keys(states.nuclear)
  download('powertypes-'+basis,[
    ['Plant','Basis','Levelized USD/MWh','Production USD/MWh','Initial build USD','Annual running USD','Average MW','Plant gCO2e/kWh','Fuel unit',...keys],
    ...values(states,basis).map(r=>[r.label,basis,r.lcoe,r.operating,r.construction,r.annualRun,r.average,r.intensity,plants[r.id].heat?'USD/MMBtu':'USD/MWh',...keys.map(k=>states[r.id][k])])
  ])
}
