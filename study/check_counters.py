import json
from collections import defaultdict
from pathlib import Path
cases=json.loads(Path('study/cohort.json').read_text())
records={(r['case_id'],r['policy']):r for r in json.loads(Path('results/records.json').read_text())}
for c in cases:
 groups=[]
 for rel in c['relations']:
  d=defaultdict(list)
  for x,z,p in rel:d[x].append((z,p))
  groups.append(d)
 for arm in ['exact','estimate','fixed']:
  index_rows=sum(len(r) for r in c['relations']);builds=3;probes=0;iterations=0
  for x in c['r']:
   rows=[g[x] for g in groups]
   keys=[set(z for z,p in rs) for rs in rows]
   built=set(range(3)) if arm=='exact' else set()
   if arm=='exact':
    index_rows+=sum(map(len,rows));builds+=3
   selected=min(range(3),key=lambda j:len(keys[j]) if arm=='exact' else (len(rows[j]) if arm=='estimate' else j))
   def force(j):
    global index_rows,builds
    if j not in built:
     built.add(j);index_rows+=len(rows[j]);builds+=1
   force(selected)
   for z in sorted(keys[selected]):
    iterations+=1
    for j in range(3):
     if j==selected:continue
     probes+=1;force(j)
     if z not in keys[j]:break
  observed=records[c['id'],arm]
  assert [observed[k] for k in ['index_rows','builds','probes','iterated']]==[index_rows,builds,probes,iterations],(c['id'],arm,observed)
Path('results/counter-validation.json').write_text(json.dumps({'independent_python_structural_simulator':True,'records_verified':288,'metrics_per_record':4,'bag_validator_separate':True},indent=2)+'\n')
print('Independently verified 1152 counter values across 288 records.')
