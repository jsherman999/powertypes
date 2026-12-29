// US reference designs from EIA / Sargent & Lundy, table 1-2 (2023 dollars).
// capex and fixed O&M per kW, variable O&M per MWh, heat in MMBtu/MWh.
// Fuel is $/MMBtu for gas & coal and $/MWh for nuclear. See Methodology.
export const plants = {
  nuclear: {
    name: 'Nuclear', title: 'Nuclear Power', type: 'Pressurized water reactor', icon: 'atom', color: '#8058cf',
    capex: 7861, fixed: 156.2, variable: 2.52, fuel: 6.4, carbon: 12,
    mw: 1000, cf: 92, life: 60, years: 6, waste: 1, retirement: 10,
    benefit: 'Steady, low-carbon output from a small site. Fuel can be stored for long periods.',
    impact: 'Cooling requires water or large air coolers. Uranium mining disturbs land and spent fuel needs secure, long-term isolation.',
    limits: 'Long builds put more capital at risk. Reactors periodically shut down to refuel.',
    steps: [
      [51,53,'radiation','Reactor core','Uranium nuclei split, releasing heat. Pressurized water carries it out of the core without boiling.'],
      [36,65,'fan','Steam and turbine','A separate water loop boils in a heat exchanger. Expanding steam turns a turbine coupled to an electric generator.'],
      [72,38,'cloud','Cooling tower','A condenser turns exhaust steam back into water. A third loop sheds heat through the tower. The white plume is condensed water vapor.'],
      [21,56,'utility-pole','Transmission','Transformers raise the generator voltage. For the same power, less current flows and less energy is lost as heat in the lines.']
    ]
  },
  coal: {
    name: 'Coal', title: 'Coal Power', type: 'Ultra-supercritical steam plant', icon: 'pickaxe', color: '#556274',
    capex: 4103, fixed: 61.6, variable: 6.4, fuel: 2.51, heat: 8.638, carbon: 820,
    mw: 650, cf: 45, life: 40, years: 5, waste: 0, retirement: 5,
    benefit: 'On-site stockpiles support dispatchable generation even during short fuel supply disruptions.',
    impact: 'High carbon emissions, mining damage, ash disposal, fine particles and sulfur and nitrogen oxides all affect nearby communities.',
    limits: 'Starting a cold boiler takes time. Pollution controls add equipment and operating costs.',
    steps: [
      [48,66,'pickaxe','Fuel handling','A conveyor moves coal from stockpiles to mills. Fine coal powder burns rapidly in the boiler.'],
      [60,45,'flame','Boiler','Combustion heats water at very high pressure. Pollution controls remove much of the ash and sulfur before flue gases leave the stack, but carbon dioxide escapes.'],
      [79,55,'fan','Turbine hall','Hot, high-pressure steam expands through a turbine, spinning the generator. Cooling and pumping return the water to the boiler.'],
      [22,60,'utility-pole','Grid connection','The switchyard steps up voltage and connects the generator to transmission lines.']
    ]
  },
  gas: {
    name: 'Natural gas', title: 'Natural Gas', type: 'Combined-cycle gas turbine', icon: 'flame', color: '#ee8840',
    capex: 921, fixed: 15.51, variable: 3.33, heat: 6.226, fuel: 3.36, carbon: 490,
    mw: 630, cf: 60, life: 30, years: 3, waste: 0, retirement: 4,
    benefit: 'Gas turbines can change output relatively quickly. Recovering exhaust heat produces more power from each unit of fuel.',
    impact: 'Combustion releases CO₂ and nitrogen oxides. Methane leaks during production and transport can materially increase warming.',
    limits: 'Power costs depend strongly on pipeline availability and local gas prices.',
    steps: [
      [76,64,'fuel','Gas supply','Pipelines deliver natural gas to filters and pressure regulators before combustion.'],
      [56,55,'flame','Gas turbine','Compressed air mixes with fuel. Hot combustion gas expands through a turbine that drives a generator and the compressor.'],
      [77,35,'fan','Heat recovery','Before gas leaves the stack, its heat boils water. The steam powers a second turbine, generating extra electricity without another burner.'],
      [33,64,'utility-pole','Switchyard','Transformers raise the voltage, and breakers connect the plant to the grid.']
    ]
  },
  solar: {
    name: 'Solar', title: 'Solar Power', type: 'Utility-scale photovoltaic array', icon: 'sun', color: '#eaa320',
    capex: 1502, fixed: 20.23, variable: 0, carbon: 48, storage: true,
    mw: 150, cf: 25, life: 30, years: 2, waste: 0, retirement: 5,
    benefit: 'No combustion or fuel expense. Modular arrays can be built in stages and generate during daylight peaks.',
    impact: 'Large arrays occupy land. Manufacturing panels and batteries requires energy and minerals. Retired panels and cells need recovery or disposal.',
    limits: 'Clouds change production and night stops it. A battery shifts energy, with losses, for a limited time.',
    steps: [
      [76,47,'sun','Photovoltaic cells','Light frees charge carriers in a semiconductor. An internal electric field separates them, producing direct current.'],
      [56,66,'activity','Inverters','Power electronics convert direct current to alternating current synchronized with the grid.'],
      [85,69,'battery-charging','Battery storage','A battery can absorb daytime output and feed energy back at dusk. Set storage to zero to model direct generation alone.'],
      [42,52,'utility-pole','Transmission','A step-up transformer collects output from inverters and raises voltage for the transmission line.']
    ]
  },
  wind: {
    name: 'Wind', title: 'Wind Power', type: 'Onshore wind farm', icon: 'wind', color: '#159b98',
    capex: 1489, fixed: 33.06, variable: 0, carbon: 11, storage: true,
    mw: 200, cf: 38, life: 30, years: 3, waste: 0, retirement: 5,
    benefit: 'No fuel or cooling water is needed. Farming and grazing can continue between turbines.',
    impact: 'Siting affects birds, bats, landscape and neighbors. Foundations, blades and battery cells carry manufacturing and disposal impacts.',
    limits: 'Weather drives output. Storage helps with short lulls, while longer gaps require other resources.',
    steps: [
      [88,23,'wind','Rotor and generator','Moving air creates lift on the blades. The rotor turns a generator in the nacelle, directly or through a gearbox.'],
      [60,63,'activity','Power conversion','Power electronics align variable generator output with grid frequency. Underground cables collect electricity from the turbines.'],
      [79,70,'battery-charging','Battery storage','Cells store energy during windy hours and discharge later. Set storage to zero to study the wind farm alone.'],
      [35,52,'utility-pole','Transmission','A substation steps up voltage so electricity can travel from windy sites to consumers.']
    ]
  },
  hydro: {
    name: 'Hydro', title: 'Hydropower', type: 'Conventional hydroelectric dam', icon: 'waves', color: '#2986db',
    capex: 7073, fixed: 33.54, variable: 0, carbon: 24,
    mw: 100, cf: 44, life: 80, years: 4, waste: 0, retirement: 5,
    benefit: 'A reservoir can store water and adjust output quickly. The civil works often serve for many decades.',
    impact: 'Dams change flow and sediment transport, block fish migration and flood land. Reservoir methane emissions vary greatly by site.',
    limits: 'Drought, seasonal flow, water rights and habitat requirements restrict generation.',
    steps: [
      [56,36,'droplets','Water intake','A difference in water level creates pressure. Intake gates meter water into a large pipe called a penstock.'],
      [45,66,'fan','Powerhouse','Water flowing through the penstock turns turbine blades. A shaft drives the generator above. Water returns to the river downstream.'],
      [74,55,'waves','Spillway','When too much water arrives, gates route the excess around the turbines. The visible cascade bypasses generation.'],
      [17,57,'utility-pole','Transmission','Transformers deliver electricity at high voltage to the network.']
    ]
  },
  geo: {
    name: 'Geothermal', title: 'Geothermal', type: 'Binary-cycle power plant', icon: 'mountain', color: '#cb6953',
    capex: 3963, fixed: 150.6, variable: 0, carbon: 38,
    mw: 50, cf: 85, life: 30, years: 4, waste: 0, retirement: 5,
    benefit: 'Underground heat can supply steady power independent of sunlight or wind, with little surface infrastructure.',
    impact: 'Wells can disturb groundwater or release dissolved gases. Changes in subsurface pressure may induce small earthquakes.',
    limits: 'Resource temperature, exploration risk, drilling costs and reservoir management determine project viability.',
    steps: [
      [36,56,'thermometer-sun','Production wells','Wells bring hot underground fluid to the surface. Insulated pipes carry the heat to the plant.'],
      [56,53,'fan','Binary cycle','A heat exchanger boils a low-boiling secondary fluid. Its vapor expands through a turbine coupled to a generator.'],
      [82,54,'recycle','Cooling and return','Cooling condenses the working fluid for reuse. The separate geothermal brine is injected back underground.'],
      [19,57,'utility-pole','Transmission','A transformer raises voltage so the generator can supply the wider network.']
    ]
  }
}

