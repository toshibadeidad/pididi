// Núcleo de la aplicación: navegación, utilidades y pantalla de inicio.
const App = {
  views: {},
  state: { ethical: false, patient: { name: 'Mariana Torres', age: '34', cond: 'Ansiedad, hipotiroidismo' } },
  cleanup: [],

  // Convierte el texto escrito por el usuario en texto seguro para el HTML.
  esc(text) {
    return String(text).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  },

  paintName() { this.$('#pname').textContent = this.state.patient.name.trim() || 'Paciente sin nombre'; },

  register(id, view) { this.views[id] = view; },

  $(sel) { return document.querySelector(sel); },

  toast(msg) {
    const t = this.$('#toast');
    t.textContent = msg;
    t.classList.add('on');
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => t.classList.remove('on'), 3600);
  },

  modal(html) {
    const m = this.$('#modal');
    m.innerHTML = html;
    m.showModal();
    m.querySelectorAll('[data-close]').forEach(b => b.addEventListener('click', () => m.close()));
    return m;
  },

  every(fn, ms) {
    const id = setInterval(fn, ms);
    this.cleanup.push(() => clearInterval(id));
  },

  render() {
    this.cleanup.forEach(fn => fn());
    this.cleanup = [];
    const id = this.views[location.hash.slice(1)] ? location.hash.slice(1) : 'inicio';
    const view = this.views[id];
    this.paintName();
    this.$('#nav').innerHTML = Object.entries(this.views)
      .map(([key, v]) => `<a href="#${key}" ${key === id ? 'aria-current="page"' : ''}>${v.title}</a>`).join('');
    this.$('#view').innerHTML = view.html(this.state);
    if (view.mount) view.mount(this.state);
    if (this.afterRender) this.afterRender(id);
  },

  start() {
    window.addEventListener('hashchange', () => { this.render(); window.scrollTo(0, 0); });
    this.render();
  }
};

// Monitor cardíaco animado de la pantalla de inicio.
function drawHeart(canvas) {
  const ctx = canvas.getContext('2d');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let frame;
  const wave = x => {
    const p = x % 220;
    if (p > 70 && p < 80) return -12;
    if (p >= 80 && p < 88) return 16;
    if (p >= 88 && p < 98) return -68 + Math.abs(p - 93) * 14;
    if (p >= 98 && p < 106) return 22;
    if (p > 135 && p < 165) return -16 * Math.sin((p - 135) / 30 * Math.PI);
    return 0;
  };
  const paint = time => {
    const w = canvas.width = canvas.clientWidth * 2;
    const h = canvas.height = canvas.clientHeight * 2;
    ctx.scale(2, 2);
    const W = w / 2, H = h / 2;
    ctx.strokeStyle = '#ffffff10';
    for (let x = 0; x < W; x += 28) ctx.strokeRect(x, 0, 28, H);
    ctx.beginPath(); ctx.moveTo(0, H / 2); ctx.lineTo(W, H / 2); ctx.stroke();
    const head = still ? W : (time / 5) % (W + 120);
    ctx.lineWidth = 3; ctx.lineJoin = 'round'; ctx.shadowColor = '#3fe0c0'; ctx.shadowBlur = 14;
    for (let x = 1; x < Math.min(head, W); x += 2) {
      const alpha = still ? 1 : Math.max(.12, 1 - (head - x) / 600);
      ctx.strokeStyle = `rgba(63,224,192,${alpha})`;
      ctx.beginPath(); ctx.moveTo(x - 2, H * .62 + wave(x - 2)); ctx.lineTo(x, H * .62 + wave(x)); ctx.stroke();
    }
    if (!still) frame = requestAnimationFrame(paint);
  };
  frame = requestAnimationFrame(paint);
  App.cleanup.push(() => cancelAnimationFrame(frame));
}

App.register('inicio', {
  title: 'Inicio',
  html: () => `
    <section class="monitor">
      <h1>Tu salud, en un solo lugar</h1>
      <p>Registra tu expediente, agenda una consulta y revisa tu plan de tratamiento.</p>
      <canvas id="ecg" role="img" aria-label="Trazo animado de un electrocardiograma"></canvas>
      <div class="vitals">
        <div><b id="bpm">72</b><span>latidos por minuto</span></div>
        <div><b>118/76</b><span>presión arterial</span></div>
        <div><b>98 %</b><span>oxigenación</span></div>
        <div><b>36.8 °C</b><span>temperatura</span></div>
      </div>
    </section>
    <section class="paths">
      <a class="path" href="#registro"><h2>Registrar expediente</h2><p>Datos personales y autorizaciones.</p></a>
      <a class="path" href="#citas"><h2>Agendar cita</h2><p>Consulta la fila de atención de hoy.</p></a>
      <a class="path" href="#tratamiento"><h2>Mi tratamiento</h2><p>Diagnóstico y estudios indicados.</p></a>
    </section>`,
  mount() {
    drawHeart(App.$('#ecg'));
    App.every(() => { App.$('#bpm').textContent = 70 + Math.floor(Math.random() * 6); }, 1500);
  }
});
