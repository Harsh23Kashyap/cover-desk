import json
from pathlib import Path
cases=[]
patterns=['aligned','disjoint-first','disjoint-last','duplicate-small','duplicate-large','sparse-range']
for pattern in patterns:
 for n in [16,32,64,128]:
  for seed in range(4):
   rels=[]
   for rel in range(3):
    rows=[]
    for x in range(8):
     width=n if rel!=1 else max(1,n//2)
     for i in range(width):
      z=(i+seed+x)%width
      if pattern=='disjoint-first' and rel==1:z+=n*4
      if pattern=='disjoint-last' and rel==2:z+=n*4
      if pattern=='duplicate-small' and rel==1:z%=4
      if pattern=='duplicate-large' and rel==2:z%=4
      if pattern=='sparse-range':z=z*97+rel
      rows.append([x,z,len(rows)])
    rels.append(rows)
   cases.append(dict(id=f'{pattern}-{n}-{seed}',pattern=pattern,size=n,seed=seed,r=list(range(8)),relations=rels))
Path('study/cohort.json').write_text(json.dumps(cases,separators=(',',':'))+'\n')
