# Pre-specified analysis plan (frozen 1 Dec 2026, before any outcome regression was run)

Data: BSE equity-cash UDiFF bhavcopy, 8 Apr – 27 Nov 2026 (164 files). Treatment: CAS live 3 Aug 2026 for stocks with derivatives (SEBI circular HO/47/11/11(3)2025-MRD-POD2/I/2765/2026, 16 Jan 2026); non-derivative stocks stay on the last-30-minute VWAP close. Expiry settlement on CAS prices until 4 Dec 2026; VWAP settlement from 7 Dec 2026 (circular .../23843/2026, 15 Oct 2026).

Sample: F&O stocks = 208 NSE stock-derivative underlyings on 31 Jul 2026 (ISIN-mapped). Controls = non-F&O stocks traded on ≥95% of pre-period days with median pre-period BSE turnover ≥ ₹50 lakh, price ≥ ₹20. Corporate-action days and |overnight return| ≥ 20% dropped. Screens use pre-period data only.

Outcome: ECDI_it = −10⁴ · r_ON(i,t+1) · sgn(r_OC(i,t)), in bps. Positive = the day's move into the official close reverses by the next open.

Three experiments only:

- **E1 (H2, auction efficiency):** non-expiry days only. ECDI = α_i + δ_t + β·(F&O × Post). H2: β < 0.
- **E2 (H1, settlement link):** F&O stocks only. ECDI = α_i + δ_t + γ1·(SX × Exp) + γ2·(SX × Post) + γ3·(SX × Exp × Post). SX = Sensex constituent; Exp = Sensex expiry day. H1: γ3 > 0. Variant E2b: all stocks, NSE Tuesday expiries, F&O × Exp × Post.
- **E3 (H4, CEET):** per stock and regime, split-conformal (1−α) quantile of ECDI on non-expiry days (α = 0.10). Count exceedances on Sensex expiry days. Kupiec POF test against α. Fisher exact test, post vs pre. Placebo group: non-Sensex F&O stocks.

Inference: two-way clustered SEs (stock, date). Robustness (only these three): R1 post window 3 Aug – 4 Sep (before the 7 Sep pre-open change); R2 drop 10 Sep 2026; R3 placebo go-live 1 Jun 2026 using pre-period data only.

Report all results whatever their sign. Do not add specifications after seeing results without labelling them exploratory.
