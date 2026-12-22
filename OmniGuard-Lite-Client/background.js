// OmniGuard Lite Client - Background Service Worker v5.4
// Architecture: Timestamp-based time tracking
// COUNTDOWNS: Always count down from creation (set-and-forget timers)
// TIME LIMITS: Only count when tab is open (actual usage tracking)

// ===== NEVER BLOCK THESE DOMAINS =====
const NEVER_BLOCK_DOMAINS = ['omniguard-lite-client.space-z.ai'];

// ===== KEEP SERVICE WORKER ALIVE =====
chrome.alarms.create('keepAlive', { periodInMinutes: 0.45 });
chrome.alarms.create('scheduleCheck', { periodInMinutes: 1 });
chrome.alarms.create('countdownTick', { periodInMinutes: 0.45 }); // ~every 27s
chrome.alarms.create('notificationCheck', { periodInMinutes: 0.5 });
chrome.alarms.create('usageTracking', { periodInMinutes: 0.5 });
chrome.alarms.create('updateCheck', { periodInMinutes: 1440 }); // Check for updates every 24 hours

// ===== FOLDER/GROUP DEFINITIONS =====
const FOLDER_SITES = {
  '@social': ['facebook.com', 'twitter.com', 'x.com', 'instagram.com', 'tiktok.com', 'snapchat.com', 'reddit.com', 'linkedin.com', 'pinterest.com', 'tumblr.com'],
  '@gaming': ['twitch.tv', 'steam.com', 'epicgames.com', 'roblox.com', 'poki.com', 'crazygames.com', 'miniclip.com', 'kongregate.com'],
  '@streaming': ['netflix.com', 'hulu.com', 'disneyplus.com', 'hbomax.com', 'amazon.com', 'youtube.tv', 'appletv.com'],
  '@shopping': ['amazon.com', 'ebay.com', 'wish.com', 'aliexpress.com', 'target.com', 'walmart.com', 'etsy.com', 'shein.com'],
  '@gambling': ['poker.com', 'bet365.com', 'draftkings.com', 'fanduel.com', 'betmgm.com', '888.com'],
  '@news': ['cnn.com', 'foxnews.com', 'buzzfeed.com', 'huffpost.com', 'dailymail.co.uk'],
  '@messaging': ['web.whatsapp.com', 'web.telegram.org', 'discord.com', 'messenger.com', 'slack.com'],
  '@video': ['youtube.com', 'vimeo.com', 'dailymotion.com', 'twitch.tv'],
  '@music': ['spotify.com', 'soundcloud.com', 'music.apple.com', 'pandora.com'],
  '@education': ['khanacademy.org', 'coursera.org', 'edx.org', 'duolingo.com', 'quizlet.com']
};

// ===== CATEGORY LISTS =====
const CATEGORY_LISTS = {
  socialMedia: ['facebook.com', 'twitter.com', 'x.com', 'instagram.com', 'tiktok.com', 'snapchat.com', 'reddit.com', 'linkedin.com', 'pinterest.com', 'tumblr.com'],
  gaming: ['twitch.tv', 'steam.com', 'epicgames.com', 'roblox.com', 'poki.com', 'crazygames.com', 'miniclip.com', 'kongregate.com'],
  streaming: ['netflix.com', 'hulu.com', 'disneyplus.com', 'hbomax.com', 'amazon.com', 'youtube.tv', 'appletv.com'],
  shopping: ['amazon.com', 'ebay.com', 'wish.com', 'aliexpress.com', 'target.com', 'walmart.com', 'etsy.com', 'shein.com'],
  gambling: ['poker.com', 'bet365.com', 'draftkings.com', 'fanduel.com', 'betmgm.com', '888.com'],
  messaging: ['web.whatsapp.com', 'web.telegram.org', 'discord.com', 'messenger.com', 'slack.com'],
  video: ['youtube.com', 'vimeo.com', 'dailymotion.com', 'twitch.tv'],
  music: ['spotify.com', 'soundcloud.com', 'music.apple.com', 'pandora.com'],
  news: ['cnn.com', 'foxnews.com', 'buzzfeed.com', 'huffpost.com', 'dailymail.co.uk']
};

// ===== MOTIVATIONAL QUOTES =====
const MOTIVATIONAL_QUOTES = [
  "Stay focused! Your future self will thank you.",
  "This is your time to shine. Keep going!",
  "Distractions are the enemy of progress.",
  "One step at a time, you've got this!",
  "Homework first, fun later. You know the drill.",
  "Great things come from staying focused.",
  "You're stronger than your distractions.",
  "Every minute counts. Make them all matter.",
  "Believe in yourself and stay on track!",
  "Success is the sum of small efforts repeated daily."
];

