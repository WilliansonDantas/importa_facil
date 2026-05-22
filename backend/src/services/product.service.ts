import axios from 'axios';
import { parse } from 'node-html-parser';

export interface ProductLookupResult {
  name: string;
  priceUsd: number;
  currency: string;
  source: string;
}

const SCRAPE_TIMEOUT_MS = 10_000;

const BROWSER_HEADERS = {
  'User-Agent':
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
  Accept:
    'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8',
  'Accept-Language': 'en-US,en;q=0.9',
  'Accept-Encoding': 'gzip, deflate, br',
  'Cache-Control': 'no-cache',
  Pragma: 'no-cache',
};

type Source = 'amazon' | 'ebay' | 'walmart' | 'generic';

function detectSource(url: string): Source {
  if (/amazon\.(com|co\.uk|ca|com\.br|de|fr|es|it|co\.jp)/i.test(url)) return 'amazon';
  if (/ebay\.(com|co\.uk|de|fr|it|es|com\.au)/i.test(url)) return 'ebay';
  if (/walmart\.com/i.test(url)) return 'walmart';
  return 'generic';
}

function parseJsonLd(html: string): Partial<ProductLookupResult> | null {
  const root = parse(html);
  const scripts = root.querySelectorAll('script[type="application/ld+json"]');

  for (const el of scripts) {
    try {
      const data = JSON.parse(el.text);
      const entries: any[] = Array.isArray(data) ? data : [data];

      for (const entry of entries) {
        const nodes: any[] = [entry, ...(entry['@graph'] ?? [])];
        const product = nodes.find((n: any) => n['@type'] === 'Product');
        if (!product) continue;

        const name: string = product.name ?? '';
        const offers = product.offers;
        if (!offers) continue;

        const offer = Array.isArray(offers) ? offers[0] : offers;
        const priceRaw = offer.price ?? offer.lowPrice;
        const priceUsd = parseFloat(String(priceRaw));
        const currency: string = offer.priceCurrency ?? 'USD';

        if (name && !isNaN(priceUsd) && priceUsd > 0) {
          return { name: name.trim(), priceUsd, currency };
        }
      }
    } catch {
      // JSON inválido — tentar próximo script
    }
  }
  return null;
}

function ogTitle(html: string): string | null {
  const root = parse(html);
  return (
    root.querySelector('meta[property="og:title"]')?.getAttribute('content') ?? null
  );
}

function parsePrice(text: string): number {
  // Remove símbolos de moeda e espaços, normaliza vírgula decimal
  const cleaned = text.replace(/[^0-9.,]/g, '').replace(',', '.');
  return parseFloat(cleaned);
}

async function fetchPage(url: string): Promise<string> {
  try {
    const response = await axios.get<string>(url, {
      headers: BROWSER_HEADERS,
      timeout: SCRAPE_TIMEOUT_MS,
      maxRedirects: 5,
      responseType: 'text',
    });
    return response.data;
  } catch (err: any) {
    const status: number = err?.response?.status;
    if (status === 403 || status === 429) {
      throw new Error(
        'O site bloqueou a requisição automática. Cole o preço manualmente.',
      );
    }
    if (status === 404) {
      throw new Error('Produto não encontrado. Verifique a URL.');
    }
    throw new Error(
      `Não foi possível acessar o produto (${status ?? 'timeout'}). Verifique a URL ou cole o preço manualmente.`,
    );
  }
}

async function lookupAmazon(url: string): Promise<ProductLookupResult> {
  const html = await fetchPage(url);
  const root = parse(html);

  const jsonLd = parseJsonLd(html);
  if (jsonLd?.name && jsonLd?.priceUsd) {
    return { ...(jsonLd as ProductLookupResult), source: 'amazon' };
  }

  const name =
    root.querySelector('#productTitle')?.text.trim() ||
    root.querySelector('h1.a-size-large span')?.text.trim() ||
    ogTitle(html) ||
    '';

  const priceText =
    root.querySelector('.a-price .a-offscreen')?.text.trim() ||
    root.querySelector('#priceblock_ourprice')?.text.trim() ||
    root.querySelector('#priceblock_dealprice')?.text.trim() ||
    root.querySelector('[data-a-color="price"] .a-offscreen')?.text.trim() ||
    root.querySelector('span.a-price-whole')?.text.trim() ||
    '';

  const priceUsd = parsePrice(priceText);

  if (!name || isNaN(priceUsd) || priceUsd <= 0) {
    throw new Error(
      'Amazon bloqueou a requisição ou a página tem formato diferente. Cole o preço manualmente.',
    );
  }

  return { name, priceUsd, currency: 'USD', source: 'amazon' };
}

