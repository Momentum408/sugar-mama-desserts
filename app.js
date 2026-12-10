'use strict';
const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];
const content = window.CONTENT;
const escapeHTML = (text) => String(text).replace(/[&<>"']/g, character => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[character]));
const assetPath = file => file.split('/').map(encodeURIComponent).join('/');
const money = value => '$' + Number(value).toFixed(2);
const menuToggle = $('.menu-toggle');
function closeMenu(){ $('#navigation').classList.remove('open'); menuToggle.setAttribute('aria-expanded','false'); }
menuToggle.addEventListener('click',()=>{const open=menuToggle.getAttribute('aria-expanded')!=='true'; menuToggle.setAttribute('aria-expanded',String(open)); $('#navigation').classList.toggle('open',open);});
$$('#navigation a').forEach(link=>link.addEventListener('click',closeMenu));
document.addEventListener('keydown',event=>{if(event.key==='Escape'&&menuToggle.getAttribute('aria-expanded')==='true'){closeMenu();menuToggle.focus();}});
document.addEventListener('pointerdown',event=>{if(menuToggle.getAttribute('aria-expanded')==='true'&&!event.target.closest('.header'))closeMenu();});
const fruitScenes={'Signature Strawberry':0,'Fresh Mango':1,'Raspberry Lychee':2,'Pomegranate Dragonfruit Sorbet':3,'Fresh Durian':4};
function renderFlavors(filter='all'){
 const items=content.weekly_menu.items.filter(item=>filter==='all'||item.listed_dietary_labels.includes('dairy free')).sort((a,b)=>Number(Object.hasOwn(fruitScenes,a.name))-Number(Object.hasOwn(fruitScenes,b.name)));
 $('#flavor-list').innerHTML=items.map(item=>`<article class="menu-item" data-dairy-free="${item.listed_dietary_labels.includes('dairy free')}">${window.productArt(item.name)}<div class="menu-card-title"><h4>${escapeHTML(item.name)}</h4><span class="menu-card-price">${money(item.price_min)} – ${money(item.price_max)}</span></div><p class="flavor-description">${escapeHTML(window.productInfo(item.name)?.description||'Handcrafted happiness, one scoop at a time.')}</p><p class="allergen-note">${item.listed_dietary_labels.length?'Listed: '+escapeHTML(item.listed_dietary_labels.join(', ')):'Ask us about ingredients & allergens'}</p><button type="button" class="menu-explore" data-explore-flavor="${escapeHTML(item.name)}">Explore this flavor <span aria-hidden="true">↗</span></button><a class="menu-order" href="${content.links.ordering}" target="_blank" rel="noopener">Order from the shop ↗</a></article>`).join('');
 if(filter==='all')$('#flavor-list').insertAdjacentHTML('beforeend',`<article class="menu-item">${window.productArt('Raspberry Lychee')}<div class="menu-card-title"><h4>Raspberry Lychee</h4></div><p class="flavor-description">Bright berries, delicate lychee, and a little floral sweetness.</p><p class="allergen-note">Featured fruit flavor · Ask the shop about availability and ingredients.</p><button type="button" class="menu-explore" data-explore-flavor="Raspberry Lychee">Replay flavor animation ↻</button><a class="menu-order" href="${content.links.ordering}" target="_blank" rel="noopener">Check availability ↗</a></article>`);

}
function setActive(button,selector){$$(selector).forEach(item=>{const active=item===button;item.classList.toggle('active',active);item.setAttribute('aria-pressed',String(active));});}
$$('[data-menu-filter]').forEach(button=>button.addEventListener('click',()=>{setActive(button,'[data-menu-filter]');renderFlavors(button.dataset.menuFilter);}));
renderFlavors();
$('#flavor-list').addEventListener('click',e=>{const button=e.target.closest('[data-explore-flavor]');if(!button)return;const name=button.dataset.exploreFlavor,scope=Object.hasOwn(fruitScenes,name)?'hero':'lineup';document.dispatchEvent(new CustomEvent('sugar-flavor-request',{detail:{name,scope,index:fruitScenes[name]}}));});
$$('.feature-flavor').forEach(card=>{const name=card.querySelector('h3').textContent;const visual=window.productArt(name);if(visual){const image=card.querySelector('.feature-img>img');if(image)image.outerHTML=visual;}});
const detailDialog=$('#detail-dialog');
function openDetail(markup,wide=false){$('#detail-content').innerHTML=markup;detailDialog.classList.toggle('wide-dialog',wide);detailDialog.showModal();}
$$('dialog').forEach(dialog=>{
 dialog.querySelector('.dialog-close').addEventListener('click',()=>dialog.close());
 dialog.addEventListener('click',event=>{if(event.target===dialog){const bounds=dialog.getBoundingClientRect();if(event.clientX<bounds.left||event.clientX>bounds.right||event.clientY<bounds.top||event.clientY>bounds.bottom)dialog.close();}});
});
const eventDescriptions=[
 'A cart, 2–3 scoops, fresh fruit, and classic toppings. Build a sundae bar that brings everyone together.',
 'Crisp taco shells, smooth ice cream, toppings, and sweet drizzles. A playful handheld treat for your celebration.',
 'Choose flower shortbread, Oreo, chocolate chip vanilla bean, snickerdoodle honey lavender blueberry, macaron, or buttery palmier sandwiches.',
 'Choose loaded push pops, mango or chocolate ice cream pops, or bright lemon sorbetto. Easy to hold, easy to love.',
 'Fresh banana, 2–3 scoops, whipped cream, syrups, and a cherry. A classic made for sharing.',
 'Café du Monde beignets, chocolate-covered bananas, deep-fried Oreos, and deep-fried ice cream bring the carnival to you.',
 'Discover strawberry or watermelon Hwachae, Halo Halo, and Mangonadas finished with chamoy, Tajín, and tamarind candy.',
 'Premium cake, cream, fresh fruit, and decorative toppings, layered into a beautiful handheld cup. Mix and match flavors.'
];
$('#event-options').innerHTML=content.catering.categories.map((category,index)=>`<button class="event-option" data-event="${index}">${escapeHTML(category.name)}<span aria-hidden="true">↗</span></button>`).join('');
$$('[data-event]').forEach(button=>button.addEventListener('click',()=>{
 const index=Number(button.dataset.event),category=content.catering.categories[index];
 const photos=category.local_gallery||[];
 openDetail(`${category.local_image?`<img class="detail-image" src="${assetPath(category.local_image)}" alt="${escapeHTML(category.name)}">`:''}<div class="detail-body"><div class="eyebrow">YOUR NEXT SWEET OCCASION</div><h2 id="detail-title">${escapeHTML(category.name)}</h2><p>${eventDescriptions[index]}</p><div class="event-gallery">${photos.map(file=>`<a href="${assetPath(file)}" target="_blank" rel="noopener" aria-label="View ${escapeHTML(category.name)} photograph"><img src="${assetPath(file)}" alt="${escapeHTML(category.name)}" loading="lazy"></a>`).join('')}</div><p class="event-terms">Minimum 60 people or portions. Please allow at least 3 weeks’ notice. Setup, service, and cleanup included. Contact the team for a tailored quote.</p><a class="button" href="${content.links.catering}" target="_blank" rel="noopener">Inquire about your event ↗</a></div>`);
}));
$('#jobs-open').addEventListener('click',()=>openDetail(`<div class="detail-body jobs-body"><div class="eyebrow">WORK WITH US</div><h2 id="detail-title">Make someone’s<br>day a little sweeter.</h2><p>Sugar Mama Desserts welcomes exceptional talent. Share your name, email, phone number, and résumé through our career inquiry form. A cover letter is optional.</p><a class="button" href="${content.links.jobs}" target="_blank" rel="noopener">Open the application form ↗</a></div>`));
function renderPints(query=''){
 const items=content.pint_catalog.items.filter(item=>item.name.toLowerCase().includes(query.toLowerCase()));
 $('#pint-results').textContent=items.length+' of '+content.pint_catalog.items.length+' pints';
 $('#pint-grid').innerHTML=items.length?items.map(item=>`<article class="pint-item">${window.productArt(item.name,'pint-focused')||`<img src="${assetPath(item.local_image)}" alt="${escapeHTML(item.name)}" loading="lazy">`}<div><h3>${escapeHTML(item.name)}</h3><p>${item.price===null?'Sold out when captured':money(item.price)}</p><a href="${content.links.live_pint_catalog}" target="_blank" rel="noopener">Check availability ↗</a></div></article>`).join(''):'<p class="no-results">No pints match that search. Try a different flavor.</p>';
}
$('#pints-open').addEventListener('click',()=>{
 openDetail(`<div class="detail-body"><div class="eyebrow">TAKE THE HAPPINESS HOME</div><h2 id="detail-title">The pint collection.</h2><p>Explore 24 flavors from our online catalog. Pick your favorites, then order through our store for pickup.</p><label class="pint-search-label" for="pint-search">Find a flavor</label><input id="pint-search" class="pint-search" type="search" placeholder="Try mango, chocolate, or lychee…"><div id="pint-results" aria-live="polite"></div><div id="pint-grid" class="pint-grid"></div><p class="catalog-note">Catalog captured October 22, 2026. Availability and pricing can change. The current checkout lists a $0.99 service fee per online order; taxes and final totals are confirmed there.</p><a class="button" href="${content.links.live_pint_catalog}" target="_blank" rel="noopener">Go to live ordering ↗</a></div>`,true);
 renderPints();$('#pint-search').addEventListener('input',event=>renderPints(event.target.value));
});
let galleryFilter='all',visiblePhotos=8,lightboxIndex=0;
const gallery=window.GALLERY||[];
function filteredPhotos(){return galleryFilter==='all'?gallery:gallery.filter(item=>item.category===galleryFilter);}
function renderGallery(){
 const items=filteredPhotos(),shown=items.slice(0,visiblePhotos);
 $('#gallery-grid').innerHTML=shown.map((item,index)=>`<button class="gallery-item" data-photo="${index}" aria-label="View ${escapeHTML(item.title)}"><img src="${assetPath('assets/'+item.file)}" alt="${escapeHTML(item.title)}" loading="lazy"><span>${escapeHTML(item.title)} ↗</span></button>`).join('');
 $('#gallery-count').textContent=`${shown.length} of ${items.length} moments`;
 $('#load-photos').hidden=shown.length>=items.length;
 $$('[data-photo]').forEach(button=>button.addEventListener('click',()=>{lightboxIndex=Number(button.dataset.photo);showPhoto();$('#lightbox').showModal();}));
}
function showPhoto(){const items=filteredPhotos(),item=items[lightboxIndex];$('#lightbox-image').src=assetPath('assets/'+item.file);$('#lightbox-image').alt=item.title;$('#lightbox-caption').textContent=`${item.title} · ${lightboxIndex+1} / ${items.length}`;}
function changePhoto(direction){lightboxIndex=(lightboxIndex+direction+filteredPhotos().length)%filteredPhotos().length;showPhoto();}
$('#photo-prev').addEventListener('click',()=>changePhoto(-1));$('#photo-next').addEventListener('click',()=>changePhoto(1));
$('#lightbox').addEventListener('keydown',event=>{if(event.key==='ArrowRight'){event.preventDefault();changePhoto(1);}if(event.key==='ArrowLeft'){event.preventDefault();changePhoto(-1);}});
$('#load-photos').addEventListener('click',()=>{visiblePhotos+=12;renderGallery();});
$$('[data-gallery-filter]').forEach(button=>button.addEventListener('click',()=>{setActive(button,'[data-gallery-filter]');galleryFilter=button.dataset.galleryFilter;visiblePhotos=8;renderGallery();}));
renderGallery();
function updateHours(){
 const parts=new Intl.DateTimeFormat('en-US',{timeZone:'America/Los_Angeles',weekday:'long',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date());
 const time=Object.fromEntries(parts.map(part=>[part.type,part.value]));
 const hours=content.business.hours.find(day=>day.day===time.weekday);
 const minutes=Number(time.hour)*60+Number(time.minute);
 let message='Closed today · See you Tuesday at noon',open=false;
 if(hours.open){const closes=Number(hours.close.split(':')[0])*60;open=minutes>=720&&minutes<closes;message=open?`Open today until ${closes===1380?'11':'10'} pm · Pacific time`:minutes<720?'Opening today at noon · Pacific time':'Closed for the evening · See hours below';}
 $('#open-status span:last-child').textContent=message;$('#open-status .live-dot').style.background=open?'#3c8155':'#cf145e';
}
updateHours();setInterval(updateHours,60000);
$('#copyright-year').textContent=new Date().getFullYear();

const reduceMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
