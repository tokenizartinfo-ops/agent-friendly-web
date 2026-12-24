# Guías de lectura progresiva del MCP público de AFW

Fuente preparada el 8 de diciembre de 2026. Las pruebas usan el handler HTTP compartido por `/mcp` y el Worker público con datos de muestra. La publicación de los nuevos recursos todavía requiere promoción y comprobación remota.

## Elegir un objetivo

El cliente encuentra `afw://guides/v1` en `resources/list`, en ambas tarjetas de descubrimiento y en `afw://capabilities/v1`. La lista devuelve metadatos. El contenido se obtiene al pedir una URI con `resources/read`.

| Objetivo | Guía | Próximo paso |
| --- | --- | --- |
| Probar un sitio existente | `afw://guides/v1/audit-site` | Confirmar la URL pública y pasarla como `url` a `audit_public_site`. Si hace falta interpretar la evidencia, leer `afw://methodology/v1`. |
| Preparar AF-1 y AF-2 desde cero | `afw://guides/v1/create-site` | Reunir oferta, público y fuentes del titular. Para preparar las primeras páginas, leer `afw://guides/v1/create-site/af1-af2`. |
| Verificar evidencia publicada | `afw://guides/v1/verify-evidence` | Elegir el tipo de evidencia. Para el bundle de AFW, leer `afw://okf/v0.2` y llamar a `verify_public_okf_release` con `{"release":"v0.2"}`. Para un perfil publicado, llamar a `get_public_registry_profile` con `slug` y, si se conoce, `version` entera. |

Cuando se consulta por los niveles, la guía de creación remite a `get_afw_methodology` con `{"section":"levels"}`. La lista AF-1 y AF-2 distingue lo que hay que preparar de lo que se podrá observar después de publicar. Las declaraciones del titular, el resultado de una auditoría y la integridad de un bundle respaldan afirmaciones distintas.

Los pasos `consent_gate` describen la revisión humana antes de acceder a un expediente privado o publicar. Pedir esa aprobación requiere resolver identidad, alcance y consentimiento por el canal autorizado correspondiente.

## Contrato de lectura

La respuesta conserva el sobre `agent-friendly-web.mcp-resource.v1` en `contents[0].text`. Su campo `data` usa [el esquema de guías v1](../public/schemas/mcp-guide.v1.json) y declara `agent-friendly-web.mcp-guide.v1`. El índice contiene títulos y URI. Cada guía declara un paso recomendado y alternativas condicionadas. Un paso de herramienta incluye el nombre de `tools/call`, los argumentos fijos y los datos públicos que el cliente debe confirmar antes de llamar.

| Lectura | Límite de `contents[0].text` |
| --- | ---: |
| Índice | 1.200 bytes UTF-8 |
| Una guía o su lista de preparación | 2.500 bytes UTF-8 |

El handler aplica el límite al texto ya serializado, con la sobrecarga HTTP y JSON-RPC fuera de esa medida. Excederlo produce un error sin devolver parte del recurso. En la muestra local, el índice ocupa 844 bytes y las otras lecturas de guía van de 959 a 1.347 bytes. Cada URI corresponde a una entrada fija del catálogo. Las lecturas conservan el listado de cuatro herramientas y su acceso público de solo lectura en `2026-07-28` y `2025-06-18`. El SDK rechaza URI fuera de catálogo. En la respuesta SSE legacy de la prueba, el error incluye la URI que envió el cliente.

Ejemplo para el SDK, que agrega la metadata exigida por la versión negociada.

```js
const index = await client.readResource({ uri: "afw://guides/v1" });
const data = JSON.parse(index.contents[0].text).data;
const goal = data.goals.find(({ id }) => id === "create-site");
const guide = await client.readResource({ uri: goal.uri });
```

## Práctica AFW y evolución del estándar

El roadmap de MCP presenta el descubrimiento progresivo del catálogo del servidor como trabajo en curso. AFW usa la primitiva vigente de recursos y deja que el cliente elija qué cargar. Las guías de MCP para hosts describen por separado cuándo conviene incorporar definiciones de herramientas al contexto y cómo aprovechar un catálogo estable. [Roadmap de MCP](https://blog.modelcontextprotocol.io/posts/mcp-roadmap/) · [Resources 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28/server/resources) · [Resources 2025-06-18](https://modelcontextprotocol.io/specification/2025-06-18/server/resources) · [Tools 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28/server/tools) · [Buenas prácticas del cliente](https://github.com/modelcontextprotocol/modelcontextprotocol/blob/main/docs/docs/2026-07-28/develop/clients/client-best-practices.mdx)

- **Cliente.** Probar que seleccione un objetivo antes de inyectar la guía en contexto. Aprovechar las opciones de caché del cliente según la procedencia, la versión y la sensibilidad. Agregar una búsqueda de herramientas cuando el tamaño del catálogo justifique su costo.
- **Medición.** Comparar el catálogo completo con índice, guía elegida y detalle solicitado. Medir tokens en el contexto real, aciertos al elegir la herramienta, llamadas, latencia y resultado con el mismo modelo y tareas. Informar bytes y tokens por separado.
- **Skills beta.** Una futura integración necesita un cliente compatible y declarar `io.modelcontextprotocol/skills` al negociar capacidades. Debe implementar `skills/list` y `skills/get`, servir los archivos por `resources/read` y probar frontmatter, manifiestos con tamaños y SHA-256, integridad y consentimiento. `resources/directory/read` corresponde solo si se declara esa opción. Las guías AFW v1 son recursos y la extensión no se anuncia. [Especificación beta de MCP Skills](https://skills.extensions.modelcontextprotocol.io/specification/beta/skills)
- **Autorización privada.** Probar por separado un cliente autorizado con alcance, propósito y caducidad explícitos. Comprobar permiso vigente y revocación por lectura antes de incorporar una referencia privada al flujo. Mantener la publicación y cualquier otra escritura bajo una aprobación separada.

## Comprobación de fuente

```text
node --experimental-vm-modules --test test/public-mcp*.test.mjs
```

El ensayo dirigido recorre índice, guías y detalle con los dos protocolos anunciados. Ejecuta los pasos de herramienta contra adaptadores de muestra, comprueba el límite y las URI desconocidas y compara `tools/list` y permisos antes y después. La comprobación remota de una candidata con `scripts/smoke-public-mcp.mjs <endpoint>/mcp --guides` queda para una publicación autorizada. En su ejecución habitual, el script admite las cuatro URI anteriores o el catálogo nuevo completo cuando el servidor anuncia el índice.
