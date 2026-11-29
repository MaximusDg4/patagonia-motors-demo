import { getVehicles, card, sync, publicVehicle } from './vehiculos.js';
export async function home() {
  const hero = document.querySelector('.hero');
  if (!hero) return;
  const slides = [
    ['Tu próximo vehículo<br>está acá.', 'Hay caminos que empiezan con una decisión.<br>Te acompañamos a encontrar la tuya.', 'patagonia'],
    ['Encontrá el vehículo<br>ideal para vos.', 'Distintas marcas. Nuevas posibilidades.<br>Descubrí una forma de moverte a tu medida.', 'ruta'],
    ['Comprá, vendé o permutá<br>con confianza.', 'Tu próximo cambio empieza con una charla.<br>Conocé nuestras propuestas.', 'encuentro']
  ];
  let index = 0, timer, paused = matchMedia('(prefers-reduced-motion: reduce)').matches, hover = false, focused = false;
  const pause = document.querySelector('#pause');
  function paint() {
    hero.querySelector('h1').innerHTML = slides[index][0];
    hero.querySelector('.hero-content>p').innerHTML = slides[index][1];
    hero.querySelector('.hero-art').style.backgroundImage = 'linear-gradient(90deg,#0b1018ed 5%,#0b1018a0 40%,#0b101820 80%),url("assets/img/hero/' + slides[index][2] + '.jpg")';
    hero.querySelector('.hero-bottom>span').innerHTML = '0' + (index + 1) + ' <span class="line"></span> 03';
    hero.querySelectorAll('[data-slide]').forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
  }
  function schedule() {
    clearInterval(timer);
    pause.textContent = paused ? '▶' : 'Ⅱ';
    pause.setAttribute('aria-label', paused ? 'Reproducir carrusel' : 'Pausar carrusel');
    if (!paused && !hover && !focused && !document.hidden) timer = setInterval(() => { index = (index + 1) % 3; paint(); }, 6500);
  }
  function manual(n) { index = (n + 3) % 3; paused = true; paint(); schedule(); }
  hero.querySelectorAll('[data-slide]').forEach(button => button.addEventListener('click', () => manual(Number(button.dataset.slide))));
  document.querySelector('#prev').onclick = () => manual(index - 1);
  document.querySelector('#next').onclick = () => manual(index + 1);
  pause.onclick = () => { paused = !paused; schedule(); };
  hero.addEventListener('mouseenter', () => { hover = true; schedule(); });
  hero.addEventListener('mouseleave', () => { hover = false; schedule(); });
  hero.addEventListener('focusin', () => { focused = true; schedule(); });
  hero.addEventListener('focusout', e => { if (!hero.contains(e.relatedTarget)) { focused = false; schedule(); } });
  document.addEventListener('visibilitychange', schedule);
  schedule();
  try {
    const data = (await getVehicles()).filter(publicVehicle);
    document.querySelector('#latest').innerHTML = [...data].sort((a,b) => b.fechaIngreso.localeCompare(a.fechaIngreso)).slice(0,6).map(card).join('');
    document.querySelector('#featured').innerHTML = data.filter(v => v.destacado).map(card).join('');
    sync();
    const brand = document.querySelector('#marca'), model = document.querySelector('#modelo');
    [...new Set(data.map(v => v.marca))].sort().forEach(value => brand.add(new Option(value, value)));
    brand.onchange = () => {
      model.replaceChildren(new Option('Todos los modelos', ''));
      [...new Set(data.filter(v => !brand.value || v.marca === brand.value).map(v => v.modelo))].sort().forEach(value => model.add(new Option(value, value)));
    };
    brand.onchange();
    document.querySelector('#quick-search').onsubmit = e => {
      e.preventDefault();
      const params = new URLSearchParams();
      for (const [key, value] of new FormData(e.target)) if (value) params.set(key, value);
      location.href = 'vehiculos.html?' + params.toString();
    };
  } catch {
    document.querySelectorAll('#latest,#featured').forEach(element => element.innerHTML = '<p class="error">No pudimos cargar los vehículos. Iniciá el servidor HTTP local y recargá la página.</p>');
  }
}
