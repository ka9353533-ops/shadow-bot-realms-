// Comprehensive abusive/profanity word list (English + common variants)
// These are checked against message content (case-insensitive, partial match)
const BAD_WORDS = [
  // English profanity
  'fuck','fuk','f u c k','f*ck','fvck','fucc','fck',
  'shit','sh1t','sh!t','sht','$hit',
  'bitch','b1tch','b!tch','biatch','bytch',
  'ass','a$$','a55','@ss',
  'asshole','a$$hole','a55hole',
  'bastard','b@stard',
  'damn','d@mn',
  'cunt','c*nt','kunt',
  'dick','d1ck','d!ck','dik',
  'cock','c0ck','c*ck',
  'pussy','puss1','p*ssy',
  'whore','wh0re','wh*re','h0e','hoe',
  'slut','sl*t','sl0t',
  'nigga','n1gga','n!gga','nigg','n*gga',
  'nigger','n1gger','n!gger','n*gger',
  'faggot','f@ggot','fag','f@g',
  'retard','ret@rd','ret4rd',
  'idiot','idi0t',
  'moron','mor0n',
  'stupid','stup1d',
  'dumbass','dumb@ss',
  'motherfucker','motherf*cker','mf','m*therf*cker',
  'wtf','stfu',
  'kys','kill yourself',
  'rape','r@pe',
  'pedo','pedophile',
  'nazi','n@zi',
  'terrorist',
  'suicide',
  'selfharm','self harm','self-harm',
  // Hindi/Urdu abusive words (romanized)
  'madarchod','mc','maderchod',
  'behenchod','bc','bhnchd',
  'chutiya','chutia','choot',
  'gaandu','gandu','g@ndu',
  'harami','h@rami',
  'randi','r@ndi',
  'saala','sala','s@la',
  'bhosdike','bhosdi',
  'lund','l*nd',
  'lavde','lawde',
  'teri maa','teri ma',
  'teri behen','teri behan',
  'kutte','kuttey',
  'kamina','k@mina',
  'haramzada','haramzade',
  'bakwaas','bakwas',
  'ullu','ulllu',
  // Common bypass attempts
  'f.u.c.k','s.h.i.t','b.i.t.c.h',
];

// Build regex patterns for detection
const BAD_WORD_PATTERNS = BAD_WORDS.map(w =>
  new RegExp(w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i')
);

/**
 * Check if a message contains bad words
 * Returns the matched word or null
 */
function containsBadWord(text) {
  const clean = text.toLowerCase().replace(/\s+/g, ' ');
  for (let i = 0; i < BAD_WORD_PATTERNS.length; i++) {
    if (BAD_WORD_PATTERNS[i].test(clean)) return BAD_WORDS[i];
  }
  return null;
}

/**
 * Check against custom guild word list
 */
function containsCustomBadWord(text, customWords = []) {
  const clean = text.toLowerCase();
  for (const word of customWords) {
    if (clean.includes(word.toLowerCase())) return word;
  }
  return null;
}

module.exports = { BAD_WORDS, containsBadWord, containsCustomBadWord };
