const menuBounds=[[31,51,511,492],[29,52,488,492],[20,46,485,489],[31,19,501,467],[27,20,488,467],[21,20,485,470]];
const ingredient=(sheet,cell,size=150)=>({sheet,cell,cols:sheet.startsWith('ingredients')?3:2,rows:sheet.startsWith('ingredients')?3:2,size});
const set=(sheet,row,sizes)=>sizes.map((size,i)=>ingredient(sheet,row*3+i%3,size));
const menuScoop=cell=>({sheet:'menu-scoops',cols:3,rows:2,cell,bounds:menuBounds[cell]});
export const flavors=[
 {id:'sesame',name:'Black Sesame Brittle',label:'Black sesame',title:'Black sesame.<br><em>A little brittle.</em>',description:'Toasty sesame, golden brittle, and a beautifully unexpected scoop.',color:'#eae7df',accent:'#65524a',scoop:menuScoop(0),ingredients:set('ingredients-a',0,[80,165,145,55,110]),thumb:1},
 {id:'pumpkin',name:'Pumpkin Biscoff',label:'Pumpkin Biscoff',title:'Pumpkin.<br><em>Meet Biscoff.</em>',description:'Golden biscuit pieces and pumpkin color come together in a cozy little scoop.',color:'#f6e5cc',accent:'#a56331',scoop:menuScoop(4),ingredients:set('ingredients-a',1,[174,152,115,125,100]),thumb:1},
 {id:'chocolate',name:'Milk Chocolate Pearl Crunch',label:'Chocolate crunch',title:'Milk chocolate.<br><em>Pearl crunch.</em>',description:'Chocolate shards, little crunchy pearls, and a rich, creamy finish.',color:'#eddbcf',accent:'#824e38',scoop:menuScoop(5),ingredients:set('ingredients-a',2,[164,114,144,108,88]),thumb:0},
 {id:'cookies',name:'Cookies N Cream',label:'Cookies & cream',title:'Cookies.<br><em>And cream.</em>',description:'Dark cookie pieces, little crumbs, and a scoop full of familiar happiness.',color:'#eae4df',accent:'#63524e',scoop:menuScoop(3),ingredients:set('ingredients-b',0,[164,145,106,112,98]),thumb:0},
 {id:'tea',name:'Thai Tea',label:'Thai tea',title:'Thai tea.<br><em>A creamy swirl.</em>',description:'Tea leaves, amber swirls, and ribbons of cream meet in a warm orange scoop.',color:'#f5dfc8',accent:'#a06132',scoop:menuScoop(2),ingredients:set('ingredients-b',1,[92,228,204,60,132]),thumb:1},
 {id:'pistachio',name:'Vanilla Pistachio Crunch',label:'Vanilla pistachio',title:'Vanilla.<br><em>Pistachio crunch.</em>',description:'Green pistachios, delicate vanilla pods, and a little crunch in every scoop.',color:'#e9ecd9',accent:'#68743b',scoop:menuScoop(1),ingredients:set('ingredients-b',2,[157,105,170,110,70]),thumb:0}
];
export function sheetURL(sheet){return new URL(sheet==='ingredients-a'?'./assets/sesame-pumpkin-chocolate.png':sheet==='ingredients-b'?'./assets/cookie-tea-pistachio.png':`../assets/motion/${sheet}-atlas.png`,import.meta.url).href;}
export function sceneAt(progress){const p=Math.max(0,Math.min(1,progress)),q=p*flavors.length;return {index:Math.min(flavors.length-1,Math.floor(q)),phase:p===1?1:q-Math.floor(q)};}
