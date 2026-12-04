// Interruptor para comparar con la versión ética.
App.afterRender = () => {
  const { ethical } = App.state;
  App.$('#switches').innerHTML = `<button class="switch good" id="sw-ethic" aria-pressed="${ethical}"><i></i>Versión ética</button>`;
  App.$('#sw-ethic').addEventListener('click', () => { App.state.ethical = !ethical; App.render(); App.$('#sw-ethic').focus(); });
};
