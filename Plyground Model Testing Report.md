# **Plyground model testing: inputs, calculations and outputs**

# **1\. Summary**

I tested how well Plyground handles a real project model, using two of our Excel models as the benchmark. I looked only at the modelling side: the inputs, how the model is structured, the calculation, and the outputs.

What I found:

1. **Plyground does not produce outputs yet, and I found the cause.** When a model is generated, the step that saves the inputs fails on the server with an error, the screen does not say so, and the model is left empty. The calculation then refuses to run. I could not compare any output (revenue, cash flow, DSCR, IRR, NPV) with Excel. I re-tested this on 26 November and got the same result.

2. **The inputs only fully cover about a third of what our models need.** 31% for both models. Most of the rest only fits in a simpler form, and some inputs have nowhere to go.

3. **The model structure is too simple for our projects.** Plyground assumes one product, one start date, typed-in sales, and costs as a lump sum or a % of revenue. Our models have several products or trains, sales worked out from capacity, and costs per tonne or per barrel.

4. **The default numbers don’t add up.** The defaults fund only 66.9% of the project cost and sell about five times what the plant can make.

The main point: if the outputs (IRR, NPV, DSCR) are wrong, a user has no way of knowing, because the numbers still look believable. So I recommend we start with an end-to-end check of the calculation and then put automatic checks on the outputs.

# **2\. What I tested**

## **The two models**

* **PLYGROUND SAMPLE Manufacturing Model (fertilizer)**, my main benchmark. Three urea trains, a methanol train and a 180 MW power plant, starting in 2028 and 2029\. Plyground sector: Manufacturing \> Fertilizer.

* **Eghudu Refinery Project Model**, the second model. A 100,000 barrels-per-day refinery on the same Excel template. Plyground sector: Oil & Gas \> Downstream. I chose it because its findings were the clearest. Plyground’s general defaults (dates, build period, availability, DSCR, payout) were copied from it, so it is easy to see where the two agree and where they differ.

For now I am using the Excel models as the benchmark. At a later stage we may check whether the models in the Excel files are fully accurate.

## **What I did**

1. Listed every input in each Excel model and checked it against Plyground’s input fields (Detailed mode). Each input is marked Present, Partial, Missing or Wrong.

2. Switched sectors to see whether the inputs and the calculation change by sector.

3. Created a fertilizer model in Plyground, generated it and ran the calculation. I did this on 25 November and again on 26 November, and on the second run I recorded exactly what the platform sends to the server and what comes back.

4. Exported the scenario to Excel to see what the output file contains.

# **3\. Inputs**

## **Scores**

| Model | Inputs checked | Present | Partial | Missing | Wrong | Fully covered |
| :---- | :---- | :---- | :---- | :---- | :---- | :---- |
| Fertilizer | 83 | 26 | 33 | 19 | 5 | 31% |
| Eghudu refinery | 42 | 13 | 16 | 9 | 4 | 31% |

Present means it works the same as Excel. Partial means there is something similar but simpler. Missing means there is nowhere to enter it. Wrong means a field exists but works differently or has a misleading default.

## **Fertilizer: main gaps**

| Excel input | Excel value | Plyground | Status |
| :---- | :---- | :---- | :---- |
| Several trains, each with its own start date | 3 urea trains, methanol, power; 2028 and 2029 | One product, one start date | Missing |
| Sales volume \= capacity × availability × ramp-up | Calculated | Year 1 volume typed in | Wrong |
| Gas cost \= tonnes × MMBtu per tonne × gas price | \$3.32/MMBtu; US\$12.2bn over the life | Raw material as % of revenue | Wrong |
| Per-tonne costs (water, MDEA, O\&M per train) | Several | None | Missing |
| Capex by train | Urea T1 \$1.64bn, T2 \$0.89bn, Methanol \$1.28bn | Component list, not by train | Partial |
| Staff by role | About 30 roles | FTEs × one average salary | Partial |
| Inflation path | 16%, 15.4%, 14%, 14%, 12%, then about 12.9% | One flat rate | Partial |
| FX depreciation and naira/dollar split per line | 6% a year | None | Missing |
| Interest on cash | US\$3.35bn over the life | None | Missing |
| VAT on capex | US\$251m | None | Missing |
| Capital allowance cap, investment allowance, deferred tax | Yes | None | Missing |
| NPV base date | Set | None | Missing |

