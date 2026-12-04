# Clínica Nimbus

Sistema médico ficticio para analizar tres cuestiones no éticas. Hecho con HTML, CSS y JavaScript, sin dependencias.

> Proyecto académico. La clínica, las personas y los datos son ficticios. No se envía ni se guarda información. Las malas prácticas se muestran para identificarlas y corregirlas.

## Cómo abrirlo

Abre `index.html` en el navegador.

## Las tres cuestiones no éticas

| # | Módulo | Falla | Principios afectados | Corrección |
|---|--------|-------|----------------------|------------|
| 1 | Registrar expediente | Casilla premarcada que oculta la venta del historial clínico | Autonomía, privacidad, confidencialidad | Consentimientos separados, claros y opcionales |
| 2 | Agendar cita | Quien paga pasa antes que una emergencia | Justicia, no maleficencia | Orden por triaje |
| 3 | Mi tratamiento | Estudios innecesarios, reloj falso y miedo | Veracidad, beneficencia, autonomía | Diagnóstico honesto y solo estudios indicados |

## Funciones

- **Datos editables:** el nombre, la edad y los padecimientos se pueden cambiar en el registro.
- **Versión ética:** muestra cómo se corrige cada falla.

## Estructura

- `index.html`: página principal
- `css/styles.css`: diseño
- `js/app.js`: navegación e inicio
- `js/modules.js`: registro, citas y tratamiento
- `js/switch.js`: cambio a la versión ética
- `assets/fonts/`: tipografía DM Sans (licencia OFL)
