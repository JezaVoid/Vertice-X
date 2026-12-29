// Circuitos internacionales: a escala de juego.
// Puntos en metros [este, norte]. relieve: altura máxima de las lomas; puente: cruce elevado.
(function(g){
const P=s=>s.split(' ').map(p=>p.split(',').map(Number));
const CIRCUITOS=[
{nombre:'Parque de Lombardía',pais:'Italia',dificultad:2,estilo:'Alta velocidad',texto:'Rectas enormes y chicanas que exigen frenar a fondo, entre el bosque.',escala:1.35,relieve:0,
 puntos:P('0,0 0,250 0,430 20,458 2,488 12,540 60,640 150,700 250,718 272,742 298,720 350,735 420,720 470,660 480,590 525,535 515,470 470,380 430,310 402,272 425,232 392,200 395,120 398,0 398,-150 370,-250 290,-320 170,-340 60,-300 8,-200')},
{nombre:'Colinas de Emilia',pais:'Italia',dificultad:3,estilo:'Técnico con desniveles',texto:'Curvas enlazadas que suben y bajan entre colinas y casas italianas.',escala:1.55,relieve:11,
 puntos:P('0,0 180,-10 300,-10 340,25 392,35 440,75 540,85 578,62 612,92 700,130 748,168 740,218 695,228 640,192 560,192 500,232 430,290 360,300 300,262 260,205 190,200 160,242 110,275 40,272 12,235 -25,225 -80,247 -180,232 -262,200 -300,150 -272,115 -218,130 -198,95 -240,50 -205,6 -100,0')},
{nombre:'Llanos de Northampton',pais:'Reino Unido',dificultad:3,estilo:'Rápido y fluido',texto:'Curvas veloces enlazadas en la campiña verde, con boxes modernos.',escala:1.4,relieve:2,
 puntos:P('0,0 90,80 170,150 240,168 272,205 262,252 225,262 222,220 188,195 120,205 40,275 -60,360 -112,372 -135,335 -98,308 -75,268 -115,232 -165,248 -240,292 -330,302 -372,262 -368,195 -395,145 -370,92 -402,42 -415,-20 -370,-90 -270,-185 -180,-260 -120,-290 -75,-262 -72,-200 -35,-172 -55,-120 -40,-55')},
{nombre:'Colinas de Kent',pais:'Reino Unido',dificultad:3,estilo:'Compacto y exigente',texto:'Cuestas, una horquilla cerrada y un sector rápido dentro del bosque.',escala:1.45,relieve:13,
 puntos:P('0,0 140,0 200,-22 222,-82 195,-125 212,-175 190,-215 145,-205 138,-150 102,-118 60,-142 15,-112 -40,-100 -100,-130 -220,-222 -340,-300 -420,-320 -472,-272 -462,-200 -502,-130 -480,-60 -420,-48 -372,-102 -302,-122 -252,-82 -232,-18 -180,32 -110,40 -60,4')},
{nombre:'Montes de Eifel',pais:'Alemania',dificultad:4,estilo:'Lento y rápido combinado',texto:'Horquillas y curvas veloces con fuertes pendientes entre montañas.',escala:1.4,relieve:15,
 puntos:P('0,0 160,0 232,14 244,72 192,95 150,70 108,100 128,162 190,182 250,160 302,190 332,260 400,320 482,332 505,278 452,238 420,180 442,90 432,0 382,-62 392,-132 340,-192 240,-202 140,-262 45,-285 10,-250 -25,-278 -100,-252 -162,-190 -182,-110 -150,-40 -100,-4')},
{nombre:'Bosque de Baden',pais:'Alemania',dificultad:2,estilo:'Rectas y estadio',texto:'Una larga recta curva hasta la horquilla y un final dentro del estadio.',escala:1.35,relieve:3,
 puntos:P('0,0 200,0 272,22 292,90 340,122 420,130 520,170 640,260 722,362 765,445 738,488 688,468 650,390 570,330 500,302 440,240 370,230 300,252 230,232 200,180 150,170 100,202 40,192 18,140 62,108 40,68 -40,92 -112,72 -132,30 -90,0')},
{nombre:'Llanuras del Sarthe',pais:'Francia',dificultad:3,estilo:'Resistencia y rectas largas',texto:'La vuelta más larga: rectas interminables, chicanas y la curva de regreso.',escala:1.3,relieve:3,
 puntos:P('0,0 0,150 -28,212 0,255 -5,300 -52,332 -45,392 10,432 80,452 200,522 350,642 495,757 525,772 522,808 550,825 700,942 848,1058 878,1073 872,1108 900,1125 1050,1240 1112,1262 1122,1218 1072,1128 1000,980 920,852 932,800 882,730 800,700 778,640 700,560 620,500 520,440 450,340 420,250 360,190 300,170 262,90 200,42 182,-40 128,-58 102,-100 55,-112 15,-80')},
{nombre:'Costa de Provenza',pais:'Francia',dificultad:2,estilo:'Curvas amplias',texto:'Escapes de colores, una recta con chicana y aire mediterráneo.',escala:1.4,relieve:0,
 puntos:P('0,0 -150,30 -232,58 -262,110 -222,142 -240,190 -302,190 -352,232 -332,292 -260,302 -150,272 50,232 198,202 225,222 252,190 292,196 450,166 600,136 662,100 662,40 610,-2 520,-10 480,-62 420,-82 378,-40 320,-48 260,-102 190,-92 148,-40 80,-18')},
{nombre:'Ocho de Mie',pais:'Japón',dificultad:5,estilo:'Curvas en S y cruce',texto:'Trazado en ocho: eses encadenadas y un puente que cruza sobre la pista.',escala:1.5,relieve:5,puente:[-355,-72],
 puntos:P('0,0 180,0 262,-22 282,-82 240,-118 190,-102 140,-62 90,-82 50,-132 0,-125 -42,-168 -82,-232 -150,-262 -228,-245 -282,-192 -330,-130 -365,-55 -418,-2 -468,40 -520,25 -600,-20 -690,-35 -725,-95 -668,-135 -560,-115 -420,-85 -300,-58 -215,-28 -150,10 -100,32 -72,4 -40,0')},
{nombre:'Faldas del Fuji',pais:'Japón',dificultad:3,estilo:'Recta larga y técnico',texto:'Una recta larguísima y un final revirado con una montaña nevada al fondo.',escala:1.4,relieve:8,
 puntos:P('0,0 300,0 620,0 682,-20 688,-72 640,-88 560,-80 500,-120 510,-190 562,-240 562,-312 490,-352 400,-332 350,-270 290,-258 258,-300 200,-292 188,-232 120,-200 40,-240 -40,-252 -72,-212 -48,-170 -100,-148 -170,-172 -222,-120 -202,-42 -130,0')},
{nombre:'Desierto de Sonora',pais:'México',dificultad:2,estilo:'Alta velocidad',texto:'Rectas largas entre sahuaros y cerros rojos, al atardecer.',escala:1.35,relieve:3,
 puntos:P('0,0 220,0 450,0 590,15 665,80 660,175 585,230 490,228 420,205 360,225 300,265 160,320 20,372 -110,395 -230,372 -268,315 -235,268 -150,258 -95,222 -105,170 -175,150 -290,155 -370,115 -372,45 -310,5 -180,0')},
{nombre:'Barrancas del Cobre',pais:'México',dificultad:4,estilo:'Horquillas y desniveles',texto:'Cuestas y horquillas entre cañones y pinos de la sierra.',escala:1.45,relieve:15,
 puntos:P('0,0 150,0 270,0 318,-28 308,-72 250,-85 140,-80 85,-105 85,-145 140,-168 270,-165 325,-188 332,-232 290,-258 180,-255 80,-240 10,-275 -40,-335 -125,-360 -190,-320 -180,-255 -115,-225 -105,-180 -150,-145 -235,-140 -270,-95 -250,-30 -180,0 -100,0')},
{nombre:'Bahía de Río',pais:'Brasil',dificultad:2,estilo:'Fluido junto al mar',texto:'Curvas suaves entre cerros, playa y palmeras.',escala:1.45,relieve:9,
 puntos:P('0,0 160,5 290,35 380,100 450,190 535,225 610,190 625,110 575,45 590,-30 650,-90 640,-175 560,-215 460,-190 380,-135 300,-120 220,-160 150,-225 50,-245 -40,-210 -75,-140 -150,-120 -220,-140 -285,-110 -295,-45 -240,-5 -120,-5')},
{nombre:'Cumbres Alpinas',pais:'Austria',dificultad:3,estilo:'Montaña',texto:'Curvas enlazadas entre picos nevados y casas de madera.',escala:1.45,relieve:14,
 puntos:P('0,0 170,0 260,25 300,95 270,165 200,190 165,245 195,310 280,335 345,385 330,460 250,485 160,450 90,385 10,365 -60,400 -140,405 -195,355 -175,285 -105,250 -95,185 -150,135 -230,115 -260,55 -215,5 -100,0')},
{nombre:'Fiordos de Noruega',pais:'Noruega',dificultad:3,estilo:'Curvas largas junto al agua',texto:'Montañas nevadas, agua fría y un puente colgante.',escala:1.45,relieve:4,
 puntos:P('0,0 0,150 0,260 30,320 90,350 170,345 240,378 320,390 385,350 395,280 350,230 290,200 275,140 310,90 380,60 420,0 400,-80 330,-120 240,-110 170,-150 80,-175 20,-130')},
{nombre:'Luces de Singapur',pais:'Singapur',dificultad:4,estilo:'Urbano: rectas y curvas de 90°',texto:'Rascacielos, bahía y árboles gigantes que se encienden de noche.',escala:1.45,relieve:0,
 puntos:P('0,0 0,180 0,300 12,338 50,350 120,350 180,350 218,338 230,300 230,230 242,195 278,183 370,183 408,171 420,135 420,40 420,-60 408,-98 370,-110 290,-110 205,-110 170,-122 158,-156 146,-190 112,-200 40,-200 12,-188 0,-155 0,-80')},
{nombre:'Arenas de Egipto',pais:'Egipto',dificultad:2,estilo:'Curvas rápidas y recta larga',texto:'Pirámides, esfinge y un río con veleros entre las dunas.',escala:1.4,relieve:4,
 puntos:P('0,0 0,220 0,420 20,480 80,510 150,490 190,440 250,420 320,450 390,430 420,360 390,290 320,260 300,200 340,140 400,100 420,20 380,-50 290,-70 220,-40 160,-70 110,-120 40,-115 5,-70')}];
g.CIRCUITOS=CIRCUITOS;
})(typeof module!=='undefined'?module.exports:window);
