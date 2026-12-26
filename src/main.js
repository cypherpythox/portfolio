import Lenis from 'lenis';
import './styles/tokens.css';
import './styles/base.css';
import './styles/sections.css';
import './styles/projects.css';

import { PORTFOLIO } from './data/content.js';
import { initHeroScene } from './three/heroScene.js';
import { initGlobeScene } from './three/globeScene.js';
import { initProjectCards } from './ui/projectCards.js';
import { initContactUI } from './ui/contactForm.js';

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Hydrate text & metrics from central content config
function hydrateContent() {
  const monogram = document.getElementById('nav-monogram');
  const brandName = document.getElementById('nav-brand-name');
  const availability = document.getElementById('nav-availability');
  const footerCopy = document.getElementById('footer-copy');
  const locationLabel = document.getElementById('globe-location-label');
  const coordsLabel = document.getElementById('globe-coords-label');
  const metricsEl = document.getElementById('about-metrics');
  const heroEyebrow = document.getElementById('hero-eyebrow');
  const heroTitle = document.getElementById('hero-title');
  const heroSubtitle = document.getElementById('hero-subtitle');
  const aboutHeading = document.getElementById('about-heading');
  const aboutText = document.getElementById('about-text');

  if (monogram) monogram.textContent = PORTFOLIO.brand.monogram;
  if (brandName) brandName.textContent = PORTFOLIO.brand.name;
  if (availability) availability.textContent = PORTFOLIO.brand.availability;
  if (heroEyebrow) {
    heroEyebrow.innerHTML = `<span class="eyebrow__line" aria-hidden="true"></span><span>${PORTFOLIO.hero.eyebrow}</span>`;
  }
  if (heroTitle) {
    heroTitle.innerHTML = `${PORTFOLIO.hero.titlePrefix}<span class="text-gradient">${PORTFOLIO.hero.titleHighlight}</span>${PORTFOLIO.hero.titleSuffix}`;
  }
  if (heroSubtitle) heroSubtitle.textContent = PORTFOLIO.hero.subtitle;
  if (aboutHeading) aboutHeading.textContent = PORTFOLIO.about.heading;
  if (aboutText) aboutText.textContent = PORTFOLIO.about.text;
  if (footerCopy) {
    footerCopy.textContent = `© ${PORTFOLIO.brand.year} ${PORTFOLIO.brand.name}. Crafted with Three.js & Vite.`;
  }

  if (locationLabel) locationLabel.textContent = PORTFOLIO.contact.locationLabel;
  if (coordsLabel) {
    const { lat, lng } = PORTFOLIO.contact.homeCoords;
    const ns = lat >= 0 ? 'N' : 'S';
    const ew = lng >= 0 ? 'E' : 'W';
    coordsLabel.textContent = `${Math.abs(lat).toFixed(2)}° ${ns}, ${Math.abs(lng).toFixed(2)}° ${ew}`;
  }

  if (metricsEl) {
    metricsEl.innerHTML = PORTFOLIO.about.metrics
      .map(
        (m) => `
        <div class="metric-box">
          <span class="metric-box__value">${m.value}</span>
          <span class="metric-box__label">${m.label}</span>
        </div>
      `
      )
      .join('');
  }
}

// Smooth scrolling via Lenis (disabled automatically if user prefers reduced motion)
function setupSmoothScroll(onScrollCallback) {
  if (reducedMotion) {
    window.addEventListener('scroll', onScrollCallback, { passive: true });
    return null;
  }

  const lenis = new Lenis({
    duration: 1.15,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    touchMultiplier: 1.4,
  });

  lenis.on('scroll', onScrollCallback);

  function raf(time) {
    lenis.raf(time);
    requestAnimationFrame(raf);
  }
  requestAnimationFrame(raf);

  // Smooth anchor link navigation through Lenis
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const id = anchor.getAttribute('href');
      if (!id || id === '#') return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      lenis.scrollTo(target, { offset: -64 });
      closeMobileNav();
    });
  });

  return lenis;
}

// Mobile nav drawer
const navToggle = document.getElementById('nav-toggle');
const navLinksEl = document.getElementById('nav-links');

function closeMobileNav() {
  navToggle?.setAttribute('aria-expanded', 'false');
  navLinksEl?.classList.remove('is-open');
}

navToggle?.addEventListener('click', () => {
  const expanded = navToggle.getAttribute('aria-expanded') === 'true';
  navToggle.setAttribute('aria-expanded', String(!expanded));
  navLinksEl?.classList.toggle('is-open', !expanded);
});

// Active nav link & reveal-on-scroll observers
function setupObservers() {
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.14 }
  );
  document.querySelectorAll('.reveal').forEach((el) => revealObserver.observe(el));

  const navLinks = [...document.querySelectorAll('[data-nav-link]')];
  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = entry.target.id;
        navLinks.forEach((link) => {
          link.classList.toggle('is-active', link.getAttribute('data-nav-link') === id);
        });
      });
    },
    { rootMargin: '-40% 0px -50% 0px' }
  );

  ['about', 'projects', 'contact'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) sectionObserver.observe(el);
  });
}

// Bootstrap application
hydrateContent();

const heroScene = initHeroScene({
  stageEl: document.getElementById('hero-stage'),
  canvasEl: document.getElementById('hero-canvas'),
  skillsLayerEl: document.getElementById('skills-orbit-layer'),
  skills: PORTFOLIO.skills,
  reducedMotion,
});

const projectCards = initProjectCards({
  gridEl: document.getElementById('projects-grid'),
  meterFillEl: document.getElementById('flip-meter-fill'),
  meterPctEl: document.getElementById('flip-meter-pct'),
  projects: PORTFOLIO.projects,
  reducedMotion,
});

initGlobeScene({
  stageEl: document.getElementById('globe-stage'),
  canvasEl: document.getElementById('globe-canvas'),
  homeCoords: PORTFOLIO.contact.homeCoords,
  hubs: PORTFOLIO.contact.hubs,
  reducedMotion,
});

initContactUI({ contact: PORTFOLIO.contact });
setupObservers();

const headerEl = document.getElementById('site-header');
function handleScroll() {
  const y = window.scrollY || 0;
  headerEl?.classList.toggle('is-scrolled', y > 24);
  heroScene.updateScroll(y / Math.max(window.innerHeight, 1));
  projectCards.update();
}

setupSmoothScroll(handleScroll);
window.addEventListener('resize', () => projectCards.update(), { passive: true });
handleScroll();