// ===== ADULT DOMAINS LIST =====
const ADULT_DOMAINS = [
  // === Top-tier tube sites ===
  'pornhub.com', 'xvideos.com', 'xnxx.com', 'xhamster.com', 'redtube.com',
  'youporn.com', 'tube8.com', 'spankbang.com', 'beeg.com', 'brazzers.com',
  'eporner.com', 'porntrex.com', 'hqporner.com', 'daftsex.com',

  // === Major adult studios & networks ===
  'playboy.com', 'hustler.com', 'bangbros.com', 'realitykings.com',
  'naughtyamerica.com', 'mofos.com', 'babes.com', 'digitalplayground.com',
  'wicked.com', 'vivid.com', 'evilangel.com', 'julesjordan.com',
  'private.com', 'dorcel.com', 'kink.com', 'blacked.com', 'tushy.com',
  'vixen.com', 'deeper.com', 'tushyraw.com', 'blackedraw.com',
  'letsdoeit.com', 'badoinkvr.com', 'wankzvr.com', 'vrporn.com',
  'virtualrealporn.com', 'sexlikereal.com',

  // === Cam / live sites ===
  'chaturbate.com', 'stripchat.com', 'livejasmin.com', 'camsoda.com',
  'myfreecams.com', 'bongacams.com', 'cam4.com', 'camster.com',
  'imlive.com', 'streamate.com', 'camwhores.tv', 'camvault.xyz',
  'manyvids.com', 'onlyfans.com', 'is.mygirl.xyz', 'fansly.com',
  'justfor.fans', 'cambro.tv', 'rec-tube.com', 'recurbate.com',
  'chaturbate.global', 'strip-chat.org', 'camarchive.tv',

  // === Dating / hookup adult ===
  'adultfriendfinder.com', 'xmatch.com', 'fling.com', 'fuckbook.com',
  'snapsext.com', 'ashleydating.com', 'nostringsattached.com',
  'getiton.com', 'friendfinder-x.com', 'adultspace.com',
  'sexsearch.com', 'hornymatches.com', 'instanthookups.com',

  // === Tube aggregators & proxies ===
  'fuq.com', 'thumbzilla.com', 'alohatube.com', 'tnaflix.com', 'drtuber.com',
  'txxx.com', 'hdzog.com', 'upornia.com', 'vjav.com', 'javhd.com',
  'sexvid.xxx', 'sex.com', 'hq-sex.com', 'coolporn.com',
  'fapvid.com', 'xtube.com', 'porntrex.com', 'vporn.com',
  'porn.com', 'pornhd.com', 'hd-porn.com', 'fullporn.com',
  'freeporn.com', 'maturetube.com', 'keezmovies.com', 'mofosex.com',
  'sunporno.com', 'pornoxo.com', 'yourlust.com', 'pornrabbit.com',
  'overthumbs.com', 'imagepost.com', 'gonzo-movies.com',
  'shufuni.com', 'fantasti.cc', 'hqporn.com', 'lushstories.com',

  // === Asian / JAV ===
  'javhd.com', 'javcdn.co', 'javfree.me', 'javhdporn.net',
  'javhihi.com', 'javhdfree.com', 'javguru.com', 'javmoe.com',
  'javmost.com', 'javstream.com', 'javyn.com', 'javmix.tv',
  'missav.com', 'missav123.com', 'thisav.com', 'supjav.com',
  'javhd1080.com', 'javhd.top', 'javhd.net', 'sexjav.me',
  'javbus.com', 'javlibrary.com', 'javmodel.com',
  'r18.com', 'dmm.co.jp', 'dmm.com', 'fanza.com',
  'caribbeancom.com', '1pondo.tv', 'pacopacomama.com',
  '10musume.com', 'h4610.com', 'h_mega.com',

  // === Hentai / anime / cartoon ===
  'hentaihaven.com', 'hentaihaven.org', 'hanime.tv', 'hentaigasm.com',
  'hentaistream.com', 'hentaigallery.net', 'nhentai.net', 'nhentai.to',
  'nhentai.xxx', 'pururin.io', 'pururin.me', 'tsumino.com',
  'hentai2read.com', 'hentairead.com', 'simply-hentai.com',
  'hentaifox.com', 'hentaidude.com', 'hentaicloud.com',
  'hentaila.com', 'hentai.tv', 'hentaipros.com',
  'ahegao.xxx', 'rule34.xxx', 'rule34.paheal.net', 'rule34hentai.com',
  'gelbooru.com', 'danbooru.donmai.us', 'konachan.com', 'yande.re',
  'e-hentai.org', 'exhentai.org', 'ehwiki.org', 'hentairella.com',
  'fakku.net', 'projecthentai.com', 'hentaidirect.com',
  'animeidhentai.com', 'hentaifreak.org', 'hentaiyes.com',

  // === Image / gallery / GIF ===
  'imagefap.com', 'imgur.com/r/nsfw', 'sex.com', 'picsofcelebs.com',
  'nakedgirls.com', 'naked.com', 'pichunter.com', 'crocotube.com',
  'alrincon.com', 'morazzia.com', 'morningstarclub.com',
  'nsfwalbum.com', 'sexyandfunny.com', 'stufferdb.com',

  // === Reddit-style / community ===
  'motherless.com', 'efukt.com', 'heavy-r.com', 'bestgore.com',
  '4chan.org', '8chan.se', '8kun.top', 'archive.4plebs.org',
  'desuarchive.org', 'warosu.org', 'archived.moe',
  'sexlinks.xxx', 'nsfw247.to', 'leakedbb.com',

  // === Review / directory / aggregate ===
  'theporndude.com', 'mrporngeek.com', 'bestporntop.com',
  'pornlist.net', 'porndude2.com', 'myporndir.com', 'topporntubes.com',
  'sexting101.com', 'porndoe.com', 'porncount.com',

  // === Amateur / GF / revenge ===
  'watchmygf.me', 'gfpornvideos.com', 'exgirlfriendmarket.com',
  'revengeporn.com', 'mysexpics.com', 'amateurgalore.net',

  // === VPN/proxy / redirect adult ===
  'pornhubpremium.com', 'pornhublive.com', 'phncdn.com',
  'xvideos-cdn.com', 'xhamsterlive.com', 'xhamsterpremium.com',
  'xnxx-cdn.com', 'redtubepremium.com',

  // === Fetish / niche ===
  'clips4sale.com', 'manyvids.com', 'iwantclips.com',
  'fetlife.com', 'collarspace.com', 'bondagecafe.com',
  'spankingtube.com', 'spankwire.com', ' whippingtube.com',
  'smplace.com', 'dominationtube.com', 'femdomcc.net',
  'sissycaptions.com', 'sissyhypno.com', 'forcedfeminization.com',
  'scatrina.com', 'thisvid.com', 'erome.com', 'erome.to',
  'cuckoldsporn.com', 'interracialporn.com', 'gloryholes.com',
  'swingerporn.com', 'beastiality.com', 'zoofilia.com',

  // === Arab / Turkish / Middle-East ===
  'nltube.com', 'sextvx.com', 'turkishporn.com', 'arab-sex.com',
  'arabianchicks.com', 'arabporn.com', 'aflamporn.com',

  // === Latina / Brazilian ===
  'brasileirinhas.com', 'sexlog.com', 'pornocarioca.com',
  'xvideos-br.com', 'porno365.com', 'latinaporn.com',

  // === Gay / LGBTQ adult ===
  'gayporn.com', 'gaytube.com', 'manhub.com', 'pornhub.com/gay',
  'men.com', 'seancody.com', 'corbinfisher.com', 'belamionline.com',
  'cockyboys.com', 'randyblue.com', 'nextdoorstudios.com',
  'gaymaletube.com', 'gaybeeg.com', 'gayspot.com',
  'gayfuror.com', 'justusboys.com', 'outinpublic.com',
  'thegay.com', 'gay0day.com', 'gaypornohd.com',

  // === VR porn ===
  'vrporn.com', 'badoinkvr.com', 'wankzvr.com', 'virtualrealporn.com',
  'sexlikereal.com', 'vrsmash.com', 'povr.com', 'vrconk.com',
  'vrhush.com', 'czechvr.com', 'vrallure.com', 'vrbangers.com',

  // === Strip / softcore ===
  'softcore.com', 'nakednews.com', 'bikiniriot.com', 'actiongirls.com',
  'digitaldesire.com', 'girlsofdesire.org', 'domai.com', 'bodyinmind.com',
  'metart.com', 'metartx.com', 'sexart.com', 'vivthomas.com',
  'joymii.com', 'alsangels.com', 'ftvgirls.com', 'femjoy.com',
  'hegre.com', 'hegre-art.com', 'watch4beauty.com', 'rylskyart.com',
  'mplstudios.com', 'zishy.com', 'zemani.com', 'errotica-archives.com',
  'eternaldesire.com', 'loveherfeet.com', 'stunning18.com',
  'eurogirlsongirls.com', 'frivolousdressorder.com',

  // === Celebrity / leaked ===
  'celeb jihad.com', 'celebjihad.com', 'celebsnudeworld.com',
  'celebritynudephotos.com', 'fappeningsauce.com', 'thefappening.com',
  'fappeningblog.com', 'fappening.so', 'scandalpost.com',
  'ancensored.com', 'nudography.com', 'skinflix.net',

  // === Porn search engines ===
  'pornmd.com', 'porndex.com', 'pornfinder.com', 'findtubes.com',
  'pornsitestars.com', 'robosex.com', 'nudevista.com',
  'alphaporno.com', 'search.xxx', 'xxxbios.com',

  // === Stories / erotica ===
  'literotica.com', 'sexstories.com', 'asstr.org', 'storiesonline.net',
  'noveltrove.com', 'lushstories.com', 'solotouch.com',
  'christianguitar.org', 'remuz.co.za',

  // === Games / interactive ===
  'nutaku.net', 'fap-nation.com', 'lewdzone.com', 'f95zone.to',
  'f95zone.com', 'pornplaybb.com', 'porngames.com', 'sexgames.cc',
  'gamcore.com', 'hornygamer.com', 'meetandfuckgames.com',
  'lessonofpassion.com', 'sexgangsters.com', 'chathouse3d.com',
  '3dxchat.com', 'redlightcenter.com', 'yareel.com',

  // === Torrent / download ===
  'porntrex.com', 'porncore.net', 'empornium.is', 'empornium.sx',
  'pornolab.net', 'pornleech.is', 'pornleech.cc', 'sxyprn.com',
  'sxyprn.net', 'yespornplease.com', 'yespornplease.xxx',

  // === Social / sharing ===
  'sex.com', 'swarmapp.com', 'cumshoteditor.com',
  'nsfw_cdn.com', 'cdnporn.com', 'pornhost.com',
  'img.yt', 'postimg.cc', 'twimg.com',

  // === Additional well-known domains ===
  'xpee.com', 'peeperz.com', 'jerkoff.com', 'rubate.com',
  'perved.com', 'shesfreaky.com', 'worldstar.com',
  'pornflip.com', 'pornmz.com', 'pornzog.com', 'pornktube.com',
  'pornsos.com', 'porntop.com', 'porngo.com', 'porn300.com',
  'porn00.org', 'porn555.com', 'pornone.com', 'pornrizi.com',
  'porns.tv', 'pornez.net', 'pornbest.org', 'porndig.com',
  'pornditt.com', 'pornid.tv', 'pornrox.com', 'pornsexer.com',
  'porntrex.net', 'porntube.com', 'pornwatchers.com',
  'freeomovie.to', 'freeones.com', 'peachyforum.com',
  'definebabe.com', 'babepedia.com', 'boobpedia.com',
  'persiankitty.com', 'pichunter.com', 'greenguy.com',
  'richards-realm.com', 'thehun.net', 'worldsex.com',
  'al4a.com', 'cleotube.com', 'lustporntube.com',
  'madthumbs.com', 'lushstories.com', 'mydirtyhobby.com',
  'lefap.com', 'daftsex.com', 'xtheatre.net',
  'openload.co', 'streamxxx.tv', 'streamate.com',
  'cams.com', 'adultcams.com', 'webcamarchive.com',

  // === TLD variations of major sites ===
  'pornhub.org', 'pornhub.net', 'xvideos.org', 'xvideos.net',
  'xnxx.org', 'xhamster.org', 'xhamster.net', 'chaturbate.org',
  'stripchat.org', 'livejasmin.org', 'bongacams.org',
  'redtube.org', 'youporn.org', 'tube8.org',

  // === Other / misc ===
  'absoluporn.com', 'adrive.com', 'allporn.com', 'amaland.com',
  'babesource.com', 'bandicamp.com', 'bdsmlr.com', 'bellaporn.com',
  'blackporntube.com', 'cambro.tv', 'cliphunter.com', 'cumonprintedpics.com',
  'daftporn.com', 'danskporno.com', 'deviantclip.com', 'dirtyporn.tv',
  'ecg.xxx', 'empflix.com', 'fantasymassage.com', 'fapality.com',
  'faptitans.com', 'femdom-tube.com', 'fileporno.com', 'flashtranny.com',
  'freeazztube.com', 'freehardcore.com', 'fuckvideos.com', 'fuckvids.xxx',
  'gfvideos.com', 'girlsoutwest.com', 'glam0ur.com', 'goregrish.com',
  'hdporn.tv', 'hentai.pro', 'hentaigasm.com', 'hot-sex-tube.com',
  'hotpornshow.com', 'indianpornvideos.com', 'javwhores.com',
  'jizzonline.com', 'matureporn.tv', 'milffox.com', 'milfporn.tv',
  'newbporn.com', 'nudevista.com', 'nymphoclips.com', 'olderwomen.tv',
  'pandamovie.pw', 'pervcity.com', 'playpornfree.com', 'pornarmy.com',
  'pornburst.xxx', 'porncake.com', 'porncentro.com', 'porndoe.com',
  'pornflow.com', 'pornhd.com', 'pornhubselect.com', 'pornium.net',
  'pornmaki.com', 'pornmob.org', 'pornmz.com', 'pornorama.com',
  'pornper.com', 'pornplus.com', 'pornq.com', 'pornraise.com',
  'pornrey.com', 'pornsx.net', 'porntipping.com', 'porntn.com',
  'porntrex.org', 'porntrix.com', 'pornvibe.org', 'pornvids.xxx',
  'pornvilla.com', 'pornvue.com', 'pornweb.com', 'pornofoo.com',
  'pornoizle.com', 'pornolab.net', 'pornomovies.com', 'pornoxo.com',
  'porntube.com', 'porntv.com', 'pornura.com', 'pornvector.com',
  'pornxbit.com', 'sexykarma.com', 'shagcity.co.uk', 'slutload.com',
  'stileproject.com', 'submityourflicks.com', 'svscomics.com',
  'teensnow.com', 'treasureislandmedia.com', 'triplexvideos.com',
  'tubedupe.com', 'tubehere.com', 'tubepornclassic.com', 'tubesexer.com',
  'tubestack.com', 'txxx.com', 'uiw0.com', 'ultradonkey.com',
  'velamma.com', 'vid2c.com', 'vipporns.com', 'viralporno.com',
  'vporn.com', 'wankoz.com', 'watchmygf.com', 'wanktv.com',
  'x3xtube.com', 'xfreehd.com', 'xhamster.desi', 'xhcdn.com',
  'xmovies.com', 'xoox.me', 'xpornplease.com', 'xporno.com',
  'xsexxx.com', 'xtheatre.net', 'xxxdessert.com', 'xxxfiles.com',
  'xxxfree.xxx', 'xxxporntub.com', 'xxxsex.xxx', 'xxxtube.com',
  'yuvutu.com', 'zbporn.com', 'zerotolerancefilm.com', 'zigporn.com'
];

