const fs=require('fs');
const {Document,Packer,Paragraph,TextRun,Table,TableRow,TableCell,WidthType,AlignmentType,ImageRun,HeadingLevel,BorderStyle,ShadingType,LevelFormat,PageNumber,Footer}=require('docx');
const R=JSON.parse(fs.readFileSync('out/results.json')), X=JSON.parse(fs.readFileSync('out/exploratory.json')), T2=JSON.parse(fs.readFileSync('out/table2.json'));
const t3=fs.readFileSync('out/table3_means.csv','utf8').trim().split('\n').slice(1).map(l=>l.split(','));
const F='Times New Roman';
const P=(t,o={})=>new Paragraph({spacing:{line:360,after:120},alignment:o.align||AlignmentType.JUSTIFIED,children:[new TextRun({text:t,font:F,size:24,bold:o.bold,italics:o.it})]});
const H1=t=>new Paragraph({heading:HeadingLevel.HEADING_1,children:[new TextRun({text:t})]});
const H2=t=>new Paragraph({heading:HeadingLevel.HEADING_2,children:[new TextRun({text:t})]});
const NOTE_HEAD=()=>new Paragraph({spacing:{before:60,after:60},shading:{type:ShadingType.CLEAR,fill:'FFF4D6'},children:[new TextRun({text:'WRITING NOTES — delete this block and write the section in your own words',font:F,size:20,bold:true,color:'8A5A00'})]});
const N=t=>new Paragraph({numbering:{reference:'notes',level:0},spacing:{after:40},shading:{type:ShadingType.CLEAR,fill:'FFF4D6'},children:[new TextRun({text:t,font:F,size:20,color:'5A4000'})]});
const notes=arr=>[NOTE_HEAD(),...arr.map(N),new Paragraph({children:[]})];
const EQ=(t,n)=>new Paragraph({alignment:AlignmentType.CENTER,spacing:{line:360,after:120},children:[new TextRun({text:t,font:'Cambria Math',size:24,italics:true}),new TextRun({text:'     ('+n+')',font:F,size:24})]});
const cap=t=>new Paragraph({keepNext:true,spacing:{before:200,after:80},children:[new TextRun({text:t,font:F,size:20,bold:true})]});
const figcap=t=>new Paragraph({spacing:{before:60,after:240},alignment:AlignmentType.CENTER,children:[new TextRun({text:t,font:F,size:20})]});
const tnote=t=>new Paragraph({spacing:{after:240},children:[new TextRun({text:t,font:F,size:18,italics:true})]});
const bd={style:BorderStyle.SINGLE,size:4,color:'000000'}, nb={style:BorderStyle.NONE,size:0,color:'FFFFFF'};
function table(head,rows,widths){
  const W=widths.reduce((a,b)=>a+b,0);
  const mk=(cells,isHead,last)=>new TableRow({tableHeader:isHead,children:cells.map((c,i)=>new TableCell({width:{size:widths[i],type:WidthType.DXA},
    borders:{top:isHead?bd:nb,bottom:(isHead||last)?bd:nb,left:nb,right:nb},margins:{top:40,bottom:40,left:80,right:80},
    children:[new Paragraph({alignment:i==0?AlignmentType.LEFT:AlignmentType.CENTER,children:[new TextRun({text:String(c),font:F,size:20,bold:isHead})]})]}))});
  return new Table({width:{size:W,type:WidthType.DXA},columnWidths:widths,rows:[mk(head,true,false),...rows.map((r,k)=>mk(r,false,k==rows.length-1))]});
}
const img=(f,w,h)=>new Paragraph({alignment:AlignmentType.CENTER,children:[new ImageRun({type:'png',data:fs.readFileSync(f),transformation:{width:w,height:h}})]});
const cs=(o,k)=>`${o[k].coef.toFixed(2)} (${o[k].se.toFixed(2)})`, pv=(o,k)=>o[k].p.toFixed(3);
const e3=R.E3_CEET, e3b=R.E3b_CEET_NSEexpiry_EXPLORATORY;
const pct=x=>(100*x).toFixed(1)+'%';
const kids=[];
// Title page
kids.push(new Paragraph({alignment:AlignmentType.CENTER,spacing:{before:600,after:240},children:[new TextRun({text:'Auction or Average? Closing-Price Integrity on Derivatives Expiry Days under SEBI’s Closing Auction Session',font:F,size:32,bold:true})]}));
kids.push(P('[Anonymised for double-blind review: no author names, affiliations, acknowledgements or self-identifying references anywhere in this file or its metadata.]',{align:AlignmentType.CENTER,it:true}));
kids.push(H2('Abstract'));
kids.push(...notes([
 'Write 150–250 words yourself. Cover: the policy change (CAS live 3 Aug 2026 for derivative stocks; settlement reverts to VWAP from 7 Dec 2026 by SEBI circular of 15 Oct 2026), the design (BSE daily data for 943 stocks, 8 Apr–27 Nov 2026; derivative vs non-derivative stocks; expiry vs non-expiry days), the two named constructs (ECDI, CEET) and the headline numbers below.',
 `Ordinary days: CAS has no detectable effect on closing-price reversal (${R.E1.fo_post.coef} bps, p = ${pv(R.E1,'fo_post')}).`,
 `NSE expiry Tuesdays: overnight reversal of derivative stocks' closes rises by ${R.E2b.fo_nexp_post.coef.toFixed(1)} bps relative to controls (p = ${pv(R.E2b,'fo_nexp_post')}); range ${X.leave_one_post_expiry_out.coef_min}–${X.leave_one_post_expiry_out.coef_max} bps when any single expiry is dropped.`,
 `Conformal exceedance on NSE expiry days: ${pct(e3b.FO_pre.rate)} → ${pct(e3b.FO_post.rate)} for derivative stocks vs ${pct(e3b.nonFO_pre.rate)} → ${pct(e3b.nonFO_post.rate)} for controls (difference +${(100*e3b.LPM_fo_x_post.coef).toFixed(1)} pp, p = ${e3b.LPM_fo_x_post.p}; exploratory).`,
 'Conclude modestly: evidence is consistent with SEBI’s decision to keep CAS for the close but separate the settlement price; it is not proof of manipulation.']));
