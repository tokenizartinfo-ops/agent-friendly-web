# Requisito previo de publicación exclusiva QA — 3 de diciembre de 2026

Base exacta: `b4991634f551ea20c06dac6fedc7b86c02eb9e95` (PR 771).
Rama: `qa/r2-candidate-qa-admission`.
Worktree cloud: `/workspace/afw-qa-candidate-admission`; checkout histórico conservado en `083d620301acf343596bc73d61e638fd379775b5`.

## Cambio preparado

`readFiniteQaCandidatePublication` en `lib/mcp-qa-finite-candidate-publication.mjs` ejecuta el verificador de preentrada y el GET firmado de la candidata exacta. Compara el hash QA comprometido por la evidencia y el descriptor completo QA del ZIP con el staging del compilador; retiene una copia de los bytes antes de los awaits. Solo después usa `readFiniteQaBootstrapPublication` para comparar puntero, módulo, exports y configuración del QA ya publicado. Devuelve evidencia con `authorizesEffects:false`, `completePackage:false` y `operationalReadiness:false`.

El parámetro opcional `expectedQaLive` añade una comparación dentro del verificador del ZIP. Los contratos existentes sin ese parámetro se conservan. La fixture compartida mantiene los rechazos históricos; las pruebas del ZIP emplean pins históricos explícitamente sintéticos, no bytes ni credenciales reales.

## Impedimento para completar la admisión con efectos

No se montó un permiso de publicación. `lib/mcp-qa-finite-bootstrap-issuer.mjs:26–35` recompila y comprueba un QA que ya está publicado. Su lector (`lib/mcp-qa-finite-bootstrap-publication.mjs:13–22`) empieza consultando el deployment activo. No es un publicador inicial y un recibo serializable de lectura no demuestra autoridad del invocante ni otorga un SEND.

La evidencia previa también exige procedencia independiente: `scripts/verify-finite-pre-entry-evidence.mjs:71–76` responsabiliza al controlador de obtener los registros desde APIs primarias. Esta composición compara su contenido; no inventa esa procedencia ni convierte fixtures o hashes en autorización.

La vía completa sigue deliberadamente bloqueada por `qualifyFiniteSourcePackage` (`lib/mcp-qa-finite-profile.mjs:132–135`); el emisor nominal la exige en `lib/mcp-qa-finite-seed-issuer.mjs:28–30`. Esos archivos no cambian.

## Siguiente control

Preparar/revisar un ingreso confiable, exclusivo QA y de un solo intento, que obtenga la evidencia primaria por sí mismo, mantenga la revisión/ZIP/módulo exactos bajo el plazo original y conserve baseline/rollback, reserva durable de SEND, ACK incierto sin reenvío y restauración independiente. Debe usar la evidencia como requisito previo y tener autorización propia para efectos.

Antes del alta/activación posterior, conservar la comprobación nativa existente: `lib/mcp-qa-finite-initial-entry.mjs:127–149` arma y relee Plan/State/ArmAck/alarma antes de continuar; `lib/mcp-qa-finite-launch.mjs:104–117` exige control/guard armed antes del claim nominal. No sustituir esa comprobación por este recibo ni abrir la vía de paquete final para resolver el arranque QA.

## Validación

- Línea base dirigida: 160 aprobadas, cero fallos.
- Cambio dirigido: 161 aprobadas, cero fallos; incluye revisión/árbol/URL/ZIP/recibo/descriptor divergentes y mutación del staging durante el GET.
- Lint: cero errores, 28 advertencias en archivos ajenos al cambio.
- Build: completo, salida cero.
- Primera suite general con Node 24.22.3 interrumpida tras detectar incompatibilidad explícita: las pruebas de diagnóstico fijan Node 22.23.4. Dos casos del compilador rechazaron además la fuente sin confirmar en Git (`scripts/mcp-release-source.mjs:15–16`). Con Node 22.23.4 y el commit de código `4d4d4f15545d1ec32b3ce575ee5d5f9106d86f16`, los 82 casos de compilador/diagnóstico aprobaron. La corrida general local Node 22 se detuvo sin fallos observados; no se acredita como suite completa. La CI canónica separa el cierre de QA y prepara su checkpoint sintético original (`.github/workflows/ci.yml:23–61`), a diferencia del comando general local.
- Revisión independiente del diff: sin hallazgos accionables; apto para PR borrador de solo lectura, sin acreditar ingreso mutante ni permiso de merge.
- [PR borrador 772](https://github.com/tokenizartinfo-ops/agent-friendly-web/pull/772). [CI general 47110188853](https://github.com/tokenizartinfo-ops/agent-friendly-web/actions/runs/47110188853), sobre el commit de código, aún en curso al cerrar este recibo: shards 1/6, 5/6 y 6/6 aprobados; los restantes y cierre original pendientes. Los builds específicos y cualificaciones de fuente del mismo commit aprobaron. No afirmar CI completa hasta su conclusión primaria.

No se accedió a valores secretos, receptor, Tokenizart ni infraestructura remota. No se ejecutaron comandos de issue, despliegues, ventanas QA ni observaciones de custodia. La publicación autorizada de esta rama/PR es exclusivamente de código para revisión; no acredita disponibilidad operativa ni PC-off.
