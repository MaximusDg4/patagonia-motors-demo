# Patagonia Motors

Demostración comercial de una agencia multimarca ficticia en Puerto San Julián, Santa Cruz. HTML5, CSS3, JavaScript en módulos y JSON. Sin dependencias de instalación, frameworks frontend ni backend comercial.

## Ejecutar

Requiere Node.js. Desde esta carpeta:

```sh
node server.cjs
```

Abrir http://127.0.0.1:8080/ y el catálogo en http://127.0.0.1:8080/vehiculos.html. No usar file://: la carga JSON necesita HTTP. Google Fonts requiere conexión y tiene fuentes de sistema alternativas. El servidor sirve únicamente en la interfaz local 127.0.0.1.

## Etapas implementadas

Inicio con identidad visual, carrusel, búsqueda rápida, tarjetas, categorías, destacados, servicios, FAQ, testimonios ficticios, presentación y contacto de demostración. Navbar y footer compartidos.

Catálogo completo con búsqueda instantánea sin distinción de mayúsculas ni acentos, filtros combinables, modelos dependientes de marca, chips eliminables, ordenamientos, cuadrícula/lista, paginación y estados de carga, error con reintento, catálogo vacío y búsqueda sin resultados. Filtros móviles en un diálogo nativo con foco contenido, cierre visible, Escape y retorno del foco al botón de apertura.

Favoritos y selección de hasta tres vehículos comparten las claves existentes `pm-favorites` y `pm-compare`. Se guardan únicamente identificadores ficticios. La vista se guarda en `pm-catalog-view`. En el catálogo, la barra de comparación muestra unidades, permite quitarlas o limpiar la selección y enlaza al comparador completo. Su altura reserva espacio en el documento y desplaza notificaciones y botón de regreso arriba.

## Estructura

- [index.html](./index.html): inicio.
- [vehiculos.html](./vehiculos.html): catálogo semántico, controles y diálogo móvil.
- [css/global.css](./css/global.css), [css/components.css](./css/components.css), [css/inicio.css](./css/inicio.css), [css/catalogo.css](./css/catalogo.css): estilos globales, componentes y páginas. Los estilos de detalle, formularios y panel permanecen reservados.
- [js/main.js](./js/main.js): montaje de encabezado y pie, inicialización y listas provisionales.
- [js/vehiculos.js](./js/vehiculos.js): carga JSON validada, tarjetas compartidas, selección y fallback de imágenes. El contenido dinámico se escapa antes de incorporarlo a HTML.
- [js/catalogo-modelo.js](./js/catalogo-modelo.js): consulta pura, normalización, filtros, orden y serialización de URL.
- [js/catalogo.js](./js/catalogo.js): estado de interfaz, filtros, paginación y diálogo móvil; la barra de comparación es ahora compartida.
- [js/inicio.js](./js/inicio.js), [js/navegacion.js](./js/navegacion.js), [js/favoritos.js](./js/favoritos.js), [js/comparador.js](./js/comparador.js), [js/ui.js](./js/ui.js): responsabilidades reutilizables.
- [data/vehiculos.json](./data/vehiculos.json): fuente única con 24 unidades ficticias, identificadores y slugs únicos. Los doce registros originales conservan sus identificadores. `carroceria` conserva las categorías amplias del inicio y `categoria` distingue Sedán, Hatchback, SUV, Pick-up y Utilitario. `condicion` y `nuevoIngreso` son explícitos. Un precio nulo se muestra como “Precio a consultar”.
- [tests/catalogo.test.mjs](./tests/catalogo.test.mjs): pruebas de consulta sin dependencias.
- [verify.cjs](./verify.cjs): comprobación de rutas HTML y recursos del JSON.

## Filtros y enlaces compartibles

Los cambios se reflejan sin recargar en la URL. Se restauran al recargar y al navegar por el historial. Al modificar filtros u orden vuelve la primera página. Por defecto se muestran 12 unidades, con opciones de 24 y 48.

Ejemplos:

- `vehiculos.html?marca=Toyota`
- `vehiculos.html?marca=Toyota&marca=Ford&anioMin=2021`
- `vehiculos.html?categoria=pickup`
- `vehiculos.html?carroceria=Autos` (compatibilidad con el inicio)
- `vehiculos.html?precio=20000000` (precio máximo en ARS del buscador inicial)
- `vehiculos.html?moneda=USD&precioMin=20000&precioMax=35000`
- `vehiculos.html?destacados=true`
- `vehiculos.html?oportunidades=true`
- `vehiculos.html?recientes=true&orden=recientes`
- `vehiculos.html?orden=km-asc&pagina=2`

