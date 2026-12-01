"""Build stock-day panel from BSE UDiFF bhavcopies. Outputs out/panel.parquet"""
import pandas as pd, numpy as np, glob
fs=sorted(glob.glob('data/bse_cm/*.csv'))
cols=['TradDt','FinInstrmId','ISIN','TckrSymb','SctySrs','OpnPric','HghPric','LwPric','ClsPric','LastPric','PrvsClsgPric','TtlTradgVol','TtlTrfVal','TtlNbOfTxsExctd']
p=pd.concat([pd.read_csv(f,usecols=cols) for f in fs],ignore_index=True)
p.columns=['date','scrip','isin_code','sym','series','O','H','L','C','LTP','PC','vol','val','ntr']
p['date']=pd.to_datetime(p.date)
# F&O universe (NSE stock-derivative underlyings on 31 Jul 2026, mapped by ISIN)
fo=set(pd.read_csv('data/ref/fno_underlyings_20260731.csv').symbol)
ncm=pd.read_csv('data/ref/nse_cm_20260731.csv.zip')
fo_isin=set(ncm[ncm.TckrSymb.isin(fo)&(ncm.SctySrs=='EQ')].ISIN)
print('F&O symbols',len(fo),'mapped ISINs',len(fo_isin))
p['fo']=p['isin_code'].isin(fo_isin).astype(int)
sx=set(pd.read_csv('data/ref/sensex30.csv').scrip); p['sensex']=p.scrip.isin(sx).astype(int)
print('sensex found',p[p.sensex==1].scrip.nunique(),'| sensex not F&O:',p[(p.sensex==1)&(p.fo==0)].sym.unique())
days=np.sort(p.date.unique()); p=p.sort_values(['scrip','date'])
# next-day open & next-day prev close (exchange-adjusted for corporate actions)
g=p.groupby('scrip')
p['O_next']=g.O.shift(-1); p['PC_next']=g.PC.shift(-1); p['date_next']=g.date.shift(-1)
nxt=dict(zip(days[:-1],days[1:])); p=p[p.date_next==p.date.map(nxt)]  # require trade on next trading day
p['r_oc']=np.log(p.C/p.O); p['r_on']=np.log(p.O_next/p.PC_next)
p['ca_flag']=(abs(p.PC_next/p.C-1)>0.001)  # prev close adjusted => corporate action; drop
p['close_eq_ltp']=(p.C==p.LTP).astype(int)
p.to_parquet('out/panel_raw.parquet'); print(p.shape, p.date.min(), p.date.max())
