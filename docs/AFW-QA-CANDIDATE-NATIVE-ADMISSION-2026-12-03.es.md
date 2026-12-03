# Candidata QA: admisión de procedencia y cierre nativo

Continuación de PR 772 desde `f06c19c6b79f052364f70eccb06dff04045581dc`. La suite completa de ese head fue verificada por el chat principal: Actions `47111611860`, success. Main de partida sigue `b4991634f551ea20c06dac6fedc7b86c02eb9e95`.

## Conexión implementada por la entrada normal

El comando autenticado de bootstrap v2 fija revisión, SHA del ZIP y runs independientes de borrador y custodia. Conserva OWNER/issue 497/main/attempt 1, comentario sin editar y P0/Pend originales; el JSON de un recibo no sustituye esta admisión.

`issueFiniteQaBootstrap` obtiene las evidencias mediante `readFiniteCandidatePreEntryPrimary`: commit y runs oficiales, artefactos de nombres fijos y digest SHA-256, comentario original, instancia del Workflow de custodia y deployment de reversión de QA. El ZIP del artefacto se analiza en un proceso sin credenciales, sin extraer archivos; los redirects de descarga no llevan autorización. El workflow de borrador conserva ahora su recibo JSON como artefacto para esta lectura normal.

Después verifica la candidata exacta de R2 contra la evidencia y el descriptor QA del compilador; comprueba el QA ya publicado; reserva un claim durable único en GitHub y solo entonces emite el registro de procedencia v2. Un ACK incierto o un claim existente no habilita reenvío ni devuelve el presupuesto. El resultado continúa `authorizesEffects:false`: la capacidad de escritura de procedencia pertenece al ingreso autenticado original, no al recibo.

El lector nativo comprueba otra vez comando, run exitoso, source, runs independientes y claim. `initial-material` exige ahora ese bootstrap de candidata v2; un registro histórico v1 puede leerse como historia pero no satisface la nueva admisión inicial.

`initial-entry` usa `readFiniteInitialArmedClosure` antes de la activación y nuevamente antes del SEND. Esa lectura transaccional independiente correlaciona Plan, State, ArmAck y alarma con la entrada, source/árbol, versión QA, material, candidata, manifest y plazo original. Conserva el mismo actor, baseline/backup, claim inicial, journal de SEND, ACK y cierre. El control nominal de `launch` permanece intacto.

## Qué está invocable y qué falta

La conexión se invoca por el CLI/bootstrap y por el Workflow/actor inicial existentes, comprobados con proveedores y custodia sintéticos. No se añadió un controlador paralelo al que haya que llamar manualmente ni un permiso general de ZIP final.

La entrada de bootstrap aún compara QA **ya publicado** (`lib/mcp-qa-finite-bootstrap-publication.mjs:13–22`). No sube ni activa la primera versión QA. El primer publicador QA y su reversión son el eslabón operativo restante; no se inventan a partir de la evidencia. El chat principal conserva exclusivamente la autorización para esa publicación, ventana y credenciales. `qualifyFiniteSourcePackage` sigue fallando de forma deliberada y la semilla nominal conserva ese gate.

Antes de ejecutar: revisar CI del head exacto; integrar/publicar solo bajo autorización del chat principal; obtener candidata y evidencias primarias para la misma nueva revisión; verificar baseline/rollback y custodia vigente; publicar inicialmente QA por el ingreso autorizado; recién entonces el bootstrap v2 puede registrar su procedencia y el camino inicial aplicar el cierre previo a la activación. Esta nota no autoriza ejecutar esos pasos ni implica disponibilidad live.

El ZIP de `b499` (`ed128fc1397ed61d365ecfd57a43109e9e414938f1cc4f2b555ad5cc8d7a8c80`, runs `47107933407`/`47108315795`, custodia `47108602519`) conserva su alcance histórico. No califica esta nueva revisión y no se reutilizó.

## Validación de fuente

- 168 pruebas dirigidas de comando/codec/ZIP/evidencia: aprobadas, cero fallos, Node 22.23.4.
- 35 pruebas de la entrada nativa original: aprobadas, cero fallos.
- Tres regresiones nativas de cierre ausente/alarma discordante/source discordante: aprobadas; cero activaciones y sin segunda recolección.
- Tres casos nativos de reversión y ACK incierto: aprobados tras adaptar la fixture negativa a la lectura transaccional. La primera corrida mostró una inyección de `storage.list` que ya no alcanzaba el nuevo `tx.list`; se corrigió la fixture sin relajar el gate.
- Revisión independiente: sin hallazgos accionables; no verifica compatibilidad de respuestas reales de proveedor ni autoriza operación.
- Codec adicional, gates/cápsula relacionados, compilador/emisor originales, lint/build y CI del nuevo head: resultados finales por incorporar.

No se consultaron receptores ni recursos de otros proyectos, no se leyeron valores secretos, no se emitieron comandos reales de issue ni se desplegó o abrió QA. Las únicas publicaciones de esta tarea son código y recibos en el PR borrador.
