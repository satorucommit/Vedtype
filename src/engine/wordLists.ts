import { getTopWeakKeys, loadKeyStats } from './keyTelemetry';

/**
 * Curated offline word pools, classic VedTyper prose sentences, quotes,
 * programming language vocabularies, and adaptive weak-key drill generator.
 */

export type WordListId =
  | 'english'
  | 'adaptive'
  | 'vedtyper-easy'
  | 'vedtyper-medium'
  | 'vedtyper-hard'
  | 'javascript'
  | 'python';

export type QuoteLength = 'all' | 'short' | 'medium' | 'long';

export interface QuoteItem {
  text: string;
  author: string;
  length: 'short' | 'medium' | 'long';
}

export const WORD_LIST_META: { id: WordListId; label: string; badge: string }[] = [
  { id: 'english', label: 'English 200', badge: 'en' },
  { id: 'adaptive', label: 'Adaptive Weak Keys', badge: 'coach' },
  { id: 'vedtyper-easy', label: 'VedTyper Prose (Easy)', badge: 'prose' },
  { id: 'vedtyper-medium', label: 'VedTyper Prose (Med)', badge: 'prose' },
  { id: 'vedtyper-hard', label: 'VedTyper Prose (Hard)', badge: 'prose' },
  { id: 'javascript', label: 'JavaScript / TS', badge: 'js' },
  { id: 'python', label: 'Python', badge: 'py' },
];

const ENGLISH_200 = [
  'the', 'be', 'of', 'and', 'a', 'to', 'in', 'he', 'have', 'it',
  'that', 'for', 'they', 'with', 'as', 'not', 'on', 'she', 'at', 'by',
  'this', 'we', 'you', 'do', 'but', 'from', 'or', 'which', 'one', 'would',
  'all', 'will', 'there', 'say', 'who', 'make', 'when', 'can', 'more', 'if',
  'no', 'man', 'out', 'other', 'so', 'what', 'time', 'up', 'go', 'about',
  'than', 'into', 'could', 'state', 'only', 'new', 'year', 'some', 'take', 'come',
  'these', 'know', 'see', 'use', 'get', 'like', 'then', 'first', 'any', 'work',
  'now', 'may', 'such', 'give', 'over', 'think', 'most', 'even', 'find', 'day',
  'also', 'after', 'way', 'many', 'must', 'look', 'before', 'great', 'back', 'through',
  'long', 'where', 'much', 'should', 'well', 'people', 'down', 'own', 'just', 'because',
  'good', 'each', 'those', 'feel', 'seem', 'how', 'high', 'too', 'place', 'little',
  'world', 'very', 'still', 'nation', 'hand', 'old', 'life', 'tell', 'write', 'become',
  'here', 'show', 'house', 'both', 'between', 'need', 'mean', 'call', 'develop', 'under',
  'last', 'right', 'move', 'thing', 'general', 'school', 'never', 'same', 'another', 'begin',
  'while', 'number', 'part', 'turn', 'real', 'leave', 'might', 'want', 'point', 'form',
  'off', 'child', 'few', 'small', 'since', 'against', 'ask', 'late', 'home', 'interest',
  'large', 'person', 'end', 'open', 'public', 'follow', 'during', 'present', 'without', 'again',
  'hold', 'govern', 'around', 'possible', 'head', 'consider', 'word', 'program', 'problem', 'however',
  'lead', 'system', 'set', 'order', 'eye', 'plan', 'run', 'keep', 'face', 'fact',
  'group', 'play', 'stand', 'increase', 'early', 'course', 'change', 'help', 'line', 'build',
];

// Preserved from original VedTyper src/lib/paragraphs.ts
const VEDTYPER_EASY_SENTENCES = [
  'A gentle breeze whispered through the tall grass fields.',
  'The old clock tower chimed in the distant quiet town.',
  'Sunlight dappled through the leaves of ancient oak trees.',
  'A small boat drifted slowly across the calm blue lake.',
  'Stars began to appear in the darkening evening sky.',
  'Footprints faded on the soft and sandy ocean shore.',
  'The mountain peak was covered in a fresh layer of snow.',
  'Birds sang their cheerful songs from high tree branches.',
  'A hidden path wound its way deep into the forest.',
  'The river flowed steadily towards the vast open sea.',
  'Clouds drifted lazily, painting shapes against the blue.',
  'A curious squirrel scampered up a sturdy maple tree trunk.',
  'The old lighthouse stood guard over the rocky coastline.',
  'Wildflowers bloomed in a riot of color in the meadow.',
  'Mist hung low over the valley in the early morning light.',
];

