const axios = require('axios');

/**
 * Generate a plain-language explanation using Hugging Face router (Inference Providers)
 * Expects HF_TOKEN in env. Returns string (plain text) or throws.
 */
async function generatePlainExplanation(ctx = {}) {
  const HF_TOKEN = process.env.HF_TOKEN;
  if (!HF_TOKEN) throw new Error('HF_TOKEN not configured');

  // Choose a conversational/instruct-style model that's commonly available.
  // You can change this to another model if desired.
  // Default to a community, low-cost conversational model (free-friendly). Can be overridden with HF_MODEL env var.
  const model = process.env.HF_MODEL || 'deepseek-ai/DeepSeek-V3-0324';

  // Build a concise, safety-minded system prompt tuned for plain-language and short output.
  // Tailor prompts based on ctx.type (e.g., 'aqi' for air quality queries, 'drug' for medication queries)
  let system = `You are a friendly assistant that converts technical drug label information into very simple language a non-medical adult can understand. Output labeled sections separated by blank lines: One-line summary; What it's for (1-2 short sentences); Typical adult dosage (if available, short); Common side effects (bullet list, short); Important warnings (bullet list, short); Other names (comma-separated). Use short sentences, avoid jargon (or explain it in parentheses), and add a one-line disclaimer to consult a doctor. Do NOT invent dosing information if not present in the data.`;

  if (ctx.type === 'aqi') {
    system = `You are a friendly assistant that converts air quality sensor/API data into a very short, plain-language verdict and advice for a general adult user. Output labeled sections separated by blank lines: One-line verdict (Yes/No/Maybe or a short phrase), Short advice (1 sentence: should they go outside?), Reason (one short sentence explaining the AQI level), Actions to take (bullet list of 2-3 concrete steps, e.g., "stay indoors, wear mask"), and a one-line note saying to check local authorities. Do NOT include any medication-related sections like dosage or side effects.`;
  } else if (ctx.type === 'drug') {
    system = `You are a friendly assistant that converts technical drug label information into very simple language a non-medical adult can understand. Output labeled sections separated by blank lines: One-line summary; What it's for (1-2 short sentences); Typical adult dosage (if available, short, otherwise omit); Common side effects (bullet list, short); Important warnings (bullet list, short); Other names (comma-separated). Use short sentences, avoid jargon (or explain it in parentheses), and add a one-line disclaimer to consult a doctor. Do NOT invent dosing information if not present in the data.`;
  }

  // Create a compact user message containing the available context
  const payload = {
    query: ctx.query || '',
    summary: ctx.summary || '',
    rxnorm: ctx.rxnorm || null,
    openfda: ctx.openfda || null,
    airquality: ctx.airquality || null,
    explanation: ctx.explanation || ''
  };

  const user = `Here is the data to rewrite into plain language:\n${JSON.stringify(payload, null, 2)}\n\nPlease produce the labeled plain-language output.`;

  const body = {
    model,
    messages: [
      { role: 'system', content: system },
      { role: 'user', content: user }
    ],
    // limit tokens to keep responses concise and lower-cost for free-tier usage
    max_tokens: process.env.HF_MAX_TOKENS ? parseInt(process.env.HF_MAX_TOKENS, 10) : 450,
    temperature: process.env.HF_TEMPERATURE ? parseFloat(process.env.HF_TEMPERATURE) : 0.15
  };

  const res = await axios.post('https://router.huggingface.co/v1/chat/completions', body, {
    headers: {
      Authorization: `Bearer ${HF_TOKEN}`,
      'Content-Type': 'application/json'
    },
    timeout: 20000
  });

  // Router returns choices similar to OpenAI-compatible response
  const choices = res.data?.choices;
  if (!choices || !choices.length) throw new Error('No choices from HF router');

  const message = choices[0]?.message?.content || choices[0]?.message || choices[0]?.text || null;
  if (!message) throw new Error('No message content from HF');

  return message;
}

module.exports = { generatePlainExplanation };