What fits well: dates, availability and ramp-up, main debt terms, headline tax rates, loss carry-forward, asset classes, working-capital days, dividend payout.

## **Eghudu refinery: main gaps**

| Excel input | Excel value | Plyground | Status |
| :---- | :---- | :---- | :---- |
| Product slate (gasoline, diesel, jet, kerosene, LPG, asphalt, others) | 7 yields per barrel | One product | Missing |
| Export and local price per product | 6 \+ 6 prices | One unit price (\$120) | Missing |
| Local/export split | 20% / 80% | None | Missing |
| Volume \= bpd × days × availability | Calculated | 500,000 “bpd” × \$120 | Wrong |
| Crude price | \$70/bbl, \+1% a year | Feedstock as % of revenue | Wrong |
| O\&M cost | 2.5 per barrel | 2.5% of revenue | Wrong |
| Capacity multiplier | 0.25 | Field disappears under Oil & Gas | Missing |
| Debt / equity | 70% / 30% | 43% / 23.9% (+33.2% hidden) | Wrong |
| Staff by grade | 1,742 staff, ₦11.5bn a year | FTEs × one average USD salary | Partial |
| Loan fees | Commitment 0.25%, management 0.5%, arrangement 0.25% | Upfront \+ commitment | Partial |
| Capital allowances | Initial 90%, annual 0.1%, investment 10%, cap 2/3 | Initial \+ annual | Partial |
| Interest on cash and overdraft | NGN 4%, USD 0.3%, overdraft 20% | None | Missing |
| WACC | 11.44%, built up | Typed in (12.5%) | Partial |

What fits well: dates, capacity, availability, debt terms (SOFR plus margin, moratorium, DSCR lock-up), headline tax, depreciation classes, working-capital days.

## **Default values**

* Equity 23.9% \+ debt 43% funds only 66.9% of the \$184.2m cost. The other 33.2% is a hidden Real Estate pre-sales field that counts in every sector.

* Total Project Cost is a typed number (\$184,215,458), not the sum of the capex lines. The capex lines add up to \$177,307,010, so the two disagree by \$6.9m. It is The Palms’ total and does not change when capex is edited.

* When I changed equity and debt to 30% and 70%, the Equity Amount (\$43,983,691) and Debt Amount (\$79,155,515) did not change.

* The platform now blocks Generate with “Debt and equity percentages must total 100%”, so the default funding cannot even be used as it is.

* Year 1 sales of 500,000 tons from a plant that can make about 100,000 tons.

* Production capacity multiplier defaults to 0\.

* The defaults are the same for every sector. Solar, for example, gets 100,000 MW capacity and the same \$184m capex.

* Some inputs are asked two or three times (discount rate/WACC, terminal growth, target IRR, receivable days, working capital, contingency), so two values for the same thing can disagree.

I confirmed the default values above on 26 November.

# **4\. Model structure**

* **One product only.** “Number of Product Sales Streams” is fixed at 1\. The data underneath (revenueProducts) is a list, but the input screen won’t let you add a second product.

* **Sectors mostly change labels.** Changing sub-type (for example Food & Beverage to Fertilizer) changes only the labels. Changing sector adds some fields (about 19 for Solar, 10 for Oil & Gas, 12 for Real Estate).

* **Sector fields don’t reach the calculation.** They are stored separately (industryLibraryInputs). As a test, I entered a solar P50 of 1.85m MWh and a 961 MW capacity, and revenue volume stayed at the default 500,000 MWh.

