# MateCode · Gestor estratégico de tareas

Proyecto Integrador 4 de Henry (Full-Stack Developer Training). Aplicación web para que cada persona gestione sus tareas y reciba por correo un resumen de su estado.

**Producción:** https://proyecto-m4-carlos-adrian-zapata.vercel.app

## Funcionalidades

- Registro e inicio de sesión con correo y contraseña o con Google; cierre de sesión.
- Rutas privadas y sesión persistente al recargar.
- Crear, listar, editar, completar y eliminar tareas, actualizadas en tiempo real.
- Filtro de tareas: todas, pendientes y completadas.
- Cada usuario solo accede a sus propias tareas.
- Envío por correo de un resumen con AWS SES.
- Estados de carga, vacío, error y éxito. Diseño mobile first.

**Stack:** React, TypeScript (Vite), React Router, Firebase Auth, Cloud Firestore, Vercel Functions, AWS SES, Vitest y React Testing Library.

## Arquitectura

```
api/            Vercel Functions (servidor)
  send-email.ts   valida la petición y envía con SES
  _verifyUser.ts  obtiene el usuario a partir del token de Firebase
src/
  pages/        pantallas: Login, Register, Tasks
  features/     componentes de cada dominio (auth, tasks)
  components/   UI reutilizable: Button, Input, Alert, Layout
  routes/       ProtectedRoute y GuestRoute
  hooks/        useAuth, useTasks
  services/     acceso a Firebase y a la API
  types/        tipos compartidos
  utils/        validaciones (funciones puras)
tests/          pruebas unitarias y de componentes
```

El flujo de dependencias va en un solo sentido: **componentes → hooks → servicios → Firebase / API**.

### Decisiones

| Decisión | Motivo |
|---|---|
| Firebase solo se usa en `services/` y en el contexto de sesión | Los componentes no dependen del proveedor y se prueban con mocks simples. |
| Context para la sesión | Toda la app necesita el usuario; con un solo contexto no hace falta una librería de estado. |
| `onSnapshot` en `useTasks` | La lista se actualiza sola tras cada operación; la suscripción se cancela al desmontar. |
| Las tareas se ordenan en el cliente | Evita crear un índice compuesto para este volumen de datos. |
| Reglas de Firestore además del filtro por `userId` | El filtro del cliente se puede manipular; la seguridad real está en las reglas. |
| Función en `api/` y no en `functions/` | Vercel detecta las funciones en `api/`. |
| El destinatario sale del token de sesión | Nadie puede usar el endpoint para enviar a correos ajenos. |
| Verificación del token por la API REST de Firebase | Evita sumar `firebase-admin` y guardar otra clave privada, a cambio de una consulta por envío. |
| Rewrite a `index.html` en `vercel.json` | Permite recargar `/tasks` sin error 404. |

## Instalación

Requiere Node 22.12 o superior, un proyecto de Firebase y una cuenta de AWS con SES.

```bash
git clone https://github.com/carlosad2010/ProyectoM4_CarlosAdrianZapata.git
cd ProyectoM4_CarlosAdrianZapata
npm install
cp .env.example .env   # completar los valores
npm run dev
```

En Firebase:

1. Authentication: habilitar **Correo/contraseña** y **Google**.
2. Firestore: crear la base y publicar [firestore.rules](firestore.rules).
3. Authentication > Dominios autorizados: agregar el dominio de producción.

`npm run dev` levanta solo el frontend. La función de correo necesita `npx vercel dev` o un despliegue.

## Variables de entorno

Se definen en `.env` (local, ignorado por Git) y en Vercel.

| Variable | Dónde se usa | Descripción |
|---|---|---|
| `VITE_FIREBASE_API_KEY` | Navegador y función | API key web de Firebase |
| `VITE_FIREBASE_AUTH_DOMAIN` | Navegador | Dominio de autenticación |
| `VITE_FIREBASE_PROJECT_ID` | Navegador | ID del proyecto |
| `VITE_FIREBASE_STORAGE_BUCKET` | Navegador | Bucket del proyecto |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Navegador | ID de remitente |
| `VITE_FIREBASE_APP_ID` | Navegador | ID de la app web |
| `AWS_REGION` | Función | Región donde está verificada la identidad de SES (por ejemplo, `us-east-2`) |
| `AWS_ACCESS_KEY_ID` | Función | Clave del usuario IAM |
| `AWS_SECRET_ACCESS_KEY` | Función | Secreto del usuario IAM |
| `SES_FROM_EMAIL` | Función | Remitente verificado en SES |