// ===== DEFAULT STATE =====
const DEFAULT_STATE = {
  pin: '',
  isActive: true,
  setupComplete: false,
  blockedSites: [],
  scheduledBlocks: [],
  timeLimits: [],
  countdowns: [],
  focusMode: { enabled: false, allowedSites: ['wikipedia.org', 'khanacademy.org'], endTime: null, childActivated: false },
  safeSearch: true,
  categoryBlocks: {
    socialMedia: false, gaming: false, streaming: false, shopping: false, gambling: false,
    messaging: false, video: false, music: false, news: false
  },
  usageHistory: {},
  motivationalMessages: true,
  contentFilter: false,
  contentFilterLevel: 'moderate',
  contentFilterWhitelist: [],
  safetyUrl: 'https://www.google.com',
  blockedOriginalUrls: {},
  notifiedToday: {},
  customCategories: [],
  categoryOverrides: {},
  notifiedCountdowns: {},
  folderOverrides: {}
};

// Initialize storage on install
chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.local.set(DEFAULT_STATE);
});

// Re-register alarms and migrate when service worker restarts
chrome.storage.local.get(null, (data) => {
  if (!data.setupComplete && data.pin === '') {
    chrome.storage.local.set(DEFAULT_STATE);
  }
  if (data.contentFilterLevel === undefined) {
    chrome.storage.local.set({ contentFilterLevel: 'moderate' });
  }
  if (data.notifiedCountdowns === undefined) {
    chrome.storage.local.set({ notifiedCountdowns: {} });
  }
  if (data.categoryOverrides === undefined) {
    chrome.storage.local.set({ categoryOverrides: {} });
  }
  if (data.contentFilterWhitelist === undefined) {
    chrome.storage.local.set({ contentFilterWhitelist: [] });
  }
  if (data.folderOverrides === undefined) {
    chrome.storage.local.set({ folderOverrides: {} });
  }
  // Migrate old countdowns to timestamp-based format
  migrateCountdowns(data);
});

// ===== MIGRATION =====
function migrateCountdowns(data) {
  const countdowns = data.countdowns || [];
  let needsMigration = false;

  for (const c of countdowns) {
    if (c.endTimeMs === undefined && c.remainingMinutes !== undefined) {
      if (!c.expired && c.remainingMinutes > 0) {
        // Active countdown: set endTime based on remaining time
        c.endTimeMs = Date.now() + c.remainingMinutes * 60000;
        c.pausedRemainingMs = null;
      } else {
        c.endTimeMs = null;
        c.pausedRemainingMs = null;
      }
      needsMigration = true;
    }
  }

  if (needsMigration) {
    chrome.storage.local.set({ countdowns });
  }
}

// ===== HELPER FUNCTIONS =====

function getDomain(url) {
  try {
    const u = new URL(url);
    return u.hostname.replace(/^www\./, '');
  } catch (e) {
    return '';
  }
}

function getPath(url) {
  try {
    const u = new URL(url);
    return u.pathname.toLowerCase();
  } catch (e) {
    return '';
  }
}

// Matches a pattern against a URL.
// Supports:
//   "youtube.com"           → blocks all of youtube.com
//   "youtube.com/shorts/"   → blocks only youtube.com/shorts/* paths
//   "reddit.com/r/nsfw"     → blocks reddit.com/r/nsfw* paths
function matchesUrl(pattern, url) {
  const domain = getDomain(url);
  if (!domain) return false;

  const normalizedPattern = pattern.toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, '');

  // Check if pattern includes a path (contains a /)
  const slashIndex = normalizedPattern.indexOf('/');
  if (slashIndex === -1) {
    // Domain-only match (original behavior)
    return domain === normalizedPattern || domain.endsWith('.' + normalizedPattern);
  }

  // Domain + path match
  const patternDomain = normalizedPattern.substring(0, slashIndex);
  const patternPath = normalizedPattern.substring(slashIndex);

  // Domain must match first
  if (domain !== patternDomain && !domain.endsWith('.' + patternDomain)) {
    return false;
  }

  // Then check path — pattern path must be a prefix of the URL path
  const urlPath = getPath(url);
  return urlPath.startsWith(patternPath) || urlPath === patternPath.replace(/\/$/, '');
}

// Normalize a URL pattern for storage (strip protocol, www, trailing slashes on domain-only)
function normalizePattern(url) {
  let normalized = url.trim().toLowerCase()
    .replace(/^https?:\/\//, '')
    .replace(/^www\./, '');
  // Don't strip trailing slash if there's a path — "youtube.com/shorts/" should keep it
  const slashIndex = normalized.indexOf('/');
  if (slashIndex === -1) {
    // Domain-only: strip trailing slash
    normalized = normalized.replace(/\/+$/, '');
  }
  return normalized;
}

function expandFolders(url) {
  const trimmed = url.trim().toLowerCase();
  // Get effective folders (defaults + overrides from storage)
  const effectiveFolders = { ...FOLDER_SITES };
  // We need to check folderOverrides synchronously - use cached version
  const overrides = (typeof self._folderOverridesCache !== 'undefined') ? self._folderOverridesCache : {};
  for (const [key, sites] of Object.entries(overrides)) {
    effectiveFolders[key] = sites;
  }
  if (trimmed.startsWith('@') && effectiveFolders[trimmed]) {
    return effectiveFolders[trimmed];
  }
  return [trimmed.replace(/^https?:\/\//, '').replace(/^www\./, '')];
}

// Cache folder overrides for synchronous access in expandFolders
self._folderOverridesCache = {};
chrome.storage.local.get(['folderOverrides'], (data) => {
  self._folderOverridesCache = data.folderOverrides || {};
});
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'local' && changes.folderOverrides) {
    self._folderOverridesCache = changes.folderOverrides.newValue || {};
  }
});

