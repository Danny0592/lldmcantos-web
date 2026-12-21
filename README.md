# LLDM Cantos | Frontend Web

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite)
![JavaScript](https://img.shields.io/badge/JavaScript-ES6-F7DF1E?logo=javascript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss)
![Firebase](https://img.shields.io/badge/Firebase-12-FFCA28?logo=firebase)

## Descripción

LLDM Cantos es una aplicación web desarrollada para facilitar
la búsqueda, consulta y visualización de cantos y partituras
digitales.

Este repositorio contiene el frontend de la plataforma y es
responsable de la interfaz de usuario, la autenticación,
la gestión de datos del usuario y la comunicación con el
servidor API.

## Enlaces del proyecto

- [Aplicación web](https://lldmcantos-web.vercel.app)
- [Repositorio frontend](https://github.com/Danny0592/lldmcantos-web)
- [Repositorio backend](https://github.com/Danny0592/lldmcantos-backend)
- [API de cantos](https://lldmweb.onrender.com/canciones)

## Funcionalidades

- Consulta del catálogo de cantos.
- Búsqueda de cantos y partituras.
- Visualización de documentos PDF.
- Registro de usuarios.
- Inicio y cierre de sesión.
- Gestión de favoritos.
- Historial de consultas.
- Sincronización de datos con Firestore.
- Persistencia de datos mediante LocalStorage.
- Catálogo de respaldo mediante JSON.

## Tecnologías utilizadas

| Tecnología | Responsabilidad |
|---|---|
| React 19 | Interfaces de usuario |
| JavaScript | Lógica de la aplicación |
| Vite 8 | Desarrollo y compilación |
| Tailwind CSS 4 | Diseño y estilos |
| Firebase Authentication | Autenticación |
| Cloud Firestore | Persistencia de datos |
| Lucide React | Iconografía |
| ESLint | Análisis estático de código |
| Vercel | Despliegue del frontend |

## Arquitectura general

Actualmente, el proyecto utiliza una arquitectura basada
en componentes de React y Custom Hooks para separar parte
de la lógica de la interfaz y la gestión de datos.

```mermaid
flowchart TD
    A[Usuario] --> B[Frontend React]
    B --> C[Views y Components]
    C --> D[Custom Hooks]
    D --> E[Backend API]
    D --> F[Firebase Authentication]
    D --> G[Cloud Firestore]
    D --> H[LocalStorage]
    E --> I[Catalogo de cantos y PDF]
```

## Estructura del proyecto

```text
lldmcantos-web/
│
├── public/
│
├── src/
│   ├── assets/
│   │
│   ├── components/
│   │   ├── auth/
│   │   ├── layout/
│   │   ├── songs/
│   │   │   ├── PdfViewer.jsx
│   │   │   └── SongList.jsx
│   │   └── ui/
│   │       ├── GuestAlert.jsx
│   │       └── SearchBar.jsx
│   │
│   ├── hooks/
│   │   ├── useAuth.js
│   │   ├── useSongs.js
│   │   └── useUserData.js
│   │
│   ├── views/
│   │
│   ├── App.css
│   ├── App.jsx
│   ├── firebase.js
│   ├── index.css
│   └── main.jsx
│
├── .gitignore
├── eslint.config.js
├── firebase.json
├── firestore.rules
├── index.html
├── package-lock.json
├── package.json
├── vite.config.js
└── README.md
```

La estructura muestra los principales archivos y directorios
del proyecto.

## Responsabilidades de los directorios

| Directorio | Responsabilidad |
|---|---|
| assets/ | Recursos visuales |
| components/ | Componentes de interfaz |
| components/auth/ | Componentes de autenticación |
| components/layout/ | Componentes de distribución |
| components/songs/ | Listado de cantos y visor PDF |
| components/ui/ | Componentes reutilizables |
| hooks/ | Lógica y gestión de estados |
| views/ | Vistas de la aplicación |
| public/ | Recursos públicos y estáticos |

## Custom Hooks

| Archivo | Responsabilidad |
|---|---|
| useAuth.js | Autenticación y sesión |
| useSongs.js | Consulta y caché del catálogo |
| useUserData.js | Favoritos, historial y sincronización |

## Requisitos previos

- Node.js 22.12 o una versión LTS posterior compatible.
- npm.
- Git.
- Acceso a Firebase para administrar sus servicios.

## Instalación local

Clonar el repositorio:

```bash
git clone https://github.com/Danny0592/lldmcantos-web.git
```

Acceder al proyecto:

```bash
cd lldmcantos-web
```

Instalar dependencias:

```bash
npm install
```

Iniciar el entorno de desarrollo:

```bash
npm run dev
```

URL local predeterminada:

http://localhost:5173

## Comandos disponibles

| Comando | Descripción |
|---|---|
| npm install | Instalar dependencias |
| npm run dev | Iniciar el entorno de desarrollo |
| npm run build | Generar compilación de producción |
| npm run preview | Previsualizar la compilación |
| npm run lint | Analizar el código |

## Configuración de Firebase

La inicialización del SDK cliente se encuentra en `src/firebase.js` y la configuración de reglas de seguridad versionadas se encuentra en la raíz del proyecto mediante `firebase.json` y `firestore.rules`.

### Servicios utilizados

- **Firebase Authentication:** gestiona el registro, inicio y cierre de sesión mediante correo electrónico y contraseña, proporcionando el identificador único (`uid`) de cada usuario autenticado.
- **Cloud Firestore:** almacena en la nube los favoritos y el historial de cada usuario autenticado. La aplicación utiliza `localStorage` como mecanismo de almacenamiento local complementario en el navegador.

### Dominio autorizado

Para el funcionamiento de Firebase Authentication en producción, se debe mantener autorizado el dominio de la aplicación web:

- `lldmcantos-web.vercel.app`

### Estructura de datos en Cloud Firestore

Los datos del usuario se guardan en la colección `users/{userId}`, donde `userId` corresponde al `uid` asignado por Firebase Authentication:

```text
users/
└── {userId}/
    ├── favorites
    └── history
```

- `favorites`: lista de identificadores de cantos marcados como favoritos por el usuario.
- `history`: lista de identificadores de cantos consultados recientemente por el usuario.

### Control de acceso y archivos de configuración

El acceso a Cloud Firestore se restringe mediante el `uid` del usuario autenticado:

- En `users/{userId}`, únicamente se permiten las operaciones `get`, `create` y `update` cuando existe una sesión activa (`request.auth != null`) y el identificador coincide con el documento solicitado (`request.auth.uid == userId`).
- Las operaciones `list` y `delete` sobre `users/{userId}` están explícitamente denegadas (`false`).
- Cualquier otra ruta o documento fuera de `users/{userId}` tiene denegadas tanto la lectura como la escritura (`read, write: if false`).

Responsabilidad de los archivos versionados:

- `firestore.rules`: define y versiona las reglas de seguridad de Cloud Firestore.
- `firebase.json`: declara la configuración de Firebase en el repositorio y vincula el servicio de Firestore con el archivo `firestore.rules`.

### Sincronización con producción

Es necesario mantener sincronizadas las reglas versionadas en `firestore.rules` con las reglas publicadas en el proyecto de Firebase. Cualquier ajuste realizado en el repositorio debe revisarse y desplegarse de forma controlada, y debe evitarse modificar las reglas directamente en la consola de Firebase sin reflejar el cambio en el repositorio para prevenir desviaciones entre el código versionado y producción.

## Integración con el backend

El catálogo de cantos se obtiene mediante una petición HTTP.

| Método | Endpoint | Descripción |
|---|---|---|
| GET | /canciones | Obtener catálogo |
| GET | /health | Consultar estado del servidor |

URL base:

https://lldmweb.onrender.com

La integración del catálogo se encuentra en:

`src/hooks/useSongs.js`

Actualmente, la URL de la API está definida directamente
en el código.

## Variables de entorno

Actualmente, la configuración de Firebase y la URL de la
API se encuentran definidas en el código fuente.

Como mejora futura, se propone centralizar esta configuración
mediante variables de entorno de Vite.

Esta mejora todavía no está implementada.

## Despliegue

La aplicación web está alojada en Vercel.

Configuración recomendada:

| Parámetro | Valor |
|---|---|
| Framework | Vite |
| Install Command | npm install |
| Build Command | npm run build |
| Output Directory | dist |

## Seguridad

Consideraciones para el mantenimiento del proyecto:

- Revisar las reglas de seguridad de Firestore.
- Restringir el acceso a los datos de cada usuario.
- No almacenar credenciales privadas en el repositorio.
- Mantener actualizadas las dependencias.
- Validar las respuestas del servidor.

## Control de versiones

Se utiliza Git y GitHub para el control de versiones.

Convención propuesta para las ramas:

| Rama | Propósito |
|---|---|
| main | Versión principal |
| feature/* | Nuevas funcionalidades |
| fix/* | Corrección de errores |
| refactor/* | Refactorización |
| docs/* | Documentación |

## Roadmap

- [ ] Implementar arquitectura MVVM adaptada a React.
- [ ] Separar modelos, vistas y ViewModels.
- [ ] Incorporar servicios y repositorios.
- [ ] Centralizar variables de entorno.
- [ ] Mejorar el visor de documentos PDF.
- [ ] Implementar pruebas unitarias.
- [ ] Implementar pruebas de integración.
- [ ] Mejorar la sincronización de datos.
- [ ] Implementar CI/CD.
- [ ] Optimizar el rendimiento.

## Repositorios relacionados

| Repositorio | Responsabilidad |
|---|---|
| [lldmcantos-web](https://github.com/Danny0592/lldmcantos-web) | Frontend web |
| [lldmcantos-backend](https://github.com/Danny0592/lldmcantos-backend) | Backend API REST |

Ambos repositorios forman parte del ecosistema LLDM Cantos
y mantienen responsabilidades independientes.

## Autor

**Daniel Ortiz Millán**

Desarrollador de software.

GitHub: https://github.com/Danny0592