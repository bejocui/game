export default async function handler(req, res) {
  res.setHeader('Cache-Control', 's-maxage=45, stale-while-revalidate=30');
  const raw = String((req.query && req.query.symbols) || '^JKSE,BBCA.JK,BBRI.JK').split(',').slice(0, 35);
  const symbols = Array.from(new Set(raw.map(s => s.trim()).filter(s => /^\^?[A-Z0-9.-]{1,18}$/.test(s))));
  const ranges = { '1D': ['1d','5m'], '1W': ['5d','30m'], '1M': ['1mo','1d'], '3M': ['3mo','1d'], '6M': ['6mo','1d'], '1Y': ['1y','1d'], '5Y': ['5y','1wk'] };
  const selectedRange = ranges[String((req.query && req.query.range) || '1Y').toUpperCase()] || ranges['1Y'];
  const quotes = {};
  let history = [];
  await Promise.all(symbols.map(async (symbol) => {
    try {
      const response = await fetch('https://query1.finance.yahoo.com/v8/finance/chart/' + encodeURIComponent(symbol) + '?range=' + selectedRange[0] + '&interval=' + selectedRange[1], {
        headers: { 'User-Agent': 'Mozilla/5.0' }, signal: AbortSignal.timeout(12000)
      });
      if (!response.ok) throw new Error('Yahoo Finance HTTP ' + response.status);
      const payload = await response.json();
      const result = payload && payload.chart && payload.chart.result && payload.chart.result[0];
      if (!result) throw new Error((payload && payload.chart && payload.chart.error && payload.chart.error.description) || 'Yahoo Finance tidak mengembalikan data');
      const meta = result.meta || {};
      const quote = (result.indicators && result.indicators.quote && result.indicators.quote[0]) || {};
      const closes = quote.close || [];
      const timestamps = result.timestamp || [];
      const valid = closes.filter(Number.isFinite);
      if (!valid.length) throw new Error('Data harga kosong');
      const price = Number.isFinite(Number(meta.regularMarketPrice)) ? Number(meta.regularMarketPrice) : valid[valid.length - 1];
      // chartPreviousClose is the close before the requested chart period, not yesterday's close.
      // Use the preceding daily candle for the day-over-day change.
      const previousClose = valid.length > 1 ? valid[valid.length - 2] : valid[valid.length - 1];
      const points = timestamps.map((time, index) => ({ time: time * 1000, close: closes[index] })).filter(point => Number.isFinite(point.close));
      quotes[symbol] = {
        symbol, name: meta.longName || meta.shortName || symbol, price, previousClose,
        change: price - previousClose,
        changePct: previousClose ? ((price - previousClose) / previousClose) * 100 : 0,
        open: quote.open && quote.open.length ? quote.open[quote.open.length - 1] : null,
        high: quote.high && quote.high.length ? quote.high[quote.high.length - 1] : null,
        low: quote.low && quote.low.length ? quote.low[quote.low.length - 1] : null,
        volume: quote.volume && quote.volume.length ? quote.volume[quote.volume.length - 1] : null,
        marketTime: meta.regularMarketTime ? meta.regularMarketTime * 1000 : null,
        currency: meta.currency || 'IDR', history: points
      };
      if (symbol === '^JKSE') history = points;
    } catch (error) {
      quotes[symbol] = { symbol, error: String(error && error.message || error) };
    }
  }));
  const hasData = Object.values(quotes).some(item => Number.isFinite(item.price));
  res.status(hasData ? 200 : 502).json({ quotes, history, source: 'Yahoo Finance', asOf: new Date().toISOString() });
}