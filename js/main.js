const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

// ícones: se o arquivo não existir em IMG/, esconde o espaço dele
$$('img.ic').forEach(img => {
  const sumir = () => { (img.closest('.circle') || img).hidden = true; };
  img.addEventListener('error', sumir);
  if (img.complete && !img.naturalWidth) sumir();
});

// cabeçalho, botão "topo" e item ativo do menu
const header = $('#header'), toTop = $('#toTop');
const links = $$('#nav a[href^="#"]');
function onScroll() {
  header.classList.toggle('scrolled', scrollY > 60);
  toTop.classList.toggle('show', scrollY > 700);
  let cur = '#home';
  links.forEach(a => { const s = $(a.hash); if (!s.hidden && s.getBoundingClientRect().top <= innerHeight * .35) cur = a.hash; });
  links.forEach(a => a.classList.toggle('active', a.hash === cur));
}
addEventListener('scroll', onScroll, { passive: true });
onScroll();
toTop.onclick = () => scrollTo({ top: 0, behavior: 'smooth' });

// menu no celular
const burger = $('#burger'), nav = $('#nav');
burger.onclick = () => burger.setAttribute('aria-expanded', nav.classList.toggle('open'));
$$('#nav a').forEach(a => a.addEventListener('click', () => nav.classList.remove('open')));

setTimeout(() => $('.hero-text').classList.add('enter'), 250);

// revelar ao rolar
const io = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  const el = e.target; io.unobserve(el); el.classList.add('in');
  setTimeout(() => el.classList.remove('rv', 'in', 'up'), 1500);
}), { threshold: .12 });
$$('.title-left, .about-grid, .card, .tile, .step, .form, .appoint-text, .ib').forEach(el => { el.classList.add('rv', 'up'); io.observe(el); });

// carrossel
function carrossel(root, dotsBox) {
  const track = $('.car-track', root);
  let idx = 0, vis = 1;
  function render() {
    vis = innerWidth > 1000 ? 3 : innerWidth > 640 ? 2 : 1;
    const items = $$('.car-item', track), max = Math.max(0, items.length - vis);
    idx = idx > max ? 0 : idx < 0 ? max : idx;
    items.forEach(el => el.style.flexBasis = (100 / vis) + '%');
    track.style.transform = `translateX(${-idx * 100 / vis}%)`;
    root.classList.toggle('no-nav', max === 0);
    if (!dotsBox) return;
    dotsBox.innerHTML = max ? Array.from({ length: max + 1 }, (_, i) => `<button class="${i === idx ? 'on' : ''}" aria-label="Ir para ${i + 1}"></button>`).join('') : '';
    $$('button', dotsBox).forEach((d, i) => d.onclick = () => { idx = i; render(); });
  }
  $('.car-btn.prev', root).onclick = () => { idx--; render(); };
  $('.car-btn.next', root).onclick = () => { idx++; render(); };
  let x = null;
  root.addEventListener('touchstart', e => x = e.touches[0].clientX, { passive: true });
  root.addEventListener('touchend', e => { const dx = e.changedTouches[0].clientX - x; if (Math.abs(dx) > 50) { idx += dx < 0 ? 1 : -1; render(); } });
  addEventListener('resize', render);
  render();
}
carrossel($('#carousel'), $('#carDots'));

// galeria: aparece sozinha quando houver IMG/cob-galeria1.jpg, cob-galeria2.jpg...
(async () => {
  const fotos = [];
  for (let i = 1; i <= 30; i++) {
    const src = `IMG/cob-galeria${i}.jpg`;
    const ok = await new Promise(r => { const im = new Image(); im.onload = () => r(true); im.onerror = () => r(false); im.src = src; });
    if (!ok) break;
    fotos.push(src);
  }
  if (!fotos.length) return;
  $('#galeria').hidden = false;
  $('#nav a[href="#galeria"]').hidden = false;
  // repete as fotos até preencher a tela e duplica a faixa para o giro não ter emenda
  const base = [];
  while (base.length < Math.max(6, fotos.length)) base.push(...fotos);
  const faixa = base.map(s => `<article class="car-item"><div class="gal-card"><img src="${s}" alt="Foto do COB"></div></article>`).join('');
  const track = $('#galImgs .car-track');
  track.innerHTML = faixa + faixa;
  $$('.car-item', track).slice(base.length).forEach(el => el.setAttribute('aria-hidden', 'true'));
  track.style.setProperty('--tempo', base.length * 7 + 's'); // maior = mais lento
})();

// formulário -> WhatsApp
$('#form').onsubmit = e => {
  e.preventDefault();
  const v = id => document.getElementById(id).value.trim();
  const txt = `Olá! Meu nome é ${v('f-nome')}.\nTenho interesse em: ${v('f-trat')}.` +
    (v('f-data') ? `\nData desejada: ${v('f-data').split('-').reverse().join('/')}.` : '') +
    (v('f-tel') ? `\nTelefone: ${v('f-tel')}.` : '') +
    (v('f-msg') ? `\n${v('f-msg')}` : '');
  window.open(`https://wa.me/5516997169278?text=${encodeURIComponent(txt)}`, '_blank');
};
