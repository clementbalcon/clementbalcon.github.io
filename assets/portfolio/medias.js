(() => {
  function button(label, icon) {
    const node = document.createElement('button');
    node.type = 'button';
    node.setAttribute('aria-label', label);
    if (icon) {
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('viewBox', '0 0 24 24');
      svg.setAttribute('aria-hidden', 'true');
      const path = document.createElementNS(svg.namespaceURI, 'path');
      path.setAttribute('d', icon);
      svg.append(path);
      node.append(svg);
    }
    return node;
  }

  function enableSwipe(area, change) {
    let start;
    area.addEventListener(
      'touchstart',
      (event) => {
        start = event.touches.length === 1 ? event.touches[0] : null;
      },
      { passive: true },
    );
    area.addEventListener('touchcancel', () => {
      start = null;
    });
    area.addEventListener(
      'touchend',
      (event) => {
        if (!start) return;
        const dx = event.changedTouches[0].clientX - start.clientX;
        const dy = event.changedTouches[0].clientY - start.clientY;
        start = null;
        if (Math.abs(dx) < 44 || Math.abs(dx) < 1.6 * Math.abs(dy)) return;
        if (area.querySelector('.media-viewport.is-expanded')) return;
        if (event.cancelable) event.preventDefault();
        change(dx < 0 ? 1 : -1);
      },
      { passive: false },
    );
  }

  function setup(media) {
    const tabs = media.querySelector('.media-tabs');
    // Les navigateurs bloquent les modules 3D lorsqu'on ouvre un fichier par double-clic.
    if (location.protocol === 'file:' || !window.WebGLRenderingContext) {
      tabs.querySelectorAll('[data-mode="model"],[data-mode="pendule"]').forEach((btn) => btn.remove());
    }
    const modes = [...tabs.querySelectorAll('[data-mode]')];
    const photoMode = modes.find((el) => el.dataset.mode === 'photos');
    const panels = [...media.querySelectorAll('[data-panel]')];
    const photos = media.querySelector('[data-panel="photos"]');
    const figures = [...photos.querySelectorAll('figure')];
    let index = 0;
    let dialog;
    let controls;

    function displayMode(mode) {
      modes.forEach((btn) => btn.setAttribute('aria-pressed', String(btn === mode)));
      panels.forEach((panel) => {
        panel.hidden = panel.dataset.panel !== mode.dataset.mode;
        if (panel.hidden || !panel.dataset.model || panel.querySelector('iframe')) return;
        const frame = document.createElement('iframe');
        frame.title = mode.textContent.trim() + ' · ' + document.querySelector('h1').textContent.trim();
        frame.src = '../assets/portfolio/vue.html?v=rotation3#' + panel.dataset.model;
        panel.querySelector('figure').prepend(frame);
      });
      if (controls) controls.hidden = photos.hidden;
    }

    function change(offset) {
      index = (index + offset + figures.length) % figures.length;
      figures.forEach((figure, i) => {
        figure.hidden = i !== index;
      });
      const caption = figures[index].querySelector('figcaption').textContent;
      controls.querySelector('output').textContent = index + 1 + ' / ' + figures.length;
      controls.querySelector('.media-annonce').textContent =
        'Image ' + (index + 1) + ' sur ' + figures.length + '. ' + caption;
      if (dialog?.open) displayLarge(figures[index]);
    }

    function displayLarge(figure) {
      const original = figure.querySelector('img');
      const image = dialog.querySelector('img');
      image.src = original.currentSrc || original.src;
      image.alt = original.alt;
      dialog.querySelector('figcaption').textContent = figure.querySelector('figcaption').textContent;
    }

    function enlarge(figure) {
      const image = figure.querySelector('img');
      if (!window.HTMLDialogElement) {
        window.open(image.src, '_blank', 'noopener');
        return;
      }
      const isSeries = figures.length > 1 && photos.contains(figure);
      dialog = document.createElement('dialog');
      dialog.className = 'media-large';
      dialog.setAttribute('aria-label', 'Image agrandie');
      const close = button('Fermer l’image', 'M5 5L19 19M5 19L19 5');
      close.addEventListener('click', () => dialog.close());
      close.autofocus = true;
      const tools = document.createElement('div');
      tools.className = 'media-tools';
      // Partager les commandes pour conserver la même image à la fermeture.
      if (isSeries) tools.append(controls);
      const view = document.createElement('figure');
      const viewport = document.createElement('div');
      viewport.className = 'media-viewport';
      const enlarged = new Image();
      enlarged.addEventListener('load', () => {
        enlarged.style.setProperty('--media-ratio', enlarged.naturalWidth / enlarged.naturalHeight);
        centerImage();
      });
      viewport.append(enlarged);
      function centerImage() {
        viewport.scrollLeft = (viewport.scrollWidth - viewport.clientWidth) / 2;
        viewport.scrollTop = (viewport.scrollHeight - viewport.clientHeight) / 2;
      }
      const zoom = button('Zoom double');
      zoom.textContent = '×2';
      zoom.setAttribute('aria-pressed', 'false');
      zoom.addEventListener('click', () => {
        const expanded = viewport.classList.toggle('is-expanded');
        zoom.setAttribute('aria-pressed', String(expanded));
        centerImage();
      });
      tools.append(zoom, close);
      view.append(viewport, document.createElement('figcaption'));
      if (isSeries) enableSwipe(view, change);
      dialog.append(tools, view);
      media.append(dialog);
      displayLarge(figure);
      dialog.addEventListener('click', (event) => {
        if (event.target === dialog) dialog.close();
      });
      dialog.addEventListener(
        'close',
        () => {
          if (isSeries) {
            controls.hidden = photos.hidden;
            toolbar.append(controls);
            figures[index].querySelector('button').focus({ preventScroll: true });
          }
          dialog.remove();
          dialog = null;
        },
        { once: true },
      );
      dialog.showModal();
    }

    const toolbar = document.createElement('div');
    toolbar.className = 'media-tools';
    tabs.before(toolbar);
    toolbar.append(tabs);
    tabs.hidden = modes.length < 2;
    const title = document.createElement('span');
    title.className = 'media-label';
    title.textContent = photoMode.textContent;
    title.hidden = !tabs.hidden;
    toolbar.prepend(title);
    modes.forEach((mode) => mode.addEventListener('click', () => displayMode(mode)));
    // La photo prend le relais si le navigateur n’a pas pu initialiser la vue interactive.
    window.addEventListener('message', (event) => {
      if (event.origin !== location.origin || event.data !== 'vue-indisponible') return;
      const panel = panels.find(
        (p) => p.dataset.model && p.querySelector('iframe')?.contentWindow === event.source,
      );
      if (!panel) return;
      modes.find((b) => b.dataset.mode === panel.dataset.panel).hidden = true;
      if (!panel.hidden) displayMode(photoMode);
      tabs.hidden = modes.filter((b) => !b.hidden).length < 2;
      title.hidden = !tabs.hidden;
    });
    const first = matchMedia('(prefers-reduced-motion: reduce)').matches ? photoMode : modes[0];
    displayMode(first);

    media.querySelectorAll('[data-panel] figure img').forEach((image) => {
      const figure = image.closest('figure');
      const zoom = button('Agrandir l’image. ' + image.alt, 'M4 10V4H10M14 4H20V10M20 14V20H14M10 20H4V14');
      zoom.className = 'media-zoom';
      zoom.setAttribute('aria-haspopup', 'dialog');
      zoom.addEventListener('click', () => enlarge(figure));
      image.before(zoom);
      zoom.prepend(image);
    });

    if (figures.length < 2) return;
    controls = document.createElement('div');
    controls.className = 'media-controls';
    const prev = button('Image précédente', 'M11 5L4 12L11 19M4 12H20');
    const next = button('Image suivante', 'M13 5L20 12L13 19M20 12H4');
    const count = document.createElement('output');
    count.setAttribute('aria-hidden', 'true');
    const announce = document.createElement('span');
    announce.className = 'media-annonce';
    announce.setAttribute('role', 'status');
    prev.addEventListener('click', () => change(-1));
    next.addEventListener('click', () => change(1));
    controls.append(prev, count, next, announce);
    controls.hidden = photos.hidden;
    toolbar.append(controls);
    change(0);
    enableSwipe(photos, change);
    media.addEventListener('keydown', (event) => {
      if (photos.hidden || event.target.closest('.media-tabs')) return;
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      event.preventDefault();
      const focusedImage = photos.contains(document.activeElement);
      change(event.key === 'ArrowLeft' ? -1 : 1);
      if (focusedImage) figures[index].querySelector('button').focus({ preventScroll: true });
    });
  }

  document.querySelectorAll('section.media').forEach(setup);
})();
