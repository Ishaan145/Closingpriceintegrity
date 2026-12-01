import pandas as pd, numpy as np, json, matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
plt.rcParams.update({'font.family':'serif','font.serif':['DejaVu Serif'],'font.size':10,'axes.spines.top':False,'axes.spines.right':False})
GO=pd.Timestamp('2026-08-03'); S=pd.read_parquet('out/sample.parquet'); R=json.load(open('out/results.json'))
# Fig 1 first stage
fs=pd.read_csv('out/first_stage.csv',parse_dates=['date']).set_index('date')
fig,ax=plt.subplots(figsize=(6.5,3))
ax.plot(fs.index,fs.FO,color='#1f3b73',lw=1.4,label='Stocks with derivatives (CAS from 3 Aug)')
ax.plot(fs.index,fs.nonFO,color='#b0622a',lw=1.4,ls='--',label='Stocks without derivatives (VWAP close)')
ax.axvline(GO,color='grey',lw=0.8); ax.set_ylim(0,1.05); ax.set_ylabel('Share of closes equal to last trade')
ax.legend(frameon=False,fontsize=8,loc='lower left'); fig.tight_layout(); fig.savefig('out/fig/fig1_first_stage.png',dpi=300)
# Fig 2 expiry-by-expiry gap on NSE Tuesday expiries
e=S[S.nse_exp==1].groupby(['date','fo']).ecdi.mean().unstack(); gap=(e[1]-e[0])
ne=S[S.any_exp==0].groupby(['date','fo']).ecdi.mean().unstack(); base=(ne[1]-ne[0])
fig,ax=plt.subplots(figsize=(6.5,3))
ax.bar(gap.index,gap.values,width=2.5,color=np.where(gap.index>=GO,'#1f3b73','#9aa8c4'))
for lo,hi in [(S.date.min(),GO-pd.Timedelta(days=1)),(GO,S.date.max())]:
    m=gap[(gap.index>=lo)&(gap.index<=hi)].mean(); ax.hlines(m,lo,hi,color='#b0622a',lw=1.2)
ax.axvline(GO,color='grey',lw=0.8); ax.axhline(0,color='black',lw=0.5)
ax.set_ylabel('ECDI gap, F&O minus non-F&O (bps)'); fig.tight_layout(); fig.savefig('out/fig/fig2_expiry_gap.png',dpi=300)
gap.to_csv('out/fig2_data.csv')
# Fig 3 CEET exceedance
c=R['E3_CEET']; d=R['E3b_CEET_NSEexpiry_EXPLORATORY']
labels=['Sensex\n(Sensex expiry)','Other F&O\n(Sensex expiry)','F&O\n(NSE expiry)','Non-F&O\n(NSE expiry)']
pre=[c['Sensex_pre']['rate'],c['otherFO_pre']['rate'],d['FO_pre']['rate'],d['nonFO_pre']['rate']]
post=[c['Sensex_post']['rate'],c['otherFO_post']['rate'],d['FO_post']['rate'],d['nonFO_post']['rate']]
x=np.arange(4); fig,ax=plt.subplots(figsize=(6.5,3))
ax.bar(x-0.18,pre,0.36,color='#9aa8c4',label='Pre (VWAP close)'); ax.bar(x+0.18,post,0.36,color='#1f3b73',label='Post (CAS, 3 Aug–27 Nov)')
ax.axhline(0.10,color='#b0622a',ls='--',lw=1,label='Nominal α = 0.10')
ax.set_xticks(x,labels,fontsize=8); ax.set_ylabel('Expiry-day exceedance rate'); ax.legend(frameon=False,fontsize=8)
fig.tight_layout(); fig.savefig('out/fig/fig3_ceet.png',dpi=300)
print('pre gap mean',round(gap[gap.index<GO].mean(),2),'post',round(gap[gap.index>=GO].mean(),2),'| non-expiry base pre',round(base[base.index<GO].mean(),2),'post',round(base[base.index>=GO].mean(),2))
print(gap.round(1).to_string())
