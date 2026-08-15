<div align="center">

# 📋 Sistema de Gestión y Consulta de Actas de Estudio
### UGEL Santa — Ministerio de Educación del Perú

*Diseño e Implementación de un Sistema de Información para la Gestión y Consulta de Actas de Estudio*

Proyecto de practicas · Universidad Nacional del Santa · Escuela Profesional de Ingeniería de Sistemas e Informática

<br/>

![Laravel](https://img.shields.io/badge/Laravel-11-FF2D20?style=for-the-badge&logo=laravel&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![PHP](https://img.shields.io/badge/PHP-8.2+-777BB4?style=for-the-badge&logo=php&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-8-4479A1?style=for-the-badge&logo=mysql&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Pest](https://img.shields.io/badge/Pest-3-EF4565?style=for-the-badge&logo=pest&logoColor=white)

</div>

---

## 📖 Índice

- [Descripción del Proyecto](#-descripción-del-proyecto)
- [¿Por qué este sistema?](#-por-qué-este-sistema)
- [Características Principales](#-características-principales)
- [Roles del Sistema](#-roles-del-sistema)
- [Arquitectura](#-arquitectura)
- [Stack Tecnológico](#-stack-tecnológico)
- [Estructura del Proyecto](#-estructura-del-proyecto)
- [Instalación](#-instalación)
- [Variables de Entorno](#-variables-de-entorno)
- [Pruebas Automatizadas](#-pruebas-automatizadas)
- [Documentación](#-documentación)
- [Capturas del Sistema](#-capturas-del-sistema)
- [Autor](#-autor)

---

## 📌 Descripción del Proyecto

Sistema de información desarrollado para la **UGEL Santa** que centraliza la indexación, búsqueda y consulta digital de las **actas consolidadas de evaluación** de las instituciones educativas de su jurisdicción, reemplazando el proceso manual de búsqueda en archivos físicos y carpetas digitales dispersas.

El sistema está construido como una **API REST desacoplada** (Laravel 11) consumida por una **aplicación de página única — SPA** (React 19), con autenticación basada en sesión mediante **Laravel Sanctum**.

## 🎯 ¿Por qué este sistema?

> *"El técnico bajaba al sótano o almacén entre polvo, buscaba en cajas por horas... el ciudadano esperaba días por un certificado."*

Antes de digitalizarse, localizar un acta antigua en la UGEL Santa podía tomar horas o días. Este sistema reduce ese tiempo a segundos, preserva el patrimonio documental evitando el deterioro físico de las actas al minimizar su manipulación, y **cierra un ciclo de retroalimentación real**: cuando alguien busca un acta que aún no existe en el sistema, la búsqueda queda registrada automáticamente para que el área de Archivo priorice su digitalización.

## ✨ Características Principales

<table>
<tr>
<td width="50%" valign="top">

**📥 Indexación Inteligente**
- Autocompletado de metadatos leyendo el propio PDF
- Sugerencias de instituciones ya registradas
- Validación de grado según nivel educativo **y modalidad** (EBR, EBE, EBA, EAD), respetando la estructura real del MINEDU
- Detección proactiva de duplicados

**🔍 Búsqueda Avanzada**
- Filtros combinados en tiempo real
- Visor de PDF integrado (zoom, rotación, impresión de página única)
- Registro automático de búsquedas sin resultado

**👥 Gestión de Usuarios**
- 3 roles con permisos diferenciados
- Autogestión de perfil y contraseña
- Reactivación/desactivación de cuentas

</td>
<td width="50%" valign="top">

**📊 Dashboard de Gestión**
- KPIs con tendencias e indicadores
- Gráficos de cobertura, distribución y velocidad de indexación
- Ranking de productividad
- Exportación a Excel y PDF con identidad institucional

**🔒 Auditoría Completa**
- Registro de accesos, impresiones y ediciones
- Historial de cambios campo por campo
- Cola de trabajo accionable

**🎫 Soporte Interno**
- Solicitudes de ayuda con o sin sesión activa
- Flujo de estados gestionado por el Administrador

</td>
</tr>
</table>

## 👤 Roles del Sistema

| Función | 🛡️ Administrador | 📤 Operador | 🔎 Consultor |
|---|:---:|:---:|:---:|
| Buscar y visualizar actas | ✅ | ✅ | ✅ |
| Indexar y editar actas | ✅ | ✅ | ❌ |
| Exportar a Excel | ✅ | ✅ | ❌ |
| Gestionar usuarios | ✅ | ❌ | ❌ |
| Dashboard de gestión completo | ✅ | ❌ | ❌ |
| Gestionar solicitudes de soporte | ✅ | ❌ | ❌ |

## 🏗️ Arquitectura

Arquitectura **cliente-servidor desacoplada**: el backend (API REST) y el frontend (SPA) son aplicaciones independientes comunicadas exclusivamente por HTTP/JSON, con autenticación por sesión de cookie (Sanctum SPA), no por tokens.

```mermaid
graph LR
    subgraph Cliente["Navegador"]
        SPA["SPA React 19<br/>Vite + Tailwind CSS v4"]
    end

    subgraph Servidor["Servidor de Aplicación"]
        API["API REST Laravel 11<br/>/api/*"]
        FS["Almacenamiento privado<br/>storage/app/private"]
    end

    subgraph Datos["Base de Datos"]
        DB[("MySQL 8")]
    end

    SPA -- "Axios + cookies de sesión" --> API
    API -- "Eloquent ORM" --> DB
    API -- "PDFs indexados" --> FS
```

## 🧰 Stack Tecnológico

<table>
<tr><th>Backend</th><th>Frontend</th></tr>
<tr valign="top">
<td>

- **Laravel 11** — Framework API
- **PHP 8.2+**
- **Laravel Sanctum** — Autenticación SPA
- **MySQL 8** — Base de datos
- **Pest 3** — Testing automatizado
- **maatwebsite/excel** — Exportación Excel
- **barryvdh/laravel-dompdf** — Reportes PDF
- **smalot/pdfparser** — Autocompletado desde PDF

</td>
<td>

- **React 19** + **Vite 8**
- **Tailwind CSS v4** (config vía `@theme`)
- **React Router v7**
- **React Hook Form**
- **Recharts** — Gráficos del Dashboard
- **react-pdf** — Visor de PDF embebido
- **Lucide React** — Íconos
- **Axios** — Cliente HTTP

</td>
</tr>
</table>

## 📁 Estructura del Proyecto

```
proyecto-actas-ugel/
├── backend-api/          # API REST — Laravel 11
│   ├── app/
│   │   ├── Http/Controllers/Api/
│   │   ├── Http/Requests/
│   │   ├── Http/Resources/
│   │   ├── Models/
│   │   ├── Services/
│   │   ├── Enums/
│   │   └── Support/
│   ├── database/{migrations,factories,seeders}/
│   ├── routes/api.php
│   └── tests/Feature/
│
└── frontend-spa/         # SPA — React 19 + Vite
    └── src/
        ├── api/endpoints/
        ├── components/{actas,dashboard,layout,users,soporte,perfil,ui}/
        ├── context/
        ├── pages/
        └── routes/
```

> 📄 Estructura detallada y explicación de cada componente en el **[Manual Técnico](#-documentación)**.

## 🚀 Instalación

### Requisitos previos

`PHP 8.2+` · `Composer` · `Node.js 18+` · `MySQL 8` · `pdo_sqlite` (para pruebas)

### Backend

```bash
cd backend-api
composer install
cp .env.example .env
php artisan key:generate

# Configura DB_DATABASE y demás credenciales en .env

php artisan migrate --seed   # crea tablas + usuarios y actas de prueba
php artisan serve
```

### Frontend

```bash
cd frontend-spa
npm install
npm run dev
```

La aplicación queda disponible en `http://localhost:5173`, consumiendo la API en `http://localhost:8000`.

### 🔑 Credenciales de prueba (generadas por el seeder)

| Rol | Correo | Contraseña |
|---|---|---|
| Administrador | `admin@ugel.gob.pe` | `password123` |
| Operador | `operador@ugel.gob.pe` | `password123` |
| Consultor | `consultor@ugel.gob.pe` | `password123` |

## ⚙️ Variables de Entorno

Variables clave del `.env` del backend, específicas de este proyecto:

```env
APP_LOCALE=es
SESSION_DRIVER=database
SESSION_DOMAIN=localhost
SANCTUM_STATEFUL_DOMAINS=localhost:5173
FRONTEND_URL=http://localhost:5173
```

## 🧪 Pruebas Automatizadas

El backend cuenta con **~40 pruebas de integración** (Pest 3) sobre autenticación, control de acceso por rol, reglas de negocio de indexación y auditoría, ejecutadas contra una base de datos SQLite en memoria independiente.

```bash
cd backend-api
php artisan test
```

## 📚 Documentación

| Documento | Contenido |
|---|---|
| 📘 **Manual de Usuario** | Guía de uso paso a paso para cada rol del sistema |
| 📗 **Manual Técnico** | Arquitectura, base de datos, API, seguridad, despliegue y mantenimiento |

## 🖼️ Capturas del Sistema

> *(Espacio reservado para capturas de pantalla del sistema en funcionamiento — Login, Dashboard, Buscar Actas, Subir Acta)*

## 👨‍🎓 Autor

Proyecto de tesis de bachiller — Ingeniería de Sistemas e Informática
**Universidad Nacional del Santa**

---

<div align="center">
<sub>Sistema desarrollado para uso interno de la UGEL Santa · Ministerio de Educación del Perú</sub>
</div>