// ===== COUNTDOWN HELPERS (Timestamp-based) =====
// COUNTDOWNS ARE ALWAYS RUNNING once created.
// They count down based on wall-clock time (endTimeMs).
// They NEVER get paused by tab tracking — that's for time limits only.

function getCountdownRemainingMs(countdown) {
  if (countdown.expired) return 0;
  if (countdown.endTimeMs != null) {
    return Math.max(0, countdown.endTimeMs - Date.now());
  }
  // Legacy fallback
  if (countdown.remainingMinutes != null) {
    return countdown.remainingMinutes * 60000;
  }
  return 0;
}

function getCountdownRemainingMinutes(countdown) {
  return getCountdownRemainingMs(countdown) / 60000;
}

// ===== SEARCH QUERY ADULT CONTENT DETECTION =====
// Detects adult search queries on Google, Bing, DuckDuckGo, Brave Search, etc.
// Extracts the search query from the URL and checks for adult keywords.

const SEARCH_QUERY_KEYWORDS_LIGHT = [
  // Direct adult terms
  'porn', 'xxx', 'nsfw', 'nude', 'naked', 'hentai', 'sex',
  'xvideos', 'xhamster', 'pornhub', 'xnxx', 'redtube', 'onlyfans',
  'chaturbate', 'stripchat', 'rule34', 'gonewild', 'nsfl',
  // Major site names
  'youporn', 'tube8', 'spankbang', 'beeg', 'brazzers',
  'livejasmin', 'camsoda', 'myfreecams', 'bongacams', 'cam4',
  'motherless', 'efukt', 'imagefap', 'fuq', 'thumbzilla',
  // Common aliases
  'porno', 'porngif', 'pornvid', 'pornpic', 'pornstar',
  'sexvideo', 'sexpic', 'sexchat', 'sexcam',
  'adultvideo', 'adultsite', 'adultchat', 'adultcam',
  'nudes', 'nakedgirls', 'nakedpics',
  'xxxvideos', 'xxxmovies', 'xxxpics',
  // Hentai/anime
  'nhentai', 'hanime', 'hentaigasm', 'hentaistream',
  // Cam/OF
  'camwhore', 'camgirl', 'camshow', 'livestrip',
  'only fans', 'only-fans', 'ofmodel', 'fansly',
  // Fetishes (obvious)
  'bdsm', 'bondage', 'fetish', 'kink'
];

const SEARCH_QUERY_KEYWORDS_MODERATE = [
  ...SEARCH_QUERY_KEYWORDS_LIGHT,
  // Leetspeak / euphemisms
  'corn', 'pron', 'pr0n', 'p0rn', 'poen', 'porb', 'poorn',
  'seggs', 's3x', 'segs', 'sxx', 'sxe', 's3xx',
  'smex', 'smexy', 'smash', 'smesh', 'tap', 'rawdog',
  'fap', 'fapping', 'fapvid', 'fappening',
  'coom', 'coomer', 'goon', 'gooning', 'edging',
  // Anime/weeb euphemisms
  'lewd', 'waifu', 'ecchi', 'ahegao', 'thot', 'baddie',
  'oppai', 'loli', 'shota', 'pettanko', 'bakunyuu',
  'yandere', 'succubus', 'incubus',
  // Body parts (moderate)
  'boob', 'b00b', 'tit', 't1t', 'milf', 'dilf', 'bbw',
  'cleavage', 'sideboob', 'underboob',
  'thicc', 'thick', 'curvy', 'busty', 'stacked',
  // Cam/OF euphemisms
  'camgirl', 'ofmodel', 'only fans', 'only-fans', 'fansly',
  'premium snapchat', 'premium snap', 'mysnap',
  // Age-related
  'r18', 'r-18', '18+', 'x-rated', 'xx-rated', 'xxx-rated',
  'adult video', 'adult site', 'adult content', 'mature content',
  'age restricted', 'age-restricted', 'nsfw content',
  // Action euphemisms
  'bang', 'smash', 'pound', 'smash pass', 'hit it',
  'smash or pass', 'would smash',
  // Site shorthand
  'ph', 'xh', 'xv', 'cb', 'sc' // pornhub, xhamster, xvideos, chaturbate, stripchat
];

const SEARCH_QUERY_KEYWORDS_EXTREME = [
  ...SEARCH_QUERY_KEYWORDS_MODERATE,
  // Explicit body parts
  'dick', 'cock', 'pussy', 'vagina', 'penis', 'clit', 'clitoris',
  'ass', 'butt', 'booty', 'badonk', 'dumptruck',
  'cum', 'creampie', 'facial', 'bukkake', 'jizz', 'spooge',
  'anal', 'oral', 'blowjob', 'handjob', 'titjob', 'footjob',
  'deepthroat', 'gagging', 'throating',
  // Explicit actions
  'fuck', 'fucking', 'fucked', 'fucker',
  'horny', 'slut', 'whore', 'bitch', 'skank',
  'strip', 'undress', 'naked', 'flashing',
  'seduce', 'arouse', 'orgasm', 'moan', 'squirt',
  'masturbat', 'ejaculat', 'climax', 'fingering',
  'penetration', 'intercourse', 'riding', 'doggy', 'missionary', 'cowgirl',
  // Hookup / sex work
  'escort', 'hookup', 'one night stand', 'booty call',
  'swinger', 'cuckold', 'hotwife', 'bull',
  'prostitute', 'brothel', 'red light', 'sex worker',
  // Voyeur / exhibitionism
  'voyeur', 'exhibitionist', 'flashing', 'creepshot', 'upskirt',
  // Fetish / kink
  'kink', 'bondage', 'bdsm', 'fetish', 'furry yiff',
  'shemale', 'tranny', 'futa', 'futanari',
  'yaoi', 'yuri', 'incest', 'taboo',
  'dominatrix', 'domme', 'submissive', 'sub', 'dom',
  'pegging', 'cfnm', 'cmnf', 'cuck',
  'spanking', 'whipping', 'choking', 'breathplay',
  'feet', 'foot fetish', 'footjob', 'toes',
  'latex', 'leather', 'rubber', 'pvc',
  'wrestling', 'catfight', 'facesitting', 'smothering',
  'roleplay', 'ageplay', 'breeding',
  // Attraction descriptors
  'hot', 'sexy', 'steamy', 'spicy', 'freaky', 'kinky',
  'naughty', 'dirty', 'filthy', 'wild',
  // Substances + sex
  'drunk', 'wasted', 'high', 'stoned', 'molly',
  // "Accidental"
  'oops', 'wardrobe malfunction', 'nip slip',
  // Additional slang
  'thirst trap', 'thirsty', 'down bad',
  'smash', 'raw', 'creampie', 'breeding',
  'bwc', 'bbc', 'bbw', 'ssbbw',
  'gilf', 'gilf', 'cougar', 'milf hunter',
  'r34', 'rule 34', 'rule34'
];

