"""Fabrique produits.json, ciqual.json et les 25 tranches de p/. Lit ok.json et waistline_ciqual.json."""
import json,re,os
O=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','')
n=lambda v:int(v) if v==int(v) else v
def dump(path,rows): open(O+path,'w').write('[\n'+',\n'.join(json.dumps(r,ensure_ascii=False,separators=(',',':')) for r in rows)+'\n]')
R=json.load(open('ok.json')); R=[r for r in R if r[0]>=2]
line=lambda r:[r[1],r[2],r[3]]+[n(x) for x in r[4:10]]
sh=[[] for _ in range(25)]
for r in R: sh[int(r[1][-3:-1])%25].append(line(r))
for i,s in enumerate(sh): dump(f'p/{i:02d}.json',s)
# index de recherche : les plus scannés, un seul par nom+marque
seen=set();T=[]
for r in R:
    k=(re.sub(r'\W','',r[2].lower()),re.sub(r'\W','',r[3].lower()))
    if k in seen: continue
    seen.add(k);T.append(line(r))
    if len(T)==30000: break
dump('produits.json',T)
x=json.load(open('waistline_ciqual.json'))['foodList']; C=[];bad=0
def g(v):
    try: return round(float(str(v).replace(',','.').replace('<','')),1)
    except: return 0
for a in x:
    N=a['nutrition']; k=g(N.get('calories')); m=[g(N.get(q)) for q in('proteins','carbohydrates','fat','fiber')]
    if k<=0 and sum(m)>2: k=round(4*m[0]+4*m[1]+9*m[2]+2*m[3])
    est=4*m[0]+4*m[1]+9*m[2]+2*m[3]
    if k>40 and est<k*.5 and 'alcool' not in a['brand'].lower() and 'Alcool' not in a['name']: bad+=1
    if k<=0 and 'alcool' in (a['brand']+a['name']).lower() and 'sans alcool' not in a['name'].lower(): continue
    C.append(['c'+a['uniqueId'],a['name'],a['brand'].replace('CIQUAL - ','')]+[n(round(k))]+[n(v) for v in m]+[0])
dump('ciqual.json',C); print(len(R),len(T),len(C),'douteux',bad)