export const ids = Object.keys(plants)

export function defaults(id) {
  const {mw, cf, life, years, waste, retirement, fixed, variable, capex, fuel = 0, storage} = plants[id]
  return {mw, cf, life, years, waste, retirement, fixed, variable, capex, fuel,
    rate: 5, grid: 5, losses: 3, hours: storage ? 4 : 0, batteryPower: 33,
    efficiency: 85, batteryPrice: 436, batteryLife: 15, batteryFixed: 40, cycles: 300}
}

export function recovery(rate, life) {
  return rate === 0 ? 1/life : rate / (1 - (1 + rate) ** -life)
}

export function simulate(id, s) {
  const plant = plants[id]
  const rate = s.rate/100
  const crf = recovery(rate, s.life)
  const kw = s.mw * 1000
  const generated = s.mw * 8760 * s.cf/100
  const batteryMW = plant.storage && s.hours ? s.mw * s.batteryPower/100 : 0
  const batteryMWh = batteryMW * s.hours
  const charge = Math.min(generated, batteryMWh*s.cycles)
  const discharged = charge*s.efficiency/100
  const sent = generated - charge + discharged
  const delivered = sent*(1 - s.losses/100)

  const overnight = s.capex*kw
  const storageBuild = batteryMWh*1000*s.batteryPrice
  const construction = overnight + storageBuild
  // Equal payments halfway through each construction year. Battery installed at opening.
  let opening = 0
  for (let year = 0; year < s.years; year++) {
    opening += overnight / s.years * (1 + rate) ** (year + 0.5)
  }
  if (s.years === 0 || !rate) opening = overnight
  let storagePV = storageBuild
  let packs = 1
  for (let year = s.batteryLife; batteryMW && year < s.life; year += s.batteryLife) {
    storagePV += storageBuild / (1 + rate) ** year
    packs++
  }
  const retirement = construction * s.retirement/100
  const parts = {
    construction: opening*crf,
    storage: storagePV*crf,
    maintenance: s.fixed*kw + s.variable*generated + batteryMW*1000*s.batteryFixed,
    fuel: s.fuel*(plant.heat || 1)*generated,
    waste: s.waste*generated,
    retirement: retirement*crf/(1 + rate)**s.life,
    grid: s.grid*delivered
  }
  const annualRun = parts.maintenance + parts.fuel + parts.waste
  const annualFull = annualRun + parts.construction + parts.storage + parts.retirement
  const operating = annualRun / sent
  const lcoe = annualFull / sent
  const fullGrid = annualFull / delivered + s.grid
  const runGrid = annualRun / delivered + s.grid
  // kg CO2e per MWh equals g CO2e per kWh. Battery manufacturing proxy is 75 kg/kWh.
  const tonnes = (generated*plant.carbon + batteryMWh*1000*75*packs/s.life)/1000
  return {generated, sent, delivered, charge, discharged, batteryMW, batteryMWh, packs,
    opening, overnight, storageBuild, construction, retirement, storagePV, parts,
    annualRun, annualFull, operating, lcoe, fullGrid, runGrid, tonnes,
    intensity: tonnes*1000/sent, average: sent/8760}
}
