# GardenEye

Página bilingüe del huerto escolar del Instituto Comercial Alberto Valenzuela Llanos (INCOSAF), San Fernando, Chile.

**Datos compartidos con Firebase** (plan gratuito Spark): comentarios, fotos, registros, progreso y talleres.

## Panel de gestión

`gestion.html`: se entra con correo y contraseña. Sirve para aprobar comentarios, publicar fotos y editar el progreso, las camas, los talleres, las especies y los cursos.

Para que una cuenta sea administradora, en Firestore debe existir un documento `admins/<UID de la cuenta>`.

Las reglas de seguridad están en `firestore.rules`. Si cambian, hay que pegarlas y publicarlas en la consola de Firebase.

## Qué archivo editar

| Quiero cambiar... | Archivo |
|---|---|
| Textos en español e inglés | `textos.js` |
| Contenido inicial (antes del primer cambio en el panel) | `datos.js` |
| Colores y diseño | `estilos.css` |
| Cómo funciona la página | `app.js` |
| Logos y fotos | carpeta `img/` |

## Cómo editar desde GitHub

1. Abre el archivo y toca el lápiz (arriba a la derecha).
2. Cambia solo lo que está entre comillas. No borres comillas, comas ni corchetes.
3. Toca **Commit changes** para guardar.

Si algo se rompe, en **History** puedes ver la versión anterior.

## Cómo verla en tu computador

Descarga el proyecto (**Code → Download ZIP**), descomprímelo y abre `index.html`.

## Cuidado: este repositorio es público

No subas nombres completos, fotos con rostros de estudiantes, autorizaciones de apoderados ni contraseñas. Lo que se sube queda en el historial aunque después se borre.

## Pendiente

- Logos oficiales de la Municipalidad de San Fernando, del Fondo YCAF 2026 y de Bloomberg Philanthropies.
- Reemplazar las imágenes ilustrativas por fotos reales.
- Cuentas por curso.
