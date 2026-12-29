import json,openpyxl
from PIL import Image,ImageDraw
w=openpyxl.load_workbook('/mnt/user-data/outputs/KSEB_Sub_Engineer_Master_Study_Tracker.xlsx')
rows=lambda s:[r for r in w[s].iter_rows(min_row=4,values_only=True) if r[0] and (s!='PYQ_Analysis' or r[3])]
D={'topics':[{'id':r[0],'m':r[1],'t':r[3],'s':r[4],'w':r[5]} for r in rows('Syllabus')],
'formulas':[{'id':r[0],'sub':r[1],'n':r[2],'f':r[3],'u':r[4],'c':r[5]} for r in rows('Formulas')],
'pyq':[{'no':r[2],'q':r[3],'a':r[4],'t':r[7] or 'Unmapped'} for r in rows('PYQ_Analysis')]}
json.dump(D,open('data.json','w'),separators=(',',':'))
for n in (192,512):
    i=Image.new('RGB',(n,n),'#1f4e78');ImageDraw.Draw(i).polygon([(n*x,n*y) for x,y in ((.58,.1),(.28,.56),(.47,.56),(.4,.9),(.72,.42),(.52,.42))],fill='#ffd54a');i.save(f'icon{n}.png')
print({k:len(v) for k,v in D.items()})
