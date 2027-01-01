// Cotação automática opcional via API pública gratuita (brapi.dev — ações e FIIs da B3).
// Nunca é obrigatória: se a chamada falhar (sem internet, ticker inválido, limite da API),
// o usuário continua podendo informar a cotação manualmente, como já previsto no schema.

export interface CotacaoResultado {
  ticker: string;
  preco: number;
  data: string; // YYYY-MM-DD
}

export async function buscarCotacaoGratuita(ticker: string): Promise<CotacaoResultado | null> {
  try {
    const resposta = await fetch(`https://brapi.dev/api/quote/${encodeURIComponent(ticker)}`);
    if (!resposta.ok) return null;

    const json = await resposta.json();
    const resultado = json?.results?.[0];
    if (!resultado || typeof resultado.regularMarketPrice !== 'number') return null;

    return {
      ticker,
      preco: resultado.regularMarketPrice,
      data: new Date().toISOString().slice(0, 10),
    };
  } catch {
    // Sem internet, ticker inexistente ou API indisponível — o chamador deve cair para entrada manual.
    return null;
  }
}
