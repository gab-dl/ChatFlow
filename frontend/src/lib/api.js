import axios from 'axios';

// En desarrollo queda vacío y Vite redirige /api al backend local. En Vercel,
// VITE_API_URL debe contener la URL pública del servicio de Render.
const baseURL = import.meta.env.VITE_API_URL?.replace(/\/$/, '') || '';

const api = axios.create({ baseURL });

export default api;