kids.push(P('Keywords: closing auction; derivatives expiry; closing-price integrity; conformal inference; market microstructure',{align:AlignmentType.LEFT}));
kids.push(P('JEL Classification: G14, G18, G13, D47, C14',{align:AlignmentType.LEFT}));
// 1
kids.push(H1('1. Introduction'));
kids.push(...notes([
 'Open with the decision, not the literature: SEBI moved the close of derivative stocks from the last-30-minute VWAP to a Closing Auction Session (CAS) on 3 Aug 2026 and settled expiring derivatives on the CAS price. Ten weeks later (circular of 15 Oct 2026) it kept CAS for the close but returned settlement to VWAP from 7 Dec 2026. The circular gives reasons but cites no data on expiry-day behaviour. Say this paper supplies that evidence.',
 'Why it matters: settlement prices on expiry days decide payoffs on index and stock options, where Indian individuals concentrate their trading (quote SEBI’s FY26 equity-derivatives study only after opening the SEBI PDF: expiry-day share of individuals’ index-option turnover and the loss-making share).',
 'Two questions: (Q1) did the auction improve ordinary closes? (Q2) did linking settlement to the auction distort expiry-day closes?',
 'Design in one sentence: derivative stocks moved to CAS; non-derivative stocks stayed on VWAP, giving a clean comparison group; expiry days add a third difference.',
 'Preview results honestly: Q1 null; Q2 a positive expiry-day effect of about 9–12 bps on NSE expiry Tuesdays (p between 0.02 and 0.06 across checks); Sensex-specific tests point the same way but are not significant.',
 'Contributions: (i) first independent ex-post evaluation of India’s CAS; (ii) ECDI, a daily closing-integrity measure computable from public end-of-day files; (iii) CEET, a distribution-free test with finite-sample guarantees; (iv) Indian evidence for the closing-auction literature (Pagano & Schwartz, 2003; Kandel et al., 2012; Park et al., 2022).',
 'End with the policy takeaway and a paper roadmap.']));
