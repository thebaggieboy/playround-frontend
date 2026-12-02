# PLYGROUND Model Corrections Report

**Prepared by:** Mofe, Full-Stack Developer  
**Date:** 2 December 2026  
**Scope:** Corrections implemented in the PLYGROUND frontend and backend in response to Harold's save-test findings and the Model Accuracy TODO.

## Executive summary

The reported Project Info save failure has been addressed in code and covered by backend regression tests. The API tests now verify Project Info persistence and reload for all 10 UI sectors. Funding and operating-input forms were also changed to stop silently presenting generic cost, volume and funding assumptions as project facts. Unsupported non-zero Real Estate pre-sales are blocked from calculation rather than silently ignored.

These results demonstrate improvements to save-flow reliability and input integrity. They do **not** establish a financial-model accuracy percentage. We do not yet have Harold-approved expected annual outputs and tolerances for the four mapped benchmark models, so no numerical claim about revenue, cash flow, DSCR, IRR, NPV or overall model accuracy is supportable.

## Work completed

### Backend

- Updated Project Info validation to use validated attributes and the existing instance, rather than relying on `initial_data`.
- Added API regression cases for partial Project Info updates, rejection of incomplete first-time Project Info, and save/reload across all 10 UI sectors.
- Kept funding validation explicit: equity and debt must sum to 100%; incomplete funding mixes are rejected.
- Made matching Solar MWh revenue streams use the configured P50 annual yield rather than silently relying on a conflicting manually entered volume.
- Added a calculation guard for non-zero off-plan pre-sales. Calculation now reports that these cannot be used until their cash-flow model is implemented.

### Frontend

- Removed generic default funding percentages and static sample operating-cost and sales-volume/price values from the affected input forms.
- Removed generic CAPEX/OPEX estimates and clarified that project-specific values, including intentional zeros, must be entered.
- Kept Real Estate pre-sales separate from the debt/equity mix and added validation to reject non-zero pre-sales outside Real Estate.
- Added an in-form validation summary that lists every missing or invalid required input by section, scrolls into view after Generate is blocked, and links back to each section. The toast also lists all validation issues instead of truncating the list.
- Improved save and calculation error messages so structured API validation details are surfaced instead of an empty `{}`.
- Updated the Model Accuracy TODO with verified progress and remaining acceptance work.

## Verification performed

- Backend `model` test suite: **21 tests passed** using isolated in-memory SQLite.
- The backend suite includes an API test round-tripping Project Info for **10 of 10 UI sectors**. This verifies that API persistence case; it is not a replacement for fresh-account, end-to-end UI acceptance.
- TypeScript check: **no errors in the changed frontend files**. The full frontend project still reports 72 TypeScript errors in other files.
- `git diff --check`: no whitespace errors in the reviewed changes.
- ESLint could not be run successfully: the project does not have the ESLint v9 flat configuration required by the invoked ESLint version.

## Accuracy assessment

**Financial-model accuracy: not yet measured.** The 10/10 result is a Project Info API save/reload result, not a financial-output accuracy score. The passing backend tests check selected behaviors and invariants; they do not compare full annual schedules or headline metrics against approved benchmark outputs.

The Model Map's estimated 80–90% formula coverage is a source-document assessment, not a measured accuracy score for the PLYGROUND application. It must not be reported as the platform's accuracy.

## Remaining work and dependencies

- Harold to review the four mapped benchmark workbooks, resolve formula questions, and approve versioned inputs, expected annual outputs and comparison tolerances.
- Implement and validate the sector-specific calculations for Oil & Gas, Power, Manufacturing and Real Estate against those approved fixtures.
- Complete end-to-end fresh-account acceptance, including all 12 input sections, save/reload, calculate, edit/regenerate and export.
- Complete financial reconciliation checks and record Mofe/Harold sign-off, with Ojo tracking decisions and open limitations.
- Until the Real Estate pre-sales cash-flow model is implemented, non-zero pre-sales remain unsupported for calculation.

## Out of scope

Stripe and payment integration were not part of this work and were not added.