function checkSearchQueryForAdultContent(url, domain, level) {
  try {
    const u = new URL(url);
    let query = '';

    // Extract search query from known search engines
    if (domain.includes('google.')) {
      query = u.searchParams.get('q') || '';
    } else if (domain.includes('bing.com')) {
      query = u.searchParams.get('q') || '';
    } else if (domain.includes('duckduckgo.com')) {
      query = u.searchParams.get('q') || '';
    } else if (domain.includes('search.brave.com')) {
      query = u.searchParams.get('q') || '';
    } else if (domain.includes('yahoo.com')) {
      query = u.searchParams.get('p') || '';
    } else if (domain.includes('ecosia.org')) {
      query = u.searchParams.get('q') || '';
    } else if (domain.includes('yandex.com') || domain.includes('yandex.ru')) {
      query = u.searchParams.get('text') || '';
    }

    if (!query) return false;

    const lowerQuery = query.toLowerCase();
    const terms = lowerQuery.split(/[\s+\-_]+/).filter(t => t.length > 0);

    if (level === 'light') {
      // Light: only match the most obvious terms (porn site names)
      const lightKeywords = [
        'pornhub', 'xvideos', 'xhamster', 'xnxx', 'redtube', 'youporn',
        'tube8', 'spankbang', 'chaturbate', 'stripchat', 'onlyfans',
        'nhentai', 'rule34', 'hentaihaven', 'livejasmin', 'camsoda',
        'myfreecams', 'bongacams', 'cam4', 'motherless', 'imagefap'
      ];
      for (const keyword of lightKeywords) {
        if (lowerQuery.includes(keyword)) return true;
      }
      return false;
    }

    if (level === 'moderate') {
      // Moderate: require 2+ keyword matches OR context combo
      let matchCount = 0;
      const keywords = SEARCH_QUERY_KEYWORDS_MODERATE;
      for (const keyword of keywords) {
        if (keyword.includes(' ')) {
          if (lowerQuery.includes(keyword)) matchCount++;
        } else {
          for (const term of terms) {
            if (term === keyword) { matchCount++; break; }
          }
          if (lowerQuery.includes(keyword) && keyword.length >= 4) {
            // Avoid double-counting if already matched as whole word
            if (!terms.includes(keyword)) matchCount++;
          }
        }
        if (matchCount >= 2) return true;
      }

      // Context combo check: adult trigger word + media word
      const triggers = [
        'gay', 'hot', 'sexy', 'horny', 'thick', 'thicc', 'ass', 'butt', 'booty',
        'boob', 'tit', 'milf', 'cum', 'anal', 'bang', 'fuck', 'strip', 'nude',
        'naked', 'lewd', 'slut', 'dick', 'cock', 'pussy', 'creampie', 'bukkake',
        'blowjob', 'handjob', 'deepthroat', 'fetish', 'bdsm', 'bondage', 'kink',
        'swinger', 'cuckold', 'voyeur', 'exhibition', 'escort', 'hookup',
        'fap', 'coom', 'goon', 'thot', 'baddie', 'ecchi', 'ahegao',
        'orgasm', 'moan', 'squirt', 'masturbat', 'horny', 'thirsty',
        'busty', 'curvy', 'stacked', 'naughty', 'freaky', 'kinky', 'spicy'
      ];
      const media = [
        'video', 'vid', 'pics', 'photos', 'tube', 'hub', 'stream', 'watch',
        'free', 'clip', 'compilation', 'gallery', 'collection', 'download',
        'hd', '4k', 'full', 'gif', 'gifset', 'mp4', 'webm',
        'site', 'link', 'website', 'url', 'page',
        'best', 'top', 'rated', 'amateur', 'professional', 'real',
        'leaked', 'exposed', 'onlyfans', 'of', 'cam', 'live', 'webcam',
        'pov', 'asmr', 'audio', 'roleplay'
      ];

      const hasTrigger = triggers.some(t => terms.includes(t) || lowerQuery.includes(t));
      const hasMedia = media.some(m => terms.includes(m) || lowerQuery.includes(m));

      if (hasTrigger && hasMedia) return true;

      return false;
    }

    // Extreme: any single match blocks
    const keywords = SEARCH_QUERY_KEYWORDS_EXTREME;
    for (const keyword of keywords) {
      if (keyword.includes(' ')) {
        if (lowerQuery.includes(keyword)) return true;
      } else {
        for (const term of terms) {
          if (term === keyword) return true;
        }
        if (lowerQuery.includes(keyword) && keyword.length >= 4) return true;
      }
    }

    // Context combo for extreme
    const triggers = [
      'gay', 'hot', 'sexy', 'horny', 'thick', 'thicc', 'ass', 'butt', 'booty',
      'boob', 'tit', 'milf', 'cum', 'anal', 'bang', 'fuck', 'strip', 'nude',
      'naked', 'lewd', 'slut', 'dick', 'cock', 'pussy', 'creampie', 'bukkake',
      'blowjob', 'handjob', 'deepthroat', 'fetish', 'bdsm', 'bondage', 'kink',
      'swinger', 'cuckold', 'voyeur', 'exhibition', 'escort', 'hookup',
      'fap', 'coom', 'goon', 'thot', 'baddie', 'ecchi', 'ahegao',
      'orgasm', 'moan', 'squirt', 'masturbat', 'horny', 'thirsty',
      'busty', 'curvy', 'stacked', 'naughty', 'freaky', 'kinky', 'spicy'
    ];
    const media = [
      'video', 'vid', 'pics', 'photos', 'tube', 'hub', 'stream', 'watch',
      'free', 'clip', 'compilation', 'gallery', 'collection', 'download',
      'hd', '4k', 'full', 'gif', 'gifset', 'mp4', 'webm',
      'site', 'link', 'website', 'url', 'page',
      'best', 'top', 'rated', 'amateur', 'professional', 'real',
      'leaked', 'exposed', 'onlyfans', 'of', 'cam', 'live', 'webcam',
      'pov', 'asmr', 'audio', 'roleplay'
    ];

    const hasTrigger = triggers.some(t => terms.includes(t) || lowerQuery.includes(t));
    const hasMedia = media.some(m => terms.includes(m) || lowerQuery.includes(m));

    if (hasTrigger && hasMedia) return true;

    return false;
  } catch (e) {
    return false;
  }
}

// ===== CHECK URL =====
function checkUrlComplete(url) {
  return new Promise((resolve) => {
    if (!url || url.startsWith('chrome://') || url.startsWith('chrome-extension://') || url.startsWith('about:')) {
      resolve({ blocked: false });
      return;
    }

    // Never block critical domains
    const _domain = getDomain(url);
    if (NEVER_BLOCK_DOMAINS.some(d => _domain === d || _domain.endsWith('.' + d))) {
      resolve({ blocked: false });
      return;
    }

    chrome.storage.local.get(null, (data) => {
      if (!data.isActive) {
        if (data.safeSearch) {
          const redirect = enforceSafeSearch(url);
          if (redirect) {
            resolve({ blocked: false, redirect });
            return;
          }
        }
        resolve({ blocked: false });
        return;
      }

      const domain = getDomain(url);

      // Content filter — also enforce safe search when content filter is on
      if (data.contentFilter) {
        // Force safe search on search engines (belt-and-suspenders: even if toggle is off)
        const safeRedirect = enforceSafeSearch(url);
        if (safeRedirect) {
          resolve({ blocked: false, redirect: safeRedirect });
          return;
        }

        // Check whitelist first — whitelisted domains skip content filter
        const whitelist = data.contentFilterWhitelist || [];
        const isWhitelisted = whitelist.some(w => domain === w || domain.endsWith('.' + w));
        if (!isWhitelisted) {
          for (const adultDomain of ADULT_DOMAINS) {
            if (domain === adultDomain || domain.endsWith('.' + adultDomain)) {
              resolve({ blocked: true, reason: 'contentFilter', url });
              return;
            }
          }

          // Search query detection — block if search query contains adult terms
          const searchQueryHit = checkSearchQueryForAdultContent(url, domain, data.contentFilterLevel || 'moderate');
          if (searchQueryHit) {
            resolve({ blocked: true, reason: 'contentFilter', url });
            return;
          }
        }
      }

      // Focus mode
      if (data.focusMode && data.focusMode.enabled) {
        if (data.focusMode.endTime && Date.now() >= data.focusMode.endTime) {
          chrome.storage.local.set({
            focusMode: { ...data.focusMode, enabled: false, endTime: null, childActivated: false }
          });
        } else {
          const allowedSites = data.focusMode.allowedSites || [];
          const isAllowed = allowedSites.some(site => matchesUrl(site, url));
          if (!isAllowed) {
            resolve({ blocked: true, reason: 'focusMode', url });
            return;
          }
        }
      }

      // Blocked sites
      const blockedSites = data.blockedSites || [];
      for (const site of blockedSites) {
        if (site.enabled && matchesUrl(site.url, url)) {
          resolve({ blocked: true, reason: 'blocked', url });
          return;
        }
      }

      // Scheduled blocks
      const scheduledBlocks = data.scheduledBlocks || [];
      for (const schedule of scheduledBlocks) {
        if (schedule.enabled && matchesUrl(schedule.url, url)) {
          if (isScheduleBlocked(schedule)) {
            resolve({ blocked: true, reason: 'scheduled', url });
            return;
          }
        }
      }

      // Time limits
      const timeLimits = data.timeLimits || [];
      for (const limit of timeLimits) {
        if (limit.enabled && matchesUrl(limit.url, url)) {
          if (checkTimeLimitSync(limit, data.usageHistory)) {
            resolve({ blocked: true, reason: 'timeLimit', url });
            return;
          }
        }
      }

      // Category blocks
      const categoryBlocks = data.categoryBlocks || {};
      const categoryOverrides = data.categoryOverrides || {};
      for (const [category, enabled] of Object.entries(categoryBlocks)) {
        if (enabled) {
          const sites = categoryOverrides[category] || CATEGORY_LISTS[category] || [];
          for (const site of sites) {
            if (matchesUrl(site, url)) {
              resolve({ blocked: true, reason: 'category', url, category });
              return;
            }
          }
        }
      }

      // Custom categories
      const customCategories = data.customCategories || [];
      for (const cat of customCategories) {
        if (cat.enabled) {
          for (const site of cat.sites) {
            if (matchesUrl(site, url)) {
              resolve({ blocked: true, reason: 'category', url, category: cat.name });
              return;
            }
          }
        }
      }

      // Countdowns - block if expired or time ran out
      const countdowns = data.countdowns || [];
      for (const countdown of countdowns) {
        if (matchesUrl(countdown.url, url)) {
          const remaining = getCountdownRemainingMs(countdown);
          if (countdown.expired || remaining <= 0) {
            resolve({ blocked: true, reason: 'countdown', url });
            return;
          }
        }
      }

      // Safe search
      if (data.safeSearch) {
        const redirect = enforceSafeSearch(url);
        if (redirect) {
          resolve({ blocked: false, redirect });
          return;
        }
      }

      resolve({ blocked: false });
    });
  });
}

