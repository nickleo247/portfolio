(() => {
  'use strict';
  const dataNode = document.getElementById('projects-data');
  const grid = document.getElementById('projectGrid');
  if (!dataNode || !grid) return;

  const projects = JSON.parse(dataNode.textContent);
  const esc = value => String(value).replace(/[&<>"']/g, ch => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[ch]));
  const touchMode = window.matchMedia('(hover: none), (pointer: coarse)');
  let activeCard = null;

  function setFlipped(card, flipped) {
    if (!card) return;
    card.classList.toggle('is-flipped', flipped);
    card.setAttribute('aria-expanded', String(flipped));
    if (flipped) activeCard = card;
    else if (activeCard === card) activeCard = null;
  }

  projects.forEach((project, index) => {
    const card = document.createElement('article');
    card.className = 'project-card';
    card.tabIndex = 0;
    card.setAttribute('aria-label', `${project.name} project details`);
    card.setAttribute('aria-expanded', 'false');

    const logo = project.logo
      ? `<img class="project-logo" src="${project.logo}" alt="${esc(project.name)} logo" width="42" height="42" loading="lazy" decoding="async">`
      : '';

    card.innerHTML = `
      <div class="card-inner">
        <div class="card-face card-front">
          <div class="card-top">
            <p class="card-caption">${esc(project.caption)}</p>
            ${logo}
          </div>
          <div>
            <h2 class="project-name">${esc(project.name)}</h2>
            <p class="project-subtitle">${esc(project.subtitle)}</p>
          </div>
          <div class="card-bottom">
            <span class="card-hint">Explore project ↗</span>
            <span class="card-number">${String(index + 1).padStart(2, '0')}</span>
          </div>
        </div>
        <div class="card-face card-back">
          <div>
            <p class="back-label">PROJECT OVERVIEW</p>
            <h3 class="back-heading">${esc(project.name)}</h3>
            <ul class="back-points">${project.points.map(point => `<li>${esc(point)}</li>`).join('')}</ul>
            <p class="back-label">TOOLS &amp; SKILLS</p>
            <div class="tags">${project.tags.map(tag => `<span class="tag">${esc(tag)}</span>`).join('')}</div>
          </div>
          <a class="project-link" href="${esc(project.url)}" target="_blank" rel="noopener noreferrer">Visit live website <span aria-hidden="true">↗</span></a>
        </div>
      </div>`;

    // Desktop: only one card can be flipped at a time; pointer transitions
    // are handled explicitly to avoid competing :hover/focus states.
    card.addEventListener('pointerenter', event => {
      if (touchMode.matches || event.pointerType === 'touch') return;
      if (activeCard && activeCard !== card) setFlipped(activeCard, false);
      setFlipped(card, true);
    });
    card.addEventListener('pointerleave', event => {
      if (touchMode.matches || event.pointerType === 'touch') return;
      setFlipped(card, false);
    });

    // Keyboard users can flip with Enter/Space and close with Escape.
    card.addEventListener('keydown', event => {
      if (event.target.closest('a')) return;
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        if (activeCard && activeCard !== card) setFlipped(activeCard, false);
        setFlipped(card, !card.classList.contains('is-flipped'));
      } else if (event.key === 'Escape') {
        setFlipped(card, false);
      }
    });

    // Remember the actual input device. iOS and browser device emulation can
    // report hover/pointer media features inconsistently, so do not rely on
    // matchMedia alone to decide whether a tap should flip the card.
    let lastPointerType = '';
    card.addEventListener('pointerdown', event => {
      lastPointerType = event.pointerType || '';
    }, { passive: true });

    // Touch: tap the card to flip; links on the reverse remain normal links.
    card.addEventListener('click', event => {
      if (event.target.closest('a')) return;
      const isTouch = lastPointerType === 'touch' || touchMode.matches ||
        (navigator.maxTouchPoints > 0 && !window.matchMedia('(hover: hover)').matches);
      if (!isTouch) return;
      if (activeCard && activeCard !== card) setFlipped(activeCard, false);
      setFlipped(card, !card.classList.contains('is-flipped'));
    });

    grid.appendChild(card);
  });

  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
})();