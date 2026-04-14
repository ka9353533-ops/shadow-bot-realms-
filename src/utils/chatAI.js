const axios = require('axios');

// ─── Language Detection ───────────────────────────────────────────────────────
// Simple n-gram based language detector (no external API needed)
const LANG_PATTERNS = {
  hi: /[\u0900-\u097F]/,           // Hindi (Devanagari)
  ar: /[\u0600-\u06FF]/,           // Arabic
  zh: /[\u4E00-\u9FFF]/,           // Chinese
  ja: /[\u3040-\u30FF\u31F0-\u31FF]/, // Japanese
  ko: /[\uAC00-\uD7AF]/,           // Korean
  ru: /[\u0400-\u04FF]/,           // Russian/Cyrillic
  th: /[\u0E00-\u0E7F]/,           // Thai
  ur: /[\u0600-\u06FF\u0750-\u077F]/, // Urdu
};

const LATIN_WORDS = {
  es: ['hola', 'como', 'gracias', 'que', 'por', 'favor', 'buenos', 'dias', 'amigo', 'bien'],
  fr: ['bonjour', 'merci', 'comment', 'oui', 'non', 'salut', 'bonsoir', 'voila', 'tres'],
  de: ['hallo', 'danke', 'bitte', 'guten', 'morgen', 'wie', 'geht', 'nein', 'ja'],
  pt: ['ola', 'obrigado', 'como', 'bom', 'dia', 'tudo', 'bem', 'voce'],
  it: ['ciao', 'grazie', 'come', 'stai', 'buongiorno', 'prego', 'si', 'no'],
  tr: ['merhaba', 'tesekkur', 'nasil', 'evet', 'hayir', 'iyi', 'gunler'],
};

function detectLanguage(text) {
  const lower = text.toLowerCase();

  // Check script-based languages first
  for (const [lang, pattern] of Object.entries(LANG_PATTERNS)) {
    if (pattern.test(text)) return lang;
  }

  // Check Latin-script languages by keywords
  for (const [lang, words] of Object.entries(LATIN_WORDS)) {
    const matches = words.filter(w => lower.includes(w)).length;
    if (matches >= 1) return lang;
  }

  return 'en'; // default
}