Otros campos: `q`, `modelo`, `condicion`, `combustible`, `transmision`, `traccion`, `estado`, `anioMax`, `kmMin`, `kmMax`, `cantidad`. Los filtros de selección múltiple usan parámetros repetidos. Las tarjetas enlazan a `detalle-vehiculo.html?id=ID`, resuelto dinámicamente desde el JSON.

Los límites de precio requieren seleccionar ARS o USD. Sin una moneda elegida, ordenar por precio agrupa primero ARS y luego USD y muestra un aviso. No se convierten monedas ni se comparan sus importes entre sí. Los importes a consultar quedan al final de cada grupo. Los rangos invertidos muestran una explicación. “Últimos ingresos” filtra los últimos 30 días respecto al ingreso más reciente de la demo, de modo que los datos no dependan del reloj del visitante. `orden=recientes` solo ordena.

Solo se publican estados Disponible y Reservado. Las unidades vendidas, ocultas o con `oculto: true` quedan excluidas. Las referencias retiradas de la comparación se muestran sin datos comerciales y se pueden eliminar expresamente.

## Recursos y límites

Los recursos actuales son fotografías reales y logotipos descargados de Wikimedia Commons, guardados localmente en assets/img/. Fuentes, autoría y licencias: data/media-sources.json y assets/img/creditos.html (enlace en el pie de todas las páginas). No se usan ilustraciones de vehículos.

Vehículos, precios, disponibilidad, testimonios, teléfonos y horarios son ficticios. El correo usa el dominio reservado .example. No se contacta a terceros. Mapa pendiente de dirección comercial real.

Las páginas de Nosotros, financiación, venta, permutas, contacto, acceso, políticas y panel continúan provisionales. Oportunidades incluye un acceso al catálogo filtrado. No existen autenticación, envío de formularios, simulador de créditos, pagos, base de datos ni Django.

## Verificar

```sh
node verify.cjs
node tests/catalogo.test.mjs
```

También se comprobó la sintaxis de todos los módulos con `node --check`. Las pruebas de consulta cubren texto con acentos, filtros individuales y combinados, categorías y parámetros heredados, rangos, monedas, ordenamientos, exclusión de unidades retiradas y serialización de URL.

En navegador se comprobaron carga y renderizado, 12 unidades por página, segunda página, búsqueda Toyota híbrido, marca/modelo, recarga de filtros, vista persistente, moneda USD y máximo de precio, favoritos, límite de tres comparaciones, enlaces por ID, panel móvil, Escape con retorno del foco, menú responsive y estados sin resultados. Se forzó un error HTTP 500, se probó el reintento, un JSON vacío y una imagen inexistente con fallback. Esos fallos de red fueron provocados únicamente para verificar la interfaz.

Se revisaron los anchos 1920, 1440, 1280, 1024, 768, 480, 375 y 320 px sin desborde horizontal, y se inspeccionaron capturas de escritorio y móvil. No es una auditoría formal WCAG ni validación W3C. No se capturaron errores de ejecución JavaScript durante las interacciones normales verificadas.

## Preparación para Django

Trasladar encabezado y pie de main.js a base.html y parciales, convertir el contenido de cada main a bloques, mapear css/js/assets a static y reemplazar los enlaces por URLs nombradas. La consulta de catalogo-modelo.js está separada del DOM para trasladar filtros y ordenamientos a una vista de servidor. Sustituir JSON por consultas a modelos y paginación del servidor cuando corresponda. No incluir credenciales en el frontend.

## Tercera etapa: ficha de vehículos

La misma página [detalle-vehiculo.html](./detalle-vehiculo.html) resuelve cualquier ID publicado, por ejemplo `detalle-vehiculo.html?id=1`. Admite también los slugs heredados de la primera etapa. No se duplicaron registros ni se inventaron especificaciones para completar la ficha.

Archivos de esta etapa:

