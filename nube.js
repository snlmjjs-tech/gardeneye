/* Conexión con Firebase: aquí se leen y guardan los datos compartidos */
firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();
const sitio = () => db.collection("sitio").doc("principal");
db.enablePersistence().catch(() => { });   // guarda una copia para gastar menos datos

/* Escucha los cambios. "admin" decide si también llegan los contenidos pendientes. */
function escuchar(admin, alCambiar, alFallar) {
  const lista = s => s.docs.map(d => ({ ...d.data(), id: d.id }));
  const coleccion = (nombre, campo) => admin ? db.collection(nombre) : db.collection(nombre).where(campo, "==", true);
  return [
    sitio().onSnapshot(s => s.exists && alCambiar(s.data()), alFallar),
    coleccion("comentarios", "aprobado").onSnapshot(s => alCambiar({ comentarios: lista(s) }), alFallar),
    coleccion("fotos", "aprobada").onSnapshot(s => alCambiar({ fotos: lista(s) }), alFallar)
  ];
}

/* Cambia cursos, registros, etapas, etc. sin pisar lo que se haya guardado desde otro equipo */
const guardarSitio = fn => db.runTransaction(async tx => {
  const s = await tx.get(sitio());
  const d = s.exists ? s.data() : datosIniciales();
  fn(d);
  tx.set(sitio(), d);
});
const agregar = (coleccion, objeto) => db.collection(coleccion).add(objeto);
const actualizar = (coleccion, id, cambios) => db.collection(coleccion).doc(id).update(cambios);
const eliminar = (coleccion, id) => db.collection(coleccion).doc(id).delete();
