const root=document.querySelector('#cakesicles');
let started=false;
function unavailable(){root.classList.add('cake-unavailable');root.dataset.viewer='unavailable';root.querySelector('#cake-loading').style.display='none';root.querySelector('#cake-fallback').hidden=false;}
async function start(){if(started)return;started=true;try{const {initializeCakesicle}=await import('./viewer.js?v=unbranded-2');await initializeCakesicle(root);}catch(error){try{const {initializeSoftwareCakesicle}=await import('./software-viewer.js?v=unbranded-2');await initializeSoftwareCakesicle(root);}catch(fallbackError){unavailable();console.warn('Cakesicle viewer unavailable:',fallbackError.message);}}}
if('IntersectionObserver' in window){const observer=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){observer.disconnect();start();}},{rootMargin:'600px'});observer.observe(root);}else start();