- [js/detalle.js](./js/detalle.js): carga de la ficha, contenido comercial, navegación interna, metadatos, enlaces de servicios y compartir.
- [js/detalle-modelo.js](./js/detalle-modelo.js): resolución de identificadores, disponibilidad, referencia PM, formato de precio, grupos técnicos y de equipamiento, mensajes y recomendaciones.
- [js/galeria.js](./js/galeria.js): imágenes sin duplicados, miniaturas, teclado, gestos táctiles, ampliación, zoom de 100 a 200 %, solicitud de pantalla completa y cierre accesible.
- [js/consulta.js](./js/consulta.js): formularios de consulta y visita, validación, confirmación de simulación y vista previa de WhatsApp. No se realizan envíos y los campos se borran al cerrar o completar la simulación.
- [css/detalle.css](./css/detalle.css): ficha, galería, modales y barra móvil con espacio reservado y áreas seguras.
- [tests/detalle.test.mjs](./tests/detalle.test.mjs): pruebas de los modelos de la ficha.

Se integraron cambios mínimos en main.js, catalogo.js y vehiculos.js. El catálogo guarda su URL (sin datos personales) en SessionStorage bajo `pm-catalog-return`; el enlace de regreso solo acepta una ruta al catálogo dentro del mismo sitio. Favoritos y comparación conservan sus claves y límite existentes.

Los enlaces a financiación y permutas incluyen `vehiculo`, `nombre` y `referencia`. Los formularios mantienen el identificador en un campo oculto, preparado para una futura vista Django. Por ahora las páginas de destino siguen provisionales. WhatsApp muestra el mensaje con el vehículo seleccionado; no hay un teléfono comercial configurado ni enlaces a números externos.

Los campos técnicos opcionales preparados son `cilindrada`, `potencia`, `torque`, `marchas`, `plazas`, `capacidadBaul` y `capacidadTanque`; deben incluir sus unidades cuando corresponda. No se muestran si faltan. El equipamiento actual se agrupa sin agregar prestaciones; también se admite un objeto con listas por Seguridad, Confort, Tecnología, Exterior y Otros. El historial utiliza exclusivamente los campos públicos `estadoGeneral`, `estadoExterior`, `estadoInterior`, `estadoNeumaticos`, `historialMantenimiento`, `inspeccionTecnica`, `documentacionDisponible` y `observacionesComerciales`; si no están, muestra “Información a consultar”. No se renderizan campos privados de patentes, chasis o propietarios.

Las 24 publicaciones tienen una fotografía real de referencia de su marca y modelo. Algunas fotos muestran años, versiones, colores o equipamientos diferentes; no representan unidades en venta. El aviso está visible en la ficha. Las galerías admiten objetos con src, etiqueta, ilustrativa: false y referencia: true. Una galería vacía muestra únicamente un mensaje de texto.

Los identificadores inválidos o inexistentes ofrecen regreso al catálogo; una publicación oculta no renderiza su información comercial. Una unidad vendida muestra un aviso y otras unidades publicadas, sin acciones comerciales para la vendida. Una reservada conserva su estado y advierte que una consulta no confirma disponibilidad. El precio nulo muestra “Precio a consultar”. Los precios anteriores y descuentos solo se muestran si el JSON contiene un importe anterior válido superior al actual.

Compartir intenta Web Share, luego el portapapeles y finalmente ofrece un enlace seleccionable si los permisos fallan. Un enlace localhost solo funciona en el mismo equipo. La pantalla completa depende del navegador y de los permisos de su contenedor; si se rechaza, permanece disponible la galería ampliada. La demo no incluye simulador de financiación, reservas, autenticación, pagos ni backend.

### Metadatos y publicación

Se actualizan título, descripción, canonical y los campos Open Graph de título y descripción. La función de metadatos y los grupos de datos están separados para trasladarlos a Django. El SEO generado por JavaScript tiene limitaciones: algunos buscadores y las vistas previas de redes sociales no ejecutan estos módulos. En producción, Django debe renderizar metadatos Open Graph, canonical y los datos estructurados de vehículos desde información confirmada en el servidor, sin valoraciones ficticias. El JSON estático de una demo es públicamente accesible; en producción, las unidades ocultas y cualquier información privada deben filtrarse antes de responder desde el servidor.

### Verificación de la ficha

```sh
node tests/detalle.test.mjs
node tests/catalogo.test.mjs
node verify.cjs
```

