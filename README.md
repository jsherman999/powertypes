# PowerTypes

[Open the plant explorer](https://jsherman999.github.io/powertypes/) · [Compare plants](https://jsherman999.github.io/powertypes/#compare) · [Explore global generation](https://jsherman999.github.io/powertypes/#global)

PowerTypes is an interactive guide to the machinery, economics and environmental effects of electricity generation. It runs entirely in the browser, with a US plant model and a separate worldwide electricity dataset.

![Illustration of a nuclear station beside a river](docs/assets/nuclear.webp)

## Try it

- **Explore a plant.** Choose nuclear, coal, natural gas, solar, wind, hydro or geothermal. Select a hotspot or **How it works** to follow the equipment. Select **Run the plant** to experiment with wind speed, sunlight, water flow or heat input. These simplified instantaneous examples leave the annual model unchanged.
- **Price the electricity.** Change capacity, capacity factor, lifetime and financing. **Advanced settings** includes construction time, fixed and variable maintenance, fuel, waste, retirement, transmission and storage. **Reset** restores the current plant only.
- **Test a battery.** Set solar or wind storage to zero hours, note the cost, then try four hours. Check the power rating, losses, annual energy shifted and replacements. A four-hour battery at one-third of rated generator power cannot supply the entire plant's rated output for four hours.
- **Compare designs.** Rank the seven scenarios by cost, generation or emissions. Switch between plant and delivered costs or export a CSV. Plant edits stay in memory across tabs until the page reloads.
- **Replay the grid mix.** Choose a geography, monthly or annual records and shares or TWh. Play the timeline, scrub to a period, or select a source to see its history. Export the full selected series.

## Reading the cost model

All money is in constant 2023 US dollars. The estimates describe illustrative reference plants. Changing the country in Global mix does not localize construction costs or operating assumptions.

| Measure | Definition |
| --- | --- |
| Construction cost | Overnight project cost plus the initial battery, before financing |
| Average output | Nameplate MW × capacity factor, adjusted for storage losses and optionally transmission losses |
| Production cost | Fixed and variable operations and maintenance, fuel and extra waste reserves per MWh |
| Levelized cost | Production plus annual recovery of construction, financing, replacement batteries and decommissioning per MWh |
| Delivered cost | Corresponding annual expenses divided by delivered MWh, plus an editable network fee |
| Climate impact | Estimated life-cycle CO₂e per kWh sent from the plant and annualized tonnes, including a battery manufacturing proxy where applicable |

Generation uses 8,760 hours per year. Storage charges from the plant only. The energy charged is capped at the smaller of generation and storage energy capacity times equivalent full charges. Storage losses reduce the MWh sold. The battery is installed at opening and replaced at constant real cost before the end of the plant life, without salvage credit.

Construction is financed from equal midpoint payments in each build year. The model brings future replacements and retirement back to the opening date. The capital recovery factor is `r / (1 - (1 + r)^(-n))` for real rate `r` and operating life `n`. The zero-rate case uses `1/n`. Production cost excludes those capital charges.

**Interpretation matters.** Capacity factors, schedules, discount rates, disposal reserves, decommissioning percentages, transmission fees and losses are editable examples. US benchmark costs scale linearly with size. The model omits hourly dispatch, storage degradation, taxes, subsidies, financing structures, grid balancing, retail distribution, backup and monetized health effects. Equal costs per MWh can correspond to different reliability, locations and hours of delivery. The environmental descriptions complement the carbon estimates.

## Sources

- [US EIA / Sargent & Lundy, Table 1-2](https://www.eia.gov/analysis/studies/powerplants/capitalcost/pdf/capital_cost_AEO2025.pdf#page=24) supplies overnight costs, maintenance, heat rates and battery benchmarks. The selected cases are 1, 6, 9, 11–13, 16 and 19. Nuclear uses a brownfield design.
- The 2023 rows of [EIA Table 7.1](https://www.eia.gov/electricity/annual/table.php?t=epa_07_01.html) and [Table 8.4](https://www.eia.gov/electricity/annual/table.php?t=epa_08_04.html) supply fossil and nuclear fuel prices.
- [IPCC AR5 Annex III, Table A.III.2](https://www.ipcc.ch/site/assets/uploads/2018/02/ipcc_wg3_ar5_annex-iii.pdf#page=7) supplies generation life-cycle medians. Battery manufacturing uses an illustrative 75 kg CO₂e/kWh of capacity within [IVL's vehicle battery range](https://www.ivl.se/english/ivl/press/press-releases/2019-12-04-new-report-on-climate-impact-of-electric-car-batteries.html). The 85% round trip and 15-year battery life follow [NREL storage assumptions](https://www.nrel.gov/docs/fy24osti/85879.pdf#page=104).
- Global mix adapts [Ember monthly](https://ember-energy.org/data/monthly-electricity-data/) and [yearly](https://ember-energy.org/data/yearly-electricity-data/) electricity data under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The importer retains total generation and nine non-overlapping sources, excludes net imports and stores absent categories as null. Shares are calculated from reported totals. Tiny differences arise from rounding. The dashboard replays reported periods, including provisional estimates subject to revision. It is not a real-time dispatch feed.

## Local development

Serve the checked-in site with Python 3. No dependency install, API key or build is required.

```sh
python3 -m http.server 5173 --bind 127.0.0.1 --directory docs
```

Visit [localhost:5173](http://127.0.0.1:5173/). Use HTTP because ES modules and the data fetch require a web origin. With Node 22+ and npm, `npm run dev` runs the same server and `npm test` checks the formulas, demonstration curves and data totals.

| File | Purpose |
| --- | --- |
| `docs/model.js` | Plant descriptions, reference values and annual cost formulas |
| `docs/demo.js` | Illustrative instantaneous power curves |
| `docs/explorer.js`, `docs/compare.js` | Controls, breakdowns and comparisons |
| `docs/global.js`, `docs/generation.json` | Observed generation and interactive charts |
| `scripts/data.py` | Rebuilds and checks the compact snapshot using Python 3 and curl |
| `scripts/assets.js` | Repackages icons and fonts with `npm ci && npm run assets` |

Run `python3 scripts/data.py` to update the checked-in data. Alternatively pass the monthly and annual Ember CSV paths in that order. The plant artwork was generated for this project. Local assets include Lucide icons and the Inter and Manrope fonts, with their licenses under [docs/assets](docs/assets).

## GitHub Pages

The [Pages workflow](.github/workflows/pages.yml) tests and publishes only `docs/` on pushes to `main`, manual runs and on the 27th of each month at 08:17 UTC. It refreshes Ember data in the runner without committing to the repository. A failed scheduled or manual refresh leaves the prior deployment online. On push, a failed download falls back to the bundled snapshot. The displayed snapshot date and latest period for each location identify the data in use.

For forks, set **Settings → Pages → Source** to **GitHub Actions** and run **Publish PowerTypes**. All app asset paths are relative for project subdirectories.
