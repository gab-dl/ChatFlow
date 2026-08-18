import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  MessageSquare, Zap, Users, BarChart3, Globe, Shield,
  ChevronRight, Check, Star, ArrowRight, Inbox, Bot, Send
} from 'lucide-react';

const features = [
  { icon: Inbox, title: 'Multi-atendimiento real', desc: 'Todo tu equipo en un solo número. Filas por sector, historial completo, sin caos.' },
  { icon: Bot, title: 'Chatbot con IA', desc: 'Conectá ChatGPT para calificar leads, responder FAQs y agendar reuniones 24/7.' },
  { icon: Send, title: 'Campañas masivas', desc: 'Enviá mensajes segmentados sin riesgo de baneo. Llegá al 100% de tus contactos.' },
  { icon: BarChart3, title: 'Dashboard en tiempo real', desc: 'Métricas de atención, desempeño por agente, CSAT y tiempos de respuesta.' },
  { icon: Globe, title: 'Omnicanal', desc: 'WhatsApp, Instagram Direct y Facebook Messenger en una sola bandeja de entrada.' },
  { icon: Shield, title: 'API Oficial', desc: 'Usamos la API oficial de Meta. Sin riesgo de bloqueo, 100% conforme.' },
];

const plans = [
  {
    name: 'Starter', price: '$39', period: '/mes',
    desc: 'Para comenzar con el pie derecho',
    features: ['3 agentes', '1 número WhatsApp', 'Filas de atención', 'Respuestas rápidas', 'Contactos ilimitados', 'Soporte por chat'],
    cta: 'Probar gratis 7 días', highlight: false
  },
  {
    name: 'Profesional', price: '$79', period: '/mes',
    desc: 'Para equipos que crecen',
    features: ['8 agentes', '3 números WhatsApp', 'Todo del Starter', 'Chatbot con IA', 'Campañas de marketing', 'Reportes completos'],
    cta: 'Probar gratis 7 días', highlight: true
  },
  {
    name: 'Empresarial', price: '$149', period: '/mes',
    desc: 'Para operaciones que escalan',
    features: ['Agentes ilimitados', 'WhatsApp ilimitado', 'Todo del Profesional', 'Facebook + Instagram', 'API + Webhooks', 'Soporte dedicado'],
    cta: 'Probar gratis 7 días', highlight: false
  }
];

const testimonials = [
  { name: 'María González', role: 'Gerente Comercial', text: 'Antes perdíamos clientes por demoras en WhatsApp. Ahora atendemos 5x más rápido con el mismo equipo.', stars: 5 },
  { name: 'Carlos Pereira', role: 'CEO — Tienda Online', text: 'El chatbot clasifica los leads automáticamente. Mi equipo solo recibe los que ya están listos para comprar.', stars: 5 },
  { name: 'Ana Silva', role: 'Coordinadora de Soporte', text: 'Los reportes son increíbles. Por fin sé cuánto tarda cada agente y dónde está el cuello de botella.', stars: 5 },
];