Se probaron en navegador accesos desde inicio y catálogo, regreso con filtros, distintas unidades, precio nulo, reservado, IDs inválidos e inexistentes, favoritos persistentes y compartidos, límite de comparación, parámetros de financiación y permutas, simulación de consulta y visita, validaciones, borrado de datos, cierre con Escape y retorno del foco. Se inspeccionaron capturas de escritorio y móvil y los ocho anchos de 320 a 1920 px, sin desborde horizontal en las verificaciones realizadas.

Mediante respuestas temporales de prueba (sin modificar el JSON de producción) se verificaron unidades vendidas y ocultas, galería vacía, galería con dos recursos ilustrativos distintos, deduplicación y navegación por miniaturas y teclado. Se forzó un fallo HTTP y una imagen inexistente para verificar reintento y fallback. Las rutas de Web Share, copia y denegación de permisos se verificaron con adaptadores simulados en el navegador; no se compartieron publicaciones con terceros. La solicitud nativa de pantalla completa fue rechazada por el navegador integrado y se mantuvo la galería ampliada. No se probó en dispositivos físicos ni se realizó una auditoría formal de accesibilidad.

## Cuarta etapa: favoritos y comparador

[Sección Favoritos](./favoritos.html) y [comparador](./comparador.html) completos. No requieren cuenta: la selección es local a este navegador y origen, no está vinculada a una identidad de usuario. Borrar los datos del sitio o usar otro navegador elimina o cambia el acceso a estas selecciones. No se guardan copias de vehículos, datos personales, credenciales ni mensajes de consulta en LocalStorage.

### Archivos y responsabilidades

Archivos creados:

- [css/seleccion.css](./css/seleccion.css): páginas guardadas, tabla, selector, estados, responsive y estilos de impresión A4 horizontal.
- [js/seleccion-modelo.js](./js/seleccion-modelo.js): saneamiento de IDs, enlaces compartidos, búsqueda y orden de favoritos, filas de comparación y destacados objetivos.
- [js/favoritos-pagina.js](./js/favoritos-pagina.js): interfaz de favoritos, herramientas, recomendaciones y confirmación de vaciado.
- [js/comparador-pagina.js](./js/comparador-pagina.js): tabla, grupos plegables, diferencias, selector y reemplazo, vistas compartidas, asesoramiento e impresión.
- [js/barra-comparacion.js](./js/barra-comparacion.js): barra global con miniaturas, referencias retiradas, eliminación y contracción móvil. Se evita en el comparador y en la ficha, que ya tiene su barra de acciones comerciales.
- [js/dialogos.js](./js/dialogos.js): confirmaciones accesibles, apertura/cierre y alternativas para compartir.
- [js/consulta-template.js](./js/consulta-template.js): plantilla única extraída de la ficha para reutilizar sus formularios sin duplicar HTML.
- [tests/seleccion.test.mjs](./tests/seleccion.test.mjs): pruebas de IDs, orden, equipamiento, monedas, valores comparables y almacenamiento.

Archivos modificados: favoritos.html y comparador.html; detalle-vehiculo.html (extracción de consultas); vehiculos.html (extracción de barra); css/global.css; js/main.js; js/catalogo.js; js/vehiculos.js; js/favoritos.js; js/consulta.js y este README. El JSON de vehículos mantiene sus 24 registros y es el único origen de información comercial.

### Persistencia y disponibilidad

Se mantienen `pm-favorites` y `pm-compare` como listas de IDs. La lógica de lectura, escritura y notificación está centralizada en favoritos.js, incluyendo eliminación de duplicados, rechazo de identificadores inválidos, límite de tres y errores de lectura/escritura. Las selecciones se actualizan en la misma pestaña mediante `selectionchange` y entre pestañas mediante el evento real `storage`. Una escritura fallida conserva la selección anterior y muestra un aviso; no informa un guardado exitoso.

El orden de incorporación a favoritos se conserva por la posición en la lista existente, con recientes primero o primeros guardados. No se inventan fechas históricas ni se introducen copias de vehículos. La vista de favoritos se guarda como preferencia `pm-favorites-view`; la vista de catálogo mantiene su clave previa.

