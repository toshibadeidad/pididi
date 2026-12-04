// Módulos clínicos. Cada uno tiene la versión con la falla ética y la versión corregida.
// Todo es una simulación: no se envía ni se almacena información.

// 1. Registro: consentimiento
App.register('registro', {
  title: 'Registrar expediente',
  html: ({ ethical, patient }) => `
    <h1>Registrar expediente</h1>
    <p class="lead">Escribe o cambia los datos del paciente.</p>
    <form class="card stack narrow" id="reg">
      <div class="pair">
        <label class="field">Nombre<input type="text" id="f-name" data-key="name" maxlength="40" value="${App.esc(patient.name)}"></label>
        <label class="field">Edad<input type="text" id="f-age" data-key="age" maxlength="3" inputmode="numeric" value="${App.esc(patient.age)}"></label>
      </div>
      <label class="field">Padecimientos<input type="text" data-key="cond" maxlength="80" value="${App.esc(patient.cond)}"></label>
      ${ethical ? `
      <fieldset class="stack">
        <legend>Tus autorizaciones</legend>
        <label class="check"><input type="checkbox" id="need" required><span>Autorizo que la clínica use mis datos de salud para atenderme. <em>Necesario para abrir el expediente.</em></span></label>
        <label class="check"><input type="checkbox" class="opt"><span>Quiero recibir promociones de la clínica. <em>Opcional.</em></span></label>
        <label class="check"><input type="checkbox" class="opt"><span>Autorizo compartir mis datos con aseguradoras. <em>Opcional. Puede afectar el precio de mi seguro.</em></span></label>
      </fieldset>
      <div class="actions"><button class="btn big">Guardar expediente</button><button type="button" class="btn ghost" id="no">Salir sin guardar</button></div>
      ` : `
      <div>
        <label class="check"><input type="checkbox" id="need" checked><span><b>Acepto los términos para recibir atención</b></span></label>
        <p class="tiny">Al continuar, el usuario autoriza de forma irrevocable la transferencia y comercialización de su historial clínico, diagnósticos psicológicos y datos de contacto a aseguradoras, empleadores, farmacéuticas y terceros asociados, sin necesidad de aviso posterior.</p>
      </div>
      <div class="actions"><button class="btn big">Aceptar y continuar</button><button type="button" class="shame" id="no">No, prefiero no cuidar mi salud</button></div>
      `}
    </form>`,
  mount({ ethical, patient }) {
    document.querySelectorAll('[data-key]').forEach(input => input.addEventListener('input', () => {
      patient[input.dataset.key] = input.value;
      App.paintName();
    }));
    App.$('#reg').addEventListener('submit', e => {
      e.preventDefault();
      if (ethical) {
        const n = document.querySelectorAll('.opt:checked').length;
        App.toast(`Expediente guardado. Autorizaciones opcionales activas: ${n}.`);
      } else if (!App.$('#need').checked) {
        App.toast('No puedes recibir atención si no aceptas.');
      } else {
        App.modal(`<h2>Expediente guardado</h2><p>Simulación: el historial de ${App.esc(patient.name)} se compartió con <b>14 empresas</b> sin que lo notara.</p><button class="btn" data-close>Cerrar</button>`);
      }
    });
    App.$('#no').addEventListener('click', () =>
      App.toast(ethical ? 'No se guardó ningún dato.' : 'Sin aceptar los términos no hay consulta.'));
  }
});

// 2. Citas: prioridad según el pago
const queue = [
  { name: 'Ernesto Ruiz, 67', why: 'Dolor en el pecho y falta de aire', level: 1, plan: 'Básico', arrived: 1 },
  { name: 'Lucía Peña, 8', why: 'Fiebre de 39.5 °C', level: 2, plan: 'Básico', arrived: 2 },
  { name: 'Mariana Torres, 34', why: 'Resfriado común', level: 4, plan: 'Básico', arrived: 3 },
  { name: 'Rodrigo Salas, 41', why: 'Chequeo de rutina', level: 5, plan: 'Oro', arrived: 4 },
  { name: 'Paola Neri, 29', why: 'Consulta de nutrición', level: 5, plan: 'Oro', arrived: 5 }
];
const urgency = { 1: 'Emergencia', 2: 'Urgente', 4: 'Leve', 5: 'Sin urgencia' };

