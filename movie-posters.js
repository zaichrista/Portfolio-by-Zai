// Add entries to movie-posters.json: { "title": "…", "image": "images/…" }.
// Ratings are part of the artwork.
(async function () {
  var grid = document.getElementById('poster-grid');
  var empty = document.getElementById('poster-empty');
  var sentinel = document.getElementById('poster-sentinel');
  var viewer = document.getElementById('poster-viewer');
  var viewerImage = document.getElementById('poster-viewer-image');
  var viewerTitle = document.getElementById('poster-viewer-title');
  var previousFocus;
  function openPoster(poster, trigger) {
    previousFocus = trigger;
    viewerImage.src = poster.image;
    viewerImage.alt = poster.title + ' — minimalist poster';
    viewerTitle.textContent = poster.title;
    viewer.showModal();
    document.documentElement.classList.add('poster-viewer-open');
  }
  viewer.querySelector('.poster-viewer-close').addEventListener('click', function () { viewer.close(); });
  viewer.addEventListener('click', function (event) {
    if (event.target === viewer || event.target.classList.contains('poster-viewer-stage')) viewer.close();
  });
  viewer.addEventListener('close', function () {
    document.documentElement.classList.remove('poster-viewer-open');
    if (previousFocus) previousFocus.focus({ preventScroll: true });
  });
  function placeholders() {
    for (var i = 0; i < 12; i++) {
      var slot = document.createElement('div');
      slot.className = 'poster-placeholder';
      slot.setAttribute('aria-hidden', 'true');
      grid.appendChild(slot);
    }
  }
  try {
    var response = await fetch('movie-posters.json');
    if (!response.ok) throw new Error('Poster list unavailable');
    var entries = await response.json();
    if (!Array.isArray(entries)) throw new Error('Invalid poster list');
    var posters = entries.filter(function (p) { return p && typeof p.title === 'string' && typeof p.image === 'string'; });
    if (!posters.length) { placeholders(); return; }
    empty.hidden = true;
    var cursor = 0, observer;
    function more() {
      var batch = document.createDocumentFragment();
      posters.slice(cursor, cursor + 24).forEach(function (poster) {
        var card = document.createElement('figure'); card.className = 'poster-card';
        var art = document.createElement('img'); art.className = 'poster-art';
        art.src = poster.image; art.alt = poster.title + ' — minimalist poster';
        art.width = 3508; art.height = 4961; art.loading = 'lazy';
        var trigger = document.createElement('button'); trigger.type = 'button'; trigger.className = 'poster-expand';
        trigger.setAttribute('aria-label', 'Expand ' + poster.title + ' poster');
        trigger.setAttribute('aria-haspopup', 'dialog');
        trigger.appendChild(art);
        trigger.addEventListener('click', function () { openPoster(poster, trigger); });
        card.appendChild(trigger); batch.appendChild(card);
      });
      cursor += 24; grid.appendChild(batch);
      if (cursor >= posters.length && observer) observer.disconnect();
    }
    more();
    if (cursor < posters.length && 'IntersectionObserver' in window) {
      observer = new IntersectionObserver(function (entries) {
        if (entries.some(function (entry) { return entry.isIntersecting; })) more();
      }, { rootMargin: '600px' });
      observer.observe(sentinel);
    } else {
      while (cursor < posters.length) more();
    }
  } catch (error) {
    empty.textContent = 'The poster wall couldn’t load. Please refresh to try again.';
  }
})();
