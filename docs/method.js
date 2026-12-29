import {icon,closeBtn} from './ui.js'
import {plants} from './model.js'

const source = (name,url)=>`<a href="${url}" target="_blank" rel="noopener">${name} ${icon('external-link',13)}</a>`
export function methodology() {
  return `<div class="modal-head"><h2 id="modalTitle">Methodology and sources</h2>${closeBtn}</div>
  <div class="modal-body method">
    <h3>Two different kinds of data</h3>
    <p>Plant explorer and Compare model illustrative US projects in constant 2023 dollars. Global mix shows historical generation reported by Ember. Selecting a country in the data view leaves the US cost model unchanged.</p>
    <h3>Cost of electricity</h3>
    <p>Annual generation equals capacity in MW × 8,760 hours × capacity factor. Storage losses reduce the electricity sent to the grid. The model holds output and real annual costs constant.</p>
    <p><strong>Production cost</strong> divides annual fixed and variable operations and maintenance, fuel and extra disposal reserves by MWh sent. Fuel and variable maintenance use gross generation before storage. Fixed maintenance uses installed kW.</p>
    <p><strong>Levelized cost (LCOE)</strong> adds annual recovery of construction, replacement and retirement expenses. Construction spending is spread evenly at midyear and financed to opening. The annual payment equals opening-date capital value times the capital recovery factor, r / (1 − (1 + r)⁻ⁿ), for real rate r and operating years n. At 0% the factor is 1/n. Retirement is discounted from year n.</p>
    <p><strong>Delivered</strong> divides annual costs by the smaller MWh remaining after transmission losses and adds a fee per delivered MWh. It excludes local distribution and retail markups. Divide $/MWh by ten for cents/kWh.</p>
    <h3>US engineering benchmarks</h3>
    <p>Initial plant cost per kW, O&M, heat rates and four-hour battery costs use ${source('EIA and Sargent & Lundy, Table 1-2','https://www.eia.gov/analysis/studies/powerplants/capitalcost/pdf/capital_cost_AEO2025.pdf#page=24')} (cases 1, 6, 9, 11–13, 16 and 19). They include typical site connections. Nuclear uses a brownfield design. Hydro costs are especially site dependent. Costs scale linearly with size.</p>
    <p>Gas and coal use 2023 US electric power industry fuel receipts from ${source('EIA Table 7.1','https://www.eia.gov/electricity/annual/table.php?t=epa_07_01.html')}. Nuclear uses fuel expense for major investor-owned utilities from ${source('EIA Table 8.4','https://www.eia.gov/electricity/annual/table.php?t=epa_08_04.html')}. One mill/kWh equals $1/MWh.</p>
    <h3>Editable assumptions</h3>
    <p>Plant sizes, utilization, lifetimes, schedules, the 5% real rate, 3% line loss, $5/MWh fee and retirement allowances of 4–10% are scenarios. Nuclear includes an illustrative extra $1/MWh spent-fuel reserve. The other defaults assume routine waste costs within O&M. Adjust reserves to avoid double counting local charges.</p>
    <p>Solar and wind default to a four-hour battery rated at 33% of plant capacity. Initial storage is installed at opening. Cost scales with energy at $436/kWh and maintenance with power at $40/kW/year. Full replacements occur every 15 years before plant closure. No salvage credit. Efficiency and lifetime follow ${source('NREL storage assumptions','https://www.nrel.gov/docs/fy24osti/85879.pdf#page=104')}. Charging is capped at generation or 300 equivalent full charges annually by default. The annual model omits hourly dispatch, seasonal gaps, degradation and curtailment.</p>
    <h3>Environmental impact</h3>
    <p>Generation uses median life-cycle intensities from ${source('IPCC AR5, Table A.III.2','https://www.ipcc.ch/site/assets/uploads/2018/02/ipcc_wg3_ar5_annex-iii.pdf#page=7')}, held constant as utilization changes. The figures cover more than direct emissions and vary by location and technology. Battery production adds 75 kg CO₂e per kWh of capacity per installation, an illustrative proxy within ${source('IVL’s lithium-ion vehicle battery range','https://www.ivl.se/english/ivl/press/press-releases/2019-12-04-new-report-on-climate-impact-of-electric-car-batteries.html')}, spread over plant life. Intensity uses plant output after storage.</p>
    <p>These estimates omit tax credits, subsidies, carbon prices, broader health damages, system balancing and backup. They do not predict bills or compare equal levels of firm power.</p>
    <h3>Observed electricity generation</h3>
    <p>Adapted from Ember’s ${source('monthly','https://ember-energy.org/data/monthly-electricity-data/')} and ${source('yearly electricity data','https://ember-energy.org/data/yearly-electricity-data/')} under ${source('CC BY 4.0','https://creativecommons.org/licenses/by/4.0/')}. We retain nine source categories and total generation, exclude imports and calculate shares from reported totals. Rounding and estimates can affect totals. The timeline replays a dated snapshot. Recent months may be revised.</p>
  </div>`
}
export function impacts(id) {
  const p=plants[id]
  return `<div class="modal-head"><h2 id="modalTitle">${p.name} benefits and trade-offs</h2>${closeBtn}</div>
    <div class="modal-body method"><h3>What it offers</h3><p>${p.benefit}</p><h3>Operational limits</h3><p>${p.limits}</p>
    <h3>Local impact</h3><p>${p.impact}</p><h3>Climate footprint</h3><p>The IPCC life-cycle median for this generation technology is ${p.carbon} g CO₂e/kWh before storage. Site conditions and supply chains can change that figure substantially.</p>
    <button class="text accent" data-act="method">See methodology ${icon('arrow-right')}</button></div>`
}
