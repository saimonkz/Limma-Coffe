// ===== LIMMA COFFEE — INTERAÇÕES E ANIMAÇÕES =====
// Bibliotecas: GSAP + ScrollTrigger + SplitText + Lenis (pasta js/vendor)

const root = document.documentElement;
const header = document.getElementById('header');
const navbar = document.getElementById('navbar');
const hamburger = document.getElementById('hamburger');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
const hasGSAP = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';
let lenis = null;

/* ---------- Aberto / fechado agora (horário de São Paulo) ---------- */
(function openStatus() {
    const el = document.getElementById('open-status');
    if (!el) return;
    try {
        const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Sao_Paulo', weekday: 'short', hour: 'numeric', hourCycle: 'h23' }).formatToParts(new Date());
        const day = parts.find(p => p.type === 'weekday').value;
        const hour = parseInt(parts.find(p => p.type === 'hour').value, 10);
        const open = day !== 'Sun' && hour >= 8 && hour < 22;
        el.textContent = open ? 'Aberto agora' : 'Fechado agora';
        el.classList.add(open ? 'open' : 'closed');
    } catch (e) { el.remove(); }
})();

/* ---------- Menu mobile ---------- */
function setMenu(open) {
    navbar.classList.toggle('active', open);
    hamburger.classList.toggle('open', open);
    header.classList.toggle('menu-open', open);
    hamburger.setAttribute('aria-expanded', String(open));
    hamburger.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    if (lenis) open ? lenis.stop() : lenis.start();
    else document.body.style.overflow = open ? 'hidden' : '';
}
hamburger.addEventListener('click', () => setMenu(!navbar.classList.contains('active')));

/* ---------- Links internos ---------- */
function scrollToTarget(sel) {
    const el = document.querySelector(sel);
    if (!el) return;
    if (lenis) lenis.scrollTo(el, { offset: sel === '#home' ? 0 : -60, duration: 1.4 });
    else el.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
}
document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
        const id = a.getAttribute('href');
        if (id.length < 2) return;
        e.preventDefault();
        if (navbar.classList.contains('active')) setMenu(false);
        scrollToTarget(id);
    });
});

/* ---------- Header ao rolar ---------- */
let lastY = 0;
function onScroll(y) {
    header.classList.toggle('scrolled', y > 40);
    header.classList.toggle('hidden', y > lastY && y > 500 && !navbar.classList.contains('active'));
    lastY = y;
}

/* ---------- Link ativo ---------- */
const navLinks = document.querySelectorAll('.nav-links a');
function setActive(id) {
    navLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + id));
}

/* =========================================================
   INICIALIZAÇÃO
   ========================================================= */
if (!hasGSAP || reduceMotion) {
    root.classList.remove('anim');
    window.__animReady = true;
    window.addEventListener('scroll', () => onScroll(window.scrollY), { passive: true });
    const io = new IntersectionObserver(es => es.forEach(en => en.isIntersecting && setActive(en.target.id)), { rootMargin: '-45% 0px -45% 0px' });
    document.querySelectorAll('section[id], footer[id]').forEach(s => io.observe(s));
} else {
    init();
}

function init() {
    gsap.registerPlugin(ScrollTrigger);
    if (window.SplitText) gsap.registerPlugin(SplitText);

    if (window.Lenis) {
        lenis = new Lenis({ lerp: 0.09 });
        lenis.on('scroll', ({ scroll }) => { ScrollTrigger.update(); onScroll(scroll); });
        gsap.ticker.add(t => lenis.raf(t * 1000));
        gsap.ticker.lagSmoothing(0);
    } else {
        window.addEventListener('scroll', () => onScroll(window.scrollY), { passive: true });
    }

    gsap.to('.scroll-progress', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: true } });

    const fontsReady = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
    fontsReady.then(() => {
        heroIntro();
        scrollAnimations();
        galleryHorizontal();
        document.querySelectorAll('section[id], footer[id]').forEach(section => {
            ScrollTrigger.create({
                trigger: section, start: 'top 50%', end: 'bottom 50%',
                onToggle: self => self.isActive && setActive(section.id)
            });
        });
        ScrollTrigger.refresh();
    });

    if (finePointer) magnetic();
}