* **One shared set of about 83 fields for every sector.** Solar capacity, fertilizer tons and refinery barrels per day all go into the same totalCapacity field.

* **No templates yet.** There are no ready-made sector models to start from.

# **5\. Calculation and outputs**

I re-tested this on 26 November. Here is what happens, step by step.

1. **Generate creates a new model.** Even when I opened my existing test model with Edit Inputs and pressed Generate, the platform created a new model (number 46\) instead of updating the one I was editing (number 45). The input form had also opened with the default values (sub-type Food & Beverage, name “New Financial Model”) rather than what I had entered before.

2. **The inputs are sent, but the server rejects them.** The platform sends all the input sections (project info, macro assumptions, revenue products, operating expenses, capital expenditure, debt financing, tax, working capital, depreciation, dividend policy, exit valuation) to the server. The server fails with an internal error (HTTP 500: “ProjectInformationSerializer object has no attribute initial\_data”, raised in model/serializers.py, line 69, in validate). In plain terms, the check that validates the Project Info section is broken, so nothing in the request is saved.

3. **The screen does not report the failure.** No error message is shown. The model appears as created.

4. **The model is left empty.** The scenario page shows N/A for type, location, currency, base year, WACC, debt/equity split and tenor. The model page shows Completion 0% and “Last calculated: Never”.

5. **The calculation refuses to run.** Run Calculation returns HTTP 400: “Complete the required model sections before calculation: project\_info, macro\_assumptions, operating\_expenses, capital\_expenditure, debt\_financing, tax\_assumptions, working\_capital, exit\_valuation.”

6. **No outputs.** No revenue, cash flow, statements, DSCR, IRR or NPV, so no output comparison with Excel was possible.

Two more things I saw on the way:

* **Hidden fields from another sub-type still block Generate.** After I switched the sub-type from Food & Beverage to Fertilizer, Generate still asked for five “Food & Beverage” operating-cost fields (raw material, QA, packaging, and two more). Filling the same fields under Fertilizer did not clear them. They are stored separately, so I had to switch back to Food & Beverage, fill them there, and switch again.

* **Export works, but exports nothing.** The Excel export of the empty scenario downloads a file with 10 sheets (Assumptions, IS, BS, CFS, Revenue, OpEx, Depreciation, Debt, Ratios, Valuation). The statements say “No calculated data available. Please run calculation first.” and the other sheets are headings only. The sheet layout is a useful guide to what the outputs will cover once the calculation works. The platform should not offer an export before a model has been calculated.

The good news is that the save failure is one specific, fixable fault. Once it is fixed, the rest of the chain (save, calculate, outputs, export) can be tested properly.

# **6\. Why the outputs matter**

Users only look at the outputs: IRR, NPV, DSCR and cash flow. If something breaks on the way (an input not saved, a cost not linked, a zero where a number should be, barrels per day multiplied by a yearly price), the output is still a believable number and nothing warns the user. So the platform has to check its own numbers.

# **7\. Recommendations: how to fix it and who does what**

## **For Mofe (development)**

1. **Fix the save (start here).** The Project Info validation in model/serializers.py (line 69\) fails with an internal error, and that stops every input from being saved. Once this is fixed, the calculation can run.

2. **Show an error when a save fails,** and when editing an existing model, load its saved inputs and update that model instead of creating a new one.

3. **Stop hidden fields blocking the model.** Fields from other sectors or sub-types should not be required and should not count towards funding (for example the Real Estate pre-sales 33.2%).

4. **Fix the defaults and the links between inputs.** Debt \+ equity \= 100% of cost. Total Project Cost \= the sum of the capex lines. Equity and debt amounts update when the percentages change. Sales cannot go above plant capacity. Each sector gets its own sensible defaults. Each input is asked only once.

5. **Only allow export after a model has been calculated.**

