# Primer publicador exclusivo de la candidata QA — 3 diciembre 2026 UTC

Actualización posterior a 331da564: [respaldo primario del par de recursos ya existentes](AFW-QA-PUBLISHER-EXISTING-RESOURCES-2026-12-03.es.md). Solo receiver y Named Confirmation pueden suplir su ausencia en los bindings del baseline mediante pins y lecturas primarias frescas; los demás requisitos de esta nota se conservan.

Implementación SOURCE en el worktree y la rama del PR borrador 772. No constituye autorización de ejecución. El chat principal conserva la autorización operativa. No hubo despliegue, ventana live, lectura de valores de secretos, cambio de recursos ni repetición del HEAD de red.

## Entrada y resultado

La entrada fija es `scripts/qa-first-candidate-publisher.mjs`, con workflow `.github/workflows/afw-qa-first-candidate-publisher.yml`. Admite exclusivamente el comando autenticado de propietario `/afw-qa-candidate-publish v1 SOURCE ZIP_SHA256 DRAFT_RUN CUSTODY_RUN` en issue 497, main, repositorio y actor fijados, comentario creado sin editar y attempt 1. Esta nota contiene una plantilla, no un comando operativo emitido. Usa Node 22.23.4 y la misma cola de escritores cerrados. El workflow declara únicamente contents:write y actions:read para su token GitHub; la segunda es necesaria para descargar los artefactos de evidencia. No se ejecutó ese workflow aquí.

La CLI ofrece `--prepare`: recorre compilador, verificación y preflight, sin claim ni escrituras de proveedor. Mantiene las exigencias de contexto GHA autenticado; no acepta URLs, pins, artefactos ni callbacks elegidos por el operador.

La preparación compila el mismo source, obtiene las evidencias desde GitHub y Cloudflare, verifica los dos artefactos ZIP con digest y la candidata R2 exacta contra el descriptor QA compilado. Comprueba el firmante con `finiteGhaCustody`/`verifyFiniteGhaCustody` existentes. El handle privado está vinculado al admission original, credenciales, transporte y reloj; un recibo serializado no lo sustituye. La CLI elimina del entorno las tres credenciales capturadas antes de lanzar hijos del compilador.

El controlador reusa la publicación versionada y la restauración cerrada existentes. Antes del claim exige runtime cerrado y baselines fijos verificados. Cada recurso no público de la plantilla QA debe estar respaldado por los bindings de esos baselines; las dos claves QA se heredan por nombre y versión, sin leer valores. No crea namespaces, Workflows, servicios, bases ni migraciones. Ausencia de respaldo produce `preparationBlocker.code=baseline_binding_missing` con nombre y tipo del binding, antes de claim/upload. Configuración opcional no soportada o una clase nativa adicional también bloquean.

Relee main, el comentario primario y el run primario antes del claim, upload y activación y después de la lectura independiente final. Conserva N1=P0+300000 y R1=P0+480000 del comentario, tanto wall como monotónico. Reserva una sola intención durable, con dominio distinto, antes de escribir Cloudflare. Upload, activación y restore tienen máximo un envío; un ACK incierto nunca se reenvía.

El éxito exige módulo, perfil, versión y deployment QA exactos, otros dos punteros cerrados, Workflows terminales, Container vacío, namespaces, exposición, cron y tails preservados. La lectura independiente tiene purpose `afw.own-qa-candidate-readback.v1` y status `qa_candidate_published`. Solo entonces se deja publicada la candidata. `publicationVerified=true` no implica `finalClosedVerified`, paquete completo, ARM, readiness ni autorización de efectos posteriores.

Un fallo restaura únicamente el puntero con versión, tag, mensaje y deployment propios, tras comprobar que BASE sigue recuperable. Un puntero ajeno no se sobrescribe. La limpieza conserva su plazo original tras vencer N1. La incertidumbre de un restore puede coexistir con una lectura cerrada posterior; no se convierte en ACK ni permiso de repetición.

## Correcciones incorporadas y validación

Se incorporaron los commits remotos 3078697e39f792280f7b6897ef51cedb679b72b7 y f61513980a82fa83954776c225e0bb4fe4e58711 mediante cherry-picks 7310ce2 y ee63041. Conservan el media type REST documentado en la descarga de artefactos y adaptan las pruebas nativas a bootstrap v2. La aserción de llamadas GitHub del material nativo pasa de 13 a 16 por las tres lecturas primarias adicionales de v2; no cambia límites ni controles runtime.

Las pruebas de la CLI usan compilador/pins explícitamente sintéticos y transporte sintético con los parsers reales: ZIP R2, artefactos GitHub, evidencia primaria, custody, admission, claim y controlador. Cubren éxito, prepare sin escrituras, evidencia/firmante/comentario divergentes, source drift, bytes divergentes, duplicado, claim incierto, upload/activate/restore inciertos, vencimiento y rechazo de puntero ajeno. Las pruebas de proyección comprueban respaldo de recursos, herencia de claves y rechazo de configuración/clases adicionales. Regresiones dirigidas comprueban los lectores y controladores cerrados y el material nativo real en workerd.

La revisión independiente no encontró hallazgos pendientes después de corregir actions:read. Validación con Node 22.23.4: 17 casos de CLI (16 del publicador y el positivo bootstrap v2), 7 casos nuevos de admisión/proyección incluidos en 150 regresiones de lectores/controladores, 27 del clon cerrado y 20 de material nativo: 214 PASS, 0 FAIL, 0 SKIP. Lint: 0 errores y 28 warnings preexistentes; build completo PASS. SHA publicado y CI se registran en el recibo de entrega del chat. La compilación real del source comprometido se comprueba antes de la entrega.

## Límites pendientes

La compatibilidad real del upload de la candidata y la disponibilidad de todos los bindings del baseline no se comprobaron contra Cloudflare en esta tarea. No se infieren desde las fixtures ni se agregan recursos para satisfacerlos. El próximo paso operativo requiere main aceptado, nueva candidata y evidencias del mismo SHA, firmante vigente y autorización explícita del chat principal. No se reutilizan los runs/ZIP históricos de b499 ni una intención consumida. Los gates finales de paquete/source, signer, predicados, ARM y fases superiores permanecen intactos. No se modificaron título ni cuerpo del PR.
