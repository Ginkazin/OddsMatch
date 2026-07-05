const BASE_URL = 'https://api.oddspapi.io/v4';

// Cache simples em memória: compartilhado entre todos os usuários,
// assim uma única chamada à API atende todo mundo até o cache expirar.
// Isso é essencial no plano grátis (500 requisições/mês).
const cache = new Map();
const CACHE_TTL_MS = Number(process.env.ODDSPAPI_CACHE_TTL_MS || 5 * 60 * 1000); // 5 min padrão

function getCached(key) {
  const entry = cache.get(key);
  if (!entry) return null;
  if (Date.now() - entry.timestamp > CACHE_TTL_MS) {
    cache.delete(key);
    return null;
  }
  return entry.data;
}

function setCached(key, data) {
  cache.set(key, { data, timestamp: Date.now() });
}

async function papiGet(path, params = {}) {
  const cacheKey = `${path}?${new URLSearchParams(params).toString()}`;
  const cached = getCached(cacheKey);
  if (cached) return cached;
 
  const query = new URLSearchParams({ ...params, apiKey: process.env.ODDSPAPI_API_KEY });
  const url = `${BASE_URL}${path}?${query.toString()}`;
 
  const response = await fetch(url);
 
  if (response.status === 429) {
    throw new Error('Cota da OddsPapi esgotada para este período. Confira em GET /v4/account.');
  }
  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Erro OddsPapi em ${path}: ${response.status} ${body}`);
  }
 
  const data = await response.json();
  setCached(cacheKey, data);
  return data;
}
 
// sportId=10 é futebol na OddsPapi (confirmado na doc oficial)
export const SOCCER_SPORT_ID = 10;
 
/** GET /v4/tournaments?sportId=10 — lista ligas disponíveis para o esporte. */
export function fetchTournaments(sportId = SOCCER_SPORT_ID) {
  return papiGet('/tournaments', { sportId });
}
 
/** GET /v4/bookmakers — lista todas as casas suportadas, com o slug de cada uma. */
export function fetchBookmakers() {
  return papiGet('/bookmakers');
}
 
/** GET /v4/participants?sportId=10 — mapa { participantId: "Nome do Time" }. */
export function fetchParticipants(sportId = SOCCER_SPORT_ID) {
  return papiGet('/participants', { sportId, language: 'pt' });
}
 
/**
 * GET /v4/odds-by-tournaments — odds de todos os jogos das ligas informadas.
 * tournamentIds: array de números: [17, 8, ...]
 * bookmakerSlugs: array de strings: ['bet365', 'betano', ...] (opcional — se
 * omitido, a API retorna odds de todas as casas disponíveis)
 */
export function fetchOddsByTournaments(tournamentIds, bookmakerSlugs = []) {
  const params = {
    tournamentIds: tournamentIds.join(','),
    oddsFormat: 'decimal',
  };
  if (bookmakerSlugs.length > 0) {
    params.bookmakers = bookmakerSlugs.join(',');
  }
  return papiGet('/odds-by-tournaments', params);
}
 
/**
 * Converte o formato bruto da OddsPapi para o shape que o frontend já espera
 * (mesmo formato usado pela integração com a The Odds API), usando o mercado
 * 101 (resultado final / 1X2: 101=casa, 102=empate, 103=fora).
 */
export function normalizePapiFixtures(fixtures, participantsMap, bookmakerLabels = {}) {
  const list = Array.isArray(fixtures) ? fixtures : [fixtures];
 
  return list
    .filter((f) => f.hasOdds && f.bookmakerOdds)
    .map((fixture) => {
      const odds = {};
 
      for (const [slug, bookmakerData] of Object.entries(fixture.bookmakerOdds)) {
        const market = bookmakerData.markets?.['101'];
        if (!market) continue;
 
        const home = market.outcomes?.['101']?.players?.['0']?.price ?? null;
        const draw = market.outcomes?.['102']?.players?.['0']?.price ?? null;
        const away = market.outcomes?.['103']?.players?.['0']?.price ?? null;
 
        const label = bookmakerLabels[slug] ?? slug;
        odds[label] = { home, draw, away };
      }
 
      const bookmakerNames = Object.keys(odds);
      const bestOf = (market) =>
        bookmakerNames.reduce(
          (best, name) =>
            odds[name][market] != null && odds[name][market] > best.value
              ? { bookmaker: name, value: odds[name][market] }
              : best,
          { bookmaker: null, value: 0 }
        );
 
      const hasDraw = bookmakerNames.some((name) => odds[name].draw != null);
 
      return {
        id: fixture.fixtureId,
        sport: `tournament-${fixture.tournamentId}`,
        home: participantsMap[fixture.participant1Id] ?? `Time ${fixture.participant1Id}`,
        away: participantsMap[fixture.participant2Id] ?? `Time ${fixture.participant2Id}`,
        startsAt: fixture.startTime,
        odds,
        best: {
          home: bestOf('home'),
          draw: hasDraw ? bestOf('draw') : null,
          away: bestOf('away'),
        },
      };
    });
}