Favoritos incluye búsqueda sin distinción de acentos, órdenes por incorporación, año, kilometraje y precio agrupado por moneda, cuadrícula/lista, eliminación individual y vaciado confirmado. Una reservada se identifica expresamente. Una vendida conserva una referencia informativa y sugiere otras unidades disponibles, sin acciones comerciales sobre la vendida. Publicaciones ocultas, eliminadas o inexistentes no muestran su marca, fotos, precio o ficha; permiten quitar la referencia guardada.

El comparador admite cero, una, dos o tres unidades, con un selector buscable por marca y carrocería que excluye las no publicadas y las ya seleccionadas. Reemplazar requiere elegir expresamente otra unidad; nunca se reemplaza al intentar agregar una cuarta. Las referencias retiradas pueden quitarse sin exponer información comercial.

### Equipamiento y valores destacados

La tabla utiliza únicamente los campos del JSON. La lista de equipamiento confirma lo incluido; omitir un elemento significa “A consultar”. Para confirmar explícitamente una ausencia se admite `equipamientoConfirmado`, por ejemplo `{ "ISOFIX": false, "Bluetooth": true }`. No se deduce “No incluido” de un campo vacío. Las filas equivalentes pueden ocultarse y los grupos se pueden plegar.

El resaltado no asigna puntuaciones ni decide qué vehículo es mejor. Marca menor kilometraje, año más reciente y menor precio dentro de grupos de al menos dos unidades con la misma moneda. Para potencia y baúl requiere magnitudes con unidades explícitas equivalentes, por ejemplo `110 CV` frente a `120 CV`, o `300 l` frente a `400 litros`. No convierte CV, HP o kW ni compara ARS con USD. Si falta información suficiente, no destaca ese valor. Los datos actuales no incluyen potencia o capacidad de baúl confirmadas.

### Compartir sin sobrescribir

Ejemplo: `comparador.html?ids=1,5,12`.

Un enlace compartido se abre en una vista independiente. Se valida contra el JSON, se quitan duplicados y publicaciones retiradas, se respetan tres unidades y se informa si hubo referencias inválidas. Editar esa vista actualiza su URL sin escribir en `pm-compare`. “Guardar esta selección” requiere una confirmación antes de reemplazar la selección personal. También se puede volver a la comparación propia.

Web Share se intenta cuando está disponible; la alternativa es copiar el enlace. Si el permiso de portapapeles falla, se ofrece una caja de enlace seleccionable. Solo se anuncia éxito cuando la API lo confirma. No se compartió ninguna publicación con terceros durante las pruebas; las rutas de API se verificaron mediante adaptadores temporales del navegador. Una URL localhost no puede abrirse públicamente desde otro equipo.

### Consultas e impresión

Se reutiliza el formulario de consulta/visita de la ficha, ahora capaz de recibir una unidad o toda la selección publicada. Los nombres y referencias se incorporan automáticamente; los IDs van en un campo oculto preparado para Django. La confirmación sigue siendo una simulación, sin enviar ni recibir consultas reales y borrando los campos personales.

“Imprimir comparación” llama a la impresión del navegador: permite imprimir o seleccionar Guardar como PDF. Los estilos A4 horizontales incluyen identidad, fecha, vehículos, fotografías de referencia, precios, características, equipo y aviso de demostración. Ocultan navegación, botones, modales y notificaciones. Antes de imprimir se recuperan todas las filas y se muestran los grupos plegados; después se restaura la vista previa de diferencias. No hay dependencias de PDF.

### Verificaciones realizadas

```sh
node tests/seleccion.test.mjs
node tests/catalogo.test.mjs
node tests/detalle.test.mjs
node verify.cjs
```

Sintaxis de todos los módulos revisada con `node --check`, rutas y galerías válidas, y diagnósticos del editor sin errores. En navegador se comprobaron:

