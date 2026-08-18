# ChatFlow 🚀

Plataforma de multi-atendimiento omnicanal — WhatsApp, Instagram, Facebook.
Alternativa open source a Solubot, construida por **FronTech**.

---

## Stack

| Capa | Tecnología |
|------|-----------|
| Frontend | React + Vite + Tailwind CSS |
| Backend | Node.js + Express |
| Tiempo real | Socket.IO |
| Base de datos | PostgreSQL (Supabase/Railway/Neon — gratis) |
| Auth | JWT |

---

## Configuración rápida

### 1. Base de datos (Supabase — gratis)

1. Creá una cuenta en [supabase.com](https://supabase.com)
2. Nuevo proyecto → copiá la **Connection String** (PostgreSQL)
3. En el editor SQL de Supabase, ejecutá el contenido de `backend/src/db/schema.sql`

### 2. Backend

```bash
cd backend
cp .env.example .env
# Editá .env con tu DATABASE_URL de Supabase y un JWT_SECRET propio
npm install
npm run dev
```

El backend corre en `http://localhost:3001`

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

El frontend corre en `http://localhost:5173`

### 4. Primera configuración

Abrí `http://localhost:5173/setup` para crear tu organización y cuenta de admin.

---

## Deploy gratuito

### Backend → Railway
1. Subí el proyecto a GitHub
2. En [railway.app](https://railway.app), conectá el repo
3. Seleccioná la carpeta `/backend` como root
4. Agregá las variables de entorno del `.env.example`
5. Railway detecta Node.js automáticamente y despliega

### Frontend → Vercel
1. En [vercel.com](https://vercel.com), importá el repo
2. Root directory: `frontend`
3. Variables de entorno: `VITE_API_URL=https://tu-backend.railway.app`
4. Actualizá `vite.config.js` → cambiá el proxy por tu URL de Railway

### Base de datos → Supabase (ya configurado arriba)

**Costo total: $0/mes** hasta escalar.

## WhatsApp Cloud API

1. Ejecut\u00e1 `backend/src/db/migrations/001_whatsapp.sql` una vez en el SQL Editor de Supabase.
2. En Render, agreg\u00e1 las variables `WHATSAPP_GRAPH_API_VERSION`, `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_ACCESS_TOKEN`, `WHATSAPP_APP_SECRET`, `WHATSAPP_WEBHOOK_VERIFY_TOKEN` y `WHATSAPP_ORG_SLUG`.
3. En Meta Developers, registr\u00e1 el callback URL `https://TU-BACKEND.onrender.com/api/webhooks/whatsapp` y el mismo valor de `WHATSAPP_WEBHOOK_VERIFY_TOKEN`. Suscrib\u00ed el campo `messages`.

Los mensajes entrantes crean/actualizan el contacto y la conversaci\u00f3n. Las respuestas desde la bandeja se env\u00edan mediante la API de WhatsApp.

---

## Estructura del proyecto

```
chatflow/
├── backend/
│   ├── src/
│   │   ├── db/
│   │   │   ├── pool.js          # Conexión PostgreSQL
│   │   │   └── schema.sql       # Esquema de la base de datos
│   │   ├── middleware/
│   │   │   └── auth.js          # JWT middleware
│   │   ├── routes/
│   │   │   ├── auth.js          # Login, registro, /me
│   │   │   ├── conversations.js # Conversaciones y mensajes
│   │   │   ├── contacts.js      # CRUD de contactos
│   │   │   └── agents.js        # Agentes y estadísticas
│   │   ├── services/
│   │   │   └── socketService.js # Socket.IO handlers
│   │   └── index.js             # Entry point
│   ├── .env.example
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── context/
    │   │   └── AuthContext.jsx  # Estado de autenticación
    │   ├── pages/
    │   │   ├── LandingPage.jsx  # Página de marketing
    │   │   ├── LoginPage.jsx
    │   │   ├── SetupPage.jsx    # Primera configuración
    │   │   ├── DashboardLayout.jsx
    │   │   ├── InboxPage.jsx    # Panel de conversaciones
    │   │   ├── ContactsPage.jsx
    │   │   └── AgentsPage.jsx
    │   ├── App.jsx
    │   └── main.jsx
    └── package.json
```

---

## Próximos pasos (roadmap)

- [ ] Integración con WhatsApp (Baileys / API Oficial)
- [ ] Chatbot con OpenAI
- [ ] Campañas masivas
- [ ] App móvil (React Native)
- [ ] Multi-tenant completo

---

## Desarrollado por FronTech 🇺🇾

[frontech.uy](https://frontech.uy)
