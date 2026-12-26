// Catálogo de pilotos (lo usan la computadora y el celular). Para agregar opciones basta sumar a estas listas.
const PILOTOS=[{n:'Alex',piel:'#f1c7a3',pelo:'#4a2c17'},{n:'Vale',piel:'#d9a074',pelo:'#15110f'},{n:'Niko',piel:'#a96f47',pelo:'#2a1a10'},{n:'Sam',piel:'#6f4630',pelo:'#0e0c0b'},{n:'Robin',piel:'#f5d6bd',pelo:'#c8791f'},{n:'Iris',piel:'#e6b48c',pelo:'#7a2048'},{n:'Teo',piel:'#d9a074',pelo:'#4a2c17'},{n:'Luna',piel:'#a96f47',pelo:'#15110f'}];
const CASCOS=['Liso','Con franja','Con aletas','Con estrella','Llamas','Rayos','Felino','Con bandera'];
const ACCESORIOS=['Ninguno','Bufanda','Medalla','Capa'];
// orden de la elección de cada jugador: personaje, traje, casco, color de casco, accesorio
const OPC_PILOTO=[['Personaje',PILOTOS.map(p=>p.n)],['Traje',NOMBRE_PINTURA],['Casco',CASCOS],['Color de casco',NOMBRE_PINTURA],['Accesorio',ACCESORIOS]];
let pilotoBase,pilotoValido,construirCasco; // las define estilo.js
const liso=c=>new THREE.MeshLambertMaterial({color:c});
function pieza3(padre,geo,c,x=0,y=0,z=0){const m=new THREE.Mesh(geo,liso(c));m.position.set(x,y,z);padre.add(m);return m}
