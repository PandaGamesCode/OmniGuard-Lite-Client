// OmniGuard Lite Client - Content Script v6.1
// Content filter levels: Light (domains only), Moderate (3+ keywords), Extreme (1 keyword)
// Countdowns are now fully managed by background.js using timestamps + tab tracking

(function() {
  'use strict';

  // ===== NEVER BLOCK THESE DOMAINS =====
  const NEVER_BLOCK_DOMAINS = ['omniguard-lite-client.space-z.ai'];

  let contentChecked = false;

  // Get current domain
  function getDomain() {
    return window.location.hostname.replace(/^www\./, '');
  }

  // ===== USAGE REPORTING FOR TIME LIMITS =====
  // Background.js now handles session tracking via tab presence,
  // but content script still sends periodic usage reports as a backup
  // and for accuracy when tab tracking alone isn't sufficient.
  const REPORT_INTERVAL = 30000;

  function startReporting() {
    setInterval(() => {
      // Report that this tab is still active with this domain
      // Background uses tab presence for the primary tracking,
      // but this helps accumulate time more accurately
      try {
        chrome.runtime.sendMessage({
          type: 'reportUsage',
          domain: getDomain(),
          seconds: REPORT_INTERVAL / 1000
        });
      } catch (e) {
        // Extension context invalidated, stop reporting
      }
    }, REPORT_INTERVAL);
  }

  // ===== CONTENT SAFETY CHECK - 3 STRICTNESS LEVELS =====
  // Light: Only blocks known adult WEBSITES (domains from ADULT_DOMAINS in background.js).
  //         Does NOT scan page content for NSFW keywords.
  // Moderate: Blocks adult domains + requires 3+ distinct NSFW keyword matches.
  // Extreme: Blocks adult domains + blocks if even 1 NSFW keyword is found.

  // MODERATE level keywords (used for page content scanning)
  const MODERATE_KEYWORDS = [
    // Direct adult terms
    'nsfw', 'xxx', 'porn', 'adult content', 'explicit content',
    'nude', 'naked', 'erotic', 'obscene', 'sexual content',
    'sex acts', 'hardcore', 'fetish', 'onlyfans',
    'hentai', 'rule34', 'gonewild', 'nsfl',
    // Major site names
    'pornhub', 'xvideos', 'xhamster', 'xnxx', 'redtube',
    'youporn', 'tube8', 'spankbang', 'beeg', 'brazzers',
    'chaturbate', 'stripchat', 'livejasmin', 'camsoda', 'myfreecams',
    'bongacams', 'cam4', 'motherless', 'efukt', 'imagefap',
    // Common porn terms
    'porno', 'porngif', 'pornvid', 'pornpic', 'pornstar', 'pornclip',
    'sexvideo', 'sexpic', 'sexchat', 'sexcam', 'sex tape',
    'adult video', 'adult site', 'adult chat', 'adult cam',
    'nudes', 'naked girls', 'naked pics',
    'xxx videos', 'xxx movies', 'xxx pics',
    // Hentai/anime adult
    'nhentai', 'hanime', 'hentaigasm', 'hentaistream',
    'camwhore', 'camgirl', 'camshow', 'live strip',
    'only fans', 'only-fans', 'of model', 'fansly',
    // Fetish obvious
    'bdsm', 'bondage', 'fetish', 'kink',
    // Age restricted
    'age restricted', 'age-restricted',
    // Leetspeak / euphemisms
    'corn', 'pron', 'pr0n', 'p0rn', 'poen', 'porb', 'poorn',
    'seggs', 's3x', 'segs', 'sxx', 'sxe', 's3xx',
    'smex', 'smexy', 'smash', 'smesh', 'rawdog',
    'fap', 'fapping', 'fapvid', 'fappening',
    'coom', 'coomer', 'goon', 'gooning', 'edging',
    // Anime/weeb euphemisms
    'lewd', 'waifu', 'ecchi', 'ahegao', 'thot', 'baddie',
    'oppai', 'loli', 'shota', 'pettanko', 'bakunyuu',
    'yandere', 'succubus', 'incubus',
    // Body parts euphemisms
    'b00bs', 'knockers', 'melons', 'funbags', 'jugs', 'honkers',
    't1ts', 'bazoongas', 'hooters', 'ta-tas',
    'booty', 'badonkadonk', 'dump truck', 'cake',
    // Body descriptors
    'cleavage', 'sideboob', 'underboob', 'busty', 'stacked',
    'thicc', 'curvy', 'voluptuous', 'well-endowed',
    // Cam/OF euphemisms
    'camgirl', 'cam girl', 'cam model', 'camshow',
    'ofmodel', 'of model', 'only fans', 'only-fans', 'fansly',
    'premium snapchat', 'premium snap', 'mysnap',
    // Age-related
    'adult entertainment', 'adult video', 'adult site',
    'x-rated', 'xx-rated', 'xxx-rated', 'r18', 'r-18', '18+',
    'age restricted', 'age-restricted', 'mature content',
    'nsfw content', 'explicit material',
    // Action euphemisms
    'bang', 'smash', 'pound', 'tap that', 'hit it',
    'smash or pass', 'smash pass', 'would smash',
    // Site shorthand / abbreviations
    'ph', 'xh', 'xv', 'cb', 'sc',
    // General suggestive
    'seductive', 'provocative', 'titillating', 'steamy',
    'intimate encounter', 'intimate video', 'private video',
    'uncensored', 'uncut', 'unfiltered',
    // Revenge / leaked
    'leaked', 'exposed', 'revenge', 'stolen',
    'fappening', 'celeb leak', 'nude leak'
  ];

  // Context trigger words
  const CONTEXT_TRIGGER_WORDS = [
    'gay', 'lesbian', 'bi', 'queer',
    'hot', 'sexy', 'horny', 'slut', 'whore', 'skank',
    'dick', 'cock', 'pussy', 'vagina', 'penis', 'clit',
    'ass', 'butt', 'booty', 'badonk',
    'boob', 'tit', 'breast', 'nipple',
    'cum', 'jizz', 'spooge', 'semen',
    'anal', 'oral', 'blowjob', 'handjob', 'titjob', 'footjob',
    'deepthroat', 'gagging', 'throating',
    'bang', 'bangbros', 'milf', 'dilf', 'gilf', 'cougar',
    'bbw', 'ssbbw', 'thicc',
    'tranny', 'shemale', 'futa', 'futanari',
    'yaoi', 'yuri', 'incest', 'taboo',
    'rape', 'forced', 'noncon', 'dubcon',
    'bondage', 'bdsm', 'kink', 'fetish',
    'dominatrix', 'domme', 'submissive',
    'pegging', 'cuckold', 'cuck', 'hotwife',
    'thick', 'curvy', 'busty', 'stacked',
    'fap', 'coom', 'goon', 'edge', 'edging',
    'nut', 'bust', 'creampie', 'bukkake', 'facial',
    'squirt', 'orgasm', 'moan', 'climax',
    'masturbat', 'ejaculat',
    'escort', 'hookup', 'swinger', 'prostitute',
    'voyeur', 'exhibition', 'creepshot', 'upskirt',
    'thot', 'baddie', 'down bad', 'thirsty',
    'freaky', 'kinky', 'naughty', 'dirty', 'filthy',
    'spicy', 'steamy', 'wild',
    'smash', 'raw', 'breeding',
    'bbc', 'bwc'
  ];

  const CONTEXT_COMBINATION_WORDS = [
    'corn', 'video', 'vid', 'pics', 'photos', 'gallery', 'tube',
    'hub', 'stream', 'watch', 'free', 'download', 'clip',
    'compilation', 'collection', 'best', 'top', 'rated',
    'amateur', 'professional', 'hd', '4k', 'full',
    'gif', 'gifset', 'mp4', 'webm', 'img', 'pic',
    'site', 'link', 'website', 'url', 'page',
    'uncensored', 'uncut', 'real', 'leaked', 'exposed',
    'pov', 'asmr', 'audio', 'roleplay', 'role play',
    'onlyfans', 'of', 'cam', 'live', 'webcam', 'premium',
    'private', 'exclusive', 'behind the scenes', 'bts',
    'try', 'doing', 'getting', 'having', 'taking',
    'show', 'showing', 'reveal', 'revealing', 'tease', 'teasing',
    'mom', 'step', 'sister', 'daughter', 'aunt', 'teacher',
    'massage', 'yoga', 'workout', 'stretching', 'shower',
    'try on', 'tryon', 'haul', 'fitting', 'changing'
  ];

  // EXTREME level keywords (any single match blocks)
  const EXTREME_KEYWORDS = [
    ...MODERATE_KEYWORDS,
    ...CONTEXT_TRIGGER_WORDS,
    // NSFW markers
    'nsfw_', 'not safe for work', 'not safe',
    'strip', 'undress', 'naked', 'bare', 'barely legal',
    // Explicit actions
    'seduce', 'arouse', 'orgasm', 'moan', 'squirt',
    'intimate', 'private show', 'live show', 'sex show',
    'masturbat', 'ejaculat', 'climax', 'fingering',
    'penetration', 'intercourse', 'riding', 'doggy', 'missionary', 'cowgirl',
    'reverse cowgirl', 'doggystyle', 'doggy style',
    'deepthroat', 'throating', 'gagging', 'facefuck',
    'creampie', 'breeding', 'bareback', 'raw sex',
    'bukkake', 'gangbang', 'orgy', 'threesome', 'foursome',
    'dp', 'double penetration', 'airtight',
    'titfuck', 'titjob', 'boob job', 'motorboat',
    // Hookup / sex work
    'escort', 'hookup', 'one night', 'booty call', 'one night stand',
    'swinger', 'cuckold', 'voyeur', 'exhibition',
    'prostitute', 'brothel', 'red light', 'sex worker',
    'call girl', 'sugar baby', 'sugar daddy',
    // Profanity + sexual
    'fuck', 'fucking', 'fucked', 'fucker', 'motherfucker',
    'shit', 'damn', 'bastard', 'cunt', 'twat', 'bitch',
    // Body parts explicit
    'penis', 'vagina', 'genital', 'clitoris', 'clit',
    'scrotum', 'testicle', 'anus', 'rectum',
    'pubic', 'pubes', 'puberty',
    // Fetish / kink expanded
    'dominatrix', 'femdom', 'maledom', 'dom', 'sub', 'domme',
    'pegging', 'cfnm', 'cmnf', 'cuck', 'sissy',
    'spanking', 'whipping', 'choking', 'breathplay', 'breath play',
    'facesitting', 'smothering', 'trampling',
    'foot fetish', 'foot worship', 'footjob', 'toes',
    'latex', 'leather', 'rubber', 'pvc', 'spandex',
    'wrestling', 'catfight', 'oil wrestling',
    'roleplay', 'ageplay', 'taboo roleplay',
    'pet play', 'pony play', 'puppy play',
    'wax play', 'needle play', 'knife play',
    'chastity', 'denial', 'tease and denial',
    'ballbusting', 'cbt', 'torture',
    // Voyeur / hidden
    'creepshot', 'upskirt', 'downblouse', 'hidden cam',
    'spy cam', 'voyeur', 'exhibitionist', 'flasher',
    // Porn categories
    'amateur', 'homemade', 'revenge porn', 'leaked video',
    'casting couch', 'audition', 'casting',
    'massage', 'happy ending', 'nuru', 'tantric',
    'compilation', 'best of', 'megamix',
    'pov', 'point of view', 'first person',
    'joi', 'cei', 'sbi', 'sph', 'cbt',
    'asmr', 'asmr roleplay', 'asmr moaning',
    // Additional extreme slang
    'r34', 'rule 34', 'rule34',
    'furry yiff', 'yiff', 'fursona',
    'shemale', 'tranny', 'ladyboy', 'tgirl',
    'gilf', 'granny', 'mature',
    'incest', 'taboo', 'family', 'step',
    'sleeping', 'drugged', 'passed out', 'unconscious',
    'blood', 'gore', 'scat', 'watersports', 'golden shower',
    'beastiality', 'zoophilia', 'animal',
    'snuff', 'necro',
    // More euphemisms
    'smash', 'raw', 'nut', 'bust a nut', 'busted',
    'thirst trap', 'down bad', 'down terribly',
    'body count', 'bodycount',
    'smash or pass', 'would you', 'rate me',
    'send nudes', 'send pics', 'dick pic', 'dickpic',
    'nude pic', 'nudepic', 'nudes',
    'only fans', 'onlyfans', 'fansly', 'manyvids',
    'cam', 'webcam', 'camshow', 'liveshow',
    // Positions / acts
    '69', 'sixty nine', 'sixtynine',
    'rimming', 'rimjob', 'analingus', 'cunnilingus',
    'cowgirl', 'reverse', 'spooning', 'lotus',
    'stand and carry', 'butterfly', 'prone bone',
    'quickie', 'car sex', 'public sex', 'outdoor',
    // Audio / ASMR sexual
    'moaning', 'groaning', 'gasping', 'panting',
    'wet sounds', 'slapping sounds',
    // Extreme abbreviations
    'bbw', 'ssbbw', 'bbc', 'bwc', 'pawg', 'thicc',
    'milf', 'dilf', 'gilf', 'cougar', 'teen'
  ];

  const EXTREME_URL_KEYWORDS = [
    'nsfw', 'xxx', 'porn', 'nude', 'naked', 'sex', 'adult',
    'gonewild', 'rule34', 'hentai', 'onlyfans', 'nsfl',
    'xnxx', 'xvideos', 'xhamster', 'redtube', 'tube8',
    'spankbang', 'chaturbate', 'stripchat', 'livejasmin',
    'pornhub', 'brazzers', 'beeg', 'youporn', 'motherless',
    'camsoda', 'myfreecams', 'bongacams', 'cam4', 'imagefap',
    'porno', 'porngif', 'pornvid', 'sexvideo', 'sexcam',
    'nhentai', 'hanime', 'hentaigasm', 'bdsm', 'bondage',
    'fetish', 'kink', 'r18', '18+', 'camgirl', 'camwhore',
    'corn', 'pron', 'pr0n', 'seggs', 'lewd', 'ecchi',
    'waifu', 'thot', 'camgirl', 'ofmodel', 'only-fans', 'fansly',
    'fap', 'coom', 'goon', 'baddie', 'oppai',
    'ahegao', 'loli', 'busty', 'thicc',
    'bangbros', 'realitykings', 'naughtyamerica', 'mofos',
    'bang', 'smash', 'pound', 'nut',
    'leaked', 'exposed', 'fappening',
    'uncensored', 'uncut', 'x-rated', 'xx-rated',
    'gay', 'hot', 'sexy', 'horny', 'slut', 'milf',
    'dick', 'cock', 'pussy', 'ass', 'butt', 'boob',
    'cum', 'anal', 'bbw', 'tranny', 'shemale',
    'fuck', 'strip', 'escort', 'hookup', 'swinger', 'voyeur',
    'bondage', 'bdsm', 'fetish', 'furry', 'yiff',
    'blowjob', 'handjob', 'deepthroat', 'creampie', 'bukkake',
    'gangbang', 'orgy', 'threesome', 'foursome',
    'masturbat', 'ejaculat', 'orgasm', 'squirt',
    'cuckold', 'femdom', 'dominatrix', 'pegging',
    'facesitting', 'footjob', 'spanking',
    'incest', 'taboo', 'step', 'family',
    'futanari', 'futa', 'ladyboy', 'tgirl',
    'gilf', 'granny', 'mature', 'pawg',
    'joi', 'sph', 'cei', 'cbt',
    'asmr', 'pov',
    'raw', 'bareback', 'breeding',
    'r34', 'rule34', 'rule 34',
    'celeb', 'fappening', 'nude leak',
    'upskirt', 'creepshot', 'hidden cam',
    'casting', 'audition', 'massage',
    '69', 'rimming', 'rimjob',
    'quickie', 'public', 'outdoor',
    'oil', 'wrestling', 'catfight',
    'chastity', 'sissy', 'cuck'
  ];

  function checkContentSafety() {
    if (contentChecked) return;

    // Never block critical domains — skip all content checks
    const currentDomain = getDomain();
    if (NEVER_BLOCK_DOMAINS.some(d => currentDomain === d || currentDomain.endsWith('.' + d))) {
      contentChecked = true;
      return;
    }

    try {
      chrome.storage.local.get(['contentFilter', 'contentFilterLevel', 'contentFilterWhitelist'], (data) => {
        if (!data.contentFilter) { contentChecked = true; return; }

        // Check whitelist — if this domain is whitelisted, skip the content filter entirely
        const domain = getDomain();
        const whitelist = data.contentFilterWhitelist || [];
        const isWhitelisted = whitelist.some(w => domain === w || domain.endsWith('.' + w));
        if (isWhitelisted) { contentChecked = true; return; }

        let shouldBlock = false;
        const level = data.contentFilterLevel || 'moderate';

        // ===== SEARCH QUERY DETECTION =====
        // If we're on a search engine, check the search query for adult terms
        const searchEngines = ['google.', 'bing.com', 'duckduckgo.com', 'search.brave.com', 'yahoo.com', 'ecosia.org', 'yandex.com', 'yandex.ru'];
        const isSearchEngine = searchEngines.some(se => domain.includes(se));

        if (isSearchEngine) {
          try {
            const u = new URL(window.location.href);
            const query = (u.searchParams.get('q') || u.searchParams.get('p') || u.searchParams.get('text') || '').toLowerCase();
            if (query) {
              const queryTerms = query.split(/[\s+\-_]+/).filter(t => t.length > 0);

              if (level === 'light') {
                // Light: only block direct porn site names in searches
                const lightSearchKeywords = [
                  'pornhub', 'xvideos', 'xhamster', 'xnxx', 'redtube', 'youporn',
                  'tube8', 'spankbang', 'chaturbate', 'stripchat', 'onlyfans',
                  'nhentai', 'rule34', 'hentaihaven', 'livejasmin', 'camsoda',
                  'myfreecams', 'bongacams', 'cam4', 'motherless', 'imagefap'
                ];
                for (const keyword of lightSearchKeywords) {
                  if (query.includes(keyword)) { shouldBlock = true; break; }
                }
              } else if (level === 'moderate') {
                // Moderate: require 2+ keyword matches from the moderate list
                const moderateSearchKeywords = [
                  'porn', 'xxx', 'nsfw', 'nude', 'naked', 'hentai', 'sex',
                  'xvideos', 'xhamster', 'pornhub', 'xnxx', 'redtube', 'onlyfans',
                  'chaturbate', 'stripchat', 'rule34', 'gonewild', 'nsfl',
                  'youporn', 'tube8', 'spankbang', 'beeg', 'brazzers',
                  'livejasmin', 'camsoda', 'myfreecams', 'bongacams', 'cam4',
                  'motherless', 'efukt', 'imagefap', 'fuq', 'thumbzilla',
                  'corn', 'pron', 'pr0n', 'seggs', 'lewd', 'ecchi',
                  'waifu', 'r18', 'thot', 'camgirl', 'ofmodel',
                  'fap', 'coom', 'goon', 'baddie', 'oppai',
                  'ahegao', 'loli', 'busty', 'thicc',
                  'bangbros', 'realitykings', 'naughtyamerica',
                  'bang', 'smash', 'leaked', 'exposed', 'fappening',
                  'uncensored', 'uncut', 'x-rated', 'xx-rated'
                ];
                let matchCount = 0;
                for (const keyword of moderateSearchKeywords) {
                  if (keyword.includes(' ')) {
                    if (query.includes(keyword)) matchCount++;
                  } else {
                    if (queryTerms.includes(keyword) || (query.includes(keyword) && keyword.length >= 4)) matchCount++;
                  }
                  if (matchCount >= 2) { shouldBlock = true; break; }
                }
                // Also check context combo: adult trigger + media word
                if (!shouldBlock) {
                  const triggers = ['hot', 'sexy', 'horny', 'thick', 'thicc', 'ass', 'butt', 'booty',
                    'boob', 'tit', 'milf', 'cum', 'anal', 'bang', 'fuck', 'strip', 'nude',
                    'naked', 'lewd', 'slut', 'dick', 'cock', 'pussy', 'fap', 'coom', 'goon', 'thot',
                    'busty', 'curvy', 'stacked', 'naughty', 'freaky', 'kinky', 'spicy'];
                  const media = ['video', 'vid', 'pics', 'photos', 'tube', 'hub', 'stream', 'watch',
                    'free', 'clip', 'gallery', 'download', 'hd', '4k', 'full', 'gif',
                    'site', 'link', 'website', 'best', 'top', 'rated', 'leaked', 'exposed',
                    'onlyfans', 'of', 'cam', 'live', 'webcam', 'pov', 'asmr'];
                  const hasTrigger = triggers.some(t => queryTerms.includes(t) || query.includes(t));
                  const hasMedia = media.some(m => queryTerms.includes(m) || query.includes(m));
                  if (hasTrigger && hasMedia) shouldBlock = true;
                }
              } else {
                // Extreme: any single match blocks
                const extremeSearchKeywords = [
                  'porn', 'xxx', 'nsfw', 'nude', 'naked', 'hentai', 'sex',
                  'xvideos', 'xhamster', 'pornhub', 'xnxx', 'redtube', 'onlyfans',
                  'chaturbate', 'stripchat', 'rule34', 'gonewild', 'nsfl',
                  'youporn', 'tube8', 'spankbang', 'beeg', 'brazzers',
                  'livejasmin', 'camsoda', 'myfreecams', 'bongacams', 'cam4',
                  'motherless', 'efukt', 'imagefap', 'fuq', 'thumbzilla',
                  'corn', 'pron', 'pr0n', 'p0rn', 'poen', 'porb',
                  'seggs', 's3x', 'segs', 'sxx', 'sxe',
                  'lewd', 'waifu', 'ecchi', 'ahegao', 'thot', 'camgirl',
                  'fap', 'coom', 'goon', 'edging', 'baddie',
                  'oppai', 'loli', 'shota',
                  'r18', 'r-18', '18+', 'x-rated', 'xx-rated', 'xxx-rated',
                  'boob', 'tit', 'milf', 'dilf', 'bbw', 'ass', 'butt',
                  'dick', 'cock', 'pussy', 'cum', 'anal', 'bang', 'fuck',
                  'strip', 'naked', 'escort', 'hookup', 'swinger', 'voyeur',
                  'kink', 'bondage', 'bdsm', 'fetish',
                  'bangbros', 'realitykings', 'naughtyamerica',
                  'nhentai', 'hanime', 'hentaigasm', 'hentaistream',
                  'futanari', 'futa', 'yaoi', 'yuri',
                  'smash', 'rawdog', 'raw', 'bareback', 'creampie',
                  'blowjob', 'handjob', 'deepthroat', 'bukkake',
                  'thicc', 'busty', 'stacked', 'curvy',
                  'horny', 'slut', 'whore', 'freaky', 'kinky',
                  'orgasm', 'squirt', 'masturbat'
                ];
                for (const keyword of extremeSearchKeywords) {
                  if (keyword.includes(' ')) {
                    if (query.includes(keyword)) { shouldBlock = true; break; }
                  } else {
                    if (queryTerms.includes(keyword) || (query.includes(keyword) && keyword.length >= 4)) { shouldBlock = true; break; }
                  }
                }
              }
            }
          } catch(e) {}

          if (shouldBlock) {
            contentChecked = true;
            try {
              chrome.runtime.sendMessage({
                type: 'contentFilterHit',
                domain: domain,
                url: window.location.href,
                reason: 'contentFilter'
              });
            } catch(e) {}
            return;
          }
        }

        // ===== PAGE CONTENT SCANNING =====
        // Light level: NO page content scanning, only domain-based blocking (handled by background.js)
        if (level === 'light') {
          // Light level relies entirely on background.js ADULT_DOMAINS check.
          // No keyword scanning of page content at all.
          contentChecked = true;
          return;
        }

        // Moderate and Extreme: scan page content
        const fullUrl = window.location.href.toLowerCase();
        const urlPath = window.location.pathname.toLowerCase();
        const title = (document.title || '').toLowerCase();

        const metaDesc = (document.querySelector('meta[name="description"]')?.getAttribute('content') || '').toLowerCase();
        const ogTitle = (document.querySelector('meta[property="og:title"]')?.getAttribute('content') || '').toLowerCase();
        const ogDesc = (document.querySelector('meta[property="og:description"]')?.getAttribute('content') || '').toLowerCase();
        const metaKeywords = (document.querySelector('meta[name="keywords"]')?.getAttribute('content') || '').toLowerCase();

        const metaText = [title, metaDesc, ogTitle, ogDesc, metaKeywords].join(' ');

        let bodyText = '';
        try {
          const body = document.body;
          if (body) {
            bodyText = (body.innerText || body.textContent || '').substring(0, 10000).toLowerCase();
          }
        } catch(e) {}

        const allText = metaText + ' ' + bodyText;

        let htmlSnippet = '';
        try {
          htmlSnippet = document.documentElement.innerHTML.substring(0, 10000).toLowerCase();
        } catch(e) {}

        if (level === 'moderate') {
          // Moderate: require 3+ distinct NSFW keyword matches before blocking
          const matchedSignals = new Set();

          // Check all text for distinct keyword matches
          for (const kw of MODERATE_KEYWORDS) {
            if (kw.includes(' ')) {
              if (allText.includes(kw) || fullUrl.includes(kw)) {
                matchedSignals.add(kw);
              }
            } else {
              if (allText.includes(kw) || fullUrl.includes(kw)) {
                matchedSignals.add(kw);
              }
            }
            if (matchedSignals.size >= 3) break;
          }

          // Also check HTML snippet for structural NSFW markers
          if (matchedSignals.size < 3) {
            const htmlNsfwMarkers = ['nsfw', 'not safe for work', 'adult content', 'explicit content', 'age-restricted',
                             '"is_nsfw":true', '"nsfw":true', '"over18":true', 'data-nsfw="true"',
                             'r-18', 'r18', '18+', 'mature content',
                             '"adult":true', '"is_adult":true', '"explicit":true',
                             'data-content-rating="adult"', 'data-content-type="nsfw"',
                             'meta[name="rating"] content="adult"', 'meta[name="rating"] content="restricted"',
                             'rel="tag">nsfw<', 'class="nsfw"', 'class="adult-content"',
                             'data-sensitive="true"', '"sensitive":true',
                             '"content_rating":"adult"', '"rating":"adult"',
                             '"tag":"nsfw"', '"tag":"porn"', '"tag":"hentai"',
                             '"category":"adult"', '"category":"nsfw"',
                             'data-tag="nsfw"', 'data-tag="porn"', 'data-tag="adult"',
                             '"is_nsfw":1', '"nsfw":1', '"adult":1',
                             '"adult_content":true', '"explicit_content":true'];
            for (const marker of htmlNsfwMarkers) {
              if (htmlSnippet.includes(marker)) {
                matchedSignals.add('__html_nsfw_marker__');
                break;
              }
            }
          }

          // Check URL for obvious patterns
          if (matchedSignals.size < 3) {
            const urlPatterns = ['gay-corn', 'gay_corn', 'gaycorn', 'hot-corn', 'hot_corn', 'hotcorn',
                                'seggs', 'pr0n', 'p0rn', 's3x', 'x-rated', 'xx-rated', 'xxx-rated',
                                'corn-hub', 'cornhub', 'corn_hub',
                                'fap-', 'fap_', 'goon', 'coom', 'edging',
                                'nsfw-', 'nsfw_', 'lewd-', 'lewd_',
                                'hentai-', 'hentai_', 'ecchi-', 'ecchi_',
                                'cam-girl', 'camgirl', 'cam_show',
                                'of-leak', 'ofleak', 'onlyfans-leak',
                                'bangbros', 'realitykings', 'naughtyamerica',
                                'r34', 'rule34', 'rule-34',
                                'smash-or-pass', 'smashorpass',
                                'thot-', 'thot_', 'baddie-',
                                'bbc', 'bwc', 'bbw', 'pawg', 'milf',
                                'blowjob', 'handjob', 'deepthroat',
                                'bondage', 'bdsm', 'fetish', 'kink',
                                'cuckold', 'cuck', 'hotwife',
                                'creampie', 'bareback', 'breeding'];
            for (const pattern of urlPatterns) {
              if (fullUrl.includes(pattern) || title.includes(pattern)) {
                matchedSignals.add('__url_pattern__');
                break;
              }
            }
          }

          // Context combo check for moderate
          if (matchedSignals.size < 3) {
            for (const trigger of CONTEXT_TRIGGER_WORDS) {
              if (allText.includes(trigger) || fullUrl.includes(trigger)) {
                for (const combo of CONTEXT_COMBINATION_WORDS) {
                  if (allText.includes(combo) || fullUrl.includes(combo)) {
                    matchedSignals.add('__context_combo__');
                    break;
                  }
                }
                if (matchedSignals.size >= 3) break;
              }
            }
          }

          // Reddit NSFW detection counts as a strong signal
          if (domain.includes('reddit.com') && matchedSignals.size < 3) {
            const nsfwStamp = document.querySelector('.nsfw-stamp');
            const nsfwBadge = document.querySelector('[data-nsfw="true"]');
            const flairItems = document.querySelectorAll('[flairclass], .linkflairlabel');
            let redditNsfw = false;
            for (const el of flairItems) {
              if (el.textContent.toLowerCase().includes('nsfw')) {
                redditNsfw = true;
                break;
              }
            }
            if (nsfwStamp || nsfwBadge) redditNsfw = true;
            if (urlPath.includes('/r/') && urlPath.match(/\/r\/[^/]*nsfw/i)) redditNsfw = true;
            if (htmlSnippet.includes('"is_nsfw":true') || htmlSnippet.includes('"nsfw":true') ||
                htmlSnippet.includes('"over18":true') || htmlSnippet.includes('data-nsfw="true"')) {
              redditNsfw = true;
            }
            if (redditNsfw) matchedSignals.add('__reddit_nsfw__');
          }

          if (matchedSignals.size >= 3) shouldBlock = true;
        }

        else if (level === 'extreme') {
          // Extreme: block if even 1 NSFW keyword is found
          const urlHit = EXTREME_URL_KEYWORDS.some(kw => fullUrl.includes(kw));
          const textHit = EXTREME_KEYWORDS.some(kw => allText.includes(kw));
          const htmlHit = EXTREME_KEYWORDS.some(kw => htmlSnippet.includes(kw));

          let contextHit = false;
          if (!urlHit && !textHit && !htmlHit) {
            for (const trigger of CONTEXT_TRIGGER_WORDS) {
              if (allText.includes(trigger)) {
                for (const combo of CONTEXT_COMBINATION_WORDS) {
                  if (allText.includes(combo)) {
                    contextHit = true;
                    break;
                  }
                }
                if (contextHit) break;
              }
            }
          }

          if (!urlHit && !textHit && !htmlHit && !contextHit) {
            const suspiciousPatterns = [
              /c[o0]rn.*(gay|hot|sexy|horny|thick|ass|butt|thicc|busty|milf|bbw|lewd|nude|naked)/i,
              /(gay|hot|sexy|horny|thick|ass|butt|thicc|busty|milf|bbw|lewd|nude|naked).*(c[o0]rn|vid|pic|tube|hub)/i,
              /s[e3]gg?s.*(vid|pic|hot|free|tube|hub|video|watch)/i,
              /pr[o0]n.*(free|watch|tube|hub|video|hd|4k|download)/i,
              /l[e3]wd.*(art|pic|girl|boy|video|game|anime|manga)/i,
              /\b18\+?\b.*(content|video|site|game|chat|onlyfans|cam)/i,
              /mature.*(content|video|chat|game|site|woman|milf|pov)/i,
              /(boob|tit|ass|butt|pussy|dick|cock).*(pic|vid|shot|photo|video|show|flash|slip)/i,
              /(flash|slip|show|reveal|expose).*(boob|tit|ass|butt|pussy|dick|cock|nipple)/i,
              /(bdsm|bondage|fetish|kink|domme|dom|sub|slave|master|mistress).*(video|pic|cam|chat|tube|site)/i,
              /(cam|webcam|live).*(girl|show|strip|nude|naked|sexy|hot|private)/i,
              /(onlyfans|only fans|of model|fansly|premium).*(leak|free|nude|content|pic|video)/i,
              /(hidden|spy|secret|creep|voyeur).*(cam|video|pic|shot|photo)/i,
              /asmr.*(moan|orgasm|sexy|hot|nude|dirty|roleplay|girlfriend|boyfriend)/i,
              /(thirst|down bad|smash|pass).*(trap|pic|vid|content|video|photo)/i,
              /(nutaku|f95|lewd|hentai).*(game|mod|patch|download)/i,
              /(massage|nuru|tantric).*(happy ending|hand|body|oil|sensual|erotic)/i,
              /roleplay.*(dirty|sexy|adult|nsfw|kinky|taboo|ageplay)/i,
              /(celeb|celebrity|fappening|leak).*(nude|naked|sex tape|icloud|photo)/i,
              /(step|family|sister|brother|mom|daughter|aunt|cousin).*(taboo|fantasy|roleplay|sex|fuck|bang)/i,
              /(joi|cei|sph|sbi|cbt|pov).*(dirty|talk|instruction|humiliation|worship|tease)/i
            ];
            for (const pattern of suspiciousPatterns) {
              if (pattern.test(allText) || pattern.test(fullUrl)) {
                contextHit = true;
                break;
              }
            }
          }

          let redditNsfw = false;
          if (domain.includes('reddit.com')) {
            const nsfwStamp = document.querySelector('.nsfw-stamp');
            const nsfwBadge = document.querySelector('[data-nsfw="true"]');
            const flairItems = document.querySelectorAll('[flairclass], .linkflairlabel');
            for (const el of flairItems) {
              if (el.textContent.toLowerCase().includes('nsfw')) {
                redditNsfw = true;
                break;
              }
            }
            if (nsfwStamp || nsfwBadge) redditNsfw = true;
            if (urlPath.includes('/r/') && urlPath.match(/\/r\/[^/]*nsfw/i)) redditNsfw = true;
            if (htmlSnippet.includes('"is_nsfw":true') || htmlSnippet.includes('"nsfw":true') ||
                htmlSnippet.includes('"over18":true') || htmlSnippet.includes('data-nsfw="true"')) {
              redditNsfw = true;
            }
          }

          if (urlHit || textHit || htmlHit || contextHit || redditNsfw) shouldBlock = true;
        }

        if (shouldBlock) {
          contentChecked = true;
          try {
            chrome.runtime.sendMessage({
              type: 'contentFilterHit',
              domain: domain,
              url: window.location.href,
              reason: 'contentFilter'
            });
          } catch(e) {}
        }
      });
    } catch(e) {}
  }

  // Run content safety check when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      setTimeout(checkContentSafety, 1000);
      setTimeout(checkContentSafety, 3000);
      setTimeout(checkContentSafety, 6000);
    });
  } else {
    setTimeout(checkContentSafety, 1000);
    setTimeout(checkContentSafety, 3000);
    setTimeout(checkContentSafety, 6000);
  }

  // ===== MESSAGE HANDLERS =====
  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    switch (message.type) {
      case 'showWarning':
        showWarningOverlay(message.message);
        sendResponse({ success: true });
        break;
      case 'blockPage':
        sendResponse({ success: true });
        break;
      case 'recheckContent':
        contentChecked = false;
        checkContentSafety();
        sendResponse({ success: true });
        break;
      default:
        sendResponse({ error: 'Unknown message type' });
    }
  });

  // Show a warning overlay
  function showWarningOverlay(message) {
    const overlay = document.createElement('div');
    overlay.id = 'omniguard-warning-overlay';
    overlay.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: rgba(0,0,0,0.7);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 2147483647;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    `;

    const card = document.createElement('div');
    card.style.cssText = `
      background: #111827;
      border: 1px solid #10b981;
      border-radius: 16px;
      padding: 32px;
      max-width: 400px;
      text-align: center;
      color: #e2e8f0;
      box-shadow: 0 25px 50px rgba(0,0,0,0.5);
    `;

    card.innerHTML = `
      <div style="font-size: 48px; margin-bottom: 16px;">🛡️</div>
      <h2 style="font-size: 20px; font-weight: 700; color: #10b981; margin-bottom: 8px;">OmniGuard Warning</h2>
      <p style="font-size: 14px; color: #9ca3af; margin-bottom: 20px;">${message}</p>
      <button id="omniguard-dismiss-warning" style="
        background: #10b981;
        color: white;
        border: none;
        padding: 10px 24px;
        border-radius: 8px;
        font-size: 14px;
        font-weight: 600;
        cursor: pointer;
      ">Understood</button>
    `;

    overlay.appendChild(card);
    document.documentElement.appendChild(overlay);

    document.getElementById('omniguard-dismiss-warning').addEventListener('click', () => {
      overlay.remove();
    });
  }

  // Start usage reporting
  startReporting();

  // ===== REMOTE DIAGNOSTICS BRIDGE =====
  // Allows the companion website to detect the extension and relay diagnostic requests.
  // Content scripts share the DOM with the page, so we set a data attribute on <html>.
  // This avoids CSP violations (inline <script> injection is blocked by many sites)
  // and works across all security policies since DOM attributes are always shared.
  function injectRuntimeFlag() {
    try {
      document.documentElement.setAttribute('data-omniguard', 'installed');
    } catch(e) {}
  }
  // Try immediately (works since run_at is document_start, <html> already exists)
  injectRuntimeFlag();
  // Also try after DOMContentLoaded as a safety net
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', injectRuntimeFlag);
  }

  window.addEventListener('message', (event) => {
    if (event.source !== window) return;
    if (event.data && event.data.type === 'OMNIGUARD_DIAG_REQUEST') {
      const requestId = event.data.requestId || null;

      try {
        // Set up a timeout — if background doesn't respond in 4s, reply with null
        let replied = false;
        const timeout = setTimeout(() => {
          if (replied) return;
          replied = true;
          window.postMessage({
            type: 'OMNIGUARD_DIAG_RESPONSE',
            action: event.data.action,
            response: null,
            error: 'Timeout',
            requestId
          }, '*');
        }, 4000);

        chrome.runtime.sendMessage({
          type: 'diagnosticsRequest',
          action: event.data.action,
          data: event.data.data || {}
        }, (response) => {
          if (replied) return;
          replied = true;
          clearTimeout(timeout);
          window.postMessage({
            type: 'OMNIGUARD_DIAG_RESPONSE',
            action: event.data.action,
            response: response || null,
            requestId
          }, '*');
        });
      } catch(e) {
        window.postMessage({
          type: 'OMNIGUARD_DIAG_RESPONSE',
          action: event.data.action,
          response: null,
          error: 'Extension context invalidated',
          requestId
        }, '*');
      }
    }
  });
})();
