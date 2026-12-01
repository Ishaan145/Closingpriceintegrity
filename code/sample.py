"""Sample construction, expiry calendar, outcome (ECDI). Outputs out/sample.parquet"""
import pandas as pd, numpy as np, glob
p=pd.read_parquet('out/panel_raw.parquet')
PRE0,GO,END=pd.Timestamp('2026-04-08'),pd.Timestamp('2026-08-03'),pd.Timestamp('2026-11-27')
p=p[(p.date>=PRE0)&(p.date<=END)&(~p.ca_flag)&(p.C>=20)]
p['post']=(p.date>=GO).astype(int)
days=np.sort(p.date.unique()); nd=len(days)
# liquidity screen on PRE period only (no look-ahead into treatment)
pre=p[p.post==0]
liq=pre.groupby('scrip').agg(ndays=('date','size'),medval=('val','median'))
keep=liq[(liq.ndays>=0.95*pre.date.nunique())&(liq.medval>=5e6)].index   # traded >=95% of pre days, median BSE turnover >= Rs 50 lakh
p=p[p.scrip.isin(keep)]
print('stocks kept: F&O',p[p.fo==1].scrip.nunique(),'non-F&O',p[p.fo==0].scrip.nunique(),'Sensex',p[p.sensex==1].scrip.nunique())
# expiry calendar
fo=pd.concat([pd.read_csv(f) for f in glob.glob('data/bse_fo/*.csv')])
sx_exp=set(pd.to_datetime(fo[(fo.TckrSymb=='SENSEX')].XpryDt).unique())
tradedays=pd.DatetimeIndex(days)
def nse_tue(d):   # NSE weekly expiry: Tuesday, or previous trading day if holiday
    out=set()
    for t in pd.date_range(PRE0,END,freq='W-TUE'):
        c=t
        while c not in tradedays and c>PRE0: c-=pd.Timedelta(days=1)
        out.add(c)
    return out
nse_exp=nse_tue(None)
p['sx_exp']=p.date.isin(sx_exp).astype(int); p['nse_exp']=p.date.isin(nse_exp).astype(int)
p['any_exp']=((p.sx_exp+p.nse_exp)>0).astype(int)
print('Sensex expiry days pre/post:',p[p.sx_exp==1].groupby('post').date.nunique().to_dict(),'| NSE Tue expiry pre/post:',p[p.nse_exp==1].groupby('post').date.nunique().to_dict())
# Outcome: Expiry-Close Distortion Index (bps): overnight reversal of the day's open-to-close move
p['ecdi']=-1e4*p.r_on*np.sign(p.r_oc)
p['abs_on']=1e4*p.r_on.abs()
p=p[p.r_on.abs()<0.2]
p.to_parquet('out/sample.parquet')
# first stage: share of closes equal to last trade
fs=p.groupby(['date','fo']).close_eq_ltp.mean().unstack(); fs.columns=['nonFO','FO']; fs.to_csv('out/first_stage.csv')
print(fs.groupby(fs.index>=GO).mean().round(3))
print('rows',len(p))
