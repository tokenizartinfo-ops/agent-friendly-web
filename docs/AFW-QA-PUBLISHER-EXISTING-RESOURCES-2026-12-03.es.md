# Respaldo primario de los dos bindings QA ausentes — 3 diciembre 2026 UTC

Continuación SOURCE de PR 772 desde `331da564553ecf330519cc5c66d762d790b2b284`, sin desplegar ni ejecutar la prueba QA. La comprobación primaria realizada por el chat principal detectó que los tres baselines cerrados no inventariaban dos bindings de la plantilla, aunque ambos recursos ya existían. Este cambio permite exclusivamente ese par mediante una lectura primaria fija y verificaciones nuevas en la lectura independiente. No transforma un DTO de recursos en autoridad.

## Identidades fijadas

- `AFW_FINITE_DOSSIER_REVIEW_RECEIVER`: service `agent-friendly-web-finite-review-qa`, environment `production`, entrypoint `FiniteDossierReviews`. Versión cerrada `bb5fc6cc-db92-411f-b95f-28928c068169`, deployment `e216b061-96f1-4864-ad25-001c85b1c868` al 100%. Módulo `index.mjs`, 105010 bytes, SHA-256 `9feca9c1979e1be218832ed8b7c12a35c2b0f2c216df88abf26d1d0a738103f7`.
- `AFW_QA_NAMED_CONFIRMATION`: workflow `afw-own-qa-private-confirmation`, id `707e5440-2af3-4a0c-8fff-d40efc9895c4`, script `agent-friendly-web-independent-closure-qa`, clase `PrivateQaNamedConfirmation`. Reutiliza el pin y el predicado de identidad de `mcp-fixed-terminal-workflows.mjs`; exige historial vacío, no solo instancias terminales.

Los pins proceden de la comprobación comunicada por el chat principal. Allí también se informó Access de `/dossiers` sin políticas. Esta tarea no volvió a consultar el receptor ni Access y no acredita una comprobación nueva de esa configuración. El código no cambia accesos ni llama `/dossiers`; lee únicamente metadatos Cloudflare mediante rutas GET fijadas.

## Comprobaciones del código

`readQaPublisherResourceBacking` relee puntero del receptor antes y después, exige módulo/bytes/hash exactos, valida bindings sin valores secretos y coherencia del mapa `env` cuando existe. Reutiliza el parser estático `readArchivedExports`: la respuesta API `exports:{}` es compatible con un WorkerEntrypoint, pero solo se admite si los bytes fijados exportan exactamente `FiniteDossierReviews` y `default`. No importa ni ejecuta ese módulo. Comprueba las cuatro flags de cierre y rechaza cualquier `_ENABLED` activo, ventana operativa abierta, schedules/tails o exposición workers.dev/previews. Reutiliza `readFiniteDossierReviewPolicy` y `operationsWindowOpen`.

El nuevo lector de Named Confirmation comparte el predicado de identidad con el lector terminal existente y exige lista vacía con metadatos completos, sin cursor ni total oculto. Un recurso activo, script/clase/id divergentes o historial no vacío bloquean.

Solo el handle privado en WeakMap, producido por esas lecturas bajo el reloj original, puede respaldar el par exacto. Se compara el binding completo: otro service, environment, entrypoint, nombre o workflow no recibe una excepción. El resto de los recursos sigue necesitando el inventario de los baselines y las claves siguen heredándose únicamente de QA.

El publicador relee los recursos antes del claim, upload y activación. La lectura independiente de publicación obtiene su propia evidencia fresca y la registra como `resourceBacking`. Si encuentra deriva después de activar, no declara éxito y restaura solo su QA propio. Los GET nuevos consumen el límite nominal de 128 existente. No cambian N1/R1, claim, no-reenvío, ownership del rollback, signer ni gates superiores. La API histórica cerrada continúa rechazando el receptor; solo las variantes fijas del publicador y de QA candidato incorporan sus rutas.

## Validación y continuidad

Node 22.23.4: 24 pruebas de la CLI con baselines sintéticos que carecen de ambos bindings, 181 regresiones dirigidas de lectores/clon/controlador nativo (incluyen 13 pruebas del nuevo lector), y 15 pruebas finales del lector de recursos (añaden rechazos de mapa env y export divergentes). Son 207 casos distintos, 0 FAIL y 0 SKIP; el positivo adicional de material nativo se registra en el recibo de entrega junto al compilador del commit confirmado. Lint de todos los archivos cambiados: 0 errores y 0 warnings. Revisión independiente sin hallazgos accionables.

Las pruebas negativas cubren otro servicio/entorno/entrypoint, DTO clonado, otra ruta o módulo, puntero distinto, flags/ventana activos, script/clase/id de Workflow discordantes, instancia activa o terminal y total oculto. La CLI verifica además bloqueo antes del claim y rollback propio ante deriva que aparece solo en la lectura independiente. Fixtures, módulos y credenciales son explícitamente sintéticos; sus módulos contienen una excepción que haría fallar cualquier ejecución accidental.

La compatibilidad real de estas nuevas lecturas con el proveedor sigue pendiente del chat principal. El source debe pasar su CI del HEAD exacto, integrarse por el cauce autorizado y generar nueva candidata/evidencias del mismo SHA. Ningún recurso, binding remoto, acceso o permiso de proveedor fue creado o modificado. No hubo deploy, ventana live ni lectura de valores secretos. Se conserva el PR borrador y sus metadatos.