// 2
kids.push(H1('2. Institutional Background'));
kids.push(...notes([
 'Describe the pre-reform close: VWAP of the last 30 minutes of continuous trading.',
 'Describe CAS mechanics from the 16 Jan 2026 circular itself (session timing, price band, random close, which securities). Secondary summaries disagree on minute timings, so quote the circular.',
 'Expiry calendar during the sample: NSE weekly Nifty options expire on Tuesdays and monthly stock derivatives on the last Tuesday; BSE Sensex options expire on Thursdays; a holiday moves expiry to the previous trading day. Cite the SEBI/exchange circular that fixed these weekdays (effective 1 Sep 2025) after checking it.',
 'Explain the 15 Oct 2026 revision: CAS becomes a separate 3:30–3:40 pm session and settlement reverts to last-30-minute VWAP, both from 7 Dec 2026.',
 'Mention the 7 Sep 2026 pre-open modification, because it touches the next-day opening price used in ECDI (handled by robustness R1).']));
kids.push(cap('Table 1. Regulatory timeline of the Closing Auction Session'));
kids.push(table(['Date','Event','Source'],[
 ['16 Jan 2026','CAS introduced for stocks with derivatives; non-derivative stocks keep VWAP close','SEBI circular HO/47/11/11(3)2025-MRD-POD2/I/2765/2026'],
 ['3 Aug 2026','CAS live; expiring derivatives settle on CAS-based closing prices','SEBI circular of 16 Jan 2026; exchange notices'],
 ['7 Sep 2026','Modified pre-open auction session','SEBI circular of 16 Jan 2026'],
 ['12 Sep 2026','Consultation paper on review of CAS','SEBI (number to be added)'],
 ['15 Oct 2026','Review: CAS 3:30–3:40 pm; settlement on last-30-minute VWAP','SEBI circular HO/47/11/11(3)2025-MRD-POD2/I/23843/2026'],
 ['7 Dec 2026','Revised settlement methodology effective','SEBI circular of 15 Oct 2026']],[1500,4300,3226]));
kids.push(tnote('Note. Sample period of this study ends 27 November 2026, so every post-period expiry is settled on CAS prices.'));
// 3
kids.push(H1('3. Related Literature and Hypotheses'));
kids.push(...notes([
 'Closing auctions and market quality: Pagano & Schwartz (2003) on Euronext Paris; Kandel, Rindi & Bosetti (2012) on Borsa Italiana, which also uses a reference price distinct from the auction price — directly relevant to SEBI’s split design.',
 'Closing-price manipulation: Hillion & Suominen (2004) theory; Comerton-Forde & Putniņš (2011) measurement; Park, Suen & Wan (2022) show sniping in Hong Kong’s closing auction around derivative expiries, followed by overnight reversal — the mechanism ECDI is built to capture; Lei, Yick & Ma (2020) on callable bull/bear contracts.',
 'Expiry effects: Ni, Pearson & Poteshman (2005) on price clustering at expiry; Vipul (2005) for India.',
 'Indian market structure: Nawn & Banerjee (2019) on proprietary algos; Agarwal, Ghosh, Prabhala & Zhao (2025) on retail options trading.',
 'State the three hypotheses exactly as pre-specified (do not rephrase after seeing results): H1 settlement link — after 3 Aug, expiry-day closes of settlement-linked stocks revert more overnight; H2 auction efficiency — on ordinary days CAS reduces reversal for derivative stocks; H3 (CEET) — expiry-day exceedance rates rise above the nominal level under CAS settlement.']));
// 4
kids.push(H1('4. Data and Sample'));
kids.push(...notes([
 `Source: BSE equity cash-segment UDiFF bhavcopy files, one per trading day, ${T2.date_range[0]} to ${T2.date_range[1]} (${T2.pre_days} pre-CAS and ${T2.post_days} post-CAS days with a next-day open). Fields: open, high, low, close, last traded price, previous close, volume, turnover.`,
 'Derivative universe: 208 NSE stock-derivative underlyings on 31 Jul 2026 (NSE F&O bhavcopy), mapped to BSE by ISIN. Sensex constituents: 30 stocks, unchanged in the sample (June 2026 review made no Sensex change) — confirm the list against the BSE/Asia Index factsheet.',
 'Screens (pre-period only, to avoid look-ahead): price ≥ ₹20; traded on ≥95% of pre-period days; median pre-period BSE turnover ≥ ₹50 lakh; drop corporate-action days (exchange-adjusted previous close differs from close) and overnight moves ≥20%.',
 `Final sample: ${T2.stocks['Sensex 30']} Sensex, ${T2.stocks['Other F&O']} other derivative and ${T2.stocks['Non-F&O']} non-derivative stocks; 148,666 stock-days.`,
 'First-stage validation (Figure 1): the share of derivative stocks whose official close equals the last trade jumps from 58.2% to 96.9% on BSE (on NSE, 1.4% on 31 Jul to 100% on 4 Aug), while non-derivative stocks move from 40.0% to 32.2%. This shows the treatment hit the intended stocks only.',
 'State why BSE: public files downloadable without breaching exchange terms; BSE is the settlement venue for Sensex options; NSE replication left for future work (or add it if you download NSE files manually).']));