const VEDTYPER_MEDIUM_SENTENCES = [
  'Ephemeral patterns shifted in the digital undercurrent.',
  'The cartographer meticulously charted constellations yet unknown.',
  'Silent monoliths hummed with an energy both ancient and arcane.',
  'Through crystalline structures, light refracted into a thousand hues.',
  'Whispers of forgotten algorithms echoed in the data streams.',
  'Celestial gardens bloomed with flora spun from cosmic dust.',
  'Explorers navigated nebulous pathways to shimmering new realities.',
  'The chrono-architect adjusted gears of a vast temporal mechanism.',
  'Resonant frequencies vibrated across the quantum foam of existence.',
  'Guardians of the threshold observed the flow of interdimensional traffic.',
  'A symphony of starlight played out in the silent cosmic theatre.',
  'Geodesic domes pulsed with the rhythm of synthesized thought.',
  'The alchemist sought to transmute base data into pure insight.',
  'Forgotten dialects were deciphered from the stellar background noise.',
  'Invisible currents guided the solar sails of interstellar vessels.',
];

const VEDTYPER_HARD_SENTENCES = [
  'Juxtaposing labyrinthine quantum entanglements, the observer pondered non-locality.',
  'Existential quandaries manifested as intricate chronospatial paradoxes.',
  'Phenomenological transfigurations illuminated the esoteric underpinnings of reality.',
  'The syzygy of celestial mechanics orchestrated profound gravitational resonances.',
  'Epistemological constructs dissolved under the scrutiny of hyperdimensional logic.',
  'Ontological inertia resisted the transmutation of fundamental particle states.',
  'Sophisticated cybernetic consciousness navigated the noosphere complex strata.',
  'Ethereal algorithms sculpted nascent universes from primordial information fields.',
  'Philosophical treatises on emergent complexity were encoded in fractal geometries.',
  'Neocybernetic organisms assimilated vast datasets through neuro-photonic interfaces.',
  'Metaphysical inquiries into the quintessence of being echoed through simulated multiverses.',
  'Ubiquitous quantum fluctuations subtly perturbed the deterministic flow of causality.',
  'Xeno-linguistic analysis revealed syntactical structures beyond human comprehension.',
  'Cosmological inflation models were refined by observing trans-dimensional echoes.',
  'The intricate ballet of subatomic particles hinted at a deeper, unified field theory.',
];

const JAVASCRIPT_TOKENS = [
  'const', 'let', 'function', 'return', 'async', 'await', 'export', 'import',
  'interface', 'type', 'promise', 'resolve', 'reject', 'array', 'filter', 'reduce',
  'map', 'forEach', 'console', 'window', 'document', 'useState', 'useEffect', 'useMemo',
  'useCallback', 'record', 'partial', 'readonly', 'typeof', 'keyof', 'extends', 'switch',
  'default', 'break', 'continue', 'throw', 'catch', 'finally', 'class', 'constructor',
  'fetch', 'json', 'stringify', 'parse', 'number', 'string', 'boolean', 'undefined',
  'null', 'true', 'false', 'setTimeout', 'requestAnimationFrame', 'event', 'target', 'value',
];

const PYTHON_TOKENS = [
  'def', 'return', 'class', 'import', 'from', 'async', 'await', 'yield',
  'lambda', 'with', 'as', 'pass', 'break', 'continue', 'raise', 'except',
  'finally', 'enumerate', 'zip', 'range', 'len', 'dict', 'list', 'tuple',
  'set', 'sorted', 'reversed', 'isinstance', 'dataclass', 'typing', 'optional', 'union',
  'self', 'init', 'super', 'property', 'staticmethod', 'classmethod', 'True', 'False',
  'None', 'print', 'input', 'open', 'json', 'pathlib', 'asyncio', 'pytest',
];

