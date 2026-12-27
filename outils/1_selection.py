"""Écarte les fiches incomplètes ou incohérentes (kcal et macros qui ne collent pas). Lit fr.tsv, écrit ok.json."""
import re,json,collections,os,unicodedata,shutil
def f(x):
    try: v=float(x); return v if 0<=v<1e5 else None
    except: return None
rows=[];why=collections.Counter()
for l in open('fr.tsv',errors='replace'):
    c=l.rstrip('\n').split('\t')
    if len(c)<13: why['cols']+=1;continue
    code,name,br,q,sv,sc,k,p,g,fa,fi,su,kj=c
    k,p,g,fa,fi,kj,sv=map(f,(k,p,g,fa,fi,kj,sv)); sc=int(f(sc) or 0)
    if k is None and kj: k=kj/4.184
    if None in(k,p,g,fa): why['macros']+=1;continue
    if k>905 or p>100 or g>100 or fa>100 or p+g+fa>104: why['hors bornes']+=1;continue
    est=4*p+4*g+9*fa+2*(fi or 0)
    if abs(est-k)>max(30,.22*max(k,est)) and not (k<est and g>5): why['incohérent']+=1;continue   # polyols tolérés
    if abs(est-k)>max(60,.45*max(k,est)): why['incohérent']+=1;continue
    if not re.fullmatch(r'\d{8}|\d{12,14}',code): why['code']+=1;continue
    code=code.lstrip('0').zfill(13) if len(code)!=8 else code
    name=re.sub(r'\s+',' ',name).strip()[:70]; br=br.split(',')[0].strip()[:28]
    if len(name)<2: continue
    rows.append((sc,code,name,br,round(k),round(p,1),round(g,1),round(fa,1),round(fi or 0,1),round(sv) if sv and 3<=sv<=1000 else 0))
rows.sort(key=lambda r:-r[0]); seen=set(); R=[]
for r in rows:
    if r[1] in seen: continue
    seen.add(r[1]); R.append(r)
print(len(R),why); print([ (n,sum(r[0]>=n for r in R)) for n in(1,2,3,5,10,20)])
json.dump(R,open('ok.json','w'),ensure_ascii=False)