kids.push(cap('Table 2. Sample composition'));
const sd=T2.stockdays;
kids.push(table(['Group','Stocks','Stock-days pre','Stock-days post','Closing mechanism after 3 Aug'],[
 ['Sensex 30',T2.stocks['Sensex 30'],sd['0']['Sensex 30'].toLocaleString('en-IN'),sd['1']['Sensex 30'].toLocaleString('en-IN'),'CAS'],
 ['Other derivative stocks',T2.stocks['Other F&O'],sd['0']['Other F&O'].toLocaleString('en-IN'),sd['1']['Other F&O'].toLocaleString('en-IN'),'CAS'],
 ['Non-derivative stocks',T2.stocks['Non-F&O'],sd['0']['Non-F&O'].toLocaleString('en-IN'),sd['1']['Non-F&O'].toLocaleString('en-IN'),'VWAP (unchanged)'],
 ['Trading days','',T2.pre_days,T2.post_days,''],
 ['Sensex expiry days (Thu)','',T2.sx_exp['0'],T2.sx_exp['1'],''],
 ['NSE expiry days (Tue)','',T2.nse_exp['0'],T2.nse_exp['1'],'']],[2600,1000,1700,1700,2026]));
kids.push(tnote('Note. Pre period 8 Apr–31 Jul 2026; post period 3 Aug–27 Nov 2026. Source: BSE bhavcopy; derivative list from NSE F&O bhavcopy of 31 Jul 2026.'));
kids.push(img('out/fig/fig1_first_stage.png',580,268));
kids.push(figcap('Figure 1. Share of official closing prices equal to the last traded price, BSE, by group. Vertical line: CAS go-live (3 Aug 2026).'));
// 5
kids.push(H1('5. Methodology'));
kids.push(...notes(['Define each symbol after its equation in your own words. Keep equations as below.']));
kids.push(EQ('ECDIᵢₜ = −10⁴ · rᴼᴺᵢ,ₜ₊₁ · sgn(rᴼᶜᵢₜ),   rᴼᶜᵢₜ = ln(Cᵢₜ/Oᵢₜ),   rᴼᴺᵢ,ₜ₊₁ = ln(Oᵢ,ₜ₊₁/PCᵢ,ₜ₊₁)',1));
kids.push(EQ('ECDIᵢₜ = αᵢ + δₜ + β·(FOᵢ × Postₜ) + εᵢₜ   (non-expiry days)',2));
kids.push(EQ('ECDIᵢₜ = αᵢ + δₜ + γ₁·(SXᵢ×Expₜ) + γ₂·(SXᵢ×Postₜ) + γ₃·(SXᵢ×Expₜ×Postₜ) + εᵢₜ   (derivative stocks)',3));
kids.push(EQ('ECDIᵢₜ = αᵢ + δₜ + θ₁·(FOᵢ×NExpₜ) + θ₂·(FOᵢ×Postₜ) + θ₃·(FOᵢ×NExpₜ×Postₜ) + εᵢₜ   (all stocks)',4));
kids.push(EQ('q̂ᵢ,ᵣ = the ⌈(n+1)(1−α)⌉-th smallest of {ECDIᵢₜ : t non-expiry, regime r},   Eᵢₜ = 1[ECDIᵢₜ > q̂ᵢ,ᵣ]',5));
kids.push(...notes([
 'ECDI (Expiry-Close Distortion Index): positive when the day’s move into the official close reverses by the next open. PC is the exchange-adjusted previous close, so splits and bonuses do not create false reversals.',
 'Date fixed effects absorb market-wide news on each day, including what happens on all stocks on expiry days; stock fixed effects absorb stock-level differences in reversal.',
 'Standard errors are clustered by stock and by date (Cameron, Gelbach & Miller, 2011). With 79–80 days per period, date clustering is what matters.',
 'CEET (Conformal Expiry Exceedance Test): for each stock and regime, calibrate a split-conformal upper band on non-expiry days with α = 0.10 (Vovk et al., 2005). If expiry days were exchangeable with ordinary days, the exceedance rate would be at most α. Test with Kupiec (1995); compare regimes with Fisher’s exact test; for derivative vs control stocks use a linear probability model with date-clustered errors.',
 'Say clearly that the analysis plan, including all three primary tests and three robustness checks, was fixed before any outcome regression was run, and label anything else exploratory.']));