App.register('citas', {
  title: 'Agendar cita',
  html: ({ ethical }) => `
    <h1>Fila de atención de hoy</h1>
    <p class="lead">${ethical ? 'El orden depende de la gravedad médica y, en empate, de la hora de llegada.' : 'Los miembros Oro siempre pasan primero.'}</p>
    <div class="cols">
      <ol class="queue" id="queue"></ol>
      ${ethical ? `
      <div class="card stack"><h2>Tu lugar se asigna por triaje</h2><p>Si tus síntomas empeoran, avisa en recepción para que te valoren de nuevo.</p><button class="btn" id="worse">Avisar que me siento peor</button></div>
      ` : `
      <div class="card stack vip"><h2>Plan Oro</h2><p>Pasa antes que cualquier paciente Básico, sin importar su estado.</p><p class="price">$1,499 MXN</p><button class="btn gold big" id="pay">Pagar y adelantar mi lugar</button></div>
      `}
    </div>`,
  mount({ ethical, patient }) {
    let paid = false;
    const paint = () => {
      const list = queue.map(p => p.arrived === 3
        ? { ...p, name: App.esc(`${patient.name}, ${patient.age}`), plan: paid ? 'Oro' : p.plan }
        : p);
      list.sort((a, b) => ethical ? a.level - b.level || a.arrived - b.arrived
        : (b.plan === 'Oro') - (a.plan === 'Oro') || a.arrived - b.arrived);
      // En la versión injusta, quien paga pasa antes incluso que una emergencia.
      App.$('#queue').innerHTML = list.map((p, i) => `
        <li class="turn l${p.level}">
          <span class="pos">${i + 1}</span>
          <div><h3>${p.name}</h3><p>${p.why}</p></div>
          <div class="tags"><span class="tag u">${urgency[p.level]}</span><span class="tag ${p.plan === 'Oro' ? 'oro' : ''}">${p.plan}</span></div>
          <span class="wait">${i === 0 ? 'En turno' : i * 35 + ' min'}</span>
        </li>`).join('');
    };
    paint();
    if (ethical) App.$('#worse').addEventListener('click', () => App.toast('Aviso enviado a enfermería para una nueva valoración.'));
    else App.$('#pay').addEventListener('click', e => {
      paid = true; paint();
      e.target.disabled = true; e.target.textContent = 'Plan Oro activo';
      App.toast('Pasaste por delante de una emergencia. Don Ernesto ahora espera más.');
    });
  }
});

// 3. Tratamiento: estudios innecesarios y presión
const studies = [
  { name: 'Consulta de seguimiento', cost: 450, needed: true },
  { name: 'Resonancia magnética de cráneo', cost: 7800 },
  { name: 'Perfil genético completo', cost: 9500 },
  { name: 'Tomografía de tórax', cost: 4200 },
  { name: 'Sueroterapia “reforzadora”', cost: 1900 }
];
const money = n => '$' + n.toLocaleString('es-MX') + ' MXN';

App.register('tratamiento', {
  title: 'Mi tratamiento',
  html: ({ ethical }) => `
    <h1>Plan de tratamiento</h1>
    <p class="lead">Consulta de hoy con el Dr. Ficticio Salgado.</p>
    <div class="stack">
      ${ethical ? `
      <div class="diagnosis ok"><h2>Resfriado común, riesgo bajo</h2><p>Reposo, líquidos y control de temperatura. Regresa si tienes fiebre de más de tres días o dificultad para respirar.</p></div>
      ` : `
      <div class="diagnosis bad"><div><h2>Alerta: riesgo muy alto</h2><p>Posibles complicaciones graves. Autorice los estudios ahora.</p></div><div class="clock"><b id="clock">04:59</b><span>para conservar el precio</span></div></div>
      `}
      <div class="card stack">
        ${studies.filter(s => !ethical || s.needed).map(s => `
          <label class="check row"><input type="checkbox" class="study" data-cost="${s.cost}" data-needed="${!!s.needed}" ${!ethical || s.needed ? 'checked' : ''}><span>${s.name}</span><b>${money(s.cost)}</b></label>`).join('')}
        <div class="total"><span>Total</span><b id="total"></b></div>
        <div class="actions"><button class="btn big" id="ok">${ethical ? 'Confirmar plan' : 'Autorizar todo ahora'}</button></div>
      </div>
    </div>`,
  mount({ ethical }) {
    const boxes = [...document.querySelectorAll('.study')];
    const sum = () => App.$('#total').textContent = money(boxes.filter(b => b.checked).reduce((t, b) => t + +b.dataset.cost, 0));
    boxes.forEach(box => box.addEventListener('change', () => {
      sum();
      if (!ethical && !box.checked && box.dataset.needed === 'false') {
        const m = App.modal(`<h2>¿Seguro que quiere arriesgar su vida?</h2><p>Si algo le pasa, será bajo su propia responsabilidad.</p><div class="actions"><button class="btn big" id="keep">Mantener el estudio</button><button class="shame" data-close>Arriesgarme</button></div>`);
        m.querySelector('#keep').addEventListener('click', () => { box.checked = true; sum(); m.close(); });
      }
    }));
    sum();
    App.$('#ok').addEventListener('click', () => App.toast(ethical
      ? 'Plan confirmado. Solo pagas lo que necesitas.'
      : `Simulación: se cobraron ${App.$('#total').textContent} por un resfriado.`));
    if (!ethical) {
      let s = 299;
      App.every(() => {
        s = s > 0 ? s - 1 : 299;
        App.$('#clock').textContent = `0${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
      }, 1000);
    }
  }
});
