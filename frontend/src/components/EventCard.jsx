import { formatCurrency } from '../utils/format.js';

const MARKET_LABELS = {
  home: 'Casa',
  draw: 'Empate',
  away: 'Fora',
};

/**
 * Card de um evento mostrando, para cada resultado possível (casa/empate/fora),
 * qual casa de apostas paga a melhor odd, e quanto apostar em cada uma pra ter
 * o mesmo retorno independente do resultado (distribuição estilo arbitragem).
 */
export default function EventCard({ event, investment, leagueLabel }) {
  const markets = event.best.draw ? ['home', 'draw', 'away'] : ['home', 'away'];

  const impliedSum = markets.reduce((sum, market) => {
    const best = event.best[market];
    return best?.value ? sum + 1 / best.value : sum;
  }, 0);

  const rows = markets.map((market) => {
    const best = event.best[market];
    const stake = best?.value ? (investment * (1 / best.value)) / impliedSum : 0;
    return { market, ...best, stake, payout: stake * (best?.value ?? 0) };
  });

  const profitMargin = impliedSum > 0 ? (1 - impliedSum) * 100 : 0;
  const isArbitrage = profitMargin > 0;
  const profit = (investment * profitMargin) / 100;

  return (
    <div className="event-card">
      <div className="event-card-header">
        <span className="event-card-league">{leagueLabel}</span>
        <span className="event-card-date">{formatKickoff(event.startsAt)}</span>
      </div>

      <h3 className="event-card-title">
        {event.home} <span>x</span> {event.away}
      </h3>

      <div className="event-card-rows">
        {rows.map(({ market, bookmaker, value, stake }) => (
          <div className="event-card-row" key={market}>
            <div className="event-card-row-label">
              <span className="event-card-market">{MARKET_LABELS[market]}</span>
              {bookmaker ? (
                <span className="event-card-bookmaker">{bookmaker}</span>
              ) : (
                <span className="event-card-bookmaker muted">sem cotação</span>
              )}
            </div>
            <div className="event-card-row-values">
              <span className="event-card-odd">{value ? value.toFixed(2) : '—'}</span>
              <span className="event-card-stake">{value ? formatCurrency(stake) : '—'}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="event-card-footer">
        <div>
          <span className="event-card-footer-label">Conversão</span>
          <span className="event-card-footer-value">{(impliedSum * 100).toFixed(2)}%</span>
        </div>
        <div>
          <span className="event-card-footer-label">Lucro</span>
          <span className={`event-card-footer-value ${isArbitrage ? 'positive' : 'negative'}`}>
            {isArbitrage ? '+' : ''}
            {formatCurrency(profit)}
          </span>
        </div>
      </div>
    </div>
  );
}

function formatKickoff(iso) {
  return new Date(iso).toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}