# CAS expiry paper: reproducible pipeline

Run from this folder, in this order:
1. `python3 code/fetch_bse.py data/bse_cm 2026-04-01 2026-11-30 cm`: BSE daily equity files (polite, about 4 min)
2. BSE derivatives files for Sensex expiry dates: see the loop in the session log, or run fetch_bse.py with `fo` for a few dates
3. `data/ref/`: NSE F&O list (31 Jul 2026), NSE equity file for ISIN mapping, Sensex 30 list
4. `python3 code/build_panel.py`, then `python3 code/sample.py`
5. `python3 code/experiments.py`: E1, E2, E2b, E3, R1–R3, exactly as in ANALYSIS_PLAN.md
6. `python3 code/exploratory.py`: labelled exploratory checks
7. `python3 code/figures.py`, then `node code/make_docx.js`

Results are in `out/results.json` and `out/exploratory.json`; figures are in `out/fig/`.
NSE terms of use forbid scripted bulk downloads. If you add an NSE replication, download those files by hand.
