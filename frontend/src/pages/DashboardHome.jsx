import { useNavigate } from 'react-router-dom';
import {
  Search,
  Repeat,
  Trophy,
  RefreshCw,
  Zap,
  Calculator,
  Send,
  Home,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

const TOOLS = [
  {
    icon: Search,
    title: 'Buscador de Odds',
    desc: 'Compare odds em tempo real entre as principais casas de apostas do Brasil.',
    status: 'live',
    statusLabel: 'Ao vivo',
    to: '/dashboard/buscador',
  },
  {
    icon: Repeat,
    title: 'Arbitragem (Surebet)',
    desc: 'Encontre combinações de odds com lucro garantido, calculado automaticamente.',
    status: 'live',
    statusLabel: 'Ao vivo',
    to: '/dashboard/arbitragem',
  },
  {
    icon: Trophy,
    title: 'Ranking de Casas',
    desc: 'Veja quais casas de apostas oferecem as melhores odds em média por esporte.',
    status: 'soon',
    statusLabel: 'Em breve',
    to: '#',
  },
  {
    icon: Home,
    title: 'Casas e Clones',
    desc: 'Lista completa de casas de apostas confiáveis e seus links de cadastro.',
    status: 'soon',
    statusLabel: 'Em breve',
    to: '#',
  },
  {
    icon: RefreshCw,
    title: 'Converter Freebet',
    desc: 'Transforme freebets em lucro real com a calculadora inteligente.',
    status: 'soon',
    statusLabel: 'Em breve',
    to: '#',
  },
  {
    icon: Zap,
    title: 'Abertura SuperOdds',
    desc: 'Identifique promoções de odds elevadas das casas automaticamente.',
    status: 'soon',
    statusLabel: 'Em breve',
    to: '#',
  },
  {
    icon: Calculator,
    title: 'Calculadora de Apostas',
    desc: 'Calcule stakes e retorno para apostas simples, arbitragem e freebets.',
    status: 'available',
    statusLabel: 'Disponível',
    to: '/dashboard/calculadora',
  },
  {
    icon: Send,
    title: 'Canal Telegram',
    desc: 'Entre no nosso canal para receber avisos, novidades e suporte da comunidade.',
    status: 'soon',
    statusLabel: 'Em breve',
    to: '#',
  },
];

export default function DashboardHome() {
  const { user } = useAuth();
  const navigate = useNavigate();

  function handleClick(tool) {
    if (tool.status === 'soon') return;
    navigate(tool.to);
  }

  return (
    <>
      <div className="content-topbar">
        <div className="content-breadcrumb">
          Dashboard / <strong>Painel FreeBetPRO</strong>
        </div>
        <span className="live-badge">
          <span className="live-dot" />
          {TOOLS.filter((t) => t.status === 'live').length} odds em tempo real
        </span>
      </div>

      <h1 className="page-title">Olá, {user?.name?.split(' ')[0] ?? 'apostador'} </h1>
      <p className="page-subtitle">Tudo que você precisa para encontrar as melhores oportunidades de apostas.</p>

      <div className="tools-grid">
        {TOOLS.map((tool) => (
          <div
            key={tool.title}
            className={`tool-card ${tool.status === 'soon' ? 'disabled' : 'enabled'}`}
            onClick={() => handleClick(tool)}
            role="button"
            tabIndex={tool.status === 'soon' ? -1 : 0}
          >
            <div className="tool-icon">
              <tool.icon size={20} />
            </div>
            <h3 className="tool-title">{tool.title}</h3>
            <p className="tool-desc">{tool.desc}</p>
            <span className={`tool-status ${tool.status}`}>
              <span className="tool-status-dot" />
              {tool.statusLabel}
            </span>
          </div>
        ))}
      </div>
    </>
  );
}