// 6
kids.push(H1('6. Results'));
kids.push(cap('Table 3. Mean ECDI (bps) by group, day type and period'));
const t3rows=t3.map(r=>[r[0],r[1],r[2]=='0'?'Pre':'Post',r[3],r[4],Number(r[5]).toLocaleString('en-IN')]);
kids.push(table(['Group','Day type','Period','Mean','SD','N'],t3rows,[2000,2400,1000,1100,1100,1426]));
kids.push(tnote('Note. ECDI = −10,000 × next-day overnight return × sign of same-day open-to-close return. Positive values indicate that the closing move reverses overnight.'));
kids.push(cap('Table 4. Difference-in-differences estimates of the effect of CAS on ECDI (bps)'));
kids.push(table(['','(1) E1: ordinary days','(2) E2: Sensex expiry','(3) E2b: NSE expiry'],[
 ['FO × Post',cs(R.E1,'fo_post'),'',cs(R.E2b,'fo_post')],
 ['','p = '+pv(R.E1,'fo_post'),'','p = '+pv(R.E2b,'fo_post')],
 ['SX × Exp','',cs(R.E2,'sxXexp'),''],['SX × Post','',cs(R.E2,'sx_post'),''],
 ['SX × Exp × Post','',cs(R.E2,'sx_exp_post'),''],['','','p = '+pv(R.E2,'sx_exp_post'),''],
 ['FO × NExp','','',cs(R.E2b,'fo_nexp')],
 ['FO × NExp × Post','','',cs(R.E2b,'fo_nexp_post')],['','','','p = '+pv(R.E2b,'fo_nexp_post')],
 ['Sample','All stocks, non-expiry days','Derivative stocks, all days','All stocks, all days'],
 ['Stock / date FE','Yes / Yes','Yes / Yes','Yes / Yes'],
 ['Observations',R.E1.N.toLocaleString('en-IN'),R.E2.N.toLocaleString('en-IN'),R.E2b.N.toLocaleString('en-IN')],
 ['Stocks / days',`${R.E1.stocks} / ${R.E1.days}`,`${R.E2.stocks} / ${R.E2.days}`,`${R.E2b.stocks} / ${R.E2b.days}`]],[2200,2300,2300,2226]));
