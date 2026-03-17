import { anthropic, SYSTEM_PROMPT } from '../lib/anthropic.js';
import { logger } from '../lib/logger.js';

/**
 * Build context string from current DNA to inject into system prompt
 */
function buildDNAContext(dna) {
  if (!dna || dna.delirium_level === 50) return '';

  return `

CONTEXTO DO UTILIZADOR (sessão em curso):
- Nível de delírio atual: ${dna.delirium_level}/100
- Fase atual: ${dna.fase}
- Pontos de travagem identificados: ${dna.braking_points?.join(', ') || 'nenhum ainda'}
- Âncora de ação: ${dna.action_anchor || 'não identificada'}
- Aprovado: ${dna.aprovado ? 'SIM' : 'NÃO'}

Use este contexto para ser consistente com o diagnóstico anterior. Não recomece do zero.`;
}

/**
 * Call Claude with full chat history + DNA context
 */
export async function callKwenzuAI(userMessage, chatHistory, dna) {
  const systemWithContext = SYSTEM_PROMPT + buildDNAContext(dna);

  // Build messages array from history + new user message
  const messages = [
    ...chatHistory.map((m) => ({ role: m.role, content: m.content })),
    { role: 'user', content: userMessage },
  ];

  logger.debug('Calling Anthropic', {
    messages_count: messages.length,
    dna_level: dna?.delirium_level,
    fase: dna?.fase,
  });

  const response = await anthropic.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 1024,
    system: systemWithContext,
    messages,
  });

  const rawText = response.content
    .filter((b) => b.type === 'text')
    .map((b) => b.text)
    .join('');

  logger.debug('Anthropic raw response', { rawText: rawText.slice(0, 200) });

  // Parse JSON response
  try {
    const clean = rawText.replace(/```json\n?|```\n?/g, '').trim();
    const parsed = JSON.parse(clean);

    // Validate required fields
    if (typeof parsed.mensagem !== 'string') throw new Error('Missing mensagem');
    if (typeof parsed.nivel_delirio !== 'number') throw new Error('Missing nivel_delirio');

    return {
      mensagem: parsed.mensagem,
      nivel_delirio: Math.max(0, Math.min(100, parsed.nivel_delirio)),
      pontos_travagem: Array.isArray(parsed.pontos_travagem) ? parsed.pontos_travagem.slice(0, 4) : [],
      ancora_acao: parsed.ancora_acao || null,
      fase: typeof parsed.fase === 'number' ? parsed.fase : dna?.fase || 0,
      aprovado: parsed.aprovado === true,
    };
  } catch (parseErr) {
    logger.warn('Failed to parse AI JSON, using raw text', { parseErr: parseErr.message });
    return {
      mensagem: rawText,
      nivel_delirio: dna?.delirium_level || 50,
      pontos_travagem: dna?.braking_points || [],
      ancora_acao: dna?.action_anchor || null,
      fase: dna?.fase || 0,
      aprovado: false,
    };
  }
}
