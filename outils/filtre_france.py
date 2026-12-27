"""Lit l'en-tête de l'export Open Food Facts et écrit le filtre awk : produits vendus en France, 13 colonnes."""
import sys
c={n.strip():i+1 for i,n in enumerate(sys.stdin.readline().split('\t'))}
o=['code','product_name','brands','quantity','serving_quantity','unique_scans_n','energy-kcal_100g','proteins_100g','carbohydrates_100g','fat_100g','fiber_100g','sugars_100g','energy_100g']
print('$%d ~ /en:france/ && $%d!="" {print %s}'%(c['countries_tags'],c['product_name'],'"\\t"'.join('$%d'%c[k] for k in o)))