async function lookupEbay(url: string): Promise<ProductLookupResult> {
  const html = await fetchPage(url);
  const root = parse(html);

  const jsonLd = parseJsonLd(html);
  if (jsonLd?.name && jsonLd?.priceUsd) {
    return { ...(jsonLd as ProductLookupResult), source: 'ebay' };
  }

  const name =
    root.querySelector('h1.x-item-title__mainTitle span.ux-textspans--BOLD')?.text.trim() ||
    root.querySelector('h1.x-item-title__mainTitle')?.text.trim() ||
    root.querySelector('h1[itemprop="name"]')?.text.trim() ||
    ogTitle(html) ||
    '';

  const priceText =
    root
      .querySelector('[data-testid="x-price-section"] .ux-textspans--BOLD')
      ?.text.trim() ||
    root.querySelector('.x-price-primary span.ux-textspans--BOLD')?.text.trim() ||
    root.querySelector('[itemprop="price"]')?.getAttribute('content') ||
    '';

  const priceUsd = parsePrice(priceText);

  if (!name || isNaN(priceUsd) || priceUsd <= 0) {
    throw new Error('Não foi possível extrair as informações do produto eBay. Verifique a URL.');
  }

  return { name, priceUsd, currency: 'USD', source: 'ebay' };
}

function extractWalmartEmbeddedJson(html: string): Partial<ProductLookupResult> | null {
  // Walmart injeta os dados do produto em um bloco JSON dentro de <script>
  const patterns = [
    // Padrão "initialData" / "product"
    /"product"\s*:\s*\{[^}]*"name"\s*:\s*"([^"]+)"[^}]*"priceInfo"\s*:\s*\{[^}]*"currentPrice"\s*:\s*([0-9.]+)/,
    // Padrão mais genérico
    /"displayName"\s*:\s*"([^"]+)"[^{]*"priceString"\s*:\s*"\$([0-9.]+)"/,
    /"name"\s*:\s*"([^"]+)"[^{]{0,200}"price"\s*:\s*([0-9.]+)/,
  ];

  for (const p of patterns) {
    const m = html.match(p);
    if (m) {
      const priceUsd = parseFloat(m[2]);
      if (!isNaN(priceUsd) && priceUsd > 0) {
        return { name: m[1], priceUsd };
      }
    }
  }
  return null;
}

async function lookupWalmart(url: string): Promise<ProductLookupResult> {
  const html = await fetchPage(url);
  const root = parse(html);

  // 1. JSON-LD com price
  const jsonLd = parseJsonLd(html);
  if (jsonLd?.name && jsonLd?.priceUsd) {
    return { ...(jsonLd as ProductLookupResult), source: 'walmart' };
  }

  // 2. JSON embarcado no HTML (Next.js / state)
  const embedded = extractWalmartEmbeddedJson(html);
  if (embedded?.name && embedded?.priceUsd) {
    return { name: embedded.name, priceUsd: embedded.priceUsd, currency: 'USD', source: 'walmart' };
  }

  // 3. CSS selectors tradicionais
  const name =
    root.querySelector('h1[itemprop="name"]')?.text.trim() ||
    root.querySelector('h1.prod-ProductTitle')?.text.trim() ||
    ogTitle(html) ||
    '';

  const priceText =
    root.querySelector('[itemprop="price"]')?.getAttribute('content') ||
    root.querySelector('[class*="price-characteristic"]')?.text.trim() ||
    '';

  const priceUsd = parsePrice(priceText);

  if (!name || isNaN(priceUsd) || priceUsd <= 0) {
    throw new Error(
      'Não foi possível extrair as informações do produto Walmart. Verifique a URL.',
    );
  }

  return { name, priceUsd, currency: 'USD', source: 'walmart' };
}

async function lookupGeneric(url: string): Promise<ProductLookupResult> {
  const html = await fetchPage(url);

  const jsonLd = parseJsonLd(html);
  if (jsonLd?.name && jsonLd?.priceUsd) {
    return { ...(jsonLd as ProductLookupResult), source: 'generic' };
  }

  throw new Error(
    'Site não reconhecido. Suportamos Amazon, eBay e Walmart. Para outros sites, insira o preço manualmente.',
  );
}

export async function lookupProductByUrl(url: string): Promise<ProductLookupResult> {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    throw new Error('URL inválida. Verifique e tente novamente.');
  }

  if (!['http:', 'https:'].includes(parsed.protocol)) {
    throw new Error('Apenas URLs http/https são suportadas.');
  }

  const source = detectSource(url);

  switch (source) {
    case 'amazon':
      return lookupAmazon(url);
    case 'ebay':
      return lookupEbay(url);
    case 'walmart':
      return lookupWalmart(url);
    default:
      return lookupGeneric(url);
  }
}