export const QUOTES: QuoteItem[] = [
  {
    text: 'Simplicity is the soul of efficiency.',
    author: 'Austin Freeman',
    length: 'short',
  },
  {
    text: 'Code is like humor. When you have to explain it, it is bad.',
    author: 'Cory House',
    length: 'short',
  },
  {
    text: 'Talk is cheap. Show me the code.',
    author: 'Linus Torvalds',
    length: 'short',
  },
  {
    text: 'Precision beats power, and timing beats speed.',
    author: 'Conor McGregor',
    length: 'short',
  },
  {
    text: 'First, solve the problem. Then, write the code. Clean architecture turns hard changes into routine edits.',
    author: 'John Johnson',
    length: 'medium',
  },
  {
    text: 'Any fool can write code that a computer can understand. Good programmers write code that humans can understand.',
    author: 'Martin Fowler',
    length: 'medium',
  },
  {
    text: 'Programs must be written for people to read, and only incidentally for machines to execute.',
    author: 'Harold Abelson',
    length: 'medium',
  },
  {
    text: 'Perfection is achieved, not when there is nothing more to add, but when there is nothing left to take away.',
    author: 'Antoine de Saint-Exupery',
    length: 'medium',
  },
  {
    text: 'We are what we repeatedly do. Excellence, then, is not an act, but a habit. Small deliberate practice sessions compound far faster than sporadic sprints.',
    author: 'Will Durant',
    length: 'long',
  },
  {
    text: 'The most important property of a program is whether it accomplishes the intention of its user. Speed comes naturally once accuracy and rhythm become muscle memory.',
    author: 'C.A.R. Hoare',
    length: 'long',
  },
  {
    text: 'It is not enough for code to work. Craftsmanship requires clarity, restraint, and respect for the person who will read and maintain what you leave behind.',
    author: 'Robert C. Martin',
    length: 'long',
  },
];

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function applyModifiers(
  words: string[],
  options: { punctuation: boolean; numbers: boolean }
): string[] {
  const punctMarks = [',', '.', ';', '!', '?'];
  return words.map((word, idx) => {
    let next = word;

    // Occasionally replace or inject a realistic number token
    if (options.numbers && idx > 0 && Math.random() < 0.14) {
      const n = Math.floor(Math.random() * 990) + 10;
      next = String(n);
    }

    if (options.punctuation) {
      // Capitalize start of sentence or occasional proper word
      if (idx === 0 || (idx > 0 && Math.random() < 0.16)) {
        next = next.charAt(0).toUpperCase() + next.slice(1);
      }
      if (Math.random() < 0.2) {
        if (Math.random() < 0.25) {
          next = `"${next}"`;
        } else {
          next = `${next}${pickRandom(punctMarks)}`;
        }
      }
    }

    return next;
  });
}

function generateProseWords(pool: string[], count: number, punctuation: boolean): string[] {
  const collected: string[] = [];
  let lastIdx = -1;
  while (collected.length < count) {
    let idx = Math.floor(Math.random() * pool.length);
    if (pool.length > 1 && idx === lastIdx) {
      idx = (idx + 1) % pool.length;
    }
    lastIdx = idx;
    const raw = punctuation
      ? pool[idx]
      : pool[idx].toLowerCase().replace(/[^a-z0-9\s]/g, '');
    collected.push(...raw.split(/\s+/).filter(Boolean));
  }
  return collected.slice(0, count);
}

const ADAPTIVE_EXTRA_WORDS = [
  'quick', 'quartz', 'puzzle', 'juxtapose', 'oxygen', 'rhythm', 'zephyr', 'vortex',
  'galaxy', 'knapsack', 'blizzard', 'complex', 'wizard', 'keyboard', 'velocity',
  'quantum', 'whisper', 'fragment', 'bracket', 'syntax', 'explore', 'bright',
  'crystal', 'dynamic', 'eclipse', 'flourish', 'gravity', 'horizon', 'ignite',
  'journey', 'kingdom', 'lantern', 'meadow', 'network', 'obscure', 'phantom',
  'quality', 'reflect', 'spectra', 'triumph', 'unify', 'venture', 'wrestle',
  'yield', 'zenith', 'achieve', 'balance', 'cascade', 'deliver', 'embrace',
  'focus', 'glimpse', 'harmony', 'inspire', 'justice', 'kinetics', 'library',
  'momentum', 'navigate', 'optimize', 'precision', 'resolve', 'structure',
  'texture', 'upgrade', 'vibrant', 'wander', 'excavate', 'foundry', 'meadows',
  'swiftly', 'exact', 'object', 'project', 'subject', 'context', 'quiver',
  'squeeze', 'maximize', 'minimize', 'analyze', 'compact', 'display', 'execute',
  'format', 'gather', 'hybrid', 'index', 'jumble', 'kernel', 'layout', 'matrix',
  'notice', 'output', 'packet', 'query', 'random', 'signal', 'toggle', 'update',
  'verify', 'widget', 'xerox', 'yellow', 'zigzag', 'anchor', 'beacon', 'cipher',
];

