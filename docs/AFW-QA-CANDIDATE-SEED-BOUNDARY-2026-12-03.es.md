# Semilla de una sola prueba sobre la QA propia

Revisión sobre `bf6e153ef17717fc8421df5a0766ea121f944c6d` en PR 772. El ZIP candidato puede acreditar su árbol, sus módulos y su perfil. La semilla nominal v2 exige otro contrato. No puede representar una candidata que todavía debe completar el recorrido armado de alta, aviso, revisión, baja y reversión.

## Reproducción local

El caso `reviewed QA candidate ZIP cannot enter the current v2 seed contract` usa el verificador real de ZIP, los perfiles aprobados y módulos y pins sintéticos. Verifica el ZIP candidato exacto con `legacyContainmentQualified=false` y demuestra que escribir y leer la semilla v2 siguen fallando incluso con el hash exacto del manifiesto y del sobre. El control positivo usa el formato histórico v2 en la misma prueba. El test usa memoria y archivos de fixture, sin llamadas remotas.

```sh
npm exec --yes --package=node@22.23.4 -- node --test --test-name-pattern='reviewed QA candidate ZIP' test/mcp-qa-finite-package.test.mjs
```

El bloqueo tiene tres puntos concretos.

1. El emisor nominal obtiene un paquete final y llama a `qualifyFiniteSourcePackage`. El predicado falla incluso si los perfiles coinciden. El lector de publicación de ese emisor vuelve a exigirlo.
2. El codec v2 exige el manifiesto final y el linaje del artefacto del workflow de paquete final. El publicador y bootstrap v2 de QA acreditan la candidata de R2 y sus runs de borrador y custodia. Sus recibos no cumplen el contrato nominal v2. Cambiar la bandera a `true` atribuiría a la candidata una cualificación que su emisor conserva explícitamente en `false`.
3. Cambiar solo el emisor tampoco funciona. La instalación de política, el puente de publicación y la verificación nativa de roles vuelven a exigir el manifiesto final. El lector tardío de reversión exige el mismo contrato y correlaciona la semilla original con el paso READY.

## Corte de implementación

La decisión estructural pendiente es qué contrato limitado puede conectar el ensayo al finalizador sin certificar de antemano el paquete ni el resultado del ensayo. El corte propuesto es un sobre de candidata distinto, verificable por el emisor original y por el actor nativo que conserva el consentimiento y la alarma. Tiene que llegar también al lector tardío de reversión. Habilitar solo la ida dejaría al finalizador sin una entrada aceptable para volver.

- **Emisión de hechos dentro del finalizador original.** Admitir únicamente una intención autenticada de prueba finita de QA propia, en el comando original, workflow y attempt fijados. Vincular comentario sin editar, SHA y árbol, digest del ZIP de candidata, runs y digests de la evidencia primaria, tag bootstrap v2, versión y deployment de QA, módulo y configuración, receptor fijado y baseline de reversión. Usar el verificador de candidata, las comprobaciones de custodia del firmante y los lectores de publicación existentes. Tras la activación inicial de canary, comprobar la pareja de deployments y la cápsula originales con los lectores de roles. La lectura previa del publicador exige canary cerrado y tiene un alcance temporal distinto. La semilla de hechos no representa permiso de alta, retirada consumada, paquete cualificado ni READY.
- **Un solo intento durable.** Reservar el dominio de la intención original antes del primer POST del emisor. El marcador PID actual solo prueba coherencia del proceso. Correlacionar la reserva y el tag anotado con la misma intención, comando y SHA. Ante ACK incierto, reconciliar exclusivamente por GET mediante la identidad fijada. Un sobre antiguo y uno de candidata no deben poder adquirir presupuestos independientes para la misma intención. Mantener el step original y su validación contra GitHub primaria.
- **Autoridad de consumo en la QA propia.** Extender el lector de material con una variante explícita para el sobre de candidata y reutilizar las comprobaciones de publicación y perfiles por rol sin llamar al cualificador de paquete completo para ese sobre. En la entrada nativa usar el actor y holders existentes para releer cápsula, Plan, State, ArmAck, evidencia de activación y alarma C0, con el mismo lease y los plazos originales. Correlacionar el consentimiento, el alcance de cierre, el proyecto propio, el receptor y la prueba de canal con la misma intención. Leer los hechos de autorización en el actor y en D1 primaria, donde ya existe la evidencia, antes de permitir efectos. La instalación de política y el lanzamiento conservan la comprobación de anclas, el handoff, el guard y READY. Una observación de baseline, custodia o cierre inicial nunca acredita una retirada.
- **Reversión por el mismo camino.** El lector tardío debe recuperar el sobre y el READY originales. Debe conservar la identidad del deployment propio, el backup fijo, el recibo nativo del cierre y sus plazos. El resultado final correlaciona el mismo aviso revisado y la retirada observada. Aceptar la entrada temprana de candidata no puede cambiar los predicados de resultado `restored_observed` ni recompensar un ACK incierto con un reenvío.

La unidad mínima de implementación abarca el codec versionado, el emisor con reserva durable, el lector primario en ambas fases y los consumidores nativos de material que hoy llaman al codec final indirectamente. El punto de decisión es aceptar esa procedencia limitada y su reparto de autoridad entre emisor y actor. No alcanza con una opción en el emisor o una excepción para el primer POST.

La primera prueba del contrato nuevo debe recorrer la entrada normal hasta setup y READY con transporte sintético y leer el mismo sobre al cerrar. Los rechazos necesarios son ZIP o QA divergentes, intención repetida, consentimiento ajeno, alarma distinta o ausente, ausencia de READY y evidencia de retirada ausente. Conservar los tests de semilla v2, publicación, lanzador y restauración existentes. Esta entrega deja la reproducción y el diseño. Los gates de producción permanecen cerrados.

La inspección de Actions 47209506534 informó que el job `inspect` terminó con éxito. Ese estado solo acredita la corrida de inspección de identidad. Esta revisión no cotejó una nueva política o un nuevo vencimiento ni cambió el recibo del firmante.
