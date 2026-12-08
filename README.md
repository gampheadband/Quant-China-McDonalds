# McDonald’s China Network Planner

[Open the live planner](https://china-dc-planner-w29.woodsyhippo259.chatgpt.site/)

Open index.html after extracting this folder, or use https://china-dc-planner-w29.woodsyhippo259.chatgpt.site . No installation is required for the app. Optional: node generate.js reproduces data/base-case.json and node check.js checks the hand example and all 15 selectable scenarios using independent enumeration of every city assignment.

## What is optimized
One Wuxi plant, four candidate distribution centers (DCs), eight demand markets, one year and one pooled product. Each city is assigned to exactly one operating DC. Capacity is assumed ample. Minimize annual site, handling and two-leg freight costs plus first-year transition fees. An opening or closure relative to the initial Hefei–Shanghai network incurs the same per-site fee once. Site decisions have no residual value in this one-year comparison. An existing site may stay open and idle if closing it costs more than operating it. The exact solver tests all 15 nonempty site sets. Distances are great-circle city-center km × 1.2, rounded. Inbound freight is ¥0.38/t-km. Outbound freight is ¥1.25/t-km.

## Where the data come from
City coordinates and the population field are a fixed extract of Simplemaps China Cities Database, https://simplemaps.com/data/cn-cities (CSV https://simplemaps.com/static/data/country-cities/cn/cn.csv). Suzhou and Changzhou use the Jiangsu records. Population is a market-size proxy and does not measure McDonald's demand. For a synthetic target of 15,000 regional tonnes, allocate by each city's share of the eight populations, multiply by a seeded 0.90–1.10 local factor and round to whole tonnes. Then apply scenario growth and round. Resulting total can differ from 15,000. Seed 20261208 and the LCG in model.js also determine base fixed charges in ¥430–490k per year and handling in ¥13–21/t. The total volume, costs, switching fees, facility roles, growth and detour factor are classroom assumptions. Vary demand and switching fees to test conclusions. Chongqing Transport Commission reported ¥0.390/t-km for April 2026 external trunk freight (https://jtj.cq.gov.cn/zwgk_240/zfxxgkml/gggs/tzgg/202605/t20260526_15705333.html); this provides scale context for inbound freight and is not an East China refrigerated contract quote.

Tang et al. (2025), https://doi.org/10.1287/inte.2024.0179, pp. 40–41 and 43–46, motivates city aggregation, mostly single-DC service and the >300 km service metric. The national study used observed 2020 flows and modeled five years, multiple products, inventory and capacity. The paper projects 28.5 million fewer tonne-km per year nationally. Our default regional nearest-to-redesign difference is 661,647 tonne-km/year. No CO2 conversion is assumed. Basemap: Natural Earth 1:50m Admin 1 States and Provinces v5.1.1.

## Before and model decision
Before assigns each city to the nearest existing center in Hefei or Shanghai. The model chooses centers and city assignments jointly. At base demand and ¥100,000 per site change, first-year costs are ¥5,394,473.46 before and ¥5,037,623.72 for the model. With the fee set to ¥500,000 the model selects Hefei and Shanghai and saves ¥43,121.10 through its city assignments.

## Map navigation
Use the small arrows beside East China routes to cycle through today’s demand, a higher switching fee, and double demand. Each scenario displays the model recommendation. Use Show on map to see the before routes at the same inputs. Manual input remains available.

The final view assumes a future year at twice base demand and the base ¥100,000 transition fee. It represents activating an existing leased facility, not constructing a building. Hangzhou costs ¥448,000/year to operate. Compared with using Shanghai and Nanjing alone at the same demand, Hangzhou reduces freight and handling by ¥604,818.10, for a net incremental first-year saving of ¥56,818.10. All amounts are synthetic.
