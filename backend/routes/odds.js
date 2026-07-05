import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import {
  fetchTournaments,
  fetchBookmakers,
  fetchParticipants,
  fetchOddsByTournaments,
  normalizePapiFixtures,
  SOCCER_SPORT_ID,
} from '../services/oddsPapiClient.js';

const router = Router();

const USING_PAPI = Boolean(process.env.ODDSPAPI_API_KEY);

/**
 * ⚠️ PREENCHA ISSO DEPOIS DE DESCOBRIR OS IDs CERTOS.
 *
 * Os tournamentId da OddsPapi são numéricos e específicos dela (não são os
 * mesmos "sport_key" em texto de outras APIs). Pra descobrir os números das
 * suas ligas:
 *
 *   1. Configure ODDSPAPI_API_KEY no .env e reinicie o backend
 *   2. Chame (autenticado): GET /api/odds/tools/papi-tournaments
 *   3. Procure no JSON retornado por "categoryName" (ex: "Brazil", "England",
 *      "Italy", "Germany", "World") e pegue o "tournamentId" de cada liga
 *   4. Cole os números abaixo
 */
const TOURNAMENTS = {
  'world-cup': 16,
  //'uefa-euro': 1,
  //'uefa-champions-league': 7,
  //'uefa-europa-league': 679,
  //'uefa-conference-league': 34480,
  //'copa-libertadores': 384,
  //'premier-league': 17,
  //'laliga': 8,
  //'brasileirao-serie-a': 325,
  //'brasileirao-serie-b': 390,
  //'league-one': 24,
  //'serie-a': 23,
  //'bundesliga': 35,
};

/**
 * ⚠️ PREENCHA ISSO TAMBÉM.
 *
 * Slugs das casas de apostas brasileiras. Pra descobrir os slugs exatos:
 *   1. Chame (autenticado): GET /api/odds/tools/papi-bookmakers
 *   2. Procure no JSON por "bookmakerName" com os nomes das casas que você
 *      quer (Bet365, Betano, Superbet, Sportingbet, etc.) e pegue o "slug"
 *      de cada uma
 *   3. Cole os slugs abaixo — a chave (ex: 'bet365') é só o rótulo que vai
 *      aparecer na tabela do frontend, pode deixar como está
 */
const BOOKMAKER_SLUGS = {
  bet365: 'bet365',
  //BetanoBR: 'betano.bet.br',
  //SportingbetBR: 'sportingbet.bet.br',
  //SuperbetBR: 'superbet.bet.br',
  //Betnacional: 'betnacional',
  //BetFairExchange: 'betfair-ex',
  //EstrelaBetBR: 'estrelabet.bet.br',
};

function getConfiguredTournamentIds() {
  return Object.values(TOURNAMENTS).filter((id) => id > 0);
}

function getConfiguredBookmakerSlugs() {
  return Object.values(BOOKMAKER_SLUGS).filter(Boolean);
}

// Mapa reverso slug -> nome bonito, pra normalizePapiFixtures rotular certo
function getBookmakerLabels() {
  const labels = {};
  for (const [label, slug] of Object.entries(BOOKMAKER_SLUGS)) {
    labels[slug] = label;
  }
  return labels;
}

