# Plyground Model Accuracy and Sector Integration TODO

This checklist uses the 29 Nov sector save test, Harold's follow-up note, the model explainer and map, and the project meeting notes. The Excel models and map are working references, not unquestionable truth: the map is estimated to be 80–90% accurate, so disputed or incomplete formulas need review before being treated as requirements.

## Team ownership

- **Mofe — Full-stack developer:** API and UI save/calculation flow, input schemas and templates, shared engine integration, implementation and automated tests.
- **Harold — Data scientist:** validate the model map and source formulas, resolve financial-model assumptions, prepare benchmark fixtures and review numeric results.
- **Ojo — Project manager:** coordinate scope and dependencies, track owners and decisions, arrange cross-functional testing and record acceptance/sign-off.
- **Joint:** Mofe and Harold review and test each integrated benchmark; Ojo records outcomes and open decisions.

## Evidence and scope

- The new-account test covered all 10 UI sectors; the earlier old-account test covered 7. Both report the same Project Info failure. Model creation returned HTTP 201, while saving inputs through Generate returned HTTP 500 with `AttributeError: 'ProjectInformationSerializer' object has no attribute 'initial_data'` at `model/serializers.py:69`.
- In section-by-section saves, Project Info alone failed in all 10 sectors; the other 11 sections returned HTTP 200. Run Calculation then returned HTTP 400 because `project_info` was missing. The UI showed the unhelpful message `Model generation failed {}`.
- Funding defaults of 23.9% equity and 43% debt total 66.9%, blocking Generate until changed. The Real Estate example also had a 33.2% pre-sales default; the test set pre-sales to zero and funding to 30/70 to reach completion.
- The four mapped benchmark models are Oil & Gas (Eghudu refinery), Power (NDPHC solar and battery), Manufacturing (PLYGROUND fertilizer/methanol), and Real Estate (The Palms District). They share a core engine with sector-specific cost, revenue and operating-cost logic; this is not evidence that all 10 UI sectors have dedicated benchmark models.
- The map describes 19 modules (M01–M19). The explainer reports about 690 formulas referencing empty cells and 136 rows whose formulas change across years. The Model Map's “Do not copy” tab separately reports 89 rows with numbers typed over formulas. Keep these counts attributed to their sources; do not combine or assume they describe the same rows.

## Verified implementation progress

- The Project Info serializer no longer depends on `initial_data`; regression coverage now exercises partial updates and save/reload across all 10 UI sectors.
- Solar P50 annual yield is now used for matching MWh revenue streams instead of silently preserving a conflicting typed volume.
- Non-zero off-plan pre-sales are rejected by calculation until a reviewed Real Estate pre-sales cash-flow model is available. These fixes do not constitute fresh-account UI acceptance or benchmark sign-off; the remaining checklist items stay open.

## P0 — Restore and verify the shared save flow

- [x] **Mofe:** Reproduce the reported Project Info PATCH failure and confirm whether the serializer's `initial_data` access is still the failing path. Fix validation for the actual serializer operation without relying on unavailable instance attributes.
- [ ] **Mofe:** Add focused API regression coverage for Project Info create/update, including partial updates and missing/empty optional data. Verify the saved Project Info survives a reload and is attached to the intended model/scenario.
- [ ] **Mofe:** Exercise the complete save path: create a model, save Project Info and each of the other 11 sections, reload all values, then run calculation. A failed save must not be reported as a successful Generate.
- [ ] **Mofe:** Replace the empty `{}` failure display with actionable server validation details; preserve entered form values after save or calculation errors.
- [ ] **Mofe:** Test funding defaults and validation. Defaults must either form a valid supported funding mix or clearly prompt for the missing source; do not silently treat an unexplained 33.1% as funded. Verify Real Estate pre-sales are explicit and scoped to Real Estate.
- [ ] **Mofe + Harold:** Re-run save acceptance on a fresh account across all 10 UI sectors, including Mining, Technology and Other. Record create, section-save and calculation results separately; distinguish save-flow regressions from sectors without an approved calculation benchmark.
- [ ] **Ojo:** Preserve the test evidence and coordinate cleanup of test models 55–64 only after logs/results needed for regression evidence are retained and deletion is confirmed safe.

## P1 — Integrate the four mapped benchmark models

- [ ] **Mofe + Harold:** Review the Core Engine and four sector tabs together. Log gaps, ambiguous formulas and disagreements against the source workbooks; do not silently implement uncertain map entries as facts.
- [ ] **Mofe:** Upload and integrate the four sector templates (Oil & Gas, Power, Manufacturing and Real Estate), and add any input sections needed to represent their mapped assumptions. Use typed, unit-labelled inputs and retain each model's distinct sector logic.
- [ ] **Mofe:** Map supported inputs into the shared M01–M19 engine modules. Make unused or unsupported fields visible rather than accepting values that the calculation ignores.
- [ ] **Harold:** Validate sector-specific calculations and exceptions, including refinery product yields/local-export splits; five-site solar and battery output/replacements; fertilizer train start-up/ramp-up and feedstock; and Real Estate plots, off-plan sales and its distinct financing/tax assumptions.
- [ ] **Mofe:** Implement construction-interest iteration as a bounded calculation that reports non-convergence; do not reproduce the Excel copy/paste macro.
- [ ] **Mofe + Harold:** Confirm that model inputs, generated schedules and saved results remain associated with the same model and scenario through edit/regenerate cycles.
- [ ] **Mofe:** Notify the project group when all four templates and required sections are ready for testing. **Ojo:** schedule the joint test/review with Harold (and Kassim as noted in the meeting actions) and capture decisions and follow-up owners.

