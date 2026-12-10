(() => {
  const stage = document.querySelector('.motion-stage');
  const layer = document.createElement('div');
  layer.className = 'flavor-type';
  layer.setAttribute('aria-hidden', 'true');
  stage.append(layer);
  const labels = {
    strawberry: ['Signature', 'Strawberry'], mango: ['Fresh', 'Mango'],
    lychee: ['Raspberry', 'Lychee'], dragonfruit: ['Dragon', 'Fruit'], durian: ['Fresh', 'Durian']
  };
  const quadrants = [
    'inset(0 50% 50% 0)', 'inset(0 0 50% 50%)',
    'inset(50% 50% 0 0)', 'inset(50% 0 0 50%)'
  ];
  function letterFace(letter, index) {
    const face = document.createElement('span');
    face.className = 'flavor-letter';
    face.textContent = letter;
    quadrants.forEach((clip, i) => {
      const shard = document.createElement('i');
      const angle = index * 2.4 + i * Math.PI / 2;
      shard.textContent = letter;
      shard.style.clipPath = clip;
      shard.style.setProperty('--dx', Math.cos(angle)*.44 + 'em');
      shard.style.setProperty('--dy', Math.sin(angle)*.32 + 'em');
      shard.style.setProperty('--turn', Math.sin(angle)*24 + 'deg');
      face.append(shard);
    });
    return face;
  }
  window.renderFlavorType = (id, phase, reduced) => {
    if (layer.dataset.flavor !== id) {
      layer.dataset.flavor = id;
      layer.replaceChildren(...labels[id].map(word => {
        const line = document.createElement('span');
        line.append(...Array.from(word,letterFace));
        return line;
      }));
    }
    const enter = id === 'strawberry' ? 1 : Math.min(1,phase/.09);
    const exit = id === 'durian' ? 1 : Math.min(1,(1-phase)/.11);
    const visibility = reduced ? 1 : Math.min(enter,exit);
    layer.dataset.dissolving = String(visibility < .999);
    layer.style.setProperty('--scatter',(1-visibility).toFixed(3));
    layer.style.opacity = visibility.toFixed(3);
    layer.style.setProperty('--type-offset', (reduced ? 0 : (1-enter)*10-(1-exit)*10) + 'px');
  };
})();
