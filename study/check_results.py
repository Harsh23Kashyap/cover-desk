import json
from collections import defaultdict
from pathlib import Path
cases=json.loads(Path('study/cohort.json').read_text())
records=json.loads(Path('results/records.json').read_text())
assert len(cases)==96 and len(records)==288
by={(r['case_id'],r['policy']):r for r in records}
assert len(by)==288
for c in cases:
 maps=[]
 for rows in c['relations']:
  d=defaultdict(list)
  for x,z,p in rows:d[x,z].append(p)
  maps.append(d)
 expected=[]
 for x in c['r']:
  for (sx,z),ss in maps[0].items():
   if sx!=x:continue
   for s in ss:
    for t in maps[1].get((x,z),[]):
     for u in maps[2].get((x,z),[]):expected.append([x,z,s,t,u])
 expected.sort()
 for arm in ['exact','estimate','fixed']:
  assert by[c['id'],arm]['output']==expected,(c['id'],arm)
summary={}
for arm in ['exact','estimate','fixed']:
 summary[arm]={k:sum(r[k] for r in records if r['policy']==arm) for k in ['index_rows','builds','probes','iterated']}
 summary[arm]['output_rows']=sum(len(r['output']) for r in records if r['policy']==arm)
deltas=[by[c['id'],'estimate']['index_rows']-by[c['id'],'exact']['index_rows'] for c in cases]
summary['primary']={'index_rows_delta':sum(deltas),'wins':sum(x<0 for x in deltas),'ties':sum(x==0 for x in deltas),'losses':sum(x>0 for x in deltas)}
summary['validation']={'cases':96,'arms':3,'outputs_verified':288,'independent_bag_join':True,'runtime_speedup_established':False}
Path('results/summary.json').write_text(json.dumps(summary,indent=2)+'\n')
print(json.dumps(summary,indent=2))
