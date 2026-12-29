import sys,os
from PIL import Image,ImageDraw,ImageFont,ImageFilter,ImageOps,ImageEnhance
D,S=sys.argv[1:3]; A=S+'/cand/';B=S+'/cand2/';O=D+'/plans/';os.makedirs(O,exist_ok=True)
F=ImageFont.truetype('/usr/share/fonts/opentype/inter/InterDisplay-Bold.otf',34)
def tag(im,t):
    d=ImageDraw.Draw(im,'RGBA');x,y=150,235;w=d.textlength(t,font=F)
    d.rectangle((x,y,x+w+36,y+58),fill=(27,27,24,205));d.text((x+18,y+8),t,font=F,fill=(241,234,219,255));return im
def cover(im,w,h,fx=.5,fy=.5): return ImageOps.fit(im,(w,h),Image.LANCZOS,centering=(fx,fy))
def photo(name,src,t,box=None,fx=.5,fy=.5,h=1350,full=False):
    im=ImageOps.exif_transpose(Image.open(src)).convert('RGB')
    if box: W,H=im.size; im=im.crop((int(box[0]*W),int(box[1]*H),int(box[2]*W),int(box[3]*H)))
    if full: o=cover(im,1080,1920,fx,fy)
    else:
        o=ImageEnhance.Brightness(cover(im,1080,1920,fx,fy).filter(ImageFilter.GaussianBlur(40))).enhance(.5)
        o.paste(cover(im,1080,h,fx,fy),(0,190))
    tag(o,t).save(O+name+'.jpg',quality=92)
def ia(name,box=None):
    im=Image.open(D+'/images-ia/'+name+'.jpg').convert('RGB'); n=name
    if box: W,H=im.size; im=im.crop((int(box[0]*W),int(box[1]*H),int(box[2]*W),int(box[3]*H))); n+='-2'
    tag(cover(im,1080,1920),'Illustration IA').save(O+'ia-'+n+'.jpg',quality=92)
photo('havane-1950',A+'havane-belascoain-1950s.jpg','La Havane, années 1950',box=(.42,0,1,.8),h=826)
photo('guisa-1958',A+'garnison-guisa-1958.jpg','Guisa, décembre 1958',h=1000)
photo('castro-micros-1959',A+'l03.jpg','Fidel Castro, 1959',fy=.55,full=True)
photo('castro-portrait-1959',A+'l02.jpg','Fidel Castro, 1959',(.1,.03,.9,.97),fx=.45)
photo('castro-herter-1959',B+'p2021641105.jpg','Fidel Castro, 1959',(.02,.03,.7,.97),fx=.4)
photo('che',A+'che.jpg','Che Guevara, 1960')
photo('che-2',A+'che.jpg','Che Guevara, 1960',(.2,.08,.82,.62))
photo('che-mural',B+'06249.jpg','Mural, La Havane, 2010',fx=.52)
photo('reforme-1959',A+'castro-reforme-agraire-1959.jpg','Fidel Castro, 1959',(0,0,1,1),fx=.75,h=1200)
photo('onu-1960',B+'p2004666291.jpg','Fidel Castro à l’ONU, 1960',(.12,.06,.88,.93))
photo('khrouchtchev-1960',A+'l04.jpg','Castro et Khrouchtchev, 1960',(.06,.07,.93,.93))
photo('libreta',A+'Libreta00.jpg','Carnet de rationnement',(.47,.03,.99,.97),h=614)
photo('boutique-vide',A+'h3.jpg','La Havane, 2010',(.3,.05,.75,1))
photo('onu-1979-doigt',B+'p2020730490.jpg','Fidel Castro à l’ONU, 1979',(.03,.04,.97,.96),fx=.5)
photo('onu-1979-face',B+'p2020730495.jpg','Fidel Castro à l’ONU, 1979',(.03,.04,.97,.96),fx=.5)
photo('onu-1979-tete',B+'p2020730499.jpg','Fidel Castro à l’ONU, 1979',(.03,.04,.97,.96),fx=.55)
photo('onu-1979-pupitre',B+'p2020730486.jpg','Fidel Castro à l’ONU, 1979',(.03,.04,.97,.96),fx=.62)
photo('onu-1979-fauteuil',B+'p2020730482.jpg','Fidel Castro à l’ONU, 1979',(.05,.04,.95,.96))
photo('parc-abandonne',B+'06343.jpg','La Havane, 2010',fx=.75)
photo('escalier',A+'h1.jpg','La Havane, 2010')
photo('ruine',B+'p2010638696.jpg','La Havane, 2010')
photo('cour',B+'p2010638654.jpg','La Havane, 2010')
photo('manif-2021',A+'p21a.jpg','La Havane, juillet 2021',fx=.4,h=1080)
for f,n,t,k in [('p21b','manif-2021-2','La Havane, juillet 2021',dict(h=1080)),('chavez','chavez','Hugo Chavez, 2006',{}),('castro03','castro-2003','Fidel Castro, 2003',{}),('libreta04','libreta-2','Carnet de rationnement',dict(box=(.08,.05,.92,.5),h=1000))]:
    if os.path.exists(A+f+'.jpg'): photo(n,A+f+'.jpg',t,**k)
for n in 'peloton urne banque usine camp remorqueur salon foule prison depart petrolier'.split(): ia(n)
ia('camp',(.2,.3,.8,.9)); ia('peloton',(.25,.25,.85,.85))
im=Image.new('RGBA',(1080,1920));tag(im,'Illustration IA').save(S+'/tag.png')
