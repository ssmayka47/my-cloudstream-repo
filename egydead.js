// Egydead (tv10.egydead.live) for VyseTV — Arabic-subtitled films and series.
// Flow: search the site → open the watch page with POST View=1 → read the server buttons →
// a MegaMax iframe expands into its mirror list (Inertia partial "streams") → every supported
// embed host is resolved to a direct HLS/MP4 URL. Only 720p–1080p links are kept.
var ED_BASE = 'https://tv10.egydead.live';
var ED_UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
// The site rotates mirror numbers (tv10 → tv12 …) with a redirect; follow whichever host answered.
var ED_LIVE = '';

function edBase() {
  return ED_LIVE || ED_BASE;
}

function edRemember(r) {
  var m = /^(https?:\/\/[^\/]+)/i.exec((r && r.url) || '');
  if (m && /egydead\./i.test(m[1])) ED_LIVE = m[1];
  return edBase();
}

function edPad2(n) {
  n = parseInt(n, 10);
  if (isNaN(n) || n < 0) n = 0;
  return (n < 10 ? '0' : '') + n;
}

function edHost(url) {
  var m = /^https?:\/\/([^\/?#]+)/i.exec(String(url || ''));
  return m ? m[1].toLowerCase() : '';
}

function edHtmlHeaders(extra) {
  var h = {
    'User-Agent': ED_UA,
    'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
    'Accept-Language': 'ar,en-US;q=0.8,en;q=0.7'
  };
  if (extra) for (var k in extra) if (Object.prototype.hasOwnProperty.call(extra, k)) h[k] = extra[k];
  return h;
}

function edIsPostUrl(url) {
  return !/\/(episode|serie|season|quality|category|tag|actor|author|page|wp-|feed|assembly|collection|collections|story|stories|list|genre|country|language)\//i.test(String(url || ''));
}

// Sites write sequels as digits ("Dune Part 2") while TMDB sends words ("Dune: Part Two").
var ED_NUM_WORDS = { one: '1', two: '2', three: '3', four: '4', five: '5', six: '6', seven: '7', eight: '8', nine: '9', ten: '10' };

function edNumSwap(t) {
  var s = String(t || ''), hit = false;
  var out = s.replace(/\b(one|two|three|four|five|six|seven|eight|nine|ten)\b/gi, function (m) {
    hit = true;
    return ED_NUM_WORDS[m.toLowerCase()];
  });
  if (hit) return out;
  out = s.replace(/\b(\d{1,2})\b/g, function (m) {
    for (var k in ED_NUM_WORDS) {
      if (ED_NUM_WORDS[k] === m) { hit = true; return k.charAt(0).toUpperCase() + k.slice(1); }
    }
    return m;
  });
  return hit ? out : '';
}

function edWithNumVariants(q) {
  var extra = [];
  [q.title, q.originalTitle].forEach(function (t) {
    if (!t) return;
    var v = edNumSwap(t);
    if (v && v !== t && extra.indexOf(v) < 0) extra.push(v);
  });
  if (!extra.length) return q;
  var c = {};
  for (var k in q) if (Object.prototype.hasOwnProperty.call(q, k)) c[k] = q[k];
  c.titles = (q.titles || []).concat(extra);
  return c;
}

// ── search ──────────────────────────────────────────────────────────────────────────────────────
async function edSearch(text) {
  var r = await http(edBase() + '/?s=' + encodeURIComponent(text), { headers: edHtmlHeaders(), timeout: 12000 });
  if (r.status !== 200 || !r.text) return [];
  var base = edRemember(r);
  var doc = parseHtml(r.text), out = [], seen = {};
  var links = doc.select('li.movieItem a[href]');
  for (var i = 0; i < links.length; i++) {
    var a = links[i], href = a.attr('href') || '';
    if (!href) continue;
    if (href.indexOf('//') === 0) href = 'https:' + href;
    else if (href.indexOf('/') === 0) href = base + href;
    if (!/^https?:\/\/[^\/]*egydead\./i.test(href)) continue;
    if (seen[href]) continue;
    var t = a.attr('title');
    if (!t) { var h = a.selectFirst('h1'); t = h ? h.text() : ''; }
    if (!t) continue;
    seen[href] = 1;
    out.push({ name: t, url: href });
  }
  return out;
}

async function edFindMovie(q) {
  var t0 = Date.now();
  q = edWithNumVariants(q);
  var qs = searchQueries(q).slice(0, 6);
  for (var i = 0; i < qs.length; i++) {
    if (Date.now() - t0 > 12000) break;
    var items = await edSearch(qs[i]);
    if (!items.length) continue;
    var posts = items.filter(function (it) { return edIsPostUrl(it.url); });
    var hit = bestMatch(posts, q, function (it) { return it.name; });
    if (hit) return hit.url;
  }
  if (q.imdbId) {
    try {
      var res = await searchByImdb(q,
        async function (t) { return (await edSearch(t)).filter(function (it) { return edIsPostUrl(it.url); }); },
        async function (it) { var r = await http(it.url, { headers: edHtmlHeaders(), timeout: 12000 }); return r.text || ''; });
      if (res && res.item) return res.item.url;
    } catch (e) {}
  }
  return null;
}

async function edFindEpisode(q) {
  var t0 = Date.now();
  q = edWithNumVariants(q);
  var s = edPad2(q.season), e = edPad2(q.episode);
  var tail = new RegExp('-s' + s + 'e' + e + '\\/?$', 'i');
  var qs = searchQueries(q).slice(0, 6);
  var serieHit = null, tries = 0;
  for (var i = 0; i < qs.length && tries < 4; i++) {
    if (Date.now() - t0 > 11000) break;
    var items = await edSearch(qs[i]);
    if (!items.length) continue;
    tries++;
    var eps = items.filter(function (it) { return /\/episode\//i.test(it.url) && tail.test(it.url); });
    var ep = bestMatch(eps, q, function (it) { return it.name; });
    if (ep) return ep.url;
    if (!serieHit) {
      var series = items.filter(function (it) { return /\/serie\//i.test(it.url); });
      serieHit = bestMatch(series, q, function (it) { return it.name; });
    }
    if (serieHit) break;
  }
  if (!serieHit) return null;
  var m = /\/serie\/([^\/?#]+)/i.exec(serieHit.url);
  if (!m) return null;
  var stem = decodeURIComponent(m[1]).replace(/-\d{4}$/, '');
  if (!stem) return null;
  // Derived episode URL: /episode/<show-stem>-sXXeYY/
  var site = edBase();
  var guess = site + '/episode/' + stem + '-s' + s + 'e' + e + '/';
  var gr = await http(guess, { headers: edHtmlHeaders({ Referer: serieHit.url }), timeout: 12000 });
  edRemember(gr);
  if (gr.status === 200 && /watchNow|serversList/i.test(gr.text || '')) return guess;
  // Season page fallback
  site = edBase();
  var sr = await http(site + '/season/' + stem + '-s' + s + '/', { headers: edHtmlHeaders(), timeout: 12000 });
  edRemember(sr);
  if (sr.status === 200 && sr.text) {
    var as = parseHtml(sr.text).select('a[href]'), found = '';
    for (var j = 0; j < as.length; j++) {
      var href = as[j].attr('href') || '';
      if (/\/episode\//i.test(href) && tail.test(href)) {
        found = href.indexOf('//') === 0 ? 'https:' + href : href.indexOf('/') === 0 ? edBase() + href : href;
        break;
      }
    }
    if (found) return found;
  }
  return null;
}

// ── watch page → server buttons ─────────────────────────────────────────────────────────────────
async function edWatchServers(pageUrl) {
  var om = /^https?:\/\/[^\/]+/i.exec(pageUrl);
  var r = await http(pageUrl, {
    method: 'POST',
    headers: edHtmlHeaders({
      'Content-Type': 'application/x-www-form-urlencoded',
      'Referer': pageUrl,
      'Origin': om ? om[0] : edBase()
    }),
    body: 'View=1',
    timeout: 15000
  });
  edRemember(r);
  if (r.status !== 200 || !r.text) return [];
  var lis = parseHtml(r.text).select('li[data-link]'), out = [], seen = {};
  for (var i = 0; i < lis.length; i++) {
    var link = (lis[i].attr('data-link') || '').trim();
    if (!/^https?:\/\//i.test(link) || seen[link]) continue;
    seen[link] = 1;
    var name = lis[i].text() || 'server';
    out.push({ url: link, name: name });
  }
  return out;
}

// ── MegaMax iframe → mirrors (Inertia partial reload) ───────────────────────────────────────────
function edIsMegaMax(url) {
  return /^https?:\/\/[^\/]+\/iframe\/[A-Za-z0-9]+/i.test(String(url || ''));
}

function edInertiaHeaders(version) {
  return {
    'User-Agent': ED_UA,
    'Accept': 'text/html, application/xhtml+xml',
    'Accept-Language': 'en-US,en;q=0.9',
    'Referer': edBase() + '/',
    'X-Inertia': 'true',
    'X-Inertia-Version': version,
    'X-Inertia-Partial-Component': 'files/mirror/video',
    'X-Inertia-Partial-Data': 'streams',
    'X-Requested-With': 'XMLHttpRequest'
  };
}

async function edMegaMax(url) {
  var r = await http(url, { headers: edHtmlHeaders({ Referer: edBase() + '/' }), timeout: 15000 });
  if (r.status !== 200 || !r.text) return [];
  var base = r.url || url;
  var m = /"version"\s*:\s*"([^"]+)"/.exec(r.text);
  var pr = await http(base, { headers: edInertiaHeaders(m ? m[1] : '0'), timeout: 15000 });
  if (pr.status === 409 && pr.headers && pr.headers['x-inertia-version']) {
    pr = await http(base, { headers: edInertiaHeaders(pr.headers['x-inertia-version']), timeout: 15000 });
  }
  if (pr.status !== 200 || !pr.text) return [];
  var j;
  try { j = JSON.parse(pr.text); } catch (e) { return []; }
  var data = j && j.props && j.props.streams && j.props.streams.data;
  if (!data || !data.length) return [];
  var out = [];
  for (var i = 0; i < data.length; i++) {
    var st = data[i] || {};
    var h = edQualityOf(st.label, st.resolution);
    var mirrors = st.mirrors || [];
    for (var k = 0; k < mirrors.length; k++) {
      var mir = mirrors[k] || {}, link = String(mir.link || '');
      if (link.indexOf('//') === 0) link = 'https:' + link;
      else if (link.indexOf('/') === 0) link = 'https://' + edHost(base) + link;
      if (!/^https?:\/\//i.test(link)) continue;
      out.push({ url: link, name: String(mir.driver || ''), quality: h, note: String(st.label || ''), from: base });
    }
  }
  return out;
}

// ── quality ─────────────────────────────────────────────────────────────────────────────────────
// Height in pixels read from a label like "804p (source)" / "1080p" or a resolution "1920x804".
function edQualityOf(label, res) {
  var m = /(\d{3,4})\s*p\b/i.exec(String(label || ''));
  if (m) return parseInt(m[1], 10);
  m = /(\d{3,4})\s*x\s*(\d{3,4})/i.exec(String(res || ''));
  if (m) return parseInt(m[2], 10);
  m = /(\d{3,4})\s*p\b/i.exec(String(res || ''));
  if (m) return parseInt(m[1], 10);
  return 0;
}

function edBestQualityLabel(text) {
  var m = /qualityLabels["']?\s*:\s*\{([^}]*)\}/i.exec(String(text || ''));
  if (!m) return 0;
  var re = /(\d{3,4})\s*p/gi, best = 0, x;
  while ((x = re.exec(m[1]))) {
    var h = parseInt(x[1], 10);
    if (h > best) best = h;
  }
  return best;
}

// Widescreen "804p" files are 1080p-class (1920x804); everything >= 800 is classed 1080p.
function edNormQ(h) {
  if (!h) return '';
  if (h >= 800) return '1080p';
  if (h >= 700) return '720p';
  return h + 'p';
}

// Keep only links that are 720p–1080p; unknown height is kept.
function edAcceptQ(h) {
  return !h || (h >= 700 && h <= 1080);
}

// ── Dean Edwards p,a,c,k,e,d unpacker (uqload, mixdrop and friends) ─────────────────────────────
function edReadJsString(src, start) {
  var q = src.charAt(start), i = start + 1, raw = '';
  while (i < src.length) {
    var c = src.charAt(i);
    if (c === '\\') { raw += c + src.charAt(i + 1); i += 2; continue; }
    if (c === q) return { raw: raw, end: i + 1 };
    raw += c;
    i++;
  }
  return null;
}

function edJsUnescape(raw) {
  return String(raw).replace(/\\(x[0-9a-fA-F]{2}|u[0-9a-fA-F]{4}|[\s\S])/g, function (m, e) {
    if (e.charAt(0) === 'x' || e.charAt(0) === 'u') return String.fromCharCode(parseInt(e.slice(1), 16));
    if (e === 'n') return '\n';
    if (e === 'r') return '\r';
    if (e === 't') return '\t';
    if (e === 'b') return '\b';
    if (e === 'f') return '\f';
    if (e === 'v') return '\v';
    if (e === '0') return '\0';
    if (e === '\n') return '';
    return e;
  });
}

function edToBase(n, a) {
  var digits = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
  if (a === 10) return String(n);
  var sign = '', out = '';
  if (n < 0) { sign = '-'; n = -n; }
  while (n > 0) { out = digits.charAt(n % a) + out; n = Math.floor(n / a); }
  return sign + (out || '0');
}

function edUnpackOne(src, at) {
  var brace = src.indexOf('}(', at);
  if (brace < 0) return '';
  var j = brace + 2, i;
  for (i = 0; i < 8; i++) { if (!/\s/.test(src.charAt(j))) break; j++; }
  var ch = src.charAt(j);
  if (ch !== '"' && ch !== "'") return '';
  var p = edReadJsString(src, j);
  if (!p) return '';
  j = p.end;
  while (j < src.length && /\s/.test(src.charAt(j))) j++;
  if (src.charAt(j) !== ',') return '';
  j++;
  var m = /^\s*(\d+)/.exec(src.slice(j, j + 16));
  if (!m) return '';
  var a = parseInt(m[1], 10);
  j += m[0].length;
  if (src.charAt(j) !== ',') return '';
  j++;
  m = /^\s*(\d+)/.exec(src.slice(j, j + 16));
  if (!m) return '';
  var c = parseInt(m[1], 10);
  j += m[0].length;
  if (src.charAt(j) !== ',') return '';
  j++;
  while (j < src.length && /\s/.test(src.charAt(j))) j++;
  ch = src.charAt(j);
  if (ch !== '"' && ch !== "'") return '';
  var kr = edReadJsString(src, j);
  if (!kr) return '';
  var words = edJsUnescape(kr.raw).split('|');
  var code = edJsUnescape(p.raw);
  for (var n = c - 1; n >= 0; n--) {
    var w = words[n];
    if (w === undefined || w === '') continue;
    var tok = edToBase(n, a);
    if (tok === '0' || !/^[0-9A-Za-z]+$/.test(tok)) continue;
    code = code.replace(new RegExp('\\b' + tok + '\\b', 'g'), function () { return w; });
  }
  return code;
}

function edUnpack(text) {
  var src = String(text || ''), out = [], at = 0, rounds = 0;
  var markers = ['eval(function(p,a,c,k,e,d)', 'eval(function(p,a,c,k,e,r)'];
  while (rounds < 4) {
    var hit = -1, mlen = 0;
    for (var k = 0; k < markers.length; k++) {
      var x = src.indexOf(markers[k], at);
      if (x >= 0 && (hit < 0 || x < hit)) { hit = x; mlen = markers[k].length; }
    }
    if (hit < 0) break;
    var r = edUnpackOne(src, hit);
    if (r) out.push(r);
    at = hit + mlen;
    rounds++;
  }
  return out.join('\n');
}

// ── embed host extractors ───────────────────────────────────────────────────────────────────────
function edDriverFor(url, hint) {
  var h = edHost(url), n = String(hint || '').toLowerCase();
  if (/mixdr|mixdrop/.test(h) || /mixdrop/.test(n)) return 'mixdrop';
  if (/dood|playmogo|my3cloud|ds2play|dsvplay/.test(h) || /dood/.test(n)) return 'doodstream';
  if (/uqload/.test(h) || /uqload/.test(n)) return 'uqload';
  if (/streamruby|stmruby/.test(h) || /streamruby/.test(n)) return 'streamruby';
  if (/vidara/.test(h) || /vidara/.test(n)) return 'vidara';
  if (/voe\./.test(h) || /^voe\b/.test(n)) return 'voe';
  if (/hgcloud|streamwish|streamhg|morencius|earnvids|vidhide|vibuxer|audinifer|hanerix|awish/.test(h) || /streamhg|streamwish|earnvids|vidhide/.test(n)) return 'vidhide';
  return '';
}

function edDriverName(d) {
  if (d === 'mixdrop') return 'Mixdrop';
  if (d === 'doodstream') return 'DoodStream';
  if (d === 'uqload') return 'Uqload';
  if (d === 'streamruby') return 'StreamRuby';
  if (d === 'vidara') return 'Vidara';
  if (d === 'voe') return 'VOE';
  if (d === 'vidhide') return 'StreamHG';
  return d;
}

// VOE: a JSON script tag, rot13'd, with junk markers, base64, shifted by three, reversed, base64 again.
function edRot13(s) {
  return String(s).replace(/[a-zA-Z]/g, function (c) {
    var ch = c.charCodeAt(0), top = ch <= 90 ? 90 : 122, z = ch + 13;
    return String.fromCharCode(top >= z ? z : z - 26);
  });
}

function edB64(s) {
  try { return atob(String(s).replace(/[^A-Za-z0-9+\/=]/g, '')); } catch (e) { return ''; }
}

function edVoeStream(html) {
  var m = /<script type="application\/json">\["(.*?)"\]<\/script>/.exec(html);
  if (!m) {
    var plain = /https?:\/\/[^\s"'`]+\.m3u8[^\s"'`]*/.exec(html);
    return plain ? plain[0] : '';
  }
  var s = edRot13(m[1]);
  var junk = ['@$', '^^', '~@', '%?', '*~', '!!', '#&'];
  for (var i = 0; i < junk.length; i++) s = s.split(junk[i]).join('');
  var once = edB64(s);
  if (!once) return '';
  var shifted = '';
  for (var k = 0; k < once.length; k++) shifted += String.fromCharCode((once.charCodeAt(k) - 3) & 0xff);
  var rev = shifted.split('').reverse().join('');
  var data = edB64(rev);
  if (!data) return '';
  try {
    var j = JSON.parse(data);
    var u = j && (j.file || j.source || '');
    return typeof u === 'string' ? u : '';
  } catch (e) { return ''; }
}

async function edExtractVoe(embed) {
  var r = await http(embed, { headers: edHtmlHeaders({ Referer: edBase() + '/' }), timeout: 15000 });
  if (r.status !== 200 || !r.text) return [];
  var html = r.text;
  var nx = /window\.location\.href\s*=\s*['"](https?:\/\/[^'"]+)['"]/.exec(html);
  if (nx) {
    var r2 = await http(nx[1], { headers: edHtmlHeaders({ Referer: embed }), timeout: 15000 });
    if (r2.status === 200 && r2.text) { html = r2.text; embed = nx[1]; }
  }
  var url = edCleanUrl(edVoeStream(html));
  if (!url || !/^https?:\/\//i.test(url)) return [];
  return [{ url: url, type: /\.m3u8(\?|$)/i.test(url) ? 'hls' : 'mp4', quality: 0, headers: { Referer: 'https://voe.sx/' } }];
}

// StreamHG / EarnVids / VidHide family: obfuscated landing page with a packed eval that sets
// `links = {hls4, hls3, hls2}` and jwplayer picks `links.hls4 || links.hls3 || links.hls2`.
// (The hgcloud.to loader page computes its real host inside obfuscated JS — not evaluated here.)
async function edExtractVidhide(embed) {
  var r = await http(embed, { headers: edHtmlHeaders({ Referer: edBase() + '/' }), timeout: 15000 });
  if (r.status !== 200 || !r.text) return [];
  var pageUrl = r.url || embed, html = r.text;
  if (!/eval\s*\(\s*function|var\s+links\s*=/.test(html)) {
    var nx = /(?:window\.)?location\.href\s*=\s*['"](https?:\/\/[^'"]+)['"]/.exec(html) ||
             /(?:window\.)?location\.replace\(\s*['"](https?:\/\/[^'"]+)['"]\s*\)/.exec(html);
    if (nx && nx[1] !== pageUrl) {
      var r2 = await http(nx[1], { headers: edHtmlHeaders({ Referer: pageUrl }), timeout: 15000 });
      if (r2.status === 200 && r2.text) { html = r2.text; pageUrl = r2.url || nx[1]; }
    }
  }
  var text = html + '\n' + edUnpack(html);
  var links = {};
  var lm = /var\s+links\s*=\s*(\{[\s\S]*?\})\s*;/.exec(text);
  if (lm) { try { links = JSON.parse(lm[1].replace(/\\\//g, '/')); } catch (e) { links = {}; } }
  var ref = /file\s*:\s*links\.(\w+)\s*\|\|\s*links\.(\w+)\s*\|\|\s*links\.(\w+)/.exec(text);
  var order = ref ? [ref[1], ref[2], ref[3]] : ['hls4', 'hls3', 'hls2'];
  var url = '';
  for (var i = 0; i < order.length && !url; i++) {
    if (links[order[i]]) url = edCleanUrl(links[order[i]]);
  }
  if (!url) {
    var fm = /sources\s*:\s*\[\s*\{\s*file\s*:\s*["']([^"']+)["']/.exec(text) ||
             /["'](https?:\/\/[^"']+\.m3u8[^"']*)["']/.exec(text);
    if (fm) url = edCleanUrl(fm[1]);
  }
  if (!url) return [];
  if (url.indexOf('//') === 0) url = 'https:' + url;
  else if (url.charAt(0) === '/') {
    var om = /^https?:\/\/[^\/]+/i.exec(pageUrl);
    if (!om) return [];
    url = om[0] + url;
  }
  var q = 0;
  var qm = /qualityLabels["']?\s*:\s*\{([^}]*)\}/.exec(text);
  if (qm) {
    var labs = qm[1].match(/\d{3,4}p/g) || [];
    for (var j = 0; j < labs.length; j++) {
      var v = parseInt(labs[j], 10);
      if (v > q) q = v;
    }
  }
  return [{ url: url, type: /\.txt(\?|$)/i.test(url) || /\.m3u8(\?|$)/i.test(url) ? 'hls' : 'hls', quality: q, headers: { Referer: pageUrl } }];
}

function edCleanUrl(u) {
  return String(u || '').replace(/\\\//g, '/').replace(/&amp;/g, '&').replace(/^\s+|\s+$/g, '');
}

async function edExtractStreamRuby(embed) {
  var r = await http(embed, { headers: edHtmlHeaders({ Referer: edBase() + '/' }), timeout: 15000 });
  if (r.status !== 200 || !r.text) return [];
  var text = r.text + '\n' + edUnpack(r.text);
  var m = /sources\s*:\s*\[\s*\{\s*file\s*:\s*["']([^"']+)["']/.exec(text) ||
          /["'](https?:\/\/[^"']+\.m3u8[^"']*)["']/.exec(text);
  if (!m) return [];
  var url = edCleanUrl(m[1]);
  var h = edBestQualityLabel(text);
  // StreamRuby's CDN rejects playlist requests that carry no Accept-Language header (403).
  return [{ url: url, type: 'hls', quality: h, headers: { Referer: embed, 'Accept-Language': 'ar,en-US;q=0.8,en;q=0.7' } }];
}

async function edExtractUqload(embed) {
  var r = await http(embed, { headers: edHtmlHeaders({ Referer: edBase() + '/' }), timeout: 15000 });
  if (r.status !== 200 || !r.text) return [];
  var text = r.text + '\n' + edUnpack(r.text);
  var m = /sources\s*:\s*\[\s*\{\s*file\s*:\s*["']([^"']+)["']/.exec(text) ||
          /["'](https?:\/\/[^"']+\.m3u8[^"']*)["']/.exec(text);
  if (!m) return [];
  var h = edBestQualityLabel(text);
  return [{ url: edCleanUrl(m[1]), type: 'hls', quality: h, headers: { Referer: embed, 'Accept-Language': 'ar,en-US;q=0.8,en;q=0.7' } }];
}

async function edExtractMixdrop(embed) {
  var r = await http(embed, { headers: edHtmlHeaders({ Referer: edBase() + '/' }), timeout: 15000 });
  if (r.status !== 200 || !r.text) return [];
  var cand = [edUnpack(r.text), r.text], url = '';
  for (var i = 0; i < cand.length && !url; i++) {
    var m = /MDCore\.wurl\s*=\s*["']([^"']+)["']/.exec(cand[i]);
    if (m && m[1].replace(/\s+/g, '').length > 8) { url = m[1]; break; }
    m = /["']((?:https?:)?\/\/[^"']+\.mp4\?[^"']*)["']/.exec(cand[i]);
    if (m) url = m[1];
  }
  if (!url) return [];
  url = edCleanUrl(url);
  if (url.indexOf('//') === 0) url = 'https:' + url;
  return [{ url: url, type: 'mp4', quality: 0, headers: { Referer: (r.url || embed) } }];
}

async function edExtractVidara(embed) {
  var r = await http(embed, { headers: edHtmlHeaders({ Referer: edBase() + '/' }), timeout: 15000 });
  var pageUrl = (r && r.url) || embed, host = edHost(pageUrl) || edHost(embed);
  var m = /\/e\/([A-Za-z0-9]+)/.exec(pageUrl) || /\/e\/([A-Za-z0-9]+)/.exec(embed);
  if (!m || !host) return [];
  var pr = await http('https://' + host + '/api/stream', {
    method: 'POST',
    headers: {
      'User-Agent': ED_UA,
      'Referer': pageUrl,
      'Origin': 'https://' + host,
      'Accept': 'application/json'
    },
    body: { filecode: m[1], device: 'web', codecs: ['avc1.640028', 'h264'] },
    timeout: 15000
  });
  if (pr.status !== 200 || !pr.text) return [];
  var j;
  try { j = JSON.parse(pr.text); } catch (e) { return []; }
  if (!j || !j.streaming_url) return [];
  var url = edCleanUrl(j.streaming_url);
  return [{ url: url, type: /\.m3u8(\?|$)/i.test(url) ? 'hls' : 'mp4', quality: 0, headers: { Referer: pageUrl } }];
}

async function edExtractDood(embed) {
  var r = await http(embed, { headers: edHtmlHeaders({ Referer: edBase() + '/' }), timeout: 15000 });
  if (r.status !== 200 || !r.text) return [];
  var pageUrl = r.url || embed;
  var pm = /\/pass_md5\/[A-Za-z0-9_\/\-]+/.exec(r.text);
  if (!pm) return [];
  var path = pm[0], token = path.substring(path.lastIndexOf('/') + 1);
  var om = /^https?:\/\/[^\/]+/i.exec(pageUrl);
  if (!om) return [];
  var tr = await http(om[0] + path, {
    headers: { 'User-Agent': ED_UA, 'Referer': pageUrl, 'Accept': '*/*' },
    timeout: 15000
  });
  if (tr.status !== 200) return [];
  var base = String(tr.text || '').replace(/^\s+|\s+$/g, '');
  if (!/^https?:\/\//i.test(base)) return [];
  var chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789', rand = '';
  for (var i = 0; i < 10; i++) rand += chars.charAt(Math.floor(Math.random() * chars.length));
  var url = edCleanUrl(base) + rand + '?token=' + token + '&expiry=' + Date.now();
  return [{ url: url, type: 'mp4', quality: 0, headers: { Referer: pageUrl } }];
}

// ── entry point ─────────────────────────────────────────────────────────────────────────────────
async function getStreams(q) {
  if (!q) return [];
  var isTv = !!(q.isTv || q.type === 'tv');
  var page = isTv ? await edFindEpisode(q) : await edFindMovie(q);
  if (!page) return [];
  var servers = await edWatchServers(page);
  if (!servers.length) return [];

  var megas = [], directs = [];
  for (var i = 0; i < servers.length; i++) {
    if (edIsMegaMax(servers[i].url)) megas.push(servers[i]);
    else directs.push(servers[i]);
  }

  // MegaMax embeds run in parallel; each expands to its list of mirrors
  var expanded = [];
  var megaLists = await Promise.all(megas.map(function (s) { return edMegaMax(s.url); }));
  for (var k = 0; k < megaLists.length; k++) {
    for (var x = 0; x < megaLists[k].length; x++) expanded.push(megaLists[k][x]);
  }
  // Direct server buttons on the watch page (Mixdrop, DoodStream, StreamHG, …)
  for (var d = 0; d < directs.length; d++) {
    expanded.push({ url: directs[d].url, name: directs[d].name, quality: 0, note: '', from: page });
  }

  // Keep supported hosts inside 720p–1080p, deduped
  var seenEmbed = {}, tasks = [];
  for (var n = 0; n < expanded.length; n++) {
    var it = expanded[n];
    var drv = edDriverFor(it.url, it.name);
    if (!drv) continue;
    if (it.quality && !edAcceptQ(it.quality)) continue;
    if (seenEmbed[it.url]) continue;
    seenEmbed[it.url] = 1;
    tasks.push({ driver: drv, url: it.url, quality: it.quality, note: it.note, from: it.from, name: it.name });
  }
  if (!tasks.length) return [];

  var rank = { 'streamruby': 1, 'uqload': 2, 'vidara': 3, 'vidhide': 4, 'voe': 5, 'mixdrop': 6, 'doodstream': 7 };
  var chunks = await Promise.all(tasks.map(async function (t) {
    var got = [];
    try {
      if (t.driver === 'streamruby') got = await edExtractStreamRuby(t.url);
      else if (t.driver === 'uqload') got = await edExtractUqload(t.url);
      else if (t.driver === 'vidara') got = await edExtractVidara(t.url);
      else if (t.driver === 'voe') got = await edExtractVoe(t.url);
      else if (t.driver === 'vidhide') got = await edExtractVidhide(t.url);
      else if (t.driver === 'mixdrop') got = await edExtractMixdrop(t.url);
      else if (t.driver === 'doodstream') got = await edExtractDood(t.url);
    } catch (e) { got = []; }
    var out = [];
    for (var i = 0; i < got.length; i++) {
      var g = got[i] || {};
      if (!g.url || !/^https?:\/\//i.test(g.url)) continue;
      var h = g.quality || t.quality || 0;
      if (h && !edAcceptQ(h)) continue;
      out.push({
        url: g.url,
        type: g.type,
        quality: h ? edNormQ(h) : 'Auto',
        server: 'Egydead ' + edDriverName(t.driver),
        label: t.note ? t.note : '',
        headers: g.headers || { Referer: t.url },
        _h: h || 0,
        _rank: rank[t.driver] || 9,
        _i: out.length
      });
    }
    return out;
  }));

  var all = [];
  for (var c = 0; c < chunks.length; c++) {
    for (var j = 0; j < chunks[c].length; j++) {
      var s = chunks[c][j];
      s._ord = all.length;
      all.push(s);
    }
  }
  // 1080p before 720p before Auto; within a class keep the stable driver order
  all.sort(function (a, b) {
    var qa = a._h || (a.quality === '1080p' ? 1000 : a.quality === '720p' ? 750 : 500);
    var qb = b._h || (b.quality === '1080p' ? 1000 : b.quality === '720p' ? 750 : 500);
    if (qb !== qa) return qb - qa;
    if (a._rank !== b._rank) return a._rank - b._rank;
    return a._ord - b._ord;
  });
  var seen = {}, final = [];
  for (var z = 0; z < all.length; z++) {
    var st = all[z];
    if (seen[st.url]) continue;
    seen[st.url] = 1;
    final.push({
      url: st.url,
      type: st.type,
      quality: st.quality,
      server: st.server,
      label: st.label,
      headers: st.headers
    });
  }
  return final;
}
