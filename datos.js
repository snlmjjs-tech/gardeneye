/* Datos de ejemplo y guardado.
   En la versión final, este archivo se reemplaza por la conexión a la base de datos. */
const EJEMPLO = {
  cursos: [
    { id: "1", nombre: "1° Medio A", cultivo: "tomate" },
    { id: "2", nombre: "2° Medio B", cultivo: "lechuga" },
    { id: "3", nombre: "3° Medio C", cultivo: "acelga" }
  ],
  registros: [
    { curso: "1", tipo: "riego", fecha: "2026-11-09", nota: "Riego en la mañana." },
    { curso: "2", tipo: "cosecha", fecha: "2026-11-16", cantidad: 12, unidad: "unidades", nota: "Primeras lechugas." },
    { curso: "3", tipo: "poda", fecha: "2026-11-18", nota: "Retiramos hojas secas." },
    { curso: "3", tipo: "cosecha", fecha: "2026-11-30", cantidad: 6, unidad: "atados", nota: "" }
  ],
  fotos: [],
  etapas: [true, true, true, false],
  noticias: [
    { id: "n1", img: "img/brotes.webp", fecha: "2026-12-28", es: "Primeros brotes 🌱", en: "First sprouts 🌱", textoEs: "¡Nuestras lechugas ya comenzaron a crecer!", textoEn: "Our lettuces have started to grow!" },
    { id: "n2", img: "img/tomates.webp", fecha: "2026-12-20", es: "Tomates en desarrollo 🍅", en: "Tomatoes on the way 🍅", textoEs: "Los tomates ya tienen sus primeros frutos.", textoEn: "The tomato plants have their first fruit." },
    { id: "n3", img: "img/siembra.webp", fecha: "2026-12-15", es: "Jornada de siembra 🌿", en: "Sowing day 🌿", textoEs: "Hoy preparamos nuevos almácigos con el curso.", textoEn: "Today the class prepared new seed trays." }
  ],
  gustas: {},
  comentarios: [
    { nombre: "Camila R.", texto: "¡Se ve increíble el avance del huerto! 🌱", fecha: "2026-12-28", aprobado: true },
    { nombre: "Matías L.", texto: "¿Qué tipo de abono están usando? 👀", fecha: "2026-12-27", aprobado: true }
  ],
  especies: [
    { id: "tomate", es: "Tomate", en: "Tomato", cientifico: "Solanum lycopersicum",
      cuidadosEs: "Mucho sol, riego regular en la base y tutor de apoyo.", cuidadosEn: "Full sun, regular watering at the base and a support stake.",
      siembraEs: "Almácigo en agosto y septiembre; trasplante en octubre y noviembre.", siembraEn: "Seed tray in August–September; transplant in October–November." },
    { id: "lechuga", es: "Lechuga", en: "Lettuce", cientifico: "Lactuca sativa",
      cuidadosEs: "Suelo siempre húmedo y algo de sombra en verano.", cuidadosEn: "Keep soil moist; give some shade in summer.",
      siembraEs: "Marzo–abril y agosto–octubre.", siembraEn: "March–April and August–October." },
    { id: "acelga", es: "Acelga", en: "Swiss chard", cientifico: "Beta vulgaris var. cicla",
      cuidadosEs: "Riego frecuente; cosechar primero las hojas exteriores.", cuidadosEn: "Water often; pick the outer leaves first.",
      siembraEs: "Marzo–abril y agosto–octubre.", siembraEn: "March–April and August–October." },
    { id: "cilantro", es: "Cilantro", en: "Coriander", cientifico: "Coriandrum sativum",
      cuidadosEs: "Sol suave y riego constante sin encharcar.", cuidadosEn: "Gentle sun and steady watering without waterlogging.",
      siembraEs: "Septiembre–noviembre y marzo–abril.", siembraEn: "September–November and March–April." }
  ],
  talleres: [1, 2, 3, 4, 5, 6].map(n => n === 1
    ? { n, fecha: "2026-11-12", es: "El suelo y el compost (ejemplo)", en: "Soil and compost (sample)", asistentes: 24, hecho: true }
    : { n, fecha: "", es: "", en: "", asistentes: "", hecho: false })
};

const CLAVE = "gardeneye-v2";
const copiaEjemplo = () => JSON.parse(JSON.stringify(EJEMPLO));

function cargarDatos() {
  try {
    const d = JSON.parse(localStorage.getItem(CLAVE));
    if (d && d.cursos) return d;
  } catch (e) { /* sin almacenamiento: se usan los datos de ejemplo */ }
  return copiaEjemplo();
}

/* Devuelve false si el navegador no tiene espacio o no permite guardar */
function guardarDatos(d) {
  try { localStorage.setItem(CLAVE, JSON.stringify(d)); return true; }
  catch (e) { return false; }
}

function borrarDatos() {
  try { localStorage.removeItem(CLAVE); } catch (e) { }
}
