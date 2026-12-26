function getArtworkSVG(type, accent, accent2) {
  switch (type) {
    case 'waves':
      return `
        <svg viewBox="0 0 480 240" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <defs>
            <linearGradient id="g-wave-${type}" x1="0" y1="0" x2="480" y2="240" gradientUnits="userSpaceOnUse">
              <stop stop-color="${accent}" stop-opacity="0.7"/>
              <stop offset="1" stop-color="${accent2}" stop-opacity="0.25"/>
            </linearGradient>
          </defs>
          <path d="M0 164C62 110 118 205 186 146C252 88 308 168 380 112C424 78 456 96 480 86V240H0V164Z" fill="url(#g-wave-${type})" opacity="0.26"/>
          <path d="M0 148C70 86 130 190 202 128C272 68 328 158 400 100C436 70 460 80 480 72" stroke="${accent}" stroke-width="2.5" stroke-linecap="round"/>
          <path d="M0 176C68 122 140 212 212 156C282 104 338 178 412 128C446 104 464 112 480 104" stroke="${accent2}" stroke-width="1.8" stroke-dasharray="5 6" opacity="0.8"/>
          <circle cx="202" cy="128" r="6" fill="${accent}"/>
          <circle cx="202" cy="128" r="14" stroke="${accent}" stroke-opacity="0.35"/>
          <circle cx="400" cy="100" r="5" fill="${accent2}"/>
        </svg>
      `;

    case 'grid':
      return `
        <svg viewBox="0 0 480 240" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <g opacity="0.28" stroke="${accent}" stroke-width="1">
            <path d="M40 60H440M40 105H440M40 150H440M40 195H440"/>
            <path d="M120 35V215M200 35V215M280 35V215M360 35V215"/>
          </g>
          <rect x="86" y="72" width="128" height="92" rx="14" fill="${accent}" fill-opacity="0.14" stroke="${accent}" stroke-width="1.8"/>
          <rect x="242" y="54" width="152" height="58" rx="12" fill="${accent2}" fill-opacity="0.16" stroke="${accent2}" stroke-width="1.6"/>
          <rect x="242" y="128" width="152" height="62" rx="12" fill="rgba(255,255,255,0.04)" stroke="${accent}" stroke-opacity="0.45" stroke-width="1.4"/>
          <circle cx="150" cy="118" r="24" stroke="${accent}" stroke-width="2" stroke-dasharray="6 5"/>
          <path d="M266 84H342M266 158H320M266 172H362" stroke="${accent2}" stroke-width="2" stroke-linecap="round" opacity="0.8"/>
        </svg>
      `;

    case 'orbits':
      return `
        <svg viewBox="0 0 480 240" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <ellipse cx="240" cy="126" rx="164" ry="52" transform="rotate(-14 240 126)" stroke="${accent}" stroke-opacity="0.55" stroke-width="1.6"/>
          <ellipse cx="240" cy="126" rx="124" ry="40" transform="rotate(18 240 126)" stroke="${accent2}" stroke-opacity="0.65" stroke-width="1.6"/>
          <ellipse cx="240" cy="126" rx="74" ry="26" transform="rotate(-6 240 126)" stroke="${accent}" stroke-opacity="0.35" stroke-width="1.4" stroke-dasharray="4 6"/>
          <circle cx="240" cy="126" r="24" fill="${accent}" fill-opacity="0.22" stroke="${accent}" stroke-width="2"/>
          <circle cx="240" cy="126" r="9" fill="${accent}"/>
          <circle cx="384" cy="92" r="7" fill="${accent2}"/>
          <circle cx="116" cy="154" r="6" fill="${accent}"/>
          <circle cx="316" cy="156" r="5" fill="#eef2ff" opacity="0.85"/>
        </svg>
      `;

    default:
      return `
        <svg viewBox="0 0 480 240" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <g stroke="${accent}" stroke-opacity="0.38" stroke-width="1.6">
            <line x1="110" y1="156" x2="210" y2="88"/>
            <line x1="210" y1="88" x2="320" y2="112"/>
            <line x1="210" y1="88" x2="262" y2="178"/>
            <line x1="320" y1="112" x2="386" y2="76"/>
            <line x1="320" y1="112" x2="262" y2="178"/>
            <line x1="110" y1="156" x2="262" y2="178"/>
          </g>
          <circle cx="110" cy="156" r="10" fill="${accent2}" fill-opacity="0.3" stroke="${accent2}" stroke-width="2"/>
          <circle cx="210" cy="88" r="14" fill="${accent}" fill-opacity="0.24" stroke="${accent}" stroke-width="2"/>
          <circle cx="320" cy="112" r="11" fill="${accent2}" fill-opacity="0.3" stroke="${accent2}" stroke-width="2"/>
          <circle cx="262" cy="178" r="9" fill="${accent}" fill-opacity="0.35" stroke="${accent}" stroke-width="2"/>
          <circle cx="386" cy="76" r="8" fill="#eef2ff" fill-opacity="0.7"/>
        </svg>
      `;
  }
}

