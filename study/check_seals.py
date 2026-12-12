from pathlib import Path
import hashlib,json
for name in ['FREEZE.json','FIRST_RESULTS.json']:
 d=json.loads(Path(name).read_text());d=d.get('files',d)
 for p,h in d.items():assert hashlib.sha256(Path(p).read_bytes()).hexdigest()==h,p
print('Prospective input/code and first result seals match.')