- Agregar/quitar favoritos desde inicio, catálogo y ficha; recarga, búsqueda, recomendaciones, orden, lista/cuadrícula y confirmación/cancelación al vaciar.
- Sincronización entre dos pestañas reales del mismo origen, contadores y estado de los corazones.
- Comparación de dos y tres unidades, límite de una cuarta, quitar, reemplazar desde el selector y filtros del selector.
- Diferencias, grupos plegables, valores objetivos, monedas distintas e información desconocida; pruebas unitarias de equipo confirmado como ausente y magnitudes con unidades diferentes.
- Enlaces compartidos válidos e inválidos, duplicados, edición independiente, cancelación y guardado confirmado de la selección personal.
- Mensajes y formularios demostrativos con contexto individual y conjunto, validación, Escape y retorno del foco.
- Estados vacío, una unidad, reservada, vendida, oculta y eliminada; JSON temporalmente fallido con reintento; datos locales corruptos y escritura rechazada. Las respuestas y fallos de prueba no modifican el JSON del proyecto.
- Los ocho anchos solicitados (320, 375, 480, 768, 1024, 1280, 1440 y 1920 px) en ambas páginas, sin desplazamiento horizontal general; la tabla conserva su desplazamiento interno.
- Capturas de escritorio, móvil y medio de impresión inspeccionadas. Se verificó la llamada a impresión con un adaptador, los eventos antes/después de imprimir, contenido completo y ocultación de controles mediante emulación CSS de impresión. No se produjo una impresión física ni se certificó el PDF del diálogo nativo.

Las comprobaciones normales no capturaron errores de ejecución JavaScript. Los errores de red provocados se usaron para verificar recuperación. No se realizó auditoría formal WCAG ni pruebas en dispositivos físicos. Se incorporaron 22 fotografías de modelos, tres fotografías reales de vehículos para el hero y diez logotipos. Las licencias CC BY/CC BY-SA y dominio público están documentadas, con atribución y enlaces originales. Las páginas y operaciones posteriores (financiación, tasación, cuentas, pagos y administración) siguen fuera de alcance.


Importación: ejecutar node scripts/download-selected.cjs y después node scripts/finish-media.cjs desde la raíz (requiere Internet). Los scripts descargan archivos; no generan imágenes. Los logotipos SVG son marcas originales descargadas.

## Etapa 5 · Financiación frontend

Implementada la página de financiación con presentación comercial, simulador y FAQ. Se reutilizan navegación, pie, carga del catálogo, funciones de formato/escape e imágenes reales locales ya acreditadas. No hay nuevos recursos visuales obligatorios pendientes: una futura sesión de fotos propias puede reemplazar las fotografías de referencia.

Archivos: financiacion.html, css/financiacion.css, js/financiacion.js, js/financiacion-modelo.js y tests/financiacion.test.mjs. En js/detalle.js se actualizó únicamente el texto y CTA de financiación para reflejar el simulador disponible. No se modifica el JSON del catálogo ni se implementa tasación.

Elegibilidad: solo publicaciones Disponibles, visibles, con precio positivo y moneda ARS o USD. No se convierten monedas. URL de ficha compatible con vehiculo; enlaces compartidos incluyen únicamente vehiculo, anticipo, usado, plazo y tna. Los parámetros se validan antes de mostrar resultados. Reiniciar restaura 30% de efectivo, 36 cuotas y 40% TNA ficticia; no implica condiciones comerciales.

Cálculo: amortización francesa con tasa mensual TNA/12, fórmula estable con log1p/expm1, cálculo monetario en centavos y ajuste de capital en la última cuota para terminar con saldo cero. Tasa 0% y capital cero admitidos. Plazos 12/24/36/48/60; TNA limitada a 0–200% como rango de experimentación de la interfaz. Total de operación incluye efectivo, valor del usado y devolución financiada, sin impuestos, seguros ni gastos. Diferencias mínimas en la última cuota proceden del redondeo mensual.

El formulario en dialog valida nombre/apellido, correo y teléfono; completa el escenario y borra datos al confirmar o cerrar. No realiza solicitudes, no usa almacenamiento personal ni servicios externos. Compartir utiliza Web Share o portapapeles, con enlace seleccionable si no hay permiso. La impresión utiliza window.print y estilos específicos; incluye escenario, identidad y aviso demostrativo. No genera archivos PDF mediante bibliotecas.

Validación ejecutada: cinco suites Node, verify.cjs sin rutas rotas y diagnósticos del editor sin errores. En navegador: selección desde ficha, ARS/USD, porcentaje/importe/deslizador, tasa cero, cambio de plazo, entrega de usado, validación de suma y URL inválida, última fila con saldo cero, formulario inválido/válido y Escape, escenario compartido restaurado y fallback de copia denegada, catálogo vacío, impresión mediante llamada interceptada y emulación print. Se revisaron anchos 320, 390, 768, 1024, 1440 y 1920 sin desbordamiento general. No se realizó impresión física, envío real con Web Share, pruebas en dispositivos físicos ni auditoría formal de accesibilidad.

