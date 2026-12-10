// Original Sugar Mama logo with editorial scoop cutouts and illustrated packaging.
(()=>{
 const items={
  'black sesame brittle':{flavor:'sesame',sheet:'menu-scoops',cols:3,col:0,row:0,bg:'#dad6cc',ink:'#55524c',texture:'sesame',description:'Black sesame with a little brittle crunch.'},
  'pumpkin biscoff':{flavor:'pumpkin',sheet:'menu-scoops',cols:3,col:1,row:1,bg:'#edcba3',ink:'#a26b37',texture:'crumb',description:'Pumpkin meets Biscoff biscuit flavor.'},
  'milk chocolate pearl crunch':{flavor:'chocolate',sheet:'menu-scoops',cols:3,col:2,row:1,bg:'#d7b7a6',ink:'#75482f',texture:'chocolate',description:'Milk chocolate with a playful pearl crunch.'},
  'fresh durian':{sheet:'durian',cols:2,col:0,row:0,bg:'#ebe5b5',ink:'#828346',texture:'fruit',description:'A rich, creamy favorite for the flavor explorer.'},
  'cookies n cream':{flavor:'cookies',sheet:'menu-scoops',cols:3,col:0,row:1,bg:'#dfd9cf',ink:'#635b53',texture:'crumb',description:'A familiar favorite, full of cookie character.'},
  'thai tea':{flavor:'tea',sheet:'menu-scoops',cols:3,col:2,row:0,bg:'#e6c3a0',ink:'#a46735',texture:'tea',description:'The comforting flavor of Thai tea, by the scoop.'},
  'fresh mango':{sheet:'mango',cols:2,col:0,row:0,bg:'#f3d797',ink:'#b77f21',texture:'fruit',description:'A golden little taste of the tropics.'},
  'signature strawberry':{sheet:'strawberry',cols:2,col:0,row:0,bg:'#efc7cf',ink:'#b24c69',texture:'fruit',description:'Half a pound of organic, locally grown strawberries in every pint.'},
  'pomegranate dragonfruit sorbet':{sheet:'dragonfruit',cols:2,col:0,row:0,bg:'#efc3d9',ink:'#9f3569',texture:'fruit',description:'A bright, refreshing fruit pairing. Dairy-free.'},
  'vanilla pistachio crunch':{flavor:'pistachio',sheet:'menu-scoops',cols:3,col:1,row:0,bg:'#dce2b9',ink:'#7e8649',texture:'nuts',description:'Vanilla with a little pistachio crunch.'},
  'raspberry lychee':{sheet:'lychee',cols:2,col:0,row:0,bg:'#edd0db',ink:'#a65378',texture:'fruit',description:'Bright raspberry meets delicate, floral lychee.'}
 };
 const norm=n=>n.toLowerCase().replace(/\s+pint$/,'').replace('cookies & cream','cookies n cream').replace(/^vanilla pistachio$/,'vanilla pistachio crunch').trim();
 const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

 window.productInfo=n=>items[norm(n)];
 window.productArt=(name,variant='')=>{
  const v=items[norm(name)];if(!v)return '';const posX=v.cols===3?v.col*50:v.col*100,posY=v.row*100;
  const flavor = v.flavor || v.sheet;
  return `<div class="product-art texture-${v.texture} ${variant}" data-flavor="${flavor}" role="img" aria-label="${esc(name)} soft serve in a waffle cone" style="--product-bg:${v.bg};--product-ink:${v.ink};--sheet:url('assets/motion/${v.sheet}-atlas.png');--sheet-size:${v.cols*100}% 200%;--sheet-position:${posX}% ${posY}%"><div class="flavor-texture" aria-hidden="true"></div><div class="product-halo" aria-hidden="true"></div><div class="product-shadow" aria-hidden="true"></div><img class="product-serving cone-serving" src="/assets/flavor-cones/${flavor}.webp" alt="" loading="lazy"></div>`;
 };
})();
