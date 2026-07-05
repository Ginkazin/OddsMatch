import { useState, useMemo } from 'react';

function toNumber(value) {
  const n = Number(String(value).replace(',', '.'));
  return Number.isFinite(n) && n > 0 ? n : 0;
}

function SimpleCalculator() {
  const [stake, setStake] = useState('100');
  const [odd, setOdd] = useState('2.00');

  const result = useMemo(() => {
    const s = toNumber(stake);
    const o = toNumber(odd);
    const payout = s * o;
    return { payout, profit: payout - s };
  }, [stake, odd]);

  return (
    <div className="panel">
      <h3 style={{ marginTop: 0 }}>Aposta simples</h3>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
        <div className="auth-field" style={{ marginBottom: 0 }}>
          <label className="auth-label">Valor apostado (R$)</label>
          <input
            className="auth-input"
            style={{ paddingLeft: '1rem' }}
            value={stake}
            onChange={(e) => setStake(e.target.value)}
            inputMode="decimal"
          />
        </div>
        <div className="auth-field" style={{ marginBottom: 0 }}>
          <label className="auth-label">Odd</label>
          <input
            className="auth-input"
            style={{ paddingLeft: '1rem' }}
            value={odd}
            onChange={(e) => setOdd(e.target.value)}
            inputMode="decimal"
          />
        </div>
      </div>

      <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap' }}>
        <div>
          <div style={{ color: 'var(--text-muted)', fontSize: '0.78rem' }}>Retorno total</div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.4rem', fontWeight: 700 }}>
            R$ {result.payout.toFixed(2)}
          </div>
        </div>
        <div>
          <div style={{ color: 'var(--text-muted)', fontSize: '0.78rem' }}>Lucro</div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.4rem', fontWeight: 700, color: 'var(--accent)' }}>
            R$ {result.profit.toFixed(2)}
          </div>
        </div>
      </div>
    </div>
  );
}

function ArbitrageCalculator() {
  const [totalStake, setTotalStake] = useState('1000');
  const [oddA, setOddA] = useState('2.10');
  const [oddB, setOddB] = useState('2.05');

  const result = useMemo(() => {
    const total = toNumber(totalStake);
    const a = toNumber(oddA);
    const b = toNumber(oddB);

    if (!total || !a || !b) {
      return null;
    }

    const impliedA = 1 / a;
    const impliedB = 1 / b;
    const impliedSum = impliedA + impliedB;

    const stakeA = (total * impliedA) / impliedSum;
    const stakeB = (total * impliedB) / impliedSum;

    const returnA = stakeA * a;
    const returnB = stakeB * b;

    const profitMargin = (1 - impliedSum) * 100;

    return { stakeA, stakeB, returnA, returnB, profitMargin, isProfitable: profitMargin > 0 };
  }, [totalStake, oddA, oddB]);

  return (
    <div className="panel">
      <h3 style={{ marginTop: 0 }}>Arbitragem (2 resultados)</h3>
      <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginTop: '-0.5rem' }}>
        Distribui o valor total entre duas odds para garantir o mesmo retorno, seja qual for o resultado.
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem', margin: '1rem 0' }}>
        <div className="auth-field" style={{ marginBottom: 0 }}>
          <label className="auth-label">Valor total (R$)</label>
          <input
            className="auth-input"
            style={{ paddingLeft: '1rem' }}
            value={totalStake}
            onChange={(e) => setTotalStake(e.target.value)}
            inputMode="decimal"
          />
        </div>
        <div className="auth-field" style={{ marginBottom: 0 }}>
          <label className="auth-label">Odd resultado A</label>
          <input
            className="auth-input"
            style={{ paddingLeft: '1rem' }}
            value={oddA}
            onChange={(e) => setOddA(e.target.value)}
            inputMode="decimal"
          />
        </div>
        <div className="auth-field" style={{ marginBottom: 0 }}>
          <label className="auth-label">Odd resultado B</label>
          <input
            className="auth-input"
            style={{ paddingLeft: '1rem' }}
            value={oddB}
            onChange={(e) => setOddB(e.target.value)}
            inputMode="decimal"
          />
        </div>
      </div>

      {result && (
        <>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Resultado</th>
                  <th>Apostar</th>
                  <th>Retorno se acontecer</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>A</td>
                  <td>R$ {result.stakeA.toFixed(2)}</td>
                  <td>R$ {result.returnA.toFixed(2)}</td>
                </tr>
                <tr>
                  <td>B</td>
                  <td>R$ {result.stakeB.toFixed(2)}</td>
                  <td>R$ {result.returnB.toFixed(2)}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p style={{ marginTop: '1rem', fontSize: '0.9rem' }}>
            Margem:{' '}
            <strong style={{ color: result.isProfitable ? 'var(--accent)' : 'var(--danger)' }}>
              {result.profitMargin.toFixed(2)}%
            </strong>{' '}
            {result.isProfitable
              ? '— combinação lucrativa independente do resultado.'
              : '— essas odds não formam uma arbitragem real (margem negativa).'}
          </p>
        </>
      )}
    </div>
  );
}

export default function Calculator() {
  const [mode, setMode] = useState('simples');

  return (
    <>
      <div className="content-topbar">
        <div className="content-breadcrumb">
          Dashboard / <strong>Calculadora</strong>
        </div>
        <span className="live-badge" style={{ background: 'rgba(52,239,94,0.08)' }}>
          <span className="live-dot" style={{ animation: 'none' }} />
          Disponível
        </span>
      </div>

      <h1 className="page-title">Calculadora de Apostas</h1>
      <p className="page-subtitle">Calcule retorno de apostas simples ou distribua stake entre odds de arbitragem.</p>

      <div className="sport-filter">
        <button
          className={`sport-chip${mode === 'simples' ? ' active' : ''}`}
          onClick={() => setMode('simples')}
        >
          Aposta simples
        </button>
        <button
          className={`sport-chip${mode === 'arbitragem' ? ' active' : ''}`}
          onClick={() => setMode('arbitragem')}
        >
          Arbitragem
        </button>
      </div>

      {mode === 'simples' ? <SimpleCalculator /> : <ArbitrageCalculator />}
    </>
  );
}
