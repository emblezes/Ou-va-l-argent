const fs=require('fs'),path=require('path');const{spawnSync}=require('child_process');const{chromium}=require('playwright');
/**
 * Graphiques 1080×1920 (charte « atlas ») de la vidéo France. node make-graphiques-france.js <sortie>
 * Sources détaillées : ../sources.md (Maddison Project 2023, Banque mondiale, INSEE, AMECO, Eurostat, Sénat).
 */
const OUT=process.argv[2];fs.mkdirSync(OUT,{recursive:true});
const W=1080,H=1920,OCRE='#b67a12',VERT='#1f5c44',ROUGE='#d8452a',INK='#1b1b18',PAPER='#f1eadb',GRIS='#7a7262',LIS='#b3a488',BLEU='#2a4d8f';
const CSS=`*{margin:0;padding:0;box-sizing:border-box}body{width:${W}px;height:${H}px;overflow:hidden;position:relative;color:${INK};font-family:'Lora',serif;
background:repeating-linear-gradient(0deg,rgba(27,27,24,.055) 0 2px,transparent 2px 120px),repeating-linear-gradient(90deg,rgba(27,27,24,.055) 0 2px,transparent 2px 120px),${PAPER}}
svg{position:absolute;left:0;top:0}.k{position:absolute;left:60px;right:60px;text-align:center;top:205px;font-size:42px;color:${GRIS};font-style:italic;font-weight:500}
.t{position:absolute;left:50px;right:50px;text-align:center;top:275px;font-size:68px;font-weight:700;line-height:1.1}
.src{position:absolute;left:60px;right:60px;top:1135px;text-align:center;font-size:27px;color:${GRIS};font-style:italic}
text{font-family:'Inter Display','Inter',sans-serif;font-weight:800}.ax{font-size:32px;fill:${GRIS};font-weight:600}.v{font-size:58px}.V{font-size:84px;font-weight:900;letter-spacing:-2px}.s{font-family:'Lora',serif;font-size:42px;font-weight:700}
.big{position:absolute;left:0;width:${W}px;text-align:center;font-family:'Inter Display','Inter',sans-serif;font-weight:900;letter-spacing:-8px;line-height:1}.sub{position:absolute;left:70px;right:70px;text-align:center;font-size:52px;font-weight:600;line-height:1.25}
.rows{position:absolute;left:90px;right:90px;top:470px}.r{display:flex;justify-content:space-between;align-items:center;border-bottom:3px solid ${LIS};padding:34px 0;font-size:50px;font-weight:600}.r b{font-family:'Inter Display','Inter',sans-serif;font-weight:900;font-size:92px;letter-spacing:-3px;color:${ROUGE};white-space:nowrap}`;
const page=(k,t,svg,src,html='')=>`<!doctype html><html><head><meta charset="utf-8"><style>${CSS}</style></head><body><div class="k">${k}</div><div class="t">${t}</div><svg width="${W}" height="${H}">${svg}</svg>${html}<div class="src">${src}</div></body></html>`;
const X0=130,X1=950,Y0=480,Y1=1020,S={};
const T=(x,y,c,s,a='middle',f=INK)=>`<text x="${x}" y="${y}" class="${c}" text-anchor="${a}" fill="${f}">${s}</text>`;
const base=`<line x1="${X0-20}" y1="${Y1}" x2="${X1+20}" y2="${Y1}" stroke="${INK}" stroke-width="4"/>`;
// n barres verticales
const bars=(d,max)=>{const n=d.length,w=230,gap=(X1-X0-n*w)/(n+1);return d.map(([l,v,txt,c],i)=>{const x=X0+gap+i*(w+gap),h=(Y1-Y0-70)*v/max;return`<rect x="${x}" y="${Y1-h}" width="${w}" height="${h}" fill="${c}"/>`+T(x+w/2,Y1-h-22,'V',txt,'middle',c)+T(x+w/2,Y1+56,'s',l)}).join('')+base};
const RATIO=[54.2,54,53.9,53.6,57.1,56.9,59.1,61.9,64.5,62.1,65.3,67.7,67.8,68.3,69,68.3,67.5,69.1,69.1,71.7,75.9,77.4,76.9,76.8,79.5,79.6,79.3,79.2,77.5,77.9,79.5,78.7,82.6,80.6,76.4,75,74.6,74.2,74.6,75,76.1,77.6,76.9,75,74.5,74.7,73.6,72.7,72.7,72.4,72.8,73.9,73.8,72.7,72.4,71.5,71.6,72.4,73.1,73.3,73.2,73.9,72.6,71.8,71.1,70.2,70.1,70.2,69.5,69.2,66,66.5,66.8];
const ratio=(end,full)=>{const n=end-1950,x=y=>X0+(X1-X0)*(y-1950)/n,y=v=>Y0+40+(Y1-Y0-40)*(100-v)/60;const pts=RATIO.slice(0,n+1).map((v,i)=>`${x(1950+i)},${y(v)}`).join(' ');
 let g=`<line x1="${X0}" y1="${y(100)}" x2="${X1}" y2="${y(100)}" stroke="${GRIS}" stroke-width="5" stroke-dasharray="14 12"/>`+T(X1,y(100)-20,'s','Un Américain = 100','end',GRIS);
 g+=`<polyline points="${pts}" fill="none" stroke="${BLEU}" stroke-width="10" stroke-linejoin="round" stroke-linecap="round"/>`+base;
 g+=`<circle cx="${x(1950)}" cy="${y(54.2)}" r="14" fill="${BLEU}"/>`+T(x(1950)-6,y(54.2)+82,'v','54 %','start',BLEU);
 if(full){g+=`<circle cx="${x(1974)}" cy="${y(79.5)}" r="14" fill="${VERT}"/>`+T(x(1974)-14,y(79.5)-34,'v','80 %','end',VERT)+`<circle cx="${x(2022)}" cy="${y(66.8)}" r="15" fill="${ROUGE}"/>`+T(X1+10,y(66.8)+84,'V','67 %','end',ROUGE);[1950,1974,2000,2022].forEach(a=>g+=T(x(a),Y1+50,'ax',a))}
 else{g+=`<circle cx="${x(1974)}" cy="${y(79.5)}" r="16" fill="${VERT}"/>`+T(X1+10,y(79.5)-36,'V','80 %','end',VERT);[1950,1962,1974].forEach(a=>g+=T(x(a),Y1+50,'ax',a))}return g};
