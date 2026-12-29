import {icons} from './assets/icons.js'
export const $ = (selector, root = document) => root.querySelector(selector)
export const $$ = (selector, root = document) => [...root.querySelectorAll(selector)]
export const icon = (name, size = 18) => `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.9">${icons[name]}</svg>`
export const fmt = (n, digits = 0) => n.toLocaleString('en-US', {minimumFractionDigits:digits, maximumFractionDigits:digits})
export const dollars = (n, digits = 2) => '$'+fmt(n,digits)
export const compact = n => n >= 1e9 ? dollars(n/1e9)+'B' : n >= 1e6 ? dollars(n/1e6)+'M' : dollars(n,0)
export const escape = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
export const info = text => `<button class="info" data-tip="${escape(text)}" aria-label="${escape(text)}">${icon('info',15)}</button>`
export const dot = color => `<span class="dot" style="background:${color}"></span>`
export const closeBtn = `<button class="icon close" data-act="close" aria-label="Close">${icon('x',20)}</button>`
export const heading = (symbol,text,action='')=> `<div class="heading"><h2>${icon(symbol,21)}${text}</h2>${action}</div>`
export const segment = (labels,active,act) => `<div class="segment">${Object.entries(labels).map(([key,label])=>`<button data-act="${act}" data-key="${key}" aria-pressed="${key===active}">${label}</button>`).join('')}</div>`
export function download(name, rows) {
  const data=rows.map(row=>row.map(s=>'"'+String(s??'').replaceAll('"','""')+'"').join(',')).join('\r\n')
  const link = document.createElement('a')
  link.href=URL.createObjectURL(new Blob([data],{type:'text/csv;charset=utf-8'}))
  link.download=name+'.csv'
  link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),1000)
}