6. **Add the building blocks the engine is missing, in this order:**

   * several products, trains or sites, each with its own start date, capacity, price and capex;

   * volume worked out from capacity × availability × ramp-up;

   * costs per unit (per tonne, per barrel) and feedstock as volume × consumption × price;

   * naira/dollar split per line, FX depreciation and year-by-year inflation;

   * interest on cash, VAT on capex, capital allowance cap, investment allowance, deferred tax, NPV date.

7. **Make the sector fields feed the calculation,** and hold inputs in a library of building blocks (product, train, cost line, loan, reserve) instead of adding more columns to the flat table of about 185 fields.

## **For me (Harold)**

1. **End-to-end check of the calculation.** Once saving works, I will enter the fertilizer project into Plyground and follow each number from the input screen, to the database, through each calculation step, to the outputs, and compare it with the Excel benchmark. This will show exactly where numbers go missing, turn into zeros, or where CAPEX and OPEX stop linking. I will do this together with Mofe.

2. **Access to the calculation code.** To do the check properly, I need access to the Python calculation code (the calculation engine). If that is not possible yet, I can export the formulas from the Excel models and break them into modules (timing, revenue, operating costs, capex and funding, debt, tax, cash flow, financial statements, ratios and valuation), so Mofe can build and test the engine one module at a time.

3. **Benchmark answers for testing.** I will prepare the test projects and the expected outputs from the Excel models (for the fertilizer model: project IRR 23.78%, equity IRR 35.06%, NPV \$8,190m, minimum DSCR 1.56), so every code change can be checked against them.

4. **Output checks.** I will define the checks the platform should run on its own numbers (balance sheet balances, funding covers cost, sales not above capacity, no unexpected zeros), for Mofe to build in.

## **For both of us**

* **Keep the Excel models as the benchmark for now.** At a later stage we may check whether the models in the Excel files are fully accurate.

# **8\. Where the issues sit**

| Area | Field or object | Problem | Effect on outputs | Priority |
| :---- | :---- | :---- | :---- | :---- |
| Generate (save) | Scenario update API, Project Info validation (model/serializers.py line 69\) | HTTP 500; nothing saved; no error shown | No outputs | High |
| Edit Inputs / Generate | Existing model | Opens defaults and creates a new model instead of updating | Duplicate, empty models | High |
| Run Calculation | Calculation API | HTTP 400 | No outputs | High |
| Validation | Hidden fields from other sectors and sub-types | Still required | Blocks the model; wrong data | High |
| Outputs | IRR, NPV, DSCR, statements | No sense checks | Wrong numbers go unnoticed | High |
| Financing | Debt %, Equity %, hidden pre-sales % | Funds only 66.9% | Funding gap; IRR and DSCR wrong | High |
| Capex | Total Project Cost | Typed (\$184.2m), lines add to \$177.3m | Cost and funding out of step | High |
| Financing | Equity Amount, Debt Amount | Don’t update when % changes | Funding amounts wrong | Medium |
| Export | Excel export | Allowed before calculation; empty sheets | Users can share an empty model | Low |
| Revenue | Year 1 volume, Unit Price | Not tied to capacity; bpd × price | Revenue overstated | High |
| Revenue | Number of Product Sales Streams | Fixed at 1 | Multi-product projects impossible | Medium |
| Sector fields | industryLibraryInputs | Not used by the engine | Sector inputs have no effect | Medium |
| Opex | Feedstock / raw material | % of revenue only | Margins wrong | Medium |
| Opex | Routine maintenance | Per barrel became % of revenue | Cost wrong | Medium |
| Macro | Inflation, FX | Flat rate; no FX depreciation | Prices and costs drift | Medium |
| Tax | Allowances, holiday | No investment allowance, cap or start date | Tax too favourable | Medium |
| Cash | Interest on cash, maintenance reserve | Missing or can’t be sized | Cash and returns misstated | Medium |
| Defaults | All sectors | Same numbers everywhere | Misleading starting point | Medium |
| Several tabs | WACC, target IRR, DSO, WC, contingency | Asked more than once | Values can disagree | Low |