export default function LandingPage() {
  const [openFaq, setOpenFaq] = useState(null);

  const faqs = [
    { q: '¿Me pueden bloquear el número?', a: 'No. ChatFlow usa buenas prácticas de envío y control de volumen. Nuestros clientes llevan meses sin incidentes.' },
    { q: '¿Necesito un desarrollador para configurarlo?', a: 'No. El onboarding es guiado y tarda menos de 1 hora. Vos mismo configurás todo desde el panel.' },
    { q: '¿Funciona en celular y computadora?', a: 'Sí. ChatFlow es 100% web, accedés desde cualquier dispositivo sin instalar nada.' },
    { q: '¿Tiene contrato de permanencia?', a: 'No. Pagás mes a mes y cancelás cuando quieras, sin multa ni burocracia.' },
  ];

  return (
    <div className="min-h-screen bg-white font-sans">
      {/* Nav */}
      <nav className="fixed top-0 inset-x-0 z-50 bg-white/90 backdrop-blur border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-brand-600 rounded-lg flex items-center justify-center">
              <MessageSquare size={16} className="text-white" />
            </div>
            <span className="font-bold text-gray-900 text-lg">ChatFlow</span>
          </div>
          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-gray-600">
            <a href="#features" className="hover:text-gray-900 transition-colors">Funcionalidades</a>
            <a href="#plans" className="hover:text-gray-900 transition-colors">Planes</a>
            <a href="#faq" className="hover:text-gray-900 transition-colors">FAQ</a>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/login" className="text-sm font-medium text-gray-600 hover:text-gray-900">Ingresar</Link>
            <Link to="/setup" className="btn-primary text-sm">Probar gratis</Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-32 pb-24 px-6 bg-gradient-to-b from-brand-50 to-white">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-brand-100 text-brand-700 px-4 py-1.5 rounded-full text-sm font-medium mb-6">
            <Zap size={14} />
            <span>+5.000 conversaciones gestionadas</span>
          </div>
          <h1 className="text-5xl md:text-6xl font-extrabold text-gray-900 leading-tight mb-6">
            Tu WhatsApp atendiendo,<br />
            <span className="text-brand-600">vendiendo y fidelizando</span>
          </h1>
          <p className="text-xl text-gray-500 max-w-2xl mx-auto mb-10">
            Plataforma omnicanal con IA, chatbot y multi-atendimiento para empresas que no pueden dejar un cliente sin respuesta.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/setup" className="btn-primary text-base px-6 py-3 flex items-center gap-2 justify-center">
              Probar gratis 7 días <ArrowRight size={18} />
            </Link>
            <Link to="/login" className="btn-secondary text-base px-6 py-3">
              Ver demo en vivo
            </Link>
          </div>
          <p className="mt-4 text-sm text-gray-400">Sin tarjeta de crédito · Sin burocracia · Cancelá cuando quieras</p>
        </div>

        {/* Mock UI preview */}
        <div className="max-w-5xl mx-auto mt-16 rounded-2xl overflow-hidden shadow-2xl border border-gray-200 bg-gray-900">
          <div className="flex h-12 items-center px-4 gap-2 bg-gray-800 border-b border-gray-700">
            <div className="w-3 h-3 rounded-full bg-red-500"></div>
            <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
            <div className="w-3 h-3 rounded-full bg-green-500"></div>
            <span className="ml-4 text-xs text-gray-400 font-mono">chatflow.app/inbox</span>
          </div>
          <div className="flex h-64 md:h-80">
            <div className="w-64 bg-gray-900 border-r border-gray-700 p-3 flex flex-col gap-2">
              {['María García', 'João Silva', 'Ana López', 'Carlos Mendez'].map((name, i) => (
                <div key={i} className={`flex items-center gap-3 p-2 rounded-lg cursor-pointer ${i === 0 ? 'bg-brand-600' : 'hover:bg-gray-800'}`}>
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-400 to-blue-500 flex items-center justify-center text-white text-xs font-bold shrink-0">
                    {name[0]}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-white truncate">{name}</p>
                    <p className="text-xs text-gray-400 truncate">Última mensaje...</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="flex-1 flex flex-col bg-gray-950">
              <div className="p-4 border-b border-gray-800 flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-400 to-blue-500 flex items-center justify-center text-white text-xs font-bold">M</div>
                <div>
                  <p className="text-sm font-medium text-white">María García</p>
                  <p className="text-xs text-green-400">En línea</p>
                </div>
              </div>
              <div className="flex-1 p-4 flex flex-col gap-3">
                <div className="flex justify-start">
                  <div className="bg-gray-800 text-gray-200 text-xs px-3 py-2 rounded-lg max-w-xs">Hola! Necesito información sobre el producto</div>
                </div>
                <div className="flex justify-end">
                  <div className="bg-brand-600 text-white text-xs px-3 py-2 rounded-lg max-w-xs">¡Hola María! Con gusto te ayudo. ¿Cuál es el producto que te interesa?</div>
                </div>
              </div>
              <div className="p-3 border-t border-gray-800 flex gap-2">
                <input className="flex-1 bg-gray-800 rounded-lg px-3 py-2 text-xs text-gray-300 placeholder-gray-600 outline-none" placeholder="Escribir mensaje..." />
                <button className="bg-brand-600 text-white px-3 py-2 rounded-lg text-xs">Enviar</button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">Todo lo que tu operación necesita</h2>
            <p className="text-lg text-gray-500">No es solo un inbox. Es una plataforma completa de atención, ventas y fidelización.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {features.map((f, i) => (
              <div key={i} className="card p-6 hover:shadow-md transition-shadow">
                <div className="w-10 h-10 bg-brand-100 rounded-xl flex items-center justify-center mb-4">
                  <f.icon size={20} className="text-brand-600" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">{f.title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24 px-6 bg-gray-50">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-4xl font-bold text-gray-900 text-center mb-16">Lo que dicen las empresas que lo usan</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {testimonials.map((t, i) => (
              <div key={i} className="card p-6">
                <div className="flex gap-1 mb-4">
                  {Array(t.stars).fill(0).map((_, j) => <Star key={j} size={14} fill="#f59e0b" className="text-yellow-400" />)}
                </div>
                <p className="text-gray-700 text-sm leading-relaxed mb-4">"{t.text}"</p>
                <div>
                  <p className="font-semibold text-sm text-gray-900">{t.name}</p>
                  <p className="text-xs text-gray-400">{t.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Plans */}
      <section id="plans" className="py-24 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">Precios claros, sin sorpresas</h2>
            <p className="text-lg text-gray-500">Todos los planes incluyen 7 días gratis.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {plans.map((p, i) => (
              <div key={i} className={`rounded-2xl p-6 border-2 ${p.highlight ? 'border-brand-600 bg-brand-600 text-white shadow-xl' : 'border-gray-100 bg-white'}`}>
                {p.highlight && <div className="text-xs font-semibold bg-white text-brand-600 px-3 py-1 rounded-full inline-block mb-4">Más popular</div>}
                <h3 className={`font-bold text-lg mb-1 ${p.highlight ? 'text-white' : 'text-gray-900'}`}>{p.name}</h3>
                <p className={`text-xs mb-4 ${p.highlight ? 'text-brand-100' : 'text-gray-400'}`}>{p.desc}</p>
                <div className="flex items-end gap-1 mb-6">
                  <span className={`text-4xl font-extrabold ${p.highlight ? 'text-white' : 'text-gray-900'}`}>{p.price}</span>
                  <span className={`text-sm mb-1 ${p.highlight ? 'text-brand-100' : 'text-gray-400'}`}>{p.period}</span>
                </div>
                <ul className="space-y-3 mb-6">
                  {p.features.map((f, j) => (
                    <li key={j} className="flex items-center gap-2 text-sm">
                      <Check size={14} className={p.highlight ? 'text-brand-200' : 'text-brand-600'} />
                      <span className={p.highlight ? 'text-brand-50' : 'text-gray-600'}>{f}</span>
                    </li>
                  ))}
                </ul>
                <Link to="/setup" className={`block text-center text-sm font-semibold py-3 rounded-xl transition-colors ${p.highlight ? 'bg-white text-brand-600 hover:bg-brand-50' : 'bg-brand-600 text-white hover:bg-brand-700'}`}>
                  {p.cta}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="py-24 px-6 bg-gray-50">
        <div className="max-w-2xl mx-auto">
          <h2 className="text-4xl font-bold text-gray-900 text-center mb-12">Preguntas frecuentes</h2>
          <div className="space-y-4">
            {faqs.map((f, i) => (
              <div key={i} className="card overflow-hidden">
                <button onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="w-full flex items-center justify-between p-5 text-left">
                  <span className="font-medium text-gray-900">{f.q}</span>
                  <ChevronRight size={16} className={`text-gray-400 transition-transform ${openFaq === i ? 'rotate-90' : ''}`} />
                </button>
                {openFaq === i && <div className="px-5 pb-5 text-sm text-gray-500">{f.a}</div>}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 px-6 bg-brand-600">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-4xl font-bold text-white mb-4">Empezá hoy y notá la diferencia en 7 días</h2>
          <p className="text-brand-100 mb-8">Sin tarjeta, sin burocracia. Configurá en menos de 1 hora.</p>
          <Link to="/setup" className="inline-flex items-center gap-2 bg-white text-brand-600 font-bold px-8 py-4 rounded-xl hover:bg-brand-50 transition-colors">
            Probar gratis <ArrowRight size={18} />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-6 border-t border-gray-100 text-center text-sm text-gray-400">
        <div className="flex items-center justify-center gap-2 mb-3">
          <div className="w-6 h-6 bg-brand-600 rounded-md flex items-center justify-center">
            <MessageSquare size={12} className="text-white" />
          </div>
          <span className="font-semibold text-gray-700">ChatFlow</span>
        </div>
        <p>© {new Date().getFullYear()} ChatFlow. Todos los derechos reservados.</p>
      </footer>
    </div>
  );
}