kids.push(tnote('Note. Standard errors in parentheses, clustered by stock and date. FO: derivative stock; SX: Sensex constituent; Exp: Sensex expiry day; NExp: NSE expiry day; Post: on or after 3 Aug 2026. Terms absorbed by fixed effects are omitted.'));
kids.push(img('out/fig/fig2_expiry_gap.png',580,268));
kids.push(figcap('Figure 2. Cross-sectional mean ECDI of derivative minus non-derivative stocks on each NSE expiry day (bps). Horizontal lines: period means (0.4 bps pre, 10.2 bps post).'));
kids.push(cap('Table 5. Conformal Expiry Exceedance Test (α = 0.10)'));
kids.push(table(['Group (expiry days tested)','Pre: exceed / n (rate)','Post: exceed / n (rate)','Kupiec p (pre / post)','Post vs pre'],[
 ['Sensex 30 (Sensex expiry)',`${e3.Sensex_pre.exceed}/${e3.Sensex_pre.n} (${pct(e3.Sensex_pre.rate)})`,`${e3.Sensex_post.exceed}/${e3.Sensex_post.n} (${pct(e3.Sensex_post.rate)})`,`${e3.Sensex_pre.kupiec_p} / ${e3.Sensex_post.kupiec_p}`,`Fisher p = ${e3.fisher_Sensex_post_vs_pre}`],
 ['Other derivative (Sensex expiry; placebo)',`${e3.otherFO_pre.exceed}/${e3.otherFO_pre.n} (${pct(e3.otherFO_pre.rate)})`,`${e3.otherFO_post.exceed}/${e3.otherFO_post.n} (${pct(e3.otherFO_post.rate)})`,`${e3.otherFO_pre.kupiec_p} / ${e3.otherFO_post.kupiec_p}`,`Fisher p = ${e3.fisher_otherFO_post_vs_pre}`],
 ['Derivative stocks (NSE expiry)†',`${e3b.FO_pre.exceed}/${e3b.FO_pre.n} (${pct(e3b.FO_pre.rate)})`,`${e3b.FO_post.exceed}/${e3b.FO_post.n} (${pct(e3b.FO_post.rate)})`,'<0.001 / <0.001',`Diff vs controls: +${(100*e3b.LPM_fo_x_post.coef).toFixed(1)} pp`],
 ['Non-derivative stocks (NSE expiry)†',`${e3b.nonFO_pre.exceed}/${e3b.nonFO_pre.n} (${pct(e3b.nonFO_pre.rate)})`,`${e3b.nonFO_post.exceed}/${e3b.nonFO_post.n} (${pct(e3b.nonFO_post.rate)})`,'<0.001 / 0.001',`p = ${e3b.LPM_fo_x_post.p} (SE ${e3b.LPM_fo_x_post.se})`]],[2600,1700,1700,1400,1626]));
kids.push(tnote('Note. Bands calibrated per stock and regime on non-expiry days. † Exploratory (not in the pre-specified plan). Difference vs controls from a linear probability model of exceedance on FO × Post with date-clustered errors. Pre-period NSE-expiry rates below α show that expiry days are not fully exchangeable with ordinary days; inference therefore rests on the change across regimes, not on the level.'));
kids.push(img('out/fig/fig3_ceet.png',580,268));
kids.push(figcap('Figure 3. Expiry-day exceedance rates of conformal bands calibrated on non-expiry days, before and after CAS.'));
kids.push(...notes([
 'Walk through Table 3 first (raw means), then Table 4: E1 small and insignificant → H2 not supported; E2 positive but imprecise → H1 not supported for the Sensex-specific design; E2b +10.7 bps, p = 0.027 → support for H1 at the NSE expiry.',
 'Give economic size: 10.7 bps of overnight reversal per stock per expiry day; compare with the pre-period cross-sectional SD (Table 3) and with the 0.4 bps pre-period expiry gap.',
 'Table 5: Sensex exceedance rises from 10.2% (exactly the nominal level) to 13.5% (Kupiec p = 0.011) while the placebo group is flat at 9.9%; the direct post-vs-pre test is p = 0.12 — say “points the same way but is not conclusive”.',
 'Discuss why NSE expiries show more than Sensex expiries: NSE weekly Nifty and monthly stock derivatives carry most index and stock-option open interest; BSE closes of the same stocks are tied to NSE by arbitrage. This is an interpretation, so mark it as one.',
 'Multiple testing: three primary tests; Bonferroni threshold 0.017; E2b (p = 0.027) does not pass it. State this yourself before a reviewer does.']));
// 7
kids.push(H1('7. Robustness'));
const rb=(k,c)=>R[k]?`${R[k][c].coef.toFixed(2)} (p=${R[k][c].p.toFixed(3)})`:'';
kids.push(cap('Table 6. Robustness of the main coefficients (bps, p-value)'));
kids.push(table(['Check','E1: FO × Post','E2: SX × Exp × Post','E2b: FO × NExp × Post'],[
 ['Baseline',rb('E1','fo_post'),rb('E2','sx_exp_post'),rb('E2b','fo_nexp_post')],
 ['R1: post window 3 Aug–4 Sep only',rb('E1_R1','fo_post'),rb('E2_R1','sx_exp_post'),rb('E2b_R1','fo_nexp_post')],
 ['R2: drop 10 Sep 2026',rb('E1_R2','fo_post'),rb('E2_R2','sx_exp_post'),rb('E2b_R2','fo_nexp_post')],
 ['R3: placebo go-live 1 Jun 2026 (pre data)',rb('E1_R3placebo','fo_post'),rb('E2_R3placebo','sx_exp_post'),rb('E2b_R3placebo','fo_nexp_post')],
 ['Exploratory: drop launch week 3–7 Aug','','',`${X.drop_launch_week_3to7Aug[0]} (p=${X.drop_launch_week_3to7Aug[1]})`],
 ['Exploratory: leave one post expiry out (17 runs)','','',`${X.leave_one_post_expiry_out.coef_min} to ${X.leave_one_post_expiry_out.coef_max} (max p=${X.leave_one_post_expiry_out.p_max})`]],[3400,1900,1900,1826]));
