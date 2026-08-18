import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { MessageSquare, Loader2, CheckCircle } from 'lucide-react';
import api from '../lib/api.js';

export default function SetupPage() {
  const [form, setForm] = useState({ org_name: '', org_slug: '', agent_name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const navigate = useNavigate();

  const handle = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async e => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await api.post('/api/auth/setup', form);
      setDone(true);
      setTimeout(() => navigate('/login'), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Error al crear la organización');
    } finally {
      setLoading(false);
    }
  };

  if (done) return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="text-center">
        <CheckCircle size={48} className="text-green-500 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-gray-900 mb-2">¡Organización creada!</h2>
        <p className="text-gray-500">Redirigiendo al login...</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex w-12 h-12 bg-brand-600 rounded-xl items-center justify-center mb-4">
            <MessageSquare size={22} className="text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Configurar ChatFlow</h1>
          <p className="text-sm text-gray-500 mt-1">Crea tu organización y comenzá gratis</p>
        </div>

        <div className="card p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && <div className="bg-red-50 text-red-600 text-sm px-4 py-3 rounded-lg">{error}</div>}

            <div className="pb-4 mb-4 border-b border-gray-100">
              <h3 className="text-sm font-semibold text-gray-700 mb-3">Tu organización</h3>
              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Nombre de la empresa</label>
                  <input name="org_name" value={form.org_name} onChange={handle}
                    className="input" placeholder="Mi Empresa S.A." required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Identificador único</label>
                  <input name="org_slug" value={form.org_slug} onChange={handle}
                    className="input" placeholder="mi-empresa" pattern="[a-z0-9-]+" required />
                  <p className="text-xs text-gray-400 mt-1">Solo letras minúsculas, números y guiones</p>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-gray-700 mb-3">Tu cuenta de administrador</h3>
              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Tu nombre</label>
                  <input name="agent_name" value={form.agent_name} onChange={handle}
                    className="input" placeholder="Juan García" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                  <input name="email" type="email" value={form.email} onChange={handle}
                    className="input" placeholder="juan@empresa.com" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Contraseña</label>
                  <input name="password" type="password" value={form.password} onChange={handle}
                    className="input" placeholder="Mínimo 6 caracteres" minLength={6} required />
                </div>
              </div>
            </div>

            <button type="submit" disabled={loading}
              className="btn-primary w-full flex items-center justify-center gap-2">
              {loading ? <><Loader2 size={16} className="animate-spin" /> Creando...</> : 'Crear organización'}
            </button>
          </form>
        </div>

        <p className="text-center text-sm text-gray-500 mt-6">
          ¿Ya tenés cuenta? <Link to="/login" className="text-brand-600 font-medium hover:underline">Ingresar</Link>
        </p>
      </div>
    </div>
  );
}