## Etapa 6 · Venta, permuta y tasación demostrativas

Páginas completas: vende-tu-auto.html y permutas.html, con encabezados, beneficios, proceso de venta, preguntas frecuentes, mensajes comerciales prudentes y fotografías de referencia locales existentes. No se modificaron páginas institucionales ni de contacto. Las fotografías propias definitivas de agencia/operaciones quedan para la futura integración visual; no se generaron dibujos de vehículos.

Nuevos archivos: css/venta-permuta.css, js/venta-permuta.js, js/tasacion-formulario.js, js/permuta-modelo.js, data/opciones-tasacion.json y tests/permuta.test.mjs. El JSON de opciones es independiente del inventario y permite marcas/modelos habituales, más Otra marca/Otro modelo con entradas manuales. No pretende ser un listado exhaustivo ni un registro técnico oficial.

El formulario compartido tiene cuatro pasos (vehículo, estado, fotos, contacto), progreso, navegación hacia atrás, validaciones con foco, resumen editable y confirmación demostrativa. Solicita solo datos ficticios de contacto y borra los campos y vistas previas al completar, reiniciar o abandonar la página. No utiliza LocalStorage, IndexedDB, uploads ni solicitudes con datos de contacto. Admite seis fotografías opcionales de hasta 5 MB cada una; comprueba extensión, MIME, cabecera y decodificación. Las vistas previas usan object URLs revocadas al eliminar o limpiar. No se persisten los archivos y no hay recuperación del borrador tras recargar.

El simulador de permuta carga publicaciones disponibles o reservadas, excluye vendidas/ocultas y muestra si falta un precio. El valor del usado es manual. Calcula diferencia pendiente, efectivo adicional, saldo restante y diferencia a favor, sin tasación ni compromisos de devolución. No permite mezclar ARS/USD y conserva la moneda de la estimación al cambiar de vehículo, para evitar reinterpretar importes de manera silenciosa. Las publicaciones reservadas no habilitan financiación. Un saldo cero o a favor tampoco genera financiación.

Integración: los enlaces desde ficha y financiación conservan el identificador. La URL a financiación usa vehiculo, usado, anticipo y saldo; nunca datos personales. Financiación aplica usado y efectivo una sola vez y recalcula el saldo desde el precio del catálogo; avisa si saldo recibido no coincide. Se modificó js/financiacion.js para esta recuperación y el enlace de regreso; index.html solo actualiza una respuesta que decía que la página de venta era futura.

Pruebas realizadas: seis suites Node (incluidas las cinco anteriores) y verify.cjs; pruebas de diferencias, céntimos, saldo a favor, negativos, exceso de efectivo, monedas, elegibilidad, cabeceras/límites de fotografías e integración financiera. En navegador: pasos completos de venta y permuta con resumen/confirmación y datos borrados, errores de formulario, modelos dependientes y marca/modelo manuales, imágenes seleccionadas y arrastradas, eliminación, límite de seis, archivo demasiado grande, SVG y falso JPEG rechazados, escenario desde ficha y financiación, cambio de vehículo/moneda, reinicio, FAQ con teclado, saldo recibido inconsistente y errores de carga con respuestas temporales. Verificados anchos 320, 390, 768, 1024, 1440 y 1920 sin desbordamiento horizontal general y sin errores de ejecución JavaScript en los recorridos normales.

Limitaciones: frontend exclusivamente, sin precio de mercado automático, solicitudes reales ni operaciones financieras. Las opciones de año permiten 1900 hasta el año actual + 1; kilometraje de 0 a 5.000.000; importes de 0 a 1.000.000.000.000, como límites técnicos de la demo. No se realizaron pruebas en dispositivos físicos, auditoría formal de accesibilidad ni inspección/tasación real. Los escenarios de fallo de red se provocaron mediante interceptación temporal sin alterar los datos de producción.

## Etapa 7 · Institucional, contacto, oportunidades y cierre funcional