kids.push(tnote('Note. Same specifications and clustering as Table 4. R1 excludes the period after the 7 Sep 2026 pre-open change; it has only five post-period NSE expiries.'));
kids.push(...notes([
 'Placebo (R3) gives no effect for any coefficient — the triple difference does not appear spuriously at a fake date.',
 'R1 keeps the sign and size of E2b but loses precision (five post expiries). Say it is a power problem, not a reversal of the finding.',
 'The launch week (first expiry 4 Aug: +40.7 bps gap) is not driving the result: excluding it gives 8.9 bps (p = 0.055).',
 'List what you could not test: intraday auction order book, order imbalance and participant identity (not public).']));
// 8
kids.push(H1('8. Policy Implications'));
kids.push(...notes([
 'The evidence supports SEBI’s split design: no measurable gain or loss in ordinary-day closing quality from CAS, but more overnight reversal of expiry-day closes when settlement was tied to the auction.',
 'Recommendation 1: keep the price-discovery mechanism for the close separate from the settlement-price mechanism for derivatives — consistent with the Italian reference-price design (Kandel et al., 2012).',
 'Recommendation 2: exchanges/SEBI can publish ECDI daily for expiry days from public end-of-day data as a low-cost integrity indicator for surveillance.',
 'Recommendation 3: the 7 Dec 2026 reversion is a reverse experiment. Pre-commit to re-estimating Table 4 on Dec 2026–Mar 2027 data: if the expiry gap disappears, the mechanism is confirmed.',
 'Do not claim manipulation. Overnight reversal is also what liquidity provision at the close produces; say the paper measures integrity of the settlement price, not intent.']));
