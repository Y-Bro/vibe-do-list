## 2026-06-05 — LEAD RULING: shadcn/ui requirement (FE finding, queries/package.json @235705a)
Context: FE reviewer flagged that the required shadcn/ui stack was not set up; components are hand-rolled.
Ruling: ACCEPTED DEVIATION. The bespoke glassmorphism design language is the priority; hand-rolled glass
primitives that meet the design + a11y bar are acceptable for v1. shadcn/ui is NOT required to be initialized.
Action: FE writer documents this deviation (a short note in the FE README or component dir) citing this ruling.
FE reviewer: treat the shadcn finding as resolved-by-ruling; do not block approval on it. All OTHER findings stand.
— lead
