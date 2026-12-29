# StockAlerta

StockAlerta ayuda a un comercio a decidir qué productos reponer y qué lotes revisar antes de que venzan. Permite registrar entradas y salidas de mercadería y consultar cuántas unidades quedan disponibles para retirar.

Por ejemplo, si hay 20 unidades de un producto y 5 pertenecen a un lote vencido, el inventario muestra 15 disponibles. Si el mínimo es 18, el producto aparece en la lista de reposición.

## Manual de usuario

[Consultar el manual de usuario (PDF)](./MANUAL.pdf)

## Cómo ejecutar el proyecto

Se necesita Node.js con npm, PostgreSQL en ejecución y Git para clonar el repositorio. Los comandos están pensados para Git Bash. Una vez completada la instalación, se inician el cliente y el servidor desde la raíz con un solo comando.

```bash
npm run dev
```

Abrí [StockAlerta](http://localhost:5173/products). La API responde en [http://localhost:3001/products](http://localhost:3001/products).

### Primera instalación

1. Cloná el repositorio e instalá las dependencias de la raíz, el cliente y el servidor.

   ```bash
   git clone https://github.com/Lucas0894/StockAlerta.git
   cd StockAlerta
   npm ci
   npm --prefix client ci
   npm --prefix server ci
   ```

2. Creá una base de datos vacía llamada `stockalerta`. Podés usar pgAdmin o ejecutar esta sentencia desde una conexión a la base `postgres`.

   ```sql
   CREATE DATABASE stockalerta;
   ```

3. Copiá la plantilla si todavía no tenés un archivo de configuración local.

   ```bash
   cp -n server/.env.example server/.env
   ```

4. Editá `server/.env` con los datos de tu instalación. La plantilla usa el puerto **5434**. Si PostgreSQL escucha en **5432**, cambiá `DB_PORT`. Completá `DB_PASSWORD` solo en el archivo local.

   | Variable | Valor de ejemplo | Uso |
   | --- | --- | --- |
   | `PORT` | `3001` | Puerto de la API que usa el cliente |
   | `DB_HOST` | `localhost` | Servidor de PostgreSQL |
   | `DB_PORT` | `5434` | Puerto de PostgreSQL |
   | `DB_USER` | `postgres` | Usuario con permisos para crear tablas |
   | `DB_NAME` | `stockalerta` | Base de datos del proyecto |
   | `DB_PASSWORD` | Vacío | Contraseña del usuario local |
   | `NODE_ENV` | `development` | Entorno de desarrollo |
   | `SIMULATE_EXIT_ERROR` | `false` | Simulación de errores en las salidas |

5. Ejecutá `npm run dev`. Al iniciar, el servidor se conecta a PostgreSQL y Sequelize crea las tablas que falten. Esperá a que la terminal confirme la conexión y el inicio del servidor antes de abrir la aplicación.

## Recorrido de prueba

1. En **Nuevo producto**, registrá “Arroz integral”, categoría “Alimentos”, con un mínimo de 10 unidades. El producto empieza agotado.
2. Buscalo por nombre y elegí **Entrada**. Registrá 50 unidades sin fecha de vencimiento.
3. Elegí **Salida**, seleccioná el lote recién creado y retirá 10 unidades. Recargá la página y verificá que sigan disponibles 40.
4. Retirá otras 35 unidades. Quedan 5, por lo que el producto pasa a **Stock bajo** y aparece en **Reposición prioritaria**.
5. Intentá retirar 6 unidades del mismo lote. La operación debe rechazarse y el stock debe mantenerse en 5.

## Alcance y decisiones

El MVP incluye alta, edición, consulta y eliminación de productos, movimientos por lote, alertas de stock y vencimiento, filtros, paginación y una lista de reposición.

- **Productos y lotes.** El producto define nombre, categoría y stock mínimo. Cada entrada genera un lote con cantidad y vencimiento opcional. Esto permite manejar fechas distintas para un mismo producto.
- **Disponibilidad.** Los lotes vencidos quedan fuera del stock disponible. El panel distingue los vencidos de los que vencen en los próximos 7 días.
- **Reposición.** La lista incluye productos con stock disponible menor o igual al mínimo. Primero muestra los agotados. Dentro de cada grupo prioriza los que registraron más unidades de salida en los últimos 30 días.
- **Integridad de los movimientos.** La salida bloquea la fila del lote mientras valida la disponibilidad. El descuento y el registro del movimiento forman parte de la misma transacción. Se rechazan las salidas de lotes vencidos y la eliminación de productos con lotes asociados.
- **Búsqueda y paginación.** El servidor calcula el stock, filtra y pagina en memoria. Para inventarios más grandes convendría trasladar estas operaciones a consultas de PostgreSQL.

Quedaron fuera de esta versión la gestión de usuarios y permisos, las compras a proveedores y las notificaciones automáticas por correo.

## Dónde verificar los requisitos técnicos

| Requisito | Implementación y comprobación |
| --- | --- |
| TypeScript estricto | Revisar `server/tsconfig.json` y `client/tsconfig.app.json`. Los comandos de verificación están debajo. |
| Validaciones compartidas | El cliente y la API usan los esquemas Zod de `shared/productSchema.ts` y `shared/movementSchema.ts`. Probar un stock mínimo negativo en el formulario y directamente en la API. |
| Actualización optimista y reversión | `App.tsx` y `MovementForm.tsx` muestran el descuento mientras la salida está pendiente y restauran el stock al fallar. Ver el procedimiento de simulación. |
| Filtros y página en la URL | `ProductFilters.tsx` y `Pagination.tsx`. Buscar un producto, copiar la URL y abrirla en otra pestaña. Cambiar el filtro y volver atrás. |
| Búsquedas consecutivas | `App.tsx` cancela la solicitud anterior con `AbortController` y comprueba la señal antes de actualizar el estado. La segunda prueba de Playwright comprueba la cancelación. |
| Carga, error y resultados vacíos | Revisar el inventario y la reposición en `App.tsx` y `RestockList.tsx`. Para ver un inventario vacío, buscar un nombre inexistente. |
| Uso con teclado | Recorrer el formulario con Tab y Mayús + Tab, comprobar el foco visible y activar los botones con Enter. |
| Pruebas de extremo a extremo | `tests/inventory.spec.ts` y `playwright.config.ts`. |
| Inicio conjunto | El script `dev` del `package.json` de la raíz usa `concurrently`. |

### Comparar la validación del formulario y de la API

En **Nuevo producto**, ingresá un nombre y una categoría válidos con stock mínimo de `-1`. Compará el mensaje del formulario con el de la respuesta HTTP 400 al ejecutar este comando en Git Bash.

```bash
curl -i -X POST http://localhost:3001/products \
  -H 'Content-Type: application/json' \
  -d '{"name":"Arroz","category":"Alimentos","minStock":-1}'
```

### Simular una salida fallida

1. En `server/.env`, configurá `NODE_ENV=development` y `SIMULATE_EXIT_ERROR=true`.
2. Reiniciá el proyecto con Ctrl + C y `npm run dev`.
3. Elegí un producto con 40 unidades disponibles en un único lote vigente. Intentá retirar 10 y observá la columna **Disponible** del inventario.
4. La tabla debe mostrar 30 mientras espera la respuesta. Unos dos segundos después, la API devuelve HTTP 500, aparece el mensaje “Error simulado al registrar la salida” y la tabla vuelve a mostrar 40. Recargá para confirmar el valor.
5. Volvé a dejar `SIMULATE_EXIT_ERROR=false` y reiniciá el proyecto antes de registrar salidas reales o ejecutar las pruebas.

La simulación ocurre antes de iniciar la transacción. Permite comprobar cómo se recupera la interfaz ante un error del servidor.

## Verificaciones y pruebas

Desde la raíz, con el proyecto en ejecución, abrí una segunda terminal. Instalá Chromium la primera vez.

```bash
npx playwright install chromium
npm run test:e2e
```

Para ver las acciones en el navegador, ejecutá `npm run test:headed`. Antes de correr la suite, comprobá que Vite esté en el puerto 5173 y que la simulación del servidor esté desactivada.

- La primera prueba crea un producto, registra una entrada y una salida, recarga la página y comprueba el stock persistido. Después intercepta una salida para verificar el descuento temporal, el aviso de error y la recuperación del valor anterior. **El producto y los movimientos exitosos quedan en la base configurada.** Usá una base de desarrollo.
- La segunda prueba simula las respuestas de dos búsquedas y verifica que la solicitud anterior se cancele y se mantenga visible el último resultado. Los productos de esta prueba no tienen que existir en PostgreSQL.
- La tercera prueba simula respuestas fuera de orden. Comprueba que una respuesta antigua que llega tarde no reemplace los resultados de la última búsqueda.

Para verificar los tipos del servidor y generar la compilación del cliente, ejecutá desde la raíz los siguientes comandos.

```bash
npm --prefix server run typecheck
npm --prefix client run build
```

## Uso de inteligencia artificial

Usé ChatGPT para organizar el trabajo, proponer y revisar código de React, Express y Sequelize, interpretar errores de TypeScript, preparar pruebas con Playwright y redactar la documentación. Probé los flujos desde el navegador y Postman y ejecuté las verificaciones de tipos, compilación y pruebas.

Un caso concreto fue la eliminación de un producto con lotes asociados. La propuesta inicial contemplaba únicamente `ForeignKeyConstraintError` de Sequelize. Al probarla en Postman recibí un error 500. En la terminal vi que PostgreSQL devolvía el código `23001` por la restricción `RESTRICT` y que Sequelize lo presentaba como `SequelizeDatabaseError`. Ajusté el controlador para reconocer también ese caso y comprobé que la API respondiera con un 409 y un mensaje sobre los registros asociados.