S['g01-prevision']=page('Hudson Institute, 1973','Le rapport américain','','L’Envol de la France dans les années 80, Hachette, 1973, p. 17',`<div class="sub" style="top:480px;font-size:58px;line-height:1.38;font-weight:700">«  La France peut espérer être, <span style="color:${OCRE}">d’ici dix ans</span>, l’économie européenne <span style="color:${VERT}">la plus puissante</span> en termes de production totale.&nbsp;»</div>`);
S['g02-rattrapage']=page('PIB par habitant, France / États-Unis','Le rattrapage',ratio(1974,false),'Maddison Project 2023');
S['g03-croissance']=page('Croissance moyenne, 1949-1974','Vingt-cinq ans d’essor','','INSEE',`<div class="big" style="top:500px;font-size:290px;color:${VERT}">5,3 %</div><div class="sub" style="top:850px">par an, en moyenne</div>`);
{const F=[351,383,413,459,499,549,618,694,765,835,944,1034,1122,1163,1239,1297],G=[554,570,617,647,656,722,753,823,861,916,955,1010,1063,1085,1149,1161],x=i=>X0+(X1-X0)*i/15,y=v=>Y0+(Y1-Y0)*(1350-v)/1150,p=a=>a.map((v,i)=>`${x(i)},${y(v)}`).join(' ');
 let g=`<polyline points="${p(G)}" fill="none" stroke="${GRIS}" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"/><polyline points="${p(F)}" fill="none" stroke="${BLEU}" stroke-width="10" stroke-linejoin="round" stroke-linecap="round"/>`+base+T(x(3)-10,y(647)-34,'s','Royaume-Uni','middle',GRIS)+T(x(5)+20,y(549)+72,'s','France','start',BLEU);
 g+=`<line x1="${x(10.5)}" y1="${y(980)+20}" x2="${x(10.5)}" y2="${Y1}" stroke="${VERT}" stroke-width="4" stroke-dasharray="10 10"/><circle cx="${x(10.5)}" cy="${y(985)}" r="17" fill="${VERT}"/>`;
 g+=T(x(0),Y1+50,'ax','1950')+T(x(10.5),Y1+56,'v','1971','middle',VERT)+T(x(15),Y1+50,'ax','1980');S['g04-royaume-uni']=page('PIB total, à prix constants','La France passe devant',g,'Maddison Project 2023')}