Las variables `VITE_` quedan en el código del navegador: son la configuración pública de Firebase, y los datos se protegen con las reglas. Las de AWS no llevan ese prefijo, así que solo existen en el servidor.

## Seguridad: reglas de Firestore

El archivo [firestore.rules](firestore.rules) hace que:

- solo el dueño pueda leer, editar o borrar una tarea;
- una tarea no pueda cambiar de dueño;
- se validen tipos y longitudes de título y descripción;
- cualquier otra colección quede cerrada.

Reglas publicadas en la consola de Firebase:

![Reglas de Firestore publicadas](docs/firestore-rules.png)

## Flujo de envío de correos

```mermaid
sequenceDiagram
    participant U as Navegador
    participant F as /api/send-email
    participant A as Firebase Auth
    participant S as AWS SES
    U->>F: POST tareas + token de sesión
    F->>A: ¿De quién es este token?
    A-->>F: Correo del usuario
    F->>F: Valida las tareas y arma el resumen
    F->>S: SendEmail
    S-->>F: messageId
    F-->>U: ok o error
```

| Respuesta | Caso |
|---|---|
| 200 | Correo aceptado por SES |
| 400 | Body inválido o más de 200 tareas |
| 401 | Sin token, o token inválido o vencido |
| 405 | Método distinto de POST |
| 500 | Falta configuración o falló un servicio externo |

Con SES en modo *sandbox*, solo se puede enviar a direcciones verificadas.

**El correo puede llegar a spam.** El remitente es una dirección de Gmail enviada desde los servidores de Amazon, por lo que el destinatario no puede autenticarla con el dominio del remitente. Marcarlo como "no es spam" sirve para la demo; la solución es verificar un dominio propio en SES y configurar DKIM, SPF y DMARC.

## Tests

```bash
npm test
```

Cubren validación y envío de formularios, lista y estado vacío, rutas protegidas, errores de autenticación, botón de correo y función serverless (incluidos token inválido y fallo de SES). Firebase, SES y `fetch` están simulados: no hay llamadas reales.

## Uso de IA

Trabajé con Claude Code como asistente. Yo creé y configuré Firebase, GitHub y Vercel y probé la app; la IA partió de archivos base que ya tenía, escribió buena parte del código y de los tests, y explicó las decisiones.

**En qué fue útil**

- Montar la estructura por capas y las pantallas a partir de un plan con pasos concretos.
- Diagnosticar errores con evidencia antes de cambiar código.
- Escribir tests que comprueban comportamiento y casos borde.

**Ejemplos reales del proyecto**

1. **Revisión crítica de código existente.** La primera versión de la función de correo validaba el formato del destinatario, pero no quién llamaba: cualquiera con la URL podía enviar correos con mi cuenta. Se agregó la verificación del token y un test que comprueba que se ignora un destinatario ajeno.
2. **Mensaje genérico que ocultaba la causa.** El registro fallaba con "Ocurrió un error al autenticar". Se agregó la traducción de más códigos y el siguiente intento mostró que faltaba habilitar correo/contraseña en Firebase.
3. **Fallo visto al probar a mano.** Los errores del formulario seguían visibles tras corregir los campos. Primero se escribió un test que lo reproducía y después la corrección.
4. **Un test que fallaba por el propio test.** `beforeEach(() => mock.mockReset())` devolvía el mock y Vitest lo ejecutaba como limpieza; se corrigió usando llaves.

**Prácticas que aplico**

- Pedir pasos pequeños y una explicación de cada decisión.
- No aceptar código sin ejecutarlo: tests, revisión de tipos y prueba manual.
- No compartir claves en el chat; van en `.env` y en Vercel.

## Mejoras futuras

- Enviar desde un dominio propio para que el correo no llegue a spam.
- Verificar el correo al registrarse, antes de permitir el envío de resúmenes.
- Limitar la cantidad de envíos por usuario.
- Fecha de vencimiento y prioridad.
- Dividir el bundle para reducir la carga inicial.
