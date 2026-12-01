"""EXPLORATORY (not in ANALYSIS_PLAN.md): E2b without CAS launch week; leave-one-expiry-out range"""
import pandas as pd, numpy as np, json
from linearmodels.panel import PanelOLS
S=pd.read_parquet('out/sample.parquet')
S['fo_nexp']=S.fo*S.nse_exp; S['fo_post']=S.fo*S.post; S['fo_nexp_post']=S.fo_nexp*S.post
def run(d):
    d=d.set_index(['scrip','date']); r=PanelOLS(d.ecdi,d[['fo_nexp','fo_post','fo_nexp_post']],entity_effects=True,time_effects=True,drop_absorbed=True).fit(cov_type='clustered',cluster_entity=True,cluster_time=True)
    return round(r.params['fo_nexp_post'],2),round(r.pvalues['fo_nexp_post'],4)
out={}
out['drop_launch_week_3to7Aug']=run(S[~S.date.between('2026-08-03','2026-08-07')])
post_exp=sorted(S[(S.nse_exp==1)&(S.post==1)].date.unique())
loo=[run(S[S.date!=d]) for d in post_exp]
out['leave_one_post_expiry_out']={'coef_min':min(c for c,p in loo),'coef_max':max(c for c,p in loo),'p_max':max(p for c,p in loo),'n_dropped_runs':len(loo)}
print(json.dumps(out,indent=1)); json.dump(out,open('out/exploratory.json','w'),indent=1)