S['g05-logements']=page('Logements achevés en 1972','Un record','','INSEE, Sénat',`<div class="big" style="top:500px;font-size:215px;color:${OCRE}">546 000</div><div class="sub" style="top:800px">soit près de 1 500<br>logements par jour</div>`);
S['g06-investissement']=page('Investissement, en % du PIB (1970-1974)','Le moteur',bars([['France',26.6,'27 %',BLEU],['États-Unis',21.4,'21 %',GRIS]],27),'Banque mondiale, moyenne 1970-1974');
S['g07-choc']=page('Croissance annuelle moyenne, France','Coupée en deux',bars([['1949-1974',5.3,'5,3 %',VERT],['1974-2007',2.2,'2,2 %',ROUGE]],5.4),'INSEE');
S['g08-depense']=page('Dépense publique, en % du PIB','L’amortisseur Giscard',bars([['1974',41.3,'41 %',LIS],['1980',48,'48 %',ROUGE]],50),'INSEE');
const rows=(a)=>`<div class="rows">${a.map(([l,v])=>`<div class="r"><span>${l}</span><b>${v}</b></div>`).join('')}</div>`;
S['g09-hausses']=page('Été 1981','Distribuer d’abord','','INSEE, Larousse',rows([['SMIC','+10 %'],['Allocations familiales','+25 %']]));
S['g10-nationalisations']=page('Loi du 11 février 1982','Nationalisations','','Légifrance',rows([['Groupes industriels','5'],['Banques','36']])+`<div class="sub" style="top:890px;font-size:36px;color:${GRIS};font-weight:500">CGE, Saint-Gobain, Pechiney,<br>Rhône-Poulenc, Thomson-Brandt</div>`);
S['g11-temps']=page('1982-1983','Le temps de travail','','Ordonnances du 16 janvier et du 26 mars 1982',rows([['Semaine','39 h'],['Congés payés','5 sem.'],['Retraite','65 → 60']]));
S['g12-marges']=page('Taux de marge des entreprises','Le plancher',bars([['années 1960',28,'28 %',VERT],['1982',23.1,'23 %',ROUGE]],29),'INSEE');
S['g13-deficit']=page('Déficit commercial, en milliards de francs','Il double presque',bars([['1981',50.9,'51',LIS],['1982',93.5,'94',ROUGE]],96),'Sénat, rapport n° 62, 1983-1984');
S['g14-devaluations']=page('Dix-huit mois','Trois dévaluations','','Larousse, INA',rows([['Première','oct. 81'],['Deuxième','juin 82'],['Troisième','mars 83']]));
S['g15-chomage']=page('Taux de chômage','Quatre ans plus tard',bars([['1981',6.6,'6,6 %',LIS],['1985',9.1,'9,1 %',ROUGE]],9.5),'INSEE');
S['g16-industrie']=page('Industrie manufacturière, % de l’économie','L’écart industriel',bars([['Allemagne',19.4,'19 %',GRIS],['France',11.2,'11 %',BLEU]],20),'Commission européenne (AMECO), 2025');
S['g17-depense2025']=page('Dépense publique, en % du PIB','Un demi-siècle plus tard',bars([['1974',41.3,'41 %',LIS],['2025',57.3,'57 %',ROUGE]],58),'INSEE');
S['g18-dette']=page('Dette publique 2025, en % du PIB','Deux voisins',bars([['France',115.6,'116 %',ROUGE],['Allemagne',63.5,'64 %',GRIS]],118),'INSEE, Eurostat');
S['g19-decrochage']=page('PIB par habitant, France / États-Unis','Le décrochage',ratio(2022,true),'Maddison Project 2023');
(async()=>{const b=await chromium.launch();for(const[n,h]of Object.entries(S)){if(process.argv[3]&&!process.argv[3].split(',').some(q=>n.startsWith(q)))continue;const p=await b.newPage({viewport:{width:W,height:H}});await p.setContent(h);await p.evaluate(()=>document.fonts.ready);const png=path.join(OUT,n+'.png');await p.screenshot({path:png});await p.close();
spawnSync('ffmpeg',['-y','-loglevel','error','-loop','1','-framerate','30','-i',png,'-t','12','-c:v','libx264','-preset','veryfast','-crf','17','-pix_fmt','yuv420p',path.join(OUT,n+'.mp4')])}await b.close()})();
