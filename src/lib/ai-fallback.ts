/**
 * Offline / no-AI-key fallbacks for the AI features.
 *
 * When the Gemini API is unreachable (no GEMINI_API_KEY, no outbound
 * network), the recommendation action and product chat fall back to
 * deterministic answers built from the product database so the features
 * stay functional.
 */
import { getProducts, getProductById_SERVER } from '@/lib/data';
import type { Product } from '@/lib/types';

const money = (n: number) => `₦${Number(n).toLocaleString()}`;

const formatProduct = (p: Product) =>
  `- **${p.name}** (${p.brand}) — ${money(p.price)}${p.stock > 0 ? '' : ' — out of stock'}. ${p.description}`;

function scoreProduct(p: Product, model: string): number {
  const modelTokens = model.toLowerCase().split(/[\s\-/,]+/).filter((t) => t.length > 1);
  const haystack = `${p.name} ${p.description} ${p.data_ai_hint} ${p.brand} ${p.type}`.toLowerCase();
  let score = 0;
  for (const token of modelTokens) {
    if (haystack.includes(token)) score += 2;
  }
  if (haystack.includes(model.toLowerCase())) score += 5;
  return score;
}

/** DB-driven replacement for the Gemini recommendation flow. */
export async function fallbackRecommendations(input: {
  phoneModel: string;
  productType: string;
}): Promise<{ recommendationsText: string }> {
  const products = (await getProducts()).filter((p) => p.stock > 0);
  const typeMatches = products.filter(
    (p) => p.type.toLowerCase() === input.productType.toLowerCase()
  );

  // Prefer products that also mention the phone model.
  const modelMatches = typeMatches
    .map((p) => ({ p, score: scoreProduct(p, input.phoneModel) }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((x) => x.p);

  const picked = (modelMatches.length > 0 ? modelMatches : typeMatches).slice(0, 5);

  const lines: string[] = [];
  lines.push(
    `Here are the best in-stock **${input.productType}** options for a **${input.phoneModel}** from our catalogue:`
  );
  lines.push('');
  if (picked.length === 0) {
    lines.push(
      `We don't currently carry ${input.productType} parts for the ${input.phoneModel}. Browse the full catalogue on the products page, or contact us and we'll source it for you.`
    );
  } else {
    lines.push(...picked.map(formatProduct));
    lines.push('');
    lines.push(
      'Need help confirming compatibility? Open any product page and ask the assistant, or reach out on WhatsApp from the product page.'
    );
  }

  return { recommendationsText: lines.join('\n') };
}

async function similarProducts(product: Product, limit = 3): Promise<Product[]> {
  const products = (await getProducts()).filter((p) => p.stock > 0 && p.id !== product.id);
  const sameType = products.filter((p) => p.type === product.type);
  const sameBrand = products.filter((p) => p.brand === product.brand && p.type !== product.type);
  return [...sameType, ...sameBrand].slice(0, limit);
}

/** DB-driven replacement for the Gemini product-chat flow. */
export async function fallbackChat(input: {
  productId?: string;
  question: string;
}): Promise<{ response: string }> {
  const question = (input.question || '').toLowerCase();
  const product = input.productId ? await getProductById_SERVER(input.productId) : null;
  const products = await getProducts();
  const inStock = products.filter((p) => p.stock > 0);

  const wantsRecommendation = /(recommend|suggest|alternative|similar|other|another|instead|option)/.test(question);
  const wantsPrice = /(price|cost|how much|₦|naira)/.test(question);
  const wantsStock = /(stock|available|in stock|quantity|left)/.test(question);
  const wantsShipping = /(shipping|delivery|deliver|ship|waybill)/.test(question);
  const wantsReturns = /(return|refund|exchange|warranty|guarantee)/.test(question);
  const wantsContact = /(contact|support|help|phone|call|whatsapp|email)/.test(question);
  const wantsGreeting = /^(hi|hello|hey|good (morning|afternoon|evening)|greetings)\b/.test(question.trim());

  if (wantsGreeting && question.length < 30) {
    return {
      response: product
        ? `Hello! I'm the Don Maris assistant. I can tell you about the **${product.name}** you're viewing — its price, stock, compatibility — or recommend similar parts. What would you like to know?`
        : `Hello! I'm the Don Maris assistant. I can help you find parts, check prices and stock, or explain shipping and returns. What are you looking for today?`,
    };
  }

  if (wantsRecommendation) {
    const pool = product ? await similarProducts(product) : inStock.slice(0, 3);
    if (pool.length > 0) {
      return {
        response: [
          product ? `Great question! Based on the **${product.name}**, here are similar in-stock picks:` : 'Here are some popular in-stock picks:',
          '',
          ...pool.map(formatProduct),
          '',
          'You can filter by type and brand on the products page to narrow it down further.',
        ].join('\n'),
      };
    }
  }

  if (product && wantsPrice) {
    return { response: `The **${product.name}** costs **${money(product.price)}**.` };
  }

  if (product && wantsStock) {
    return {
      response:
        product.stock > 0
          ? `Yes — the **${product.name}** is in stock (${product.stock} unit${product.stock === 1 ? '' : 's'} available).`
          : `The **${product.name}** is currently out of stock. Check the products page for similar alternatives.`,
    };
  }

  if (wantsShipping) {
    return {
      response:
        'We ship across Nigeria (Waybill) and you can also pick up at the market. Full details — including timelines and costs — are on our [Shipping page](/shipping).',
    };
  }

  if (wantsReturns) {
    return {
      response:
        'Returns and exchanges are handled within our return window — see the [Returns page](/returns) for the full policy, or contact support and we\'ll sort it out.',
    };
  }

  if (wantsContact) {
    return {
      response:
        'You can reach us through the [Contact page](/contact), by WhatsApp from any product page, or by email — we\'re happy to help with compatibility questions and orders.',
    };
  }

  if (product) {
    return {
      response: [
        `Here are the details for the **${product.name}**:`,
        '',
        `- **Price:** ${money(product.price)}`,
        `- **Brand:** ${product.brand} · **Type:** ${product.type}`,
        `- **Stock:** ${product.stock > 0 ? `${product.stock} available` : 'out of stock'}`,
        `- **Rating:** ${product.rating?.toFixed?.(1) ?? product.rating}/5`,
        '',
        product.description,
        '',
        'Ask me about price, stock, compatibility, or similar products!',
      ].join('\n'),
    };
  }

  const top = inStock.slice(0, 3);
  return {
    response: [
      'I can help with product details, prices, stock, shipping and recommendations.',
      top.length > 0 ? '\nPopular right now:' : '',
      ...top.map(formatProduct),
    ]
      .filter(Boolean)
      .join('\n'),
  };
}