## P1 — Resolve source-workbook hazards rather than copying them

- [ ] **Harold:** Review and document the mapped spreadsheet issues, with model/sheet/cell references where available. Prioritize the fertilizer next-year references (49 lines), broken `#REF!` links, external workbook dependencies, blank-cell references, formula inconsistencies and hard-coded-over-formula rows.
- [ ] **Mofe + Harold:** Correct the fertilizer year alignment so train start flags and revenue use the intended year's assumptions; add a regression case that would fail if values shift a year early.
- [ ] **Mofe:** Define required-input behavior and explicit defaults so a missing value cannot silently become zero. Distinguish a valid intentional zero from missing data.
- [ ] **Mofe + Harold:** Replace broken workbook links and unavailable external-file references with reviewed platform calculations; rebuild the Real Estate hotel overdraft/FF&E reserve and Power ratios/NPV logic where required.
- [ ] **Mofe:** Use one consistent calculation rule per line item and period. Calculate values that the workbook hard-codes over formulas; do not turn calculated outputs into user inputs.
- [ ] **Harold:** Confirm whether each flagged issue is a source defect, an intentional exception or an unresolved question; keep the ~690, 136 and 89 counts tied to their respective source notes/tabs.

## P2 — Establish versioned benchmark and accuracy tests

- [ ] **Harold:** For each of the four models, approve a versioned benchmark input set and expected annual outputs. Record source workbook/version, units, currency, dates, timing conventions, model horizon, formula decisions and known limitations.
- [ ] **Harold:** Include relevant annual schedules and headline metrics: project cost/funding, capacity and production, revenue, operating costs, CAPEX, debt, tax, cash flow, balance sheet, ratios/covenants, IRR, NPV and payback where present in that model.
- [ ] **Mofe:** Add automated comparisons of platform outputs against approved fixtures, with tolerances agreed by Harold. Fail explicitly on missing schedules, non-finite values, unexpected zeros, shifted years, unit mismatches or unexplained differences.
- [ ] **Mofe + Harold:** Trace benchmark inputs from the UI/API through persistence and engine calculations into statements and exports. Record intentional conversions and rounding.
- [ ] **Ojo:** Track unresolved benchmark questions and obtain Harold's approval of expected values and tolerances before marking a model benchmark-ready.

## P2 — Enforce financial and reporting integrity

- [ ] **Mofe:** Define one authoritative project-cost total from included CAPEX and fees; derive funding amounts consistently from that total and validated funding percentages.
- [ ] **Mofe + Harold:** Add reconciliation checks for sources versus uses, debt drawdowns versus facility size, debt opening/drawdown/interest/repayment/closing balances, cash flow versus cash balances, and balance-sheet equality each period.
- [ ] **Mofe:** Keep sector-specific funding sources (including Real Estate pre-sales) scoped to models that support them. Surface any funding gap; never make sources appear to balance through hidden defaults.
- [ ] **Mofe:** Mark results stale when calculation inputs change; bind each result/export to the exact input version used. Do not publish partial calculations as completed results.
- [ ] **Mofe:** Verify Excel/PDF exports match approved API/database results and include assumptions, units, currency, warnings and calculation status. Block export when no successful current calculation exists.
- [ ] **Mofe:** Show actionable save, calculation and export errors and preserve form state after failures.

## P3 — Acceptance and sign-off

- [ ] **Mofe + Harold:** Pass the fresh-account, all-10-sector save regression; verify Project Info and all other sections round-trip. Record calculation outcomes honestly for sectors without approved benchmarks.
- [ ] **Mofe + Harold:** Pass save/edit/reload/calculate/export acceptance for each of the four benchmark models, including unchanged model/scenario identity when editing an existing model.
- [ ] **Harold:** Sign off on benchmark fixtures, formula decisions, annual schedule comparisons and tolerances for each benchmark model.
- [ ] **Ojo:** Record test evidence, open limitations, owners and sign-offs; schedule the follow-up review and communicate the accepted scope to the team.

## Completion gate

Do not claim 100% model accuracy based only on passing unit tests or plausible-looking outputs. Completion requires the shared save flow to pass its regression checks, all four benchmark models to pass approved schedule and reconciliation comparisons within agreed tolerances, end-to-end acceptance to pass, and Harold and Mofe to sign off with Ojo recording the result. Clearly label any unsupported UI sectors and unresolved assumptions.

**Out of scope:** Stripe or other payment integration.

## Source material

- [Sector save test — new account, 29 Nov](../../docs/Sector_Save_Test_NewAccount_29Nov.docx)
- [Harold's note on the old-account save test](../../docs/Harold%20Note%20on%20the%20save%20test%20old%20ac.txt)
- [Plyground Model Explainer](../../docs/Plyground%20Model%20Explainer.docx)
- [Plyground Model Map](../../docs/Plyground%20Model%20Map.xlsx)