// ─── Response Templates per language ─────────────────────────────────────────
const RESPONSES = {
  en: {
    greetings: ['Hey there! 👋', 'Hello! 😊', 'Hi! What\'s up? 🌟', 'Heyyy! 👀', 'Yo! 🤙'],
    questions: ['Hmm, great question! 🤔', 'Let me think about that... 💭', 'Interesting! 🧐', 'Oh that\'s a good one! ✨'],
    positive: ['That\'s awesome! 🔥', 'Love that! ❤️', 'So cool! 😎', 'Amazing! 🌟', 'Yesss! 🙌'],
    negative: ['Aw that sucks 😔', 'I\'m sorry to hear that 💙', 'That\'s rough 😢', 'Hang in there! 💪'],
    general: ['Interesting! 🤔', 'Tell me more! 👀', 'Oh really? 😮', 'That\'s wild! 🤯', 'Facts! 💯'],
    thanks: ['You\'re welcome! 😊', 'Anytime! 🙌', 'Happy to help! ✨', 'No problem! 👍'],
    bye: ['See ya! 👋', 'Bye bye! 🌙', 'Take care! 💙', 'Later! ✌️'],
  },
  hi: {
    greetings: ['नमस्ते! 👋', 'हेलो! 😊', 'कैसे हो? 🌟'],
    questions: ['अच्छा सवाल है! 🤔', 'सोचने दो... 💭'],
    positive: ['बहुत बढ़िया! 🔥', 'शानदार! 🌟', 'वाह! 😎'],
    negative: ['ओह, दुख हुआ 😔', 'हिम्मत रखो! 💪'],
    general: ['दिलचस्प! 🤔', 'और बताओ! 👀', 'सच में? 😮'],
    thanks: ['कोई बात नहीं! 😊', 'खुशी हुई! ✨'],
    bye: ['अलविदा! 👋', 'फिर मिलेंगे! 🌙'],
  },
  ar: {
    greetings: ['مرحبا! 👋', 'أهلاً! 😊', 'كيف حالك؟ 🌟'],
    questions: ['سؤال رائع! 🤔', 'دعني أفكر... 💭'],
    positive: ['رائع! 🔥', 'ممتاز! 🌟', 'جميل! 😎'],
    negative: ['آسف لسماع ذلك 😔', 'تشجع! 💪'],
    general: ['مثير للاهتمام! 🤔', 'أخبرني المزيد! 👀'],
    thanks: ['على الرحب! 😊', 'بكل سرور! ✨'],
    bye: ['مع السلامة! 👋', 'إلى اللقاء! 🌙'],
  },
  es: {
    greetings: ['¡Hola! 👋', '¡Hey! 😊', '¿Qué tal? 🌟'],
    questions: ['¡Buena pregunta! 🤔', 'Déjame pensar... 💭'],
    positive: ['¡Genial! 🔥', '¡Increíble! 🌟', '¡Qué chévere! 😎'],
    negative: ['Qué pena 😔', '¡Ánimo! 💪'],
    general: ['¡Interesante! 🤔', '¡Cuéntame más! 👀'],
    thanks: ['¡De nada! 😊', '¡Con gusto! ✨'],
    bye: ['¡Hasta luego! 👋', '¡Chao! 🌙'],
  },
  fr: {
    greetings: ['Bonjour! 👋', 'Salut! 😊', 'Ça va? 🌟'],
    questions: ['Bonne question! 🤔', 'Laisse-moi réfléchir... 💭'],
    positive: ['Super! 🔥', 'Incroyable! 🌟', 'Génial! 😎'],
    negative: ['Désolé d\'entendre ça 😔', 'Courage! 💪'],
    general: ['Intéressant! 🤔', 'Dis-m\'en plus! 👀'],
    thanks: ['De rien! 😊', 'Avec plaisir! ✨'],
    bye: ['Au revoir! 👋', 'À bientôt! 🌙'],
  },
  ur: {
    greetings: ['السلام علیکم! 👋', 'ہیلو! 😊', 'کیسے ہو؟ 🌟'],
    questions: ['اچھا سوال ہے! 🤔', 'سوچنے دو... 💭'],
    positive: ['بہت خوب! 🔥', 'شاندار! 🌟', 'واہ! 😎'],
    negative: ['افسوس ہوا 😔', 'ہمت رکھو! 💪'],
    general: ['دلچسپ! 🤔', 'اور بتاؤ! 👀'],
    thanks: ['کوئی بات نہیں! 😊', 'خوشی ہوئی! ✨'],
    bye: ['خدا حافظ! 👋', 'پھر ملیں گے! 🌙'],
  },
};

// Fallback to English if language not in templates
function getResponses(lang) {
  return RESPONSES[lang] || RESPONSES['en'];
}

// ─── Intent Detection ─────────────────────────────────────────────────────────
function detectIntent(text) {
  const lower = text.toLowerCase();
  if (/\b(hi|hello|hey|hola|bonjour|salut|hallo|ciao|merhaba|namaste|salam|نمستے|مرحبا|你好|こんにちは|안녕)\b/.test(lower)) return 'greetings';
  if (/\?/.test(text) || /\b(what|why|how|when|where|who|which|can you|do you|are you)\b/.test(lower)) return 'questions';
  if (/\b(thanks|thank you|thx|ty|merci|gracias|danke|شكرا|धन्यवाद|شکریہ)\b/.test(lower)) return 'thanks';
  if (/\b(bye|goodbye|cya|see ya|later|au revoir|adios|tschüss|خداحافظ|अलविदا)\b/.test(lower)) return 'bye';
  if (/\b(great|awesome|amazing|love|nice|cool|good|wow|yay|🔥|❤️|😍|🥰)\b/.test(lower)) return 'positive';
  if (/\b(sad|bad|hate|terrible|awful|sucks|worst|😢|😭|💔|angry|mad)\b/.test(lower)) return 'negative';
  return 'general';
}

