(() => {
  const images = new Map();

  function texture(id) {
    if (!images.has(id)) {
      const image = new Image();
      images.set(id, image);
      image.onload = () => document.dispatchEvent(new Event('soft-serve-ready'));
      image.src = '/assets/flavor-cones/' + id + '.webp';
    }
    return images.get(id);
  }

  window.drawSoftServe = (ctx, id, previous = id, mix = 1) => {
    const current = texture(id);
    const prior = previous === id ? current : texture(previous);
    if (!current.naturalWidth && !prior.naturalWidth) return;
    const mobile = innerWidth <= 700;
    const top = mobile ? 110 : 90;
    const height = mobile ? 552 : 539;
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    // The swirl and waffle share one photographed silhouette and one transform.
    if (prior.naturalWidth && (mix < 1 || !current.naturalWidth)) {
      ctx.drawImage(prior, 220, top, 280, height);
    }
    if (current.naturalWidth) {
      ctx.globalAlpha = prior.naturalWidth ? mix : 1;
      ctx.drawImage(current, 220, top, 280, height);
    }
    ctx.restore();
    return true;
  };
})();
