import React, { useState, useEffect } from 'react';
import api from '../lib/api.js';
import { Plus, Users, Inbox, CheckCircle, Clock, Loader2, X, Circle } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

function AgentModal({ onSave, onClose }) {
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'agent' });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const handle = e => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async e => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const res = await api.post('/api/agents', form);
      onSave(res.data);
      onClose();
    } catch (err) {
      setError(err.response?.data?.error || 'Error al crear agente');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-sm shadow-xl">
        <div className="flex items-center justify-between p-5 border-b border-gray-100">
          <h2 className="font-semibold text-gray-900">Nuevo agente</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X size={18} /></button>
        </div>
        <form onSubmit={submit} className="p-5 space-y-4">
          {error && <div className="bg-red-50 text-red-600 text-sm px-3 py-2 rounded-lg">{error}</div>}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nombre</label>
            <input name="name" value={form.name} onChange={handle} className="input" required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input name="email" type="email" value={form.email} onChange={handle} className="input" required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Contraseña temporal</label>
            <input name="password" type="password" value={form.password} onChange={handle} className="input" minLength={6} required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Rol</label>
            <select name="role" value={form.role} onChange={handle} className="input">
              <option value="agent">Agente</option>
              <option value="supervisor">Supervisor</option>
              <option value="admin">Administrador</option>
            </select>
          </div>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={onClose} className="btn-secondary">Cancelar</button>
            <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2">
              {saving && <Loader2 size={14} className="animate-spin" />}
              Crear agente
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function AgentsPage() {
  const { agent: currentAgent } = useAuth();
  const [agents, setAgents] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);

  const fetchData = async () => {
    const [agentsRes, statsRes] = await Promise.all([
      api.get('/api/agents'),
      api.get('/api/agents/stats')
    ]);
    setAgents(agentsRes.data);
    setStats(statsRes.data);
    setLoading(false);
  };

  useEffect(() => { fetchData(); }, []);

  const statCards = stats ? [
    { label: 'En espera', value: stats.conversations.waiting, icon: Clock, color: 'bg-yellow-100 text-yellow-600' },
    { label: 'Abiertas', value: stats.conversations.open, icon: Inbox, color: 'bg-blue-100 text-blue-600' },
    { label: 'Resueltas', value: stats.conversations.resolved, icon: CheckCircle, color: 'bg-green-100 text-green-600' },
    { label: 'Agentes online', value: stats.agents.online, icon: Users, color: 'bg-purple-100 text-purple-600' },
  ] : [];

  return (
    <div className="h-full flex flex-col">
      <div className="h-16 bg-white border-b border-gray-100 flex items-center justify-between px-6">
        <h1 className="font-semibold text-gray-900">Agentes y Estadísticas</h1>
        {currentAgent?.role === 'admin' && (
          <button onClick={() => setModal(true)} className="btn-primary flex items-center gap-2 text-sm">
            <Plus size={15} /> Nuevo agente
          </button>
        )}
      </div>

      <div className="flex-1 overflow-auto p-6 space-y-6">
        {/* Stats */}
        {stats && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {statCards.map((s, i) => (
              <div key={i} className="card p-5">
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center mb-3 ${s.color}`}>
                  <s.icon size={18} />
                </div>
                <p className="text-2xl font-bold text-gray-900">{s.value || 0}</p>
                <p className="text-xs text-gray-500 mt-0.5">{s.label}</p>
              </div>
            ))}
          </div>
        )}

        {/* Agents list */}
        <div>
          <h2 className="font-semibold text-gray-900 mb-4">Equipo ({agents.length})</h2>
          {loading ? (
            <div className="flex justify-center py-12"><Loader2 size={24} className="animate-spin text-gray-400" /></div>
          ) : (
            <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
              {agents.map(a => (
                <div key={a.id} className="card p-4 flex items-center gap-4">
                  <div className="relative shrink-0">
                    <div className="w-11 h-11 rounded-full bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center text-white font-bold">
                      {a.name[0].toUpperCase()}
                    </div>
                    <div className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white ${a.is_online ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                  </div>
                  <div className="min-w-0">
                    <p className="font-medium text-gray-900 text-sm truncate">{a.name}</p>
                    <p className="text-xs text-gray-400 truncate">{a.email}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full capitalize">{a.role}</span>
                      <span className={`text-xs font-medium ${a.is_online ? 'text-green-500' : 'text-gray-400'}`}>
                        {a.is_online ? 'Online' : 'Offline'}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {modal && <AgentModal onSave={a => setAgents(prev => [...prev, a])} onClose={() => setModal(false)} />}
    </div>
  );
}