// ─── Giphy ────────────────────────────────────────────────────────────────────
async function getGif(query) {
  const apiKey = process.env.GIPHY_API_KEY;
  if (!apiKey || apiKey === 'your_giphy_api_key_here') return null;

  try {
    const res = await axios.get('https://api.giphy.com/v1/gifs/search', {
      params: { api_key: apiKey, q: query, limit: 10, rating: 'pg' },
      timeout: 3000,
    });
    const gifs = res.data?.data;
    if (!gifs?.length) return null;
    const gif = gifs[Math.floor(Math.random() * gifs.length)];
    return gif.images?.original?.url || null;
  } catch {
    return null;
  }
}

// ─── Emoji reactions based on message content ─────────────────────────────────
const REACTION_MAP = [
  { pattern: /\b(love|❤️|heart|amor)\b/i, emojis: ['❤️', '🥰', '💕'] },
  { pattern: /\b(fire|hot|🔥|lit)\b/i, emojis: ['🔥', '💯'] },
  { pattern: /\b(lol|lmao|haha|funny|😂)\b/i, emojis: ['😂', '💀', '🤣'] },
  { pattern: /\b(wow|amazing|incredible|insane)\b/i, emojis: ['😮', '🤯', '🔥'] },
  { pattern: /\b(sad|cry|😢|😭)\b/i, emojis: ['😢', '💙', '🫂'] },
  { pattern: /\b(gg|good game|win|won|victory)\b/i, emojis: ['🏆', '🎉', '👑'] },
  { pattern: /\b(music|song|play|vibe)\b/i, emojis: ['🎵', '🎶', '🎧'] },
  { pattern: /\b(food|eat|hungry|pizza|burger)\b/i, emojis: ['🍕', '😋', '🤤'] },
  { pattern: /\b(sleep|tired|night|bed)\b/i, emojis: ['😴', '🌙', '💤'] },
  { pattern: /\b(yes|yep|yup|agree|true|facts)\b/i, emojis: ['✅', '💯', '👍'] },
  { pattern: /\b(no|nope|nah|disagree|false)\b/i, emojis: ['❌', '🙅', '👎'] },
  { pattern: /\b(hello|hi|hey|hola)\b/i, emojis: ['👋', '😊', '🌟'] },
];

function getReactionEmoji(text) {
  for (const { pattern, emojis } of REACTION_MAP) {
    if (pattern.test(text)) {
      return emojis[Math.floor(Math.random() * emojis.length)];
    }
  }
  // Random fun emoji fallback
  const fallback = ['✨', '💫', '🌟', '👀', '🤙', '💙', '🎯', '🫡'];
  return fallback[Math.floor(Math.random() * fallback.length)];
}

// ─── GIF search terms per intent ─────────────────────────────────────────────
const GIF_INTENTS = {
  greetings: ['hello wave', 'hi greeting', 'hey there'],
  positive: ['awesome reaction', 'celebration', 'excited happy'],
  negative: ['sad hug', 'comfort', 'its okay'],
  thanks: ['thank you', 'grateful', 'appreciate'],
  bye: ['goodbye wave', 'see you later', 'bye bye'],
  questions: ['thinking', 'hmm curious', 'pondering'],
  general: ['reaction', 'interesting', 'cool'],
};

// ─── Main chat response builder ───────────────────────────────────────────────
async function buildChatResponse(message) {
  const lang = detectLanguage(message.content);
  const intent = detectIntent(message.content);
  const responses = getResponses(lang);
  const pool = responses[intent] || responses['general'];
  const text = pool[Math.floor(Math.random() * pool.length)];

  // 30% chance to include a GIF
  let gifUrl = null;
  if (Math.random() < 0.3) {
    const gifTerms = GIF_INTENTS[intent] || GIF_INTENTS['general'];
    const term = gifTerms[Math.floor(Math.random() * gifTerms.length)];
    gifUrl = await getGif(term);
  }

  const reactionEmoji = getReactionEmoji(message.content);

  return { text, gifUrl, reactionEmoji, lang, intent };
}

module.exports = { detectLanguage, detectIntent, buildChatResponse, getReactionEmoji, getGif };
