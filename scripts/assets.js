import {copyFileSync, readFileSync, writeFileSync} from 'node:fs'

const dest = 'docs/assets/'
const names = `atom flame mountain sun wind waves pickaxe chart-no-axes-column
chart-column globe book-open moon sliders-horizontal rotate-ccw chevron-right
circle-play play pause maximize-2 info x check plus zap coins leaf cloud
chart-pie chart-line arrow-up-right arrow-right arrow-left download
battery-charging droplets radiation fuel recycle hard-hat thermometer-sun
fan utility-pole external-link activity layers solar-panel`.split(/\s+/)
const icons = {}
for (const name of names) {
  const svg = readFileSync('node_modules/lucide-static/icons/'+name+'.svg','utf8')
  icons[name] = svg.split(/<svg[^>]*>/)[1].split('</svg>')[0].trim()
}
writeFileSync(dest+'icons.js','export const icons = '+JSON.stringify(icons,null,2)+'\n')
copyFileSync('node_modules/lucide-static/LICENSE',dest+'lucide-LICENSE.txt')
for(const font of ['inter','manrope']) {
  const folder='node_modules/@fontsource-variable/'+font+'/'
  copyFileSync(folder+'files/'+font+'-latin-wght-normal.woff2',dest+font+'.woff2')
  writeFileSync(dest+font+'-LICENSE.txt',readFileSync(folder+'LICENSE','utf8').replace(/[ \t]+$/gm,''))
}