function clamp01(value) {
  return Math.max(0, Math.min(1, value));
}

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

/**
 * Renders 3D flip project cards and continuously updates their rotateY angle from scroll position.
 */
export function initProjectCards({ gridEl, meterFillEl, meterPctEl, projects, reducedMotion }) {
  if (!gridEl) {
    return { update: () => {} };
  }

  gridEl.innerHTML = '';

  const cardStates = projects.map((project, idx) => {
    const card = document.createElement('article');
    card.className = 'project-card';
    card.tabIndex = 0;
    card.setAttribute('role', 'button');
    card.setAttribute('aria-label', `${project.title}. Click or scroll to flip card.`);
    card.style.setProperty('--card-accent', project.accent);
    card.style.setProperty('--card-accent-2', project.accentSecondary);

    const techBadges = project.tech.map((t) => `<span>${t}</span>`).join('');

    card.innerHTML = `
      <div class="project-card__inner">
        <div class="project-card__face project-card__front">
          <div class="project-card__visual">
            ${getArtworkSVG(project.artwork, project.accent, project.accentSecondary)}
            <span class="project-card__index">${project.index}</span>
            <span class="project-card__category">${project.category}</span>
          </div>
          <div>
            <h3 class="project-card__title">${project.title}</h3>
            <p class="project-card__teaser">${project.teaser}</p>
            <span class="project-card__cue">
              <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path d="M13 8a5 5 0 1 1-1.3-3.35M13 2.5v2.6h-2.6" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
              Scroll or click to flip
            </span>
          </div>
        </div>

        <div class="project-card__face project-card__back">
          <div>
            <div class="project-back__top">
              <span class="project-back__index">PROJECT ${project.index}</span>
              <span class="project-back__impact">${project.impact}</span>
            </div>
            <h3 class="project-back__title">${project.title}</h3>
            <p class="project-back__desc">${project.description}</p>
            <div class="project-tech">${techBadges}</div>
          </div>

          <div class="project-back__actions">
            ${
              project.liveUrl
                ? `<a class="project-link project-link--primary" href="${project.liveUrl}" target="_blank" rel="noreferrer">
              Live Demo
              <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path d="M5 11L11 5M11 5H6.5M11 5v4.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </a>`
                : ''
            }
            ${
              project.repoUrl
                ? `<a class="project-link project-link--secondary" href="${project.repoUrl}" target="_blank" rel="noreferrer">
              Source
            </a>`
                : ''
            }
            <span class="project-flip-toggle" aria-hidden="true">Flip back ↻</span>
          </div>
        </div>
      </div>
    `;

    const inner = card.querySelector('.project-card__inner');
    const state = {
      card,
      inner,
      index: idx,
      scrollProgress: 0,
      manualOverride: null, // null = scroll-driven, 0 = force front, 1 = force back
    };

    function toggleFlip() {
      const currentShowingBack =
        state.manualOverride !== null ? state.manualOverride === 1 : state.scrollProgress >= 0.5;
      state.manualOverride = currentShowingBack ? 0 : 1;
      card.classList.add('is-manual');
      applyFlip(state, state.manualOverride);
    }

    card.addEventListener('click', (e) => {
      if (e.target.closest('a')) return;
      toggleFlip();
    });

    card.addEventListener('keydown', (e) => {
      if (e.target.closest('a')) return;
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggleFlip();
      }
    });

    gridEl.appendChild(card);
    return state;
  });

  function applyFlip(state, progress) {
    const deg = progress * 180;
    const sheen = Math.sin(progress * Math.PI) * 0.85;
    state.inner.style.setProperty('--flip-deg', `${deg.toFixed(2)}deg`);
    state.inner.style.setProperty('--sheen-opacity', sheen.toFixed(3));
  }

  function update() {
    const vh = window.innerHeight || 800;
    let sum = 0;

    for (let i = 0; i < cardStates.length; i++) {
      const state = cardStates[i];
      const rect = state.card.getBoundingClientRect();

      // Slight stagger for right-column cards on desktop
      const colOffset = window.innerWidth >= 900 ? (state.index % 2) * 0.08 : 0;
      const startY = vh * (0.86 - colOffset);
      const endY = vh * (0.26 - colOffset);

      const raw = reducedMotion ? (rect.top < vh * 0.55 ? 1 : 0) : clamp01((startY - rect.top) / (startY - endY));
      const eased = easeInOutCubic(raw);
      state.scrollProgress = eased;
      sum += eased;

      if (state.manualOverride === null) {
        applyFlip(state, eased);
      }
    }

    const overall = cardStates.length ? sum / cardStates.length : 0;
    const pct = Math.round(overall * 100);
    if (meterFillEl) meterFillEl.style.width = `${pct}%`;
    if (meterPctEl) meterPctEl.textContent = `${pct}%`;
  }

  update();
  return { update };
}