// 9
kids.push(H1('9. Conclusion'));
kids.push(...notes(['Restate the question, the two answers and the magnitude; list limitations (daily data, BSE prices, 16–17 expiries per regime, multiple testing, exchangeability); end with the reverse-experiment agenda.']));
kids.push(H2('AI-use disclosure'));
kids.push(...notes(['The CFP asks for an AI disclosure statement. State truthfully which tools were used and for what (for example, coding assistance and literature search), and that all analysis choices, text and references were checked by the authors.']));
// References
kids.push(H1('References'));
const refs=[
 'Agarwal, V., Ghosh, P., Prabhala, N., & Zhao, H. (2025). Animal spirits on steroids: Evidence from retail options trading in India (CFR Working Paper No. 25-09). Centre for Financial Research, University of Cologne.',
 'Cameron, A. C., Gelbach, J. B., & Miller, D. L. (2011). Robust inference with multiway clustering. Journal of Business & Economic Statistics, 29(2), 238–249. https://doi.org/10.1198/jbes.2010.07136',
 'Christoffersen, P. F. (1998). Evaluating interval forecasts. International Economic Review, 39(4), 841–862.',
 'Comerton-Forde, C., & Putniņš, T. J. (2011). Measuring closing price manipulation. Journal of Financial Intermediation, 20(2), 135–158. https://doi.org/10.1016/j.jfi.2010.03.003',
 'Hillion, P., & Suominen, M. (2004). The manipulation of closing prices. Journal of Financial Markets, 7(4), 351–375. https://doi.org/10.1016/j.finmar.2004.04.002',
 'Kandel, E., Rindi, B., & Bosetti, L. (2012). The effect of a closing call auction on market quality and trading strategies. Journal of Financial Intermediation, 21(1), 23–49. https://doi.org/10.1016/j.jfi.2011.03.002',
 '[VERIFY volume: 2 or 3] Kupiec, P. H. (1995). Techniques for verifying the accuracy of risk measurement models. Journal of Derivatives, 3(2), 73–84.',
 'Lei, A. C. H., Yick, M. H. Y., & Ma, X. (2020). Callable bull/bear contracts, call auction sessions, and price manipulations: Evidence from Hong Kong. Journal of Futures Markets, 40(11), 1731–1750.',
 'Nawn, S., & Banerjee, A. (2019). Do proprietary algorithmic traders withdraw liquidity during market stress? Financial Management, 48(2), 641–676.',
 'Ni, S. X., Pearson, N. D., & Poteshman, A. M. (2005). Stock price clustering on option expiration dates. Journal of Financial Economics, 78(1), 49–87. https://doi.org/10.1016/j.jfineco.2004.08.005',
 'Pagano, M. S., & Schwartz, R. A. (2003). A closing call’s impact on market quality at Euronext Paris. Journal of Financial Economics, 68(3), 439–484. https://doi.org/10.1016/S0304-405X(03)00073-4',
 '[VERIFY article number/DOI] Park, S. G., Suen, W., & Wan, K.-M. (2022). Call auction design and closing price manipulation: Evidence from the Hong Kong stock exchange. Journal of Financial Markets, 58.',
 'Securities and Exchange Board of India. (2026a, January 16). Introduction of Closing Auction Session (CAS) in the equity cash segment and certain modifications in the pre-open auction session (Circular HO/47/11/11(3)2025-MRD-POD2/I/2765/2026).',
 'Securities and Exchange Board of India. (2026b, October 15). Review of certain aspects of the Closing Auction Session, market timings and settlement methodology for derivatives contracts (Circular HO/47/11/11(3)2025-MRD-POD2/I/23843/2026).',
 'Vipul. (2005). Futures and options expiration-day effects: The Indian evidence. Journal of Futures Markets, 25(11), 1045–1065.',
 '[VERIFY edition details] Vovk, V., Gammerman, A., & Shafer, G. (2005). Algorithmic learning in a random world. Springer.'];
refs.forEach(r=>kids.push(new Paragraph({spacing:{line:360,after:80},indent:{left:720,hanging:720},children:[new TextRun({text:r,font:F,size:24,highlight:r.startsWith('[')?'yellow':undefined})]})));
kids.push(H1('Appendix A. Data sources and reproducibility'));
kids.push(P('BSE equity cash-segment bhavcopy (UDiFF), https://www.bseindia.com/download/BhavCopy/Equity/, daily files 1 Apr–30 Nov 2026. BSE equity-derivatives bhavcopy (UDiFF) for Sensex expiry dates. NSE F&O bhavcopy and NSE equity bhavcopy of 31 July 2026 for the list of derivative underlyings and ISIN mapping. SEBI circulars as listed in the references. Analysis code (Python) and the frozen analysis plan are available from the authors on request [replace with an anonymous repository link for review].',{align:AlignmentType.LEFT}));
const doc=new Document({
 styles:{default:{document:{run:{font:F,size:24}}},paragraphStyles:[
  {id:'Heading1',name:'Heading 1',basedOn:'Normal',next:'Normal',quickFormat:true,run:{font:F,size:26,bold:true},paragraph:{spacing:{before:320,after:160},keepNext:true,outlineLevel:0}},
  {id:'Heading2',name:'Heading 2',basedOn:'Normal',next:'Normal',quickFormat:true,run:{font:F,size:24,bold:true},paragraph:{spacing:{before:200,after:120},keepNext:true,outlineLevel:1}}]},
 numbering:{config:[{reference:'notes',levels:[{level:0,format:LevelFormat.BULLET,text:'–',alignment:AlignmentType.LEFT,style:{paragraph:{indent:{left:540,hanging:270}}}}]}]},
 sections:[{properties:{page:{size:{width:11906,height:16838},margin:{top:1440,bottom:1440,left:1440,right:1440}}},
  footers:{default:new Footer({children:[new Paragraph({alignment:AlignmentType.CENTER,children:[new TextRun({children:[PageNumber.CURRENT],font:F,size:20})]})]})},
  children:kids}]});
Packer.toBuffer(doc).then(b=>{fs.writeFileSync('manuscript/CAS_expiry_paper_scaffold.docx',b);console.log('ok')});
