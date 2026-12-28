/* Contenido con el que parte la página, antes de guardar algo desde el panel.
   Después de la primera vez que se guarda, manda lo que está en Firebase. */
const INICIAL = {
  cursos: [
    { id: "1", nombre: "1° Medio A", cultivo: "tomate" },
    { id: "2", nombre: "2° Medio B", cultivo: "lechuga" },
    { id: "3", nombre: "3° Medio C", cultivo: "acelga" }
  ],
  registros: [],
  envivo: "",
  videos: [],
  etapas: [false, false, false, false],
  noticias: [
    { id: "n1", img: "img/brotes.webp", fecha: "2026-12-28", es: "Primeros brotes 🌱", en: "First sprouts 🌱", textoEs: "¡Nuestras lechugas ya comenzaron a crecer!", textoEn: "Our lettuces have started to grow!" },
    { id: "n2", img: "img/tomates.webp", fecha: "2026-12-20", es: "Tomates en desarrollo 🍅", en: "Tomatoes on the way 🍅", textoEs: "Los tomates ya tienen sus primeros frutos.", textoEn: "The tomato plants have their first fruit." },
    { id: "n3", img: "img/siembra.webp", fecha: "2026-12-15", es: "Jornada de siembra 🌿", en: "Sowing day 🌿", textoEs: "Hoy preparamos nuevos almácigos con el curso.", textoEn: "Today the class prepared new seed trays." }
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
  talleres: [1, 2, 3, 4, 5, 6].map(n => ({ n, fecha: "", es: "", en: "", asistentes: "", hecho: false }))
};

const datosIniciales = () => JSON.parse(JSON.stringify(INICIAL));