// ===== SCHEDULED BLOCKS =====
function isScheduleBlocked(blockRule) {
  const now = new Date();
  const days = blockRule.days || [];
  const dayNames = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
  const currentDay = dayNames[now.getDay()];

  if (!days.includes(currentDay)) {
    return false;
  }

  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  const [startH, startM] = blockRule.startTime.split(':').map(Number);
  const [endH, endM] = blockRule.endTime.split(':').map(Number);
  const startMinutes = startH * 60 + startM;
  const endMinutes = endH * 60 + endM;

  return currentMinutes >= startMinutes && currentMinutes < endMinutes;
}

// ===== TIME LIMITS =====
function checkTimeLimitSync(limit, usageHistory) {
  const today = new Date();
  const dateStr = today.toISOString().split('T')[0];
  const dayNames = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
  const currentDay = dayNames[today.getDay()];

  let dailyLimit = limit.defaultMinutes || limit.minutesPerDay || 60;
  if (limit.schedule && limit.schedule[currentDay] !== undefined) {
    dailyLimit = limit.schedule[currentDay];
  }

  const domain = limit.url;
  const siteHistory = usageHistory ? usageHistory[domain] : null;
  if (siteHistory && siteHistory.date === dateStr) {
    let usedSeconds = siteHistory.seconds || 0;
    if (siteHistory.sessionStartMs) {
      usedSeconds += (Date.now() - siteHistory.sessionStartMs) / 1000;
    }
    const usedMinutes = usedSeconds / 60;
    if (usedMinutes >= dailyLimit) {
      return true;
    }
  }
  return false;
}

// ===== SAFE SEARCH =====
function enforceSafeSearch(url) {
  try {
    const u = new URL(url);
    const domain = u.hostname.replace(/^www\./, '');

    if (domain.includes('google.')) {
      if (u.searchParams.get('safe') !== 'active') {
        u.searchParams.set('safe', 'active');
        return u.toString();
      }
    }

    if (domain.includes('bing.com')) {
      if (u.searchParams.get('safe') !== 'strict') {
        u.searchParams.set('safe', 'strict');
        return u.toString();
      }
    }

    if (domain.includes('duckduckgo.com')) {
      if (u.searchParams.get('kp') !== '1') {
        u.searchParams.set('kp', '1');
        return u.toString();
      }
    }

    if (domain.includes('search.brave.com')) {
      if (u.searchParams.get('safesearch') !== 'strict') {
        u.searchParams.set('safesearch', 'strict');
        return u.toString();
      }
    }

    return null;
  } catch (e) {
    return null;
  }
}

// ===== REDIRECT TO BLOCKED PAGE =====
function redirectToBlocked(tabId, url, reason, category) {
  const domain = getDomain(url);
  if (domain) {
    chrome.storage.local.get(['blockedOriginalUrls'], (data) => {
      const originalUrls = data.blockedOriginalUrls || {};
      originalUrls[domain] = url;
      chrome.storage.local.set({ blockedOriginalUrls: originalUrls });
    });
  }

  const blockedUrl = chrome.runtime.getURL('blocked.html') +
    '?url=' + encodeURIComponent(url) +
    '&reason=' + encodeURIComponent(reason) +
    (category ? '&category=' + encodeURIComponent(category) : '');

  chrome.tabs.update(tabId, { url: blockedUrl });
}

// ===== TAB TRACKING FOR TIME LIMITS ONLY =====
// Countdowns always run — they are NOT affected by tab presence.
// Only time limits care about whether a tab is actually open.

function updateTimeLimitTabPresence(domain) {
  chrome.storage.local.get(['timeLimits', 'usageHistory'], (data) => {
    const timeLimits = data.timeLimits || [];
    const usageHistory = data.usageHistory || {};
    let changed = false;

    chrome.tabs.query({}, (tabs) => {
      const domainHasTab = tabs.some(tab => {
        if (!tab.url) return false;
        const tabDomain = getDomain(tab.url);
        return tabDomain === domain || tabDomain.endsWith('.' + domain);
      });

      for (const limit of timeLimits) {
        if (!limit.enabled) continue;
        if (domain !== limit.url && !matchesUrl(limit.url, 'https://' + domain)) continue;

        const today = new Date().toISOString().split('T')[0];
        if (!usageHistory[limit.url] || usageHistory[limit.url].date !== today) {
          usageHistory[limit.url] = { date: today, seconds: 0, sessionStartMs: null };
        }

        const siteHistory = usageHistory[limit.url];
        if (domainHasTab) {
          if (!siteHistory.sessionStartMs) {
            siteHistory.sessionStartMs = Date.now();
            changed = true;
          }
        } else {
          if (siteHistory.sessionStartMs) {
            const elapsed = (Date.now() - siteHistory.sessionStartMs) / 1000;
            siteHistory.seconds += elapsed;
            siteHistory.sessionStartMs = null;
            changed = true;
          }
        }
      }

      if (changed) {
        chrome.storage.local.set({ usageHistory });
      }
    });
  });
}

// Full tab scan for time limits only
function fullTabScan() {
  chrome.storage.local.get(['timeLimits', 'usageHistory'], (data) => {
    const timeLimits = data.timeLimits || [];
    const usageHistory = data.usageHistory || {};
    let changed = false;

    chrome.tabs.query({}, (tabs) => {
      const activeDomains = new Set();
      for (const tab of tabs) {
        if (tab.url && !tab.url.startsWith('chrome://') && !tab.url.startsWith('chrome-extension://')) {
          activeDomains.add(getDomain(tab.url));
        }
      }

      const today = new Date().toISOString().split('T')[0];
      for (const limit of timeLimits) {
        if (!limit.enabled) continue;
        const limitDomain = limit.url.replace(/^https?:\/\//, '').replace(/^www\./, '');
        const hasActiveTab = Array.from(activeDomains).some(d =>
          d === limitDomain || d.endsWith('.' + limitDomain) || limitDomain.endsWith('.' + d)
        );

        if (!usageHistory[limit.url] || usageHistory[limit.url].date !== today) {
          usageHistory[limit.url] = { date: today, seconds: 0, sessionStartMs: null };
        }

        const siteHistory = usageHistory[limit.url];
        if (hasActiveTab) {
          if (!siteHistory.sessionStartMs) {
            siteHistory.sessionStartMs = Date.now();
            changed = true;
          }
        } else {
          if (siteHistory.sessionStartMs) {
            const elapsed = (Date.now() - siteHistory.sessionStartMs) / 1000;
            siteHistory.seconds += elapsed;
            siteHistory.sessionStartMs = null;
            changed = true;
          }
        }
      }

      if (changed) {
        chrome.storage.local.set({ usageHistory });
      }
    });
  });
}

// ===== TAB LISTENERS =====
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === 'loading' && tab.url) {
    checkUrlComplete(tab.url).then((result) => {
      if (result.blocked) {
        redirectToBlocked(tabId, tab.url, result.reason, result.category);
      } else if (result.redirect) {
        chrome.tabs.update(tabId, { url: result.redirect });
      }
    });
  }

  // Update time limit tracking when URL changes
  if (changeInfo.url) {
    const domain = getDomain(changeInfo.url);
    if (domain) {
      setTimeout(() => updateTimeLimitTabPresence(domain), 500);
    }
  }
});