/* ---------- Entrada do hero ---------- */
function heroIntro() {
    window.__animReady = true;
    const mobile = window.matchMedia('(max-width: 992px)').matches;
    let chars = [];
    if (window.SplitText) {
        document.querySelectorAll('.hero .split').forEach(el => { chars = chars.concat(new SplitText(el, { type: 'chars' }).chars); });
    }
    gsap.set(['.hero [data-hero]', '.hero .split', '.hero .cup-wrap', '.hero-curve'], { visibility: 'visible' });

    const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
    tl.from('.hero-curve', mobile ? { yPercent: -100, duration: 1.4, ease: 'expo.inOut' } : { xPercent: -100, duration: 1.4, ease: 'expo.inOut' }, 0)
      .from('.cup', { scale: 0.4, rotate: -40, autoAlpha: 0, duration: 1.6 }, 0.5)
      .from('.dashed-circle', { scale: 0.6, autoAlpha: 0, duration: 1.4 }, 0.7)
      .from('.ring-text', { autoAlpha: 0, scale: 1.15, duration: 1.4 }, 0.9)
      .from('.bean', { scale: 0, autoAlpha: 0, duration: 1, stagger: 0.12, ease: 'back.out(2)' }, 1.1)
      .from('.steam', { autoAlpha: 0, duration: 1 }, 1.4)
      .from(chars.length ? chars : '.hero .split', { yPercent: 110, autoAlpha: 0, duration: 1.1, stagger: 0.05 }, 0.6)
      .from('.hero [data-hero]', { y: 28, autoAlpha: 0, duration: 1, stagger: 0.08 }, 1);

    // Ao rolar: xícara sobe e gira levemente; texto some
    gsap.to('.cup-wrap', { yPercent: -18, rotate: 12, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('.hero-text', { y: -80, autoAlpha: 0, ease: 'none', scrollTrigger: { trigger: '.hero', start: '35% top', end: 'bottom top', scrub: true } });
}

/* ---------- Animações ao rolar ---------- */
function scrollAnimations() {
    // Frase do "Sobre" acende palavra por palavra
    const statement = document.querySelector('[data-words]');
    if (statement && window.SplitText) {
        const words = new SplitText(statement, { type: 'words', wordsClass: 'word' }).words;
        gsap.fromTo(words, { opacity: 0.15 }, {
            opacity: 1, stagger: 0.1, ease: 'none',
            scrollTrigger: { trigger: statement, start: 'top 80%', end: 'bottom 50%', scrub: true }
        });
    }

    gsap.utils.toArray('[data-reveal]').forEach(el => {
        gsap.from(el, { y: 50, autoAlpha: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 90%', once: true } });
    });

    // Cards de serviço em cascata, com leve giro 3D
    gsap.from('.service-card', {
        y: 80, rotateX: -15, autoAlpha: 0, duration: 1.2, stagger: 0.12, ease: 'expo.out', transformPerspective: 800,
        scrollTrigger: { trigger: '.services-grid', start: 'top 85%', once: true }
    });

    // Logo do "Sobre" com parallax
    gsap.fromTo('.about-card img', { y: 30, rotate: -4 }, { y: -30, rotate: 3, ease: 'none', scrollTrigger: { trigger: '.about-card', start: 'top bottom', end: 'bottom top', scrub: true } });

    // Título do "Visite"
    gsap.from('.split-visit', { yPercent: 110, duration: 1.3, stagger: 0.15, ease: 'expo.out', scrollTrigger: { trigger: '.visit-title', start: 'top 88%', once: true } });
}

/* ---------- Galeria horizontal (desktop) ---------- */
function galleryHorizontal() {
    const section = document.querySelector('.gallery');
    const pin = document.querySelector('.gallery-pin');
    const track = document.querySelector('.gallery-track');
    const bar = document.querySelector('.gallery-progress span');
    const mm = gsap.matchMedia();

    mm.add('(min-width: 993px) and (min-height: 600px)', () => {
        section.classList.add('is-horizontal');
        const distance = () => Math.max(0, track.scrollWidth - window.innerWidth);
        const tween = gsap.to(track, {
            x: () => -distance(), ease: 'none',
            scrollTrigger: {
                trigger: pin, start: 'top top', end: () => '+=' + distance(),
                pin: true, scrub: 1, invalidateOnRefresh: true,
                onUpdate: self => bar && gsap.set(bar, { scaleX: self.progress })
            }
        });
        gsap.utils.toArray('.gallery-item').forEach((item, i) => {
            gsap.fromTo(item, { y: i % 2 ? 60 : -30, rotate: i % 2 ? 2 : -2 }, {
                y: i % 2 ? -30 : 40, rotate: 0, ease: 'none',
                scrollTrigger: { trigger: item, containerAnimation: tween, start: 'left right', end: 'right left', scrub: true }
            });
        });
        return () => { section.classList.remove('is-horizontal'); gsap.set(track, { clearProps: 'transform' }); };
    });

    mm.add('(max-width: 992px), (max-height: 599px)', () => {
        gsap.from('.gallery-item', { y: 50, autoAlpha: 0, duration: 1, stagger: 0.08, ease: 'expo.out', scrollTrigger: { trigger: '.gallery-track', start: 'top 88%', once: true } });
    });
}

/* ---------- Botões magnéticos ---------- */
function magnetic() {
    document.querySelectorAll('.magnetic').forEach(btn => {
        const xTo = gsap.quickTo(btn, 'x', { duration: 0.6, ease: 'elastic.out(1, 0.4)' });
        const yTo = gsap.quickTo(btn, 'y', { duration: 0.6, ease: 'elastic.out(1, 0.4)' });
        btn.addEventListener('mousemove', e => {
            const r = btn.getBoundingClientRect();
            xTo((e.clientX - r.left - r.width / 2) * 0.3);
            yTo((e.clientY - r.top - r.height / 2) * 0.3);
        });
        btn.addEventListener('mouseleave', () => { xTo(0); yTo(0); });
    });
}