// GET /api/odds?sport=brasileirao_serie_a (chave do objeto TOURNAMENTS acima)
router.get('/', requireAuth, async (req, res) => {
  if (!USING_PAPI) {
    return res.status(400).json({
      message: 'ODDSPAPI_API_KEY não configurada no backend/.env. Configure a chave para usar esta rota.',
    });
  }

  const tournamentIds = getConfiguredTournamentIds();
  if (tournamentIds.length === 0) {
    return res.status(400).json({
      message:
        'Nenhum tournamentId configurado ainda. Veja as instruções no topo de backend/routes/odds.js — chame GET /api/odds/tools/papi-tournaments para descobrir os IDs.',
    });
  }

  try {
    const { sport } = req.query;
    const idsToFetch = sport && TOURNAMENTS[sport] ? [TOURNAMENTS[sport]] : tournamentIds;

    const [fixtures, participants] = await Promise.all([
      fetchOddsByTournaments(idsToFetch, getConfiguredBookmakerSlugs()),
      fetchParticipants(SOCCER_SPORT_ID),
    ]);

    const events = normalizePapiFixtures(fixtures, participants, getBookmakerLabels());
    const bookmakers = [...new Set(events.flatMap((e) => Object.keys(e.odds)))];

    return res.json({
      sports: Object.keys(TOURNAMENTS),
      bookmakers,
      events,
      source: 'oddspapi',
    });
  } catch (error) {
    console.error('Erro ao buscar odds na OddsPapi:', error.message);
    return res.status(502).json({ message: 'Não foi possível buscar odds no momento. Tente novamente em instantes.' });
  }
});

// GET /api/odds/tools/papi-tournaments — descoberta de tournamentId (futebol)
router.get('/tools/papi-tournaments', requireAuth, async (req, res) => {
  if (!USING_PAPI) {
    return res.status(400).json({ message: 'ODDSPAPI_API_KEY não configurada no .env.' });
  }
  try {
    const tournaments = await fetchTournaments(SOCCER_SPORT_ID);
    return res.json({ tournaments });
  } catch (error) {
    return res.status(502).json({ message: 'Não foi possível buscar os torneios agora.' });
  }
});

// GET /api/odds/tools/papi-bookmakers — descoberta de slugs de bookmakers
router.get('/tools/papi-bookmakers', requireAuth, async (req, res) => {
  if (!USING_PAPI) {
    return res.status(400).json({ message: 'ODDSPAPI_API_KEY não configurada no .env.' });
  }
  try {
    const bookmakers = await fetchBookmakers();
    return res.json({ bookmakers });
  } catch (error) {
    return res.status(502).json({ message: 'Não foi possível buscar os bookmakers agora.' });
  }
});

/**
 * GET /api/odds/tools/arbitrage
 * Mesma lógica de antes: soma dos inversos das melhores odds < 1 = arbitragem real.
 */
router.get('/tools/arbitrage', requireAuth, async (req, res) => {
  if (!USING_PAPI) {
    return res.status(400).json({ message: 'ODDSPAPI_API_KEY não configurada no .env.' });
  }
  const tournamentIds = getConfiguredTournamentIds();
  if (tournamentIds.length === 0) {
    return res.status(400).json({ message: 'Nenhum tournamentId configurado ainda.' });
  }

  try {
    const [fixtures, participants] = await Promise.all([
      fetchOddsByTournaments(tournamentIds, getConfiguredBookmakerSlugs()),
      fetchParticipants(SOCCER_SPORT_ID),
    ]);
    const events = normalizePapiFixtures(fixtures, participants, getBookmakerLabels());

    const opportunities = events.map((event) => {
      const markets = event.best.draw ? ['home', 'draw', 'away'] : ['home', 'away'];
      const impliedSum = markets.reduce((sum, market) => {
        const best = event.best[market];
        return best?.value ? sum + 1 / best.value : sum;
      }, 0);
      const profitMargin = impliedSum > 0 ? Number(((1 - impliedSum) * 100).toFixed(2)) : 0;

      return {
        eventId: event.id,
        home: event.home,
        away: event.away,
        sport: event.sport,
        impliedSum: Number(impliedSum.toFixed(4)),
        profitMargin,
        isArbitrage: profitMargin > 0,
        bestOdds: event.best,
      };
    });

    const realOpportunities = opportunities.filter((o) => o.isArbitrage);

    return res.json({
      count: realOpportunities.length,
      opportunities: realOpportunities.sort((a, b) => b.profitMargin - a.profitMargin),
      source: 'oddspapi',
    });
  } catch (error) {
    console.error('Erro ao calcular arbitragem:', error.message);
    return res.status(502).json({ message: 'Não foi possível calcular oportunidades agora.' });
  }
});

export default router;