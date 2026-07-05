import { useEffect, useState } from 'react';
import api from '../services/api.js';
import EventCard from '../components/EventCard.jsx';

const SPORT_LABELS = {
  copa_do_mundo: 'Copa do Mundo',
  uefa_euro: 'UEFA Euro',
  uefa_champions_league: 'UEFA Champions League',
  uefa_europa_league: 'UEFA Europa League',
  conferencia_europa: 'UEFA Conference League',
  copa_libertadores: 'Copa Libertadores',
  premier_league: 'Premier League',
  laliga: 'La Liga',
  brasileirao_serie_a: 'Brasileirão Série A',
  brasileirao_serie_b: 'Brasileirão Série B',
  league_one: 'League One',
  serie_a_italia: 'Serie A (Itália)',
  bundesliga: 'Bundesliga',
};

function sportLabel(key) {
  return SPORT_LABELS[key] ?? key.replace(/_/g, ' ');
}

export default function OddsFinder() {
  const [data, setData] = useState(null);
  const [sport, setSport] = useState('');
  const [investment, setInvestment] = useState(100);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');

    api
      .get('/odds', { params: sport ? { sport } : {} })
      .then(({ data }) => !cancelled && setData(data))
      .catch((err) => !cancelled && setError(err.response?.data?.message ?? 'Não foi possível carregar as odds agora.'))
      .finally(() => !cancelled && setLoading(false));

    return () => {
      cancelled = true;
    };
  }, [sport]);

  return (
    <>
      <div className="content-topbar">
        <div className="content-breadcrumb">
          Dashboard / <strong>Buscador de Odds</strong>
        </div>
        <span className="live-badge">
          <span className="live-dot" />
          Ao vivo
        </span>
      </div>

      <h1 className="page-title">Buscador de Odds</h1>
      <p className="page-subtitle">
        Cada card mostra qual casa paga mais em cada resultado, e quanto apostar em cada uma para
        garantir o mesmo retorno.
      </p>

      {data && (
        <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '-0.75rem' }}>
          ✓ Dados ao vivo da OddsPapi.
        </p>
      )}

      <div className="odds-toolbar">
        {data && (
          <div className="sport-filter" style={{ marginBottom: 0 }}>
            <button className={`sport-chip${sport === '' ? ' active' : ''}`} onClick={() => setSport('')}>
              Todos
            </button>
            {data.sports.map((s) => (
              <button
                key={s}
                className={`sport-chip${sport === s ? ' active' : ''}`}
                onClick={() => setSport(s)}
              >
                {sportLabel(s)}
              </button>
            ))}
          </div>
        )}

        <label className="investment-input">
          <span>Investir</span>
          <input
            type="number"
            min="0"
            step="10"
            value={investment}
            onChange={(e) => setInvestment(Number(e.target.value) || 0)}
          />
        </label>
      </div>

      {loading && <div className="loading-state">Carregando odds…</div>}
      {error && <div className="panel loading-state">{error}</div>}

      {!loading && !error && data && data.events.length === 0 && (
        <div className="panel empty-state">Nenhum evento encontrado para este esporte.</div>
      )}

      {!loading && !error && data && data.events.length > 0 && (
        <div className="events-grid">
          {data.events.map((event) => (
            <EventCard
              key={event.id}
              event={event}
              investment={investment}
              leagueLabel={sportLabel(event.sport)}
            />
          ))}
        </div>
      )}
    </>
  );
}