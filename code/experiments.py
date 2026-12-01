"""E1, E2, E2b, E3 + robustness R1–R3, exactly as in ANALYSIS_PLAN.md"""
import pandas as pd, numpy as np, json
from linearmodels.panel import PanelOLS
from scipy import stats
S=pd.read_parquet('out/sample.parquet'); GO=pd.Timestamp('2026-08-03')
R={}
def fe(df, rhs, name):
    d=df.set_index(['scrip','date']).copy()
    m=PanelOLS(d['ecdi'], d[rhs], entity_effects=True, time_effects=True, drop_absorbed=True)
    r=m.fit(cov_type='clustered', cluster_entity=True, cluster_time=True)
    out={k:{'coef':round(r.params[k],3),'se':round(r.std_errors[k],3),'t':round(r.tstats[k],2),'p':round(r.pvalues[k],4)} for k in r.params.index}
    out['N']=int(r.nobs); out['stocks']=int(d.index.get_level_values(0).nunique()); out['days']=int(d.index.get_level_values(1).nunique())
    R[name]=out; print(name, json.dumps(out)); return r
def add(df):
    df=df.copy(); df['fo_post']=df.fo*df.post; df['sxXexp']=df.sensex*df.sx_exp
    df['sx_post']=df.sensex*df.post; df['sx_exp_post']=df.sxXexp*df.post
    df['fo_nexp']=df.fo*df.nse_exp; df['fo_nexp_post']=df.fo_nexp*df.post
    return df
S=add(S)
def E1(d,tag=''): fe(d[d.any_exp==0],['fo_post'],'E1'+tag)
def E2(d,tag=''): fe(d[d.fo==1],['sxXexp','sx_post','sx_exp_post'],'E2'+tag)
def E2b(d,tag=''): fe(d,['fo_nexp','fo_post','fo_nexp_post'],'E2b'+tag)
# raw means for transparency
tab=S.assign(grp=np.where(S.sensex==1,'Sensex',np.where(S.fo==1,'F&O other','non-F&O'))).groupby(['grp','post','sx_exp']).ecdi.agg(['mean','count']).round(2)
print(tab); tab.to_csv('out/raw_means.csv')
E1(S); E2(S); E2b(S)
# Robustness
r1=S[(S.post==0)|(S.date<=pd.Timestamp('2026-09-04'))]; E1(r1,'_R1'); E2(r1,'_R1'); E2b(r1,'_R1')
r2=S[S.date!=pd.Timestamp('2026-09-10')]; E1(r2,'_R2'); E2(r2,'_R2'); E2b(r2,'_R2')
pl=S[S.post==0].copy(); pl['post']=(pl.date>=pd.Timestamp('2026-06-01')).astype(int); pl=add(pl); E1(pl,'_R3placebo'); E2(pl,'_R3placebo'); E2b(pl,'_R3placebo')
# E3: Conformal Expiry Exceedance Test
ALPHA=0.10; rows=[]
for (s,post),g in S[S.fo==1].groupby(['scrip','post']):
    cal=g[g.any_exp==0].ecdi.values; test=g[g.sx_exp==1].ecdi.values
    n=len(cal)
    if n<20 or len(test)==0: continue
    q=np.sort(cal)[min(n-1,int(np.ceil((n+1)*(1-ALPHA)))-1)]
    for v in test: rows.append({'scrip':s,'post':post,'sensex':int(g.sensex.iloc[0]),'exceed':int(v>q)})
C=pd.DataFrame(rows); e3={}
for sx in [1,0]:
    for post in [0,1]:
        x=C[(C.sensex==sx)&(C.post==post)]; k,n=int(x.exceed.sum()),len(x); ph=k/n
        lr=-2*((n-k)*np.log(1-ALPHA)+k*np.log(ALPHA)-(n-k)*np.log(1-ph)-k*np.log(ph)) if 0<k<n else np.nan
        e3[f"{'Sensex' if sx else 'otherFO'}_{'post' if post else 'pre'}"]={'exceed':k,'n':n,'rate':round(ph,4),'kupiec_LR':round(lr,2),'kupiec_p':round(1-stats.chi2.cdf(lr,1),4)}
    a=C[(C.sensex==sx)]; t=pd.crosstab(a.post,a.exceed); e3[f"fisher_{'Sensex' if sx else 'otherFO'}_post_vs_pre"]=round(stats.fisher_exact(t.values)[1],4)
R['E3_CEET']=e3;
rows=[]
for (sc,post),g in S.groupby(['scrip','post']):
    cal=g[g.any_exp==0].ecdi.values; test=g[g.nse_exp==1].ecdi.values; n=len(cal)
    if n<20 or len(test)==0: continue
    q=np.sort(cal)[min(n-1,int(np.ceil((n+1)*(1-ALPHA)))-1)]
    rows+= [{'scrip':sc,'date':dt_,'post':post,'fo':int(g.fo.iloc[0]),'exceed':int(v>q)} for v,dt_ in zip(test,g[g.nse_exp==1].date)]
D=pd.DataFrame(rows); e3b={}
for fo_ in [1,0]:
    for post in [0,1]:
        x=D[(D.fo==fo_)&(D.post==post)]; k,n=int(x.exceed.sum()),len(x); ph=k/n
        lr=-2*((n-k)*np.log(1-ALPHA)+k*np.log(ALPHA)-(n-k)*np.log(1-ph)-k*np.log(ph))
        e3b[f"{'FO' if fo_ else 'nonFO'}_{'post' if post else 'pre'}"]={'exceed':k,'n':n,'rate':round(ph,4),'kupiec_p':round(1-stats.chi2.cdf(lr,1),4)}
    a=D[D.fo==fo_]; e3b[f"fisher_{'FO' if fo_ else 'nonFO'}"]=round(stats.fisher_exact(pd.crosstab(a.post,a.exceed).values)[1],4)
import statsmodels.formula.api as smf
lpm=smf.ols('exceed~fo*post',D).fit(cov_type='cluster',cov_kwds={'groups':D['date'].astype('int64')})
e3b['LPM_fo_x_post']={'coef':round(lpm.params['fo:post'],4),'se':round(lpm.bse['fo:post'],4),'p':round(lpm.pvalues['fo:post'],4),'note':'SE clustered by date'}
R['E3b_CEET_NSEexpiry_EXPLORATORY']=e3b; print('E3b',json.dumps(e3b,indent=1)); print(json.dumps(e3,indent=1))
json.dump(R,open('out/results.json','w'),indent=1)
