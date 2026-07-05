import { useEffect, useState } from 'react';
import { TrendingUp } from 'lucide-react';
import api from '../services/api.js';

export default function Arbitrage() {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/odds/tools/arbitrage')
      .then(({ data }) => setResult(data))
      .catch(() => setError('Não foi possível calcular as oportunidades agora.'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <div className="content-topbar">
        <div className="content-breadcrumb">
          Dashboard / <strong>Arbitragem</strong>
        </div>
        <span className="live-badge">
          <span className="live-dot" />
          Ao vivo
        </span>
      </div>

      <h1 className="page-title">Oportunidades de Arbitragem</h1>
      <p className="page-subtitle">
        Combinações de odds entre casas diferentes onde o lucro é garantido, independente do resultado.
      </p>

      <div className="panel">
        {loading && <div className="loading-state">Calculando oportunidades…</div>}
        {error && <div className="loading-state">{error}</div>}

        {!loading && !error && result?.count === 0 && (
          <div className="empty-state">
            Nenhuma oportunidade de arbitragem no momento. Isso é normal — surebets reais são raras e
            fecham rápido.
          </div>
        )}

        {!loading && !error && result?.count > 0 && (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Evento</th>
                  <th>Esporte</th>
                  <th>Margem de lucro</th>
                  <th>Melhor odd (casa)</th>
                  <th>Melhor odd (fora)</th>
                </tr>
              </thead>
              <tbody>
                {result.opportunities.map((opp) => (
                  <tr key={opp.eventId}>
                    <td>
                      <strong>{opp.home}</strong> x {opp.away}
                    </td>
                    <td style={{ textTransform: 'capitalize' }}>{opp.sport}</td>
                    <td>
                      <span className="odd-cell best" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                        <TrendingUp size={14} />
                        {opp.profitMargin}%
                      </span>
                    </td>
                    <td>
                      {opp.bestOdds.home.value.toFixed(2)}{' '}
                      <span style={{ color: 'var(--text-muted)' }}>({opp.bestOdds.home.bookmaker})</span>
                    </td>
                    <td>
                      {opp.bestOdds.away.value.toFixed(2)}{' '}
                      <span style={{ color: 'var(--text-muted)' }}>({opp.bestOdds.away.bookmaker})</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
