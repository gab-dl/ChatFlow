import React, { useState, useEffect, useRef } from 'react';
import api from '../lib/api.js';
import { formatDistanceToNow } from 'date-fns';
import { es } from 'date-fns/locale';
import {
  Search, Send, CheckCheck, Clock, MessageCircle, User,
  Phone, MoreVertical, ChevronDown, Filter, Plus, Loader2,
  Circle, Instagram, Facebook, Globe, X
} from 'lucide-react';

const STATUS_TABS = [
  { key: 'all', label: 'Todas' },
  { key: 'waiting', label: 'En espera' },
  { key: 'open', label: 'Abiertas' },
  { key: 'resolved', label: 'Resueltas' },
];

const CHANNEL_ICON = {
  whatsapp: ({ size = 14 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="#25D366"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/><path d="M12 0C5.373 0 0 5.373 0 12c0 2.122.555 4.112 1.525 5.84L0 24l6.362-1.499A11.945 11.945 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 21.818a9.805 9.805 0 01-5.002-1.368l-.36-.213-3.721.877.944-3.623-.236-.373A9.808 9.808 0 012.182 12C2.182 6.575 6.575 2.182 12 2.182c5.424 0 9.818 4.393 9.818 9.818 0 5.424-4.394 9.818-9.818 9.818z"/></svg>
  ),
  instagram: ({ size = 14 }) => <Instagram size={size} className="text-pink-500" />,
  facebook: ({ size = 14 }) => <Facebook size={size} className="text-blue-600" />,
  web: ({ size = 14 }) => <Globe size={size} className="text-gray-500" />,
};

const STATUS_BADGE = {
  waiting: 'bg-yellow-100 text-yellow-700',
  open: 'bg-green-100 text-green-700',
  resolved: 'bg-gray-100 text-gray-500',
  bot: 'bg-purple-100 text-purple-700',
};

function ConversationItem({ conv, active, onClick }) {
  const Ch = CHANNEL_ICON[conv.contact_channel] || CHANNEL_ICON.whatsapp;
  return (
    <button onClick={onClick}
      className={`w-full flex items-center gap-3 px-4 py-3 text-left transition-colors border-b border-gray-50 ${active ? 'bg-brand-50' : 'hover:bg-gray-50'}`}>
      <div className="relative shrink-0">
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center text-white text-sm font-bold">
          {conv.contact_name?.[0]?.toUpperCase() || '?'}
        </div>
        <div className="absolute -bottom-0.5 -right-0.5 bg-white rounded-full p-0.5">
          <Ch size={10} />
        </div>
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between mb-0.5">
          <span className={`text-sm font-medium truncate ${active ? 'text-brand-700' : 'text-gray-900'}`}>
            {conv.contact_name || 'Sin nombre'}
          </span>
          <span className="text-xs text-gray-400 shrink-0 ml-2">
            {conv.last_message_at ? formatDistanceToNow(new Date(conv.last_message_at), { locale: es, addSuffix: false }) : ''}
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-xs text-gray-500 truncate">{conv.last_message || 'Sin mensajes'}</span>
          {conv.unread_count > 0 && (
            <span className="ml-2 shrink-0 w-5 h-5 rounded-full bg-brand-600 text-white text-xs flex items-center justify-center font-semibold">
              {conv.unread_count}
            </span>
          )}
        </div>
      </div>
    </button>
  );
}

function NewConversationModal({ onClose, onCreated }) {
  const [form, setForm] = useState({ name: '', phone: '' });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const submit = async event => {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      const contact = await api.post('/api/contacts', { name: form.name, phone: form.phone, channel: 'whatsapp' });
      const conversation = await api.post('/api/conversations', { contact_id: contact.data.id, channel: 'whatsapp' });
      await onCreated(conversation.data);
      onClose();
    } catch (err) {
      setError(err.response?.data?.error || 'No se pudo crear la conversación');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 px-4">
      <div className="card w-full max-w-md p-6">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h3 className="font-semibold text-gray-900">Nueva conversación</h3>
            <p className="mt-1 text-sm text-gray-500">Creá un contacto de WhatsApp para iniciar el seguimiento.</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600" aria-label="Cerrar"><X size={18} /></button>
        </div>
        <form onSubmit={submit} className="space-y-4">
          {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Nombre</label>
            <input className="input" value={form.name} onChange={event => setForm({ ...form, name: event.target.value })} required />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">WhatsApp (código de país, sin +)</label>
            <input className="input" inputMode="numeric" placeholder="59899123456" value={form.phone}
              onChange={event => setForm({ ...form, phone: event.target.value.replace(/\D/g, '') })} required />
          </div>
          <button className="btn-primary w-full" disabled={saving}>{saving ? 'Creando...' : 'Crear conversación'}</button>
        </form>
      </div>
    </div>
  );
}

export default function InboxPage() {
  const [conversations, setConversations] = useState([]);
  const [activeConv, setActiveConv] = useState(null);
  const [messages, setMessages] = useState([]);
  const [activeTab, setActiveTab] = useState('all');
  const [search, setSearch] = useState('');
  const [messageText, setMessageText] = useState('');
  const [loadingConvs, setLoadingConvs] = useState(true);
  const [loadingMsgs, setLoadingMsgs] = useState(false);
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState('');
  const [newConversationOpen, setNewConversationOpen] = useState(false);
  const messagesEndRef = useRef(null);

  const fetchConversations = async () => {
    try {
      const params = activeTab !== 'all' ? { status: activeTab } : {};
      const res = await api.get('/api/conversations', { params });
      setConversations(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingConvs(false);
    }
  };

  useEffect(() => {
    fetchConversations();
    const poller = setInterval(fetchConversations, 10000);
    return () => clearInterval(poller);
  }, [activeTab]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const openConversation = async (conv) => {
    setActiveConv(conv);
    setLoadingMsgs(true);
    try {
      const res = await api.get(`/api/conversations/${conv.id}`);
      setActiveConv(res.data.conversation);
      setMessages(res.data.messages);
      setConversations(prev => prev.map(c => c.id === conv.id ? { ...c, unread_count: 0 } : c));
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingMsgs(false);
    }
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!messageText.trim() || !activeConv) return;
    setSending(true);
    setSendError('');
    try {
      const res = await api.post(`/api/conversations/${activeConv.id}/messages`, { content: messageText });
      setMessages(prev => [...prev, res.data]);
      setMessageText('');
      fetchConversations();
    } catch (err) {
      console.error(err);
      setSendError(err.response?.data?.error || 'No se pudo enviar el mensaje. Revisá la configuración de WhatsApp.');
    } finally {
      setSending(false);
    }
  };

  const resolveConversation = async () => {
    if (!activeConv) return;
    const newStatus = activeConv.status === 'resolved' ? 'open' : 'resolved';
    await api.patch(`/api/conversations/${activeConv.id}/status`, { status: newStatus });
    setActiveConv(prev => ({ ...prev, status: newStatus }));
    fetchConversations();
  };

  const handleConversationCreated = async conversation => {
    await fetchConversations();
    await openConversation(conversation);
  };

  const filtered = conversations.filter(c =>
    !search || c.contact_name?.toLowerCase().includes(search.toLowerCase()) ||
    c.last_message?.toLowerCase().includes(search.toLowerCase())
  );

  const Ch = activeConv ? (CHANNEL_ICON[activeConv.contact_channel] || CHANNEL_ICON.whatsapp) : null;

  return (
    <div className="flex h-full">
      {newConversationOpen && <NewConversationModal onClose={() => setNewConversationOpen(false)} onCreated={handleConversationCreated} />}
      {/* Conversations list */}
      <div className="w-80 bg-white border-r border-gray-100 flex flex-col">
        {/* Header */}
        <div className="p-4 border-b border-gray-100">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold text-gray-900">Conversaciones</h2>
            <button onClick={() => setNewConversationOpen(true)} className="btn-primary text-xs px-3 py-1.5 flex items-center gap-1">
              <Plus size={13} /> Nueva
            </button>
          </div>
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input value={search} onChange={e => setSearch(e.target.value)}
              className="input pl-9 text-xs" placeholder="Buscar conversación..." />
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-100">
          {STATUS_TABS.map(tab => (
            <button key={tab.key} onClick={() => setActiveTab(tab.key)}
              className={`flex-1 text-xs font-medium py-2.5 transition-colors border-b-2 ${
                activeTab === tab.key ? 'border-brand-600 text-brand-600' : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}>
              {tab.label}
            </button>
          ))}
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto">
          {loadingConvs ? (
            <div className="flex justify-center py-12">
              <Loader2 size={20} className="animate-spin text-gray-400" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center py-12 px-4 text-center">
              <MessageCircle size={32} className="text-gray-200 mb-3" />
              <p className="text-sm text-gray-500">No hay conversaciones</p>
            </div>
          ) : (
            filtered.map(conv => (
              <ConversationItem key={conv.id} conv={conv}
                active={activeConv?.id === conv.id}
                onClick={() => openConversation(conv)} />
            ))
          )}
        </div>
      </div>

      {/* Chat area */}
      {activeConv ? (
        <div className="flex-1 flex flex-col bg-white">
          {/* Chat header */}
          <div className="h-16 flex items-center justify-between px-5 border-b border-gray-100">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center text-white text-sm font-bold">
                  {activeConv.contact_name?.[0]?.toUpperCase() || '?'}
                </div>
                <div className="absolute -bottom-0.5 -right-0.5 bg-white rounded-full p-0.5">
                  {Ch && <Ch size={10} />}
                </div>
              </div>
              <div>
                <p className="font-semibold text-sm text-gray-900">{activeConv.contact_name}</p>
                <p className="text-xs text-gray-400">{activeConv.contact_phone || 'Sin teléfono'}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${STATUS_BADGE[activeConv.status] || 'bg-gray-100 text-gray-500'}`}>
                {activeConv.status === 'waiting' ? 'En espera' : activeConv.status === 'open' ? 'Abierta' : activeConv.status === 'resolved' ? 'Resuelta' : activeConv.status}
              </span>
              <button onClick={resolveConversation}
                className={`text-xs font-medium px-3 py-1.5 rounded-lg border transition-colors ${
                  activeConv.status === 'resolved'
                    ? 'border-green-200 text-green-600 hover:bg-green-50'
                    : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                }`}>
                {activeConv.status === 'resolved' ? 'Reabrir' : 'Resolver'}
              </button>
              <button className="text-gray-400 hover:text-gray-600 p-1.5 rounded-lg hover:bg-gray-50">
                <MoreVertical size={16} />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-5 space-y-3 bg-gray-50">
            {loadingMsgs ? (
              <div className="flex justify-center py-12">
                <Loader2 size={20} className="animate-spin text-gray-400" />
              </div>
            ) : messages.length === 0 ? (
              <div className="flex flex-col items-center py-12 text-center">
                <MessageCircle size={32} className="text-gray-200 mb-3" />
                <p className="text-sm text-gray-400">No hay mensajes aún</p>
              </div>
            ) : (
              messages.map(msg => (
                <div key={msg.id} className={`flex ${msg.sender_type === 'agent' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-sm px-4 py-2.5 rounded-2xl text-sm ${
                    msg.sender_type === 'agent'
                      ? 'bg-brand-600 text-white rounded-br-sm'
                      : 'bg-white text-gray-800 shadow-sm rounded-bl-sm'
                  }`}>
                    <p className="leading-relaxed">{msg.content}</p>
                    <p className={`text-xs mt-1 ${msg.sender_type === 'agent' ? 'text-brand-200' : 'text-gray-400'}`}>
                      {new Date(msg.created_at).toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                </div>
              ))
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Message input */}
          <div className="p-4 border-t border-gray-100 bg-white">
            {sendError && <p className="mb-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{sendError}</p>}
            <form onSubmit={sendMessage} className="flex gap-3">
              <input
                value={messageText}
                onChange={e => setMessageText(e.target.value)}
                className="input flex-1"
                placeholder="Escribir mensaje..."
                disabled={activeConv.status === 'resolved'}
              />
              <button type="submit" disabled={!messageText.trim() || sending || activeConv.status === 'resolved'}
                className="btn-primary flex items-center gap-2 px-4 disabled:opacity-50 disabled:cursor-not-allowed">
                {sending ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
                Enviar
              </button>
            </form>
            {activeConv.status === 'resolved' && (
              <p className="text-xs text-gray-400 mt-2 text-center">
                Esta conversación está resuelta. <button onClick={resolveConversation} className="text-brand-600 underline">Reabrir</button> para responder.
              </p>
            )}
          </div>
        </div>
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center bg-gray-50 text-center px-8">
          <div className="w-16 h-16 bg-brand-100 rounded-2xl flex items-center justify-center mb-4">
            <MessageCircle size={28} className="text-brand-500" />
          </div>
          <h3 className="font-semibold text-gray-900 mb-2">Seleccioná una conversación</h3>
          <p className="text-sm text-gray-400 max-w-xs">
            Elegí una conversación de la lista para ver los mensajes y responder.
          </p>
        </div>
      )}
    </div>
  );
}
