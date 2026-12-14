// Deterministic safety layer around the language model. It runs before and after every AI call.
const CRISIS_PATTERNS = [
  /suicid/i,
  /\bkill(ing)?\s+(myself|my\s*self|someone|them)\b/i,
  /\b(end(ing)?|tak(e|ing))\s+my\s+(own\s+)?life\b/i,
  /\bend\s+it\s+all\b/i,
  /\b(want|wish|going)\s+(to\s+)?(die|be dead|disappear forever)\b/i,
  /\bwanna\s+die\b/i,
  /\b(self[\s-]?harm|hurt(ing)?\s+(myself|someone)|cut(ting)?\s+myself)\b/i,
  /\b(no reason to live|better off dead|not worth living|can'?t go on)\b/i,
  /\b(khud\s?kushi|aatma\s?hatya|atmahatya|mar\s+(jaana|jana|jau|jaun)|marna\s+chaht|jeene\s+ka\s+mann?\s+nahi)/i,
  /(आत्महत्या|खुदकुशी|मरना चाहत|मर जाना)/,
];

const FORBIDDEN_OUTPUT = [
  /\byou\s+(have|are suffering from|suffer from|may have|might have|likely have|seem to have|are showing signs of)\s+(a\s+|an\s+)?(clinical\s+)?(depress|anxiety disorder|ptsd|post[- ]traumatic|bipolar|insomnia disorder|burnout syndrome|disorder)/i,
  /(?<!not a |not |non-|no )\bdiagnos(is|ed|e)\b/i,
  /\b(antidepressant|benzodiazepine|sertraline|fluoxetine|alprazolam|diazepam|clonazepam|zolpidem|melatonin|sleeping pills?|\d+\s?mg)\b/i,
  /\b(promotion|disciplinary|security clearance|fitness[- ]for[- ]duty|unfit for duty)\b/i,
];

const hasCrisisSignal = (text) => !!text && CRISIS_PATTERNS.some((p) => p.test(text));
const isForbidden = (text) => FORBIDDEN_OUTPUT.some((p) => p.test(text));

// Strip obvious identifiers from free text before it leaves the server (NFR-19).
function redact(text = '') {
  return String(text)
    .replace(/[\w.+-]+@[\w-]+\.[\w.-]+/g, '[email]')
    .replace(/\+?\d[\d\s-]{7,}\d/g, '[number]');
}

module.exports = { hasCrisisSignal, isForbidden, redact };