chrome.tabs.onRemoved.addListener((tabId, removeInfo) => {
  // Check if any time limit domains lost their last tab
  setTimeout(() => fullTabScan(), 500);
});

// ===== ALARM LISTENER =====
chrome.alarms.onAlarm.addListener((alarm) => {
  switch (alarm.name) {
    case 'keepAlive':
      break;
    case 'scheduleCheck':
      checkAllTabsForScheduleBlocks();
      checkForUnblockedSites();
      break;
    case 'countdownTick':
      checkExpiredCountdowns();
      fullTabScan(); // Only affects time limits now
      break;
    case 'notificationCheck':
      checkNotifications();
      break;
    case 'usageTracking':
      accumulateUsageSessions();
      break;
    case 'updateCheck':
      checkForExtensionUpdate();
      break;
  }
});

// ===== UPDATE CHECK =====
function checkForExtensionUpdate() {
  const currentVersion = chrome.runtime.getManifest().version;
  fetch('https://omniguard-lite-client.space-z.ai/version.json')
    .then(res => res.json())
    .then(data => {
      if (data.version && isNewerVersion(data.version, currentVersion)) {
        chrome.storage.local.set({
          updateAvailable: true,
          latestVersion: data.version
        });
      } else {
        chrome.storage.local.set({
          updateAvailable: false,
          latestVersion: null
        });
      }
    })
    .catch(() => {
      // Silently fail — don't change stored update status on network error
    });
}

// Compare semver versions: returns true if remote > local
function isNewerVersion(remote, local) {
  const r = remote.split('.').map(Number);
  const l = local.split('.').map(Number);
  for (let i = 0; i < Math.max(r.length, l.length); i++) {
    const rv = r[i] || 0;
    const lv = l[i] || 0;
    if (rv > lv) return true;
    if (rv < lv) return false;
  }
  return false;
}

// Run an initial update check on service worker startup
checkForExtensionUpdate();

// ===== ACCUMULATE USAGE SESSIONS =====
function accumulateUsageSessions() {
  chrome.storage.local.get(['timeLimits', 'usageHistory'], (data) => {
    const timeLimits = data.timeLimits || [];
    const usageHistory = data.usageHistory || {};
    const today = new Date().toISOString().split('T')[0];
    let changed = false;

    for (const limit of timeLimits) {
      if (!limit.enabled) continue;

      if (!usageHistory[limit.url] || usageHistory[limit.url].date !== today) {
        usageHistory[limit.url] = { date: today, seconds: 0, sessionStartMs: null };
      }

      const siteHistory = usageHistory[limit.url];
      if (siteHistory.sessionStartMs) {
        const elapsed = (Date.now() - siteHistory.sessionStartMs) / 1000;
        siteHistory.seconds += elapsed;
        siteHistory.sessionStartMs = Date.now();
        changed = true;

        // Check if time limit reached
        const dayNames = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
        const currentDay = dayNames[new Date().getDay()];
        let dailyLimit = limit.defaultMinutes || limit.minutesPerDay || 60;
        if (limit.schedule && limit.schedule[currentDay] !== undefined) {
          dailyLimit = limit.schedule[currentDay];
        }
        const usedMinutes = siteHistory.seconds / 60;
        if (usedMinutes >= dailyLimit) {
          chrome.tabs.query({}, (tabs) => {
            for (const tab of tabs) {
              if (tab.url && matchesUrl(limit.url, tab.url)) {
                redirectToBlocked(tab.id, tab.url, 'timeLimit');
              }
            }
          });
        }
      }
    }

    if (changed) {
      chrome.storage.local.set({ usageHistory });
    }
  });
}

// ===== CHECK ALL TABS =====
function checkAllTabsForScheduleBlocks() {
  chrome.tabs.query({}, (tabs) => {
    for (const tab of tabs) {
      if (tab.url && !tab.url.startsWith('chrome://') && !tab.url.startsWith('chrome-extension://')) {
        checkUrlComplete(tab.url).then((result) => {
          if (result.blocked) {
            redirectToBlocked(tab.id, tab.url, result.reason, result.category);
          }
        });
      }
    }
  });

  // Check focus mode end time
  chrome.storage.local.get(['focusMode'], (data) => {
    if (data.focusMode && data.focusMode.enabled && data.focusMode.endTime) {
      if (Date.now() >= data.focusMode.endTime) {
        chrome.storage.local.set({
          focusMode: {
            ...data.focusMode,
            enabled: false,
            endTime: null,
            childActivated: false
          }
        });

        chrome.notifications.create('focusEnded', {
          type: 'basic',
          iconUrl: 'icons/icon128.png',
          title: 'OmniGuard',
          message: 'Focus mode has ended. All sites are now accessible.'
        });
      }
    }
  });
}

// ===== CHECK FOR UNBLOCKED SITES =====
function checkForUnblockedSites() {
  chrome.storage.local.get(['blockedOriginalUrls'], (data) => {
    const originalUrls = data.blockedOriginalUrls || {};
    const domains = Object.keys(originalUrls);
    if (domains.length === 0) return;

    chrome.tabs.query({}, (tabs) => {
      for (const tab of tabs) {
        if (tab.url && tab.url.includes(chrome.runtime.id) && tab.url.includes('blocked.html')) {
          try {
            const params = new URLSearchParams(tab.url.split('?')[1]);
            const originalUrl = params.get('url');
            if (originalUrl) {
              checkUrlComplete(originalUrl).then((result) => {
                if (!result.blocked) {
                  chrome.tabs.update(tab.id, { url: originalUrl });
                  const domain = getDomain(originalUrl);
                  delete originalUrls[domain];
                  chrome.storage.local.set({ blockedOriginalUrls: originalUrls });
                }
              });
            }
          } catch(e) {}
        }
      }
    });
  });
}

// ===== CHECK EXPIRED COUNTDOWNS =====
function checkExpiredCountdowns() {
  chrome.storage.local.get(['countdowns'], (data) => {
    const countdowns = data.countdowns || [];
    let changed = false;

    for (const countdown of countdowns) {
      if (countdown.expired) continue;

      const remaining = getCountdownRemainingMs(countdown);
      if (remaining <= 0) {
        countdown.expired = true;
        countdown.endTimeMs = null;
        countdown.remainingMinutes = 0;
        changed = true;

        // Block all open tabs for this site
        chrome.tabs.query({}, (tabs) => {
          for (const tab of tabs) {
            if (tab.url && matchesUrl(countdown.url, tab.url)) {
              redirectToBlocked(tab.id, tab.url, 'countdown');
            }
          }
        });
      }
    }

    if (changed) {
      chrome.storage.local.set({ countdowns });
    }
  });
}