function generateAdaptiveWeakWords(count: number): string[] {
  const weakKeys = getTopWeakKeys(loadKeyStats(), 5, 2).map((w) => w.key);
  const targets = weakKeys.length > 0 ? weakKeys : ['q', 'z', 'x', 'p', 'k'];
  const vocabulary = Array.from(new Set([...ENGLISH_200, ...ADAPTIVE_EXTRA_WORDS]));

  // Score words by how many weak keys they exercise
  const scored = vocabulary
    .map((word) => {
      let score = 0;
      for (const ch of word) {
        const idx = targets.indexOf(ch);
        if (idx !== -1) {
          score += targets.length - idx;
        }
      }
      return { word, score };
    })
    .sort((a, b) => b.score - a.score);

  const highFocusPool = scored.filter((s) => s.score > 0).slice(0, 65).map((s) => s.word);
  const pool = highFocusPool.length >= 10 ? highFocusPool : vocabulary;

  const result: string[] = [];
  let prev = '';
  for (let i = 0; i < count; i++) {
    // Mix 80% targeted weak-key words with 20% neutral words for natural cadence
    const source = i % 5 === 4 ? ENGLISH_200 : pool;
    let w = pickRandom(source);
    if (w === prev && source.length > 1) {
      w = pickRandom(source);
    }
    prev = w;
    result.push(w);
  }
  return result;
}

/**
 * Generates an array of target words for the active test configuration.
 */
export function generateWordStream(params: {
  wordList: WordListId;
  count: number;
  punctuation: boolean;
  numbers: boolean;
}): string[] {
  const { wordList, count, punctuation, numbers } = params;

  if (wordList === 'adaptive') {
    return applyModifiers(generateAdaptiveWeakWords(count), { punctuation, numbers });
  }

  if (wordList === 'vedtyper-easy') {
    const base = generateProseWords(VEDTYPER_EASY_SENTENCES, count, punctuation);
    return numbers ? applyModifiers(base, { punctuation: false, numbers: true }) : base;
  }
  if (wordList === 'vedtyper-medium') {
    const base = generateProseWords(VEDTYPER_MEDIUM_SENTENCES, count, punctuation);
    return numbers ? applyModifiers(base, { punctuation: false, numbers: true }) : base;
  }
  if (wordList === 'vedtyper-hard') {
    const base = generateProseWords(VEDTYPER_HARD_SENTENCES, count, punctuation);
    return numbers ? applyModifiers(base, { punctuation: false, numbers: true }) : base;
  }

  const pool =
    wordList === 'javascript'
      ? JAVASCRIPT_TOKENS
      : wordList === 'python'
        ? PYTHON_TOKENS
        : ENGLISH_200;

  const rawWords: string[] = [];
  let prev = '';
  for (let i = 0; i < count; i++) {
    let w = pickRandom(pool);
    if (w === prev && pool.length > 1) {
      w = pickRandom(pool);
    }
    prev = w;
    rawWords.push(w);
  }

  return applyModifiers(rawWords, { punctuation, numbers });
}

export function pickQuote(length: QuoteLength, excludeText?: string): QuoteItem {
  const filtered =
    length === 'all' ? QUOTES : QUOTES.filter((q) => q.length === length);
  const pool = filtered.length > 0 ? filtered : QUOTES;
  if (pool.length > 1 && excludeText) {
    const others = pool.filter((q) => q.text !== excludeText);
    if (others.length > 0) return pickRandom(others);
  }
  return pickRandom(pool);
}