Completadas nosotros.html, contacto.html y oportunidades.html. Nuevos módulos: js/contacto.js, js/oportunidades.js, js/faq.js, js/sitio.js y js/institucional-modelo.js; nuevos estilos en css/institucional.css, importados desde css/global.css. Se crearon aviso-demo.html y tests/institucional.test.mjs y se completaron privacidad.html y terminos.html. Modificaciones puntuales en js/main.js (pie público y componentes compartidos) y js/vehiculos.js (misma tarjeta reutilizada, consulta contextual y acciones de oportunidades).

Nosotros presenta la marca ficticia, servicios, misión, visión, valores, cinco espacios para galería institucional y CTA. No afirma trayectoria ni resultados comerciales. Contacto incluye seis canales demostrativos, formulario con errores individuales/contador/aceptación, selección opcional de vehículos desde JSON, recuperación por vehiculo o id y motivo, y confirmación sin envío. La visita utiliza un dialog accesible con validación de fecha local desde hoy, horarios ilustrativos, borrado de campos y confirmación que no reserva una agenda. No se usan correos o teléfonos reales, envíos ni almacenamiento de información personal.

Oportunidades filtra las publicaciones públicas marcadas oportunidad=true. Reutiliza card y selección de favoritos/comparador. Incluye contador, precio/moneda, detalles, financiación y contacto contextual; estados vacío, carga y fallo con reintento. Precio anterior usa precioAnterior cuando supera el precio actual. El porcentaje solo se muestra si descuento es numérico y está explícitamente definido entre 0 y 100; no se calcula ni se inventa. Los datos de producción no fueron alterados.

FAQ compartida usa details/summary, teclado nativo y actualización JavaScript de aria-expanded. Los tres avisos explican alcance ficticio, ausencia de ofertas/envíos reales, selección local de IDs, datos de prueba y recursos técnicos (incluidas las tipografías externas existentes). Son textos informativos de la demo, no políticas definitivas de una empresa.

Navbar y pie conservan contadores y enlaces públicos. Se eliminó el enlace al panel de la navegación pública; los archivos heredados login.html y panel/index.html no se desarrollaron ni se vinculan desde el recorrido público. WhatsApp flotante abre únicamente una vista previa sin número real; permite copia con fallback manual, cierre con Escape y devolución de foco. Se posiciona por encima de la barra de comparación y las acciones de ficha móviles; se oculta al editar campos o abrir modales. Los enlaces de contacto desde tarjetas y cabecera conservan el vehículo de contexto cuando corresponde.

Verificación ejecutada: siete suites Node con éxito, verify.cjs sin rutas rotas y diagnósticos del editor sin errores. En navegador: contacto inválido/válido, contador, aceptación y campos borrados; visita con fecha pasada rechazada y fecha actual admitida, confirmación y Escape; WhatsApp y copia denegada; favorito/comparador y posición de flotante respecto a barra; menú móvil/desplegable/Escape; FAQ por teclado; oportunidades con datos reales, sin resultados, precio anterior/descuento mediante fixture temporal, fallo y recuperación; contacto general cuando falla JSON y recuperación desde financiación. Se revisaron las seis páginas nuevas/completadas a 320, 390, 768, 1024, 1440 y 1920 px, sin desbordamiento horizontal general.

Compatibilidad de alojamiento estático: se recorrieron 14 páginas públicas bajo el prefijo /patagonia-demo/ con un servidor estático temporal para reproducir rutas de un sitio de proyecto de GitHub Pages. No hubo errores de ejecución ni respuestas 404/400+ en los recursos locales de ese recorrido. No se realizó publicación en GitHub Pages ni se verificaron DNS o configuración de una cuenta real. La infraestructura de prueba temporal fue eliminada.

Pendientes visuales: panorámica institucional, foto de presentación, fachada, salón, vehículos exhibidos, oficina comercial, espacio de entrega y foto de contacto. Los contenedores indican expresamente su estado pendiente; no se descargaron fotografías ni se generaron instalaciones falsas. Mapa de Google Maps pendiente hasta disponer de dirección autorizada. Se conservaron las fotografías y logotipos locales acreditados de etapas anteriores.

No se detectaron bloqueos funcionales en las páginas públicas probadas. Limitaciones: no hubo pruebas en dispositivos físicos, auditoría formal WCAG ni operaciones comerciales reales. Los errores HTTP 503 de las pruebas fueron provocados con interceptaciones temporales, sin modificar el JSON de producción. No se incorporaron backend, autenticación, CRM ni funcionalidades de gestión.
