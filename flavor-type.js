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
  window.renderFlavorType = (id, phase, reduced) => {
    if (layer.dataset.flavor !== id) {
      layer.dataset.flavor = id;
      layer.replaceChildren(...labels[id].map(word => {
        const line = document.createElement('span');
        line.textContent = word;
        return line;
      }));
    }
    const enter = id === 'strawberry' ? 1 : Math.min(1, phase / .15);
    const exit = Math.min(1, (1 - phase) / .18);
    const fade = Math.min(enter, exit);
    layer.style.opacity = reduced ? '1' : (fade * fade * (3 - 2 * fade)).toFixed(3);
  };
})();