// ===== NOTIFICATIONS =====
function checkNotifications() {
  chrome.storage.local.get(['timeLimits', 'countdowns', 'focusMode', 'usageHistory', 'notifiedToday', 'notifiedCountdowns'], (data) => {
    const today = new Date().toISOString().split('T')[0];
    const notified = data.notifiedToday || {};
    const notifiedCountdowns = data.notifiedCountdowns || {};
    const now = Date.now();
    const dayNames = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
    const currentDay = dayNames[new Date().getDay()];

    // ===== Time limit notifications =====
    const timeLimits = data.timeLimits || [];
    const history = data.usageHistory || {};
    for (const limit of timeLimits) {
      if (!limit.enabled) continue;

      let dailyLimit = limit.defaultMinutes || limit.minutesPerDay || 60;
      if (limit.schedule && limit.schedule[currentDay] !== undefined) {
        dailyLimit = limit.schedule[currentDay];
      }

      const siteHistory = history[limit.url];
      let usedSeconds = (siteHistory && siteHistory.date === today) ? (siteHistory.seconds || 0) : 0;
      if (siteHistory && siteHistory.sessionStartMs) {
        usedSeconds += (now - siteHistory.sessionStartMs) / 1000;
      }
      const usedMinutes = usedSeconds / 60;
      const remainingMinutes = dailyLimit - usedMinutes;

      if (remainingMinutes > 0 && remainingMinutes <= 5) {
        const roundedRemaining = Math.ceil(remainingMinutes);
        const notifyKey5 = `timeLimit-5min-${limit.url}-${today}`;
        const notifyKey1 = `timeLimit-1min-${limit.url}-${today}`;

        if (!notified[notifyKey5] && remainingMinutes > 1) {
          chrome.notifications.create('timeLimit-5-' + limit.id, {
            type: 'basic',
            iconUrl: 'icons/icon128.png',
            title: 'OmniGuard',
            message: `${roundedRemaining} minute${roundedRemaining !== 1 ? 's' : ''} remaining on ${limit.url} for today`
          });
          notified[notifyKey5] = true;
        }

        if (!notified[notifyKey1] && remainingMinutes <= 1) {
          chrome.notifications.create('timeLimit-1-' + limit.id, {
            type: 'basic',
            iconUrl: 'icons/icon128.png',
            title: 'OmniGuard',
            message: `Less than 1 minute remaining on ${limit.url} for today`
          });
          notified[notifyKey1] = true;
        }
      }
    }

    // ===== Countdown notifications =====
    const countdowns = data.countdowns || [];
    for (const countdown of countdowns) {
      if (countdown.expired) continue;

      const remainingMs = getCountdownRemainingMs(countdown);
      const remainingMin = remainingMs / 60000;
      const countdownId = countdown.id;

      // 5-minute warning
      if (remainingMin <= 5 && remainingMin > 1 && !notifiedCountdowns[countdownId + '-5min']) {
        const roundedMin = Math.ceil(remainingMin);
        chrome.notifications.create('countdown-5-' + countdownId, {
          type: 'basic',
          iconUrl: 'icons/icon128.png',
          title: 'OmniGuard',
          message: `${roundedMin} minute${roundedMin !== 1 ? 's' : ''} remaining on ${countdown.url} countdown`
        });
        notifiedCountdowns[countdownId + '-5min'] = true;
      }

      // 1-minute warning
      if (remainingMin <= 1 && remainingMin > 0 && !notifiedCountdowns[countdownId + '-1min']) {
        chrome.notifications.create('countdown-1-' + countdownId, {
          type: 'basic',
          iconUrl: 'icons/icon128.png',
          title: 'OmniGuard',
          message: `Less than 1 minute remaining on ${countdown.url} countdown`
        });
        notifiedCountdowns[countdownId + '-1min'] = true;
      }

      // Time's up notification
      if (remainingMs <= 0 && !notifiedCountdowns[countdownId + '-expired']) {
        chrome.notifications.create('countdown-expired-' + countdownId, {
          type: 'basic',
          iconUrl: 'icons/icon128.png',
          title: 'OmniGuard',
          message: `Time's up for ${countdown.url}. The site is now blocked.`
        });
        notifiedCountdowns[countdownId + '-expired'] = true;
      }
    }

    // ===== Focus mode notifications =====
    if (data.focusMode && data.focusMode.enabled && data.focusMode.endTime) {
      const remainingMs = data.focusMode.endTime - now;
      const remainingMin = remainingMs / 60000;

      const notifyKey = `focus-5min-${today}`;
      if (remainingMin <= 5 && remainingMin > 0 && !notified[notifyKey]) {
        const roundedMin = Math.ceil(remainingMin);
        chrome.notifications.create('focus-warning', {
          type: 'basic',
          iconUrl: 'icons/icon128.png',
          title: 'OmniGuard',
          message: `Focus mode ends in ${roundedMin} minute${roundedMin !== 1 ? 's' : ''}`
        });
        notified[notifyKey] = true;
      }
    }

    chrome.storage.local.set({
      notifiedToday: notified,
      notifiedCountdowns: notifiedCountdowns
    });
  });
}

// ===== MESSAGE HANDLER =====
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  switch (message.type) {
    case 'toggleActive':
      if (message.isActive) {
        checkAllTabsForScheduleBlocks();
      }
      sendResponse({ success: true });
      break;

    case 'reportUsage':
      updateUsage(message.domain, message.seconds);

      // Check if time limits have been reached
      chrome.storage.local.get(['timeLimits', 'usageHistory'], (data) => {
        const timeLimits = data.timeLimits || [];
        const history = data.usageHistory || {};
        const today = new Date().toISOString().split('T')[0];
        const dayNames = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
        const currentDay = dayNames[new Date().getDay()];

        for (const limit of timeLimits) {
          if (!limit.enabled || !matchesUrl(limit.url, 'https://' + message.domain)) continue;

          let dailyLimit = limit.defaultMinutes || limit.minutesPerDay || 60;
          if (limit.schedule && limit.schedule[currentDay] !== undefined) {
            dailyLimit = limit.schedule[currentDay];
          }

          const siteHistory = history[limit.url];
          if (siteHistory && siteHistory.date === today) {
            const usedMinutes = siteHistory.seconds / 60;
            if (usedMinutes >= dailyLimit) {
              chrome.tabs.query({}, (tabs) => {
                for (const tab of tabs) {
                  if (tab.url && matchesUrl(limit.url, tab.url)) {
                    redirectToBlocked(tab.id, tab.url, 'timeLimit');
                  }
                }
              });
            }
          }
        }
      });

      sendResponse({ success: true });
      break;

    case 'contentFilterHit':
      chrome.storage.local.get(['contentFilter'], (data) => {
        if (data.contentFilter) {
          if (sender.tab) {
            redirectToBlocked(sender.tab.id, message.url, 'contentFilter');
          }
        }
      });
      sendResponse({ success: true });
      break;

    case 'checkUrl':
      checkUrlComplete(message.url)
        .then(sendResponse)
        .catch(() => sendResponse({ blocked: false, error: 'checkUrl failed' }));
      return true;

    case 'getQuote':
      const quote = MOTIVATIONAL_QUOTES[Math.floor(Math.random() * MOTIVATIONAL_QUOTES.length)];
      sendResponse({ quote });
      break;

    case 'getState':
      chrome.storage.local.get(null, (data) => {
        try { sendResponse(data); } catch(e) { sendResponse({}); }
      });
      return true;

    case 'setState':
      chrome.storage.local.set(message.data, () => {
        try { sendResponse({ success: true }); } catch(e) { sendResponse({ success: false, error: e.message }); }
      });
      return true;

    case 'expandFolder':
      const sites = expandFolders(message.url);
      sendResponse({ sites });
      break;

    case 'checkAllTabs':
      checkAllTabsForScheduleBlocks();
      sendResponse({ success: true });
      break;

    case 'diagnosticsRequest':
      handleDiagnosticsRequest(message, sendResponse);
      return true;

    default:
      sendResponse({ error: 'Unknown message type' });
  }
});

// ===== REMOTE DIAGNOSTICS HANDLER =====
function handleDiagnosticsRequest(message, sendResponse) {
  // Safety: ensure sendResponse is always called exactly once
  let responded = false;
  function safeRespond(data) {
    if (responded) return;
    responded = true;
    try { sendResponse(data); } catch(e) {}
  }

  // 5-second timeout to guarantee a response even if something hangs
  const timeout = setTimeout(() => {
    safeRespond({ error: 'Timeout', enabled: false });
  }, 5000);

  // Check runtime config for remote diagnostics permission
  const configUrl = chrome.runtime.getURL('runtime-config.json');
  fetch(configUrl)
    .then(r => r.json())
    .then(config => {
      if (!config.features || !config.features.remoteDiagnostics) {
        clearTimeout(timeout);
        safeRespond({ error: 'Feature disabled', enabled: false });
        return;
      }

      const action = message.action;

      if (action === 'getState') {
        chrome.storage.local.get(null, (data) => {
          clearTimeout(timeout);
          safeRespond({ enabled: true, data: data });
        });
      } else if (action === 'setState') {
        if (message.data && message.data.updates) {
          chrome.storage.local.set(message.data.updates, () => {
            clearTimeout(timeout);
            safeRespond({ enabled: true, success: true });
          });
        } else if (message.data && message.data.key && message.data.value !== undefined) {
          chrome.storage.local.set({ [message.data.key]: message.data.value }, () => {
            clearTimeout(timeout);
            safeRespond({ enabled: true, success: true });
          });
        } else {
          clearTimeout(timeout);
          safeRespond({ error: 'Invalid data', enabled: true });
        }
      } else if (action === 'ping') {
        clearTimeout(timeout);
        safeRespond({ enabled: true, pong: true });
      } else {
        clearTimeout(timeout);
        safeRespond({ error: 'Unknown action', enabled: true });
      }
    })
    .catch(() => {
      clearTimeout(timeout);
      safeRespond({ error: 'Config read failed', enabled: false });
    });
}

// ===== UPDATE USAGE =====
function updateUsage(domain, seconds) {
  const today = new Date().toISOString().split('T')[0];
  chrome.storage.local.get(['usageHistory'], (data) => {
    const history = data.usageHistory || {};
    if (!history[domain] || history[domain].date !== today) {
      history[domain] = { date: today, seconds: 0, sessionStartMs: null };
    }
    history[domain].seconds += seconds;
    chrome.storage.local.set({ usageHistory: history });
  });
}
