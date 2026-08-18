import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Search, Plus, User, Phone, Mail, X, Loader2, Trash2 } from 'lucide-react';

const CHANNELS = ['whatsapp', 'instagram', 'facebook', 'web'];

function ContactModal({ contact, onSave, onClose }) {
  const [form, setForm] = useState(contact || { name: '', phone: '', email: '', channel: 'whatsapp', notes: '' });
  const [saving, setSaving] = useState(false);

  const handle = e => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async e => {
    e.preventDefault();
    setSaving(true);
    try {
      if (contact?.id) {
        const res = await axios.put(`/api/contacts/${contact.id}`, form);
        onSave(res.data, true);
      } else {
        const res = await axios.post('/api/contacts', form);
        onSave(res.data, false);
      }
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-md shadow-xl">
        <div className="flex items-center justify-between p-5 border-b border-gray-100">
          <h2 className="font-semibold text-gray-900">{contact?.id ? 'Editar contacto' : 'Nuevo contacto'}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X size={18} /></button>
        </div>
        <form onSubmit={submit} className="p-5 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nombre *</label>
            <input name="name" value={form.name} onChange={handle} className="input" required />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Teléfono</label>
              <input name="phone" value={form.phone || ''} onChange={handle} className="input" placeholder="+598..." />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Canal</label>
              <select name="channel" value={form.channel} onChange={handle} className="input">
                {CHANNELS.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input name="email" type="email" value={form.email || ''} onChange={handle} className="input" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Notas</label>
            <textarea name="notes" value={form.notes || ''} onChange={handle} className="input resize-none h-20" />
          </div>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={onClose} className="btn-secondary">Cancelar</button>
            <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2">
              {saving ? <Loader2 size={14} className="animate-spin" /> : null}
              Guardar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function ContactsPage() {
  const [contacts, setContacts] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);

  const fetch = async () => {
    const res = await axios.get('/api/contacts', { params: { search } });
    setContacts(res.data);
    setLoading(false);
  };

  useEffect(() => { fetch(); }, [search]);

  const handleSave = (contact, isUpdate) => {
    if (isUpdate) {
      setContacts(prev => prev.map(c => c.id === contact.id ? contact : c));
    } else {
      setContacts(prev => [contact, ...prev]);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('¿Eliminar este contacto?')) return;
    await axios.delete(`/api/contacts/${id}`);
    setContacts(prev => prev.filter(c => c.id !== id));
  };

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="h-16 bg-white border-b border-gray-100 flex items-center justify-between px-6">
        <h1 className="font-semibold text-gray-900">Contactos</h1>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input value={search} onChange={e => setSearch(e.target.value)}
              className="input pl-9 text-sm w-64" placeholder="Buscar contacto..." />
          </div>
          <button onClick={() => setModal({})} className="btn-primary flex items-center gap-2 text-sm">
            <Plus size={15} /> Nuevo
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="flex-1 overflow-auto p-6">
        {loading ? (
          <div className="flex justify-center py-12"><Loader2 size={24} className="animate-spin text-gray-400" /></div>
        ) : contacts.length === 0 ? (
          <div className="flex flex-col items-center py-20 text-center">
            <User size={40} className="text-gray-200 mb-4" />
            <p className="text-gray-500 font-medium">No hay contactos</p>
            <p className="text-sm text-gray-400 mt-1">Creá tu primer contacto para empezar</p>
            <button onClick={() => setModal({})} className="btn-primary mt-4 flex items-center gap-2 text-sm">
              <Plus size={15} /> Nuevo contacto
            </button>
          </div>
        ) : (
          <div className="card overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  {['Nombre', 'Teléfono', 'Email', 'Canal', 'Notas', ''].map(h => (
                    <th key={h} className="text-left px-4 py-3 font-medium text-gray-500 text-xs">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {contacts.map(c => (
                  <tr key={c.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center text-white text-xs font-bold shrink-0">
                          {c.name[0].toUpperCase()}
                        </div>
                        <span className="font-medium text-gray-900">{c.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-500">{c.phone || '—'}</td>
                    <td className="px-4 py-3 text-gray-500">{c.email || '—'}</td>
                    <td className="px-4 py-3">
                      <span className="text-xs font-medium bg-brand-100 text-brand-700 px-2 py-0.5 rounded-full capitalize">{c.channel}</span>
                    </td>
                    <td className="px-4 py-3 text-gray-500 max-w-xs truncate">{c.notes || '—'}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2 justify-end">
                        <button onClick={() => setModal(c)} className="text-xs text-brand-600 hover:underline">Editar</button>
                        <button onClick={() => handleDelete(c.id)} className="text-red-400 hover:text-red-600 p-1">
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modal !== null && (
        <ContactModal contact={modal} onSave={handleSave} onClose={() => setModal(null)} />
      )}
    </div>
  );
}
