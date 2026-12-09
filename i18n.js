/*!
 * i18n.template.js v2.1 — KO/EN bilingual overlay, zero network requests.
 *
 *   <script src="./i18n.js" data-base="ko" data-slot=".topbar__inner" data-theme="light" defer></script>
 *
 * Language resolution, highest priority first:
 *   1. URL            ?lang=ko | ?lang=en      (explicit; remembered for this browser)
 *   2. localStorage   i18n-lang                (the visitor pressed KO | EN)
 *   3. automatic      timezone Asia/Seoul or navigator.language "ko*" → ko, else en
 * Search/preview bots are left on the base language so the Korean original stays indexed.
 *
 * The KO/EN control sits in the header (data-slot); on ≤640px, or inside a header that
 * has backdrop-filter/transform, it moves to <body> as a fixed 44×44 pill (a fixed child
 * of a filtered element would be positioned by that element, not the viewport).
 * <html lang> and data-lang are set synchronously so hub-nav.js (which watches them)
 * follows without extra wiring.
 *
 * Dictionary keys are Korean strings exactly as rendered; values are the English edition.
 * Inline markup (<em>, <b>, <a>) is allowed in values.
 */
(function () {
  'use strict';

  var DICT = {
"01 — 두 판": "01 — Versions",
"02 — 점수": "02 — Score",
"03 — 대조표": "03 — Comparison",
"04 — 법정 항목": "04 — Required items",
"05 — 할 일": "05 — To do",
"06 — 보고서": "06 — Report",
"07 — 규칙": "07 — Rules",
"CSV 저장": "Save CSV",
"GitHub 저장소": "GitHub repository",
"MIT 라이선스": "MIT licence",
"Markdown 저장": "Save Markdown",
"NoticeWatch 홈": "NoticeWatch home",
"Two versions, one table": "Two versions, one table",
"© 2026 송창기 · MIT License · 개인정보 처리 없음(no server)": "© 2026 Song Changgi · MIT License · no personal data processed (no server)",
"· 외부 CDN 0 · 정적 페이지": "· no external CDN · static page",
"「개인정보 보호법」 제30조가 요구하는 고지 항목을 취지대로 열 가지로 나눠 두 판에서 찾습니다. 제3자 제공·위탁은 해당 조항이 있는 경우에만 필수로 셉니다.": "The disclosures required by Article 30 of the Personal Information Protection Act are split into ten items and looked for in both versions. Third-party provision and outsourcing count as required only when the earlier version has them.",
"강화": "Tighter",
"강화·완화는 방향일 뿐": "Tighter and looser are directions only",
"개인정보 처리방침의 개정 전·후를 조항 단위로 맞대어 바뀐 문장과 빠진 법정 항목을 찾는 정적 페이지입니다. 문서를 고치거나 어디로 보내지 않습니다.": "A static page that pairs clauses of a privacy notice before and after revision, marks changed sentences and finds missing required disclosures. It neither edits nor sends your documents.",
"개정 전": "Before",
"개정 전과 후를 나란히 넣으세요": "Put the before and after side by side",
"개정 전과 후의 처리방침을 각각 붙여넣으면 조항을 제목으로 맞대고, 바뀐 문장을": "Paste the notice before and after the revision: NoticeWatch pairs clauses by heading and marks changed sentences as",
"개정 전과 후의 처리방침을 각각 붙여넣으면 조항을 제목으로 맞대고, 바뀐 문장을 <b>추가</b>와 <b>삭제</b>로 표시합니다. 조항이 사라졌는지, 정보주체에게 불리한 방향으로 바뀌었는지, 법이 요구하는 고지 항목이 새 판에 남아 있는지까지 한 화면에서 확인합니다.": "Paste the notice before and after the revision: NoticeWatch pairs clauses by heading and marks changed sentences as <b>added</b> and <b>removed</b>, then shows in one place whether a clause disappeared, whether the change makes things harder for data subjects, and whether the disclosures the law requires remain in the new version.",
"개정 후": "After",
"고지 품질": "Notice quality",
"공고 전에 할 세 가지": "Three things before publishing",
"규칙": "Rules",
"남은 확인 목록": "Remaining checks",
"낮음": "Low",
"내 방침 넣기": "Use my notice",
"네 축": "Four axes",
"높음": "High",
"대조 점수": "Comparison score",
"대조표": "Comparison",
"대조하기": "Compare",
"두 판": "Versions",
"두 판 넣기로 바로 가기": "Skip to the two versions",
"두 판을 겹쳐 놓으면,": "Overlay two versions",
"두 판을 겹쳐 놓으면,<br>빠진 조항이 보인다": "Overlay two versions<br>and the missing clause shows",
"로 표시합니다. 조항이 사라졌는지, 정보주체에게 불리한 방향으로 바뀌었는지, 법이 요구하는 고지 항목이 새 판에 남아 있는지까지 한 화면에서 확인합니다.": "removed, then shows in one place whether a clause disappeared, whether the change makes things harder for data subjects, and whether the disclosures the law requires remain in the new version.",
"만든 사람": "Built by",
"무엇을 맞대고, 무엇은 판정하지 않는가": "What is compared, and what is not judged",
"문서는 남지 않는다": "Documents are not kept",
"문장 복사": "Copy the text",
"문장마다 그 판단이 나온 조건(조항 수·맞댄 수·판정 규칙)을 함께 적습니다. 이 보고서는 개정의 적법성을 판정하지 않고, 확인할 자리와 근거만 남깁니다.": "Every sentence carries the conditions behind it (clauses, pairs, rules). This report does not judge whether the revision is lawful; it records what to check and why.",
"바뀐 것을 문장으로": "Put the change into sentences",
"바뀐 곳": "What changed",
"바닥글 링크": "Footer links",
"바로 대조하기": "Compare the sample",
"발견한 것": "What was found",
"방향": "Direction",
"버전": "Version",
"법정 항목": "Required items",
"법정 항목 검사는 문서에 그 낱말이 있는지를 봅니다. 조항이 있어도 내용이 비어 있거나 다른 누리집으로 미루기만 하면 ‘부분’으로 남기고, 고지 품질 축에서 감점합니다. 최종 판단은 개인정보 보호책임자와 법령 검토가 합니다.": "The required-item check looks for the words in the document. A clause that exists but is empty, or that only defers to another site, is kept as 'partial' and loses points on notice quality. The privacy officer and legal review make the final call.",
"변경": "Changed",
"변경 설명": "Change clarity",
"변경 유형 필터": "Change type filter",
"보고서": "Report",
"보유 기간 3년→5년": "Retention 3 → 5 years",
"보통": "Medium",
"보호책임자 조항": "Officer clause",
"붙여넣은 문서는 이 화면에서만 비교합니다. 표본의 기관·인물은 모두 가상입니다.": "Pasted documents are compared on this screen only. The institutions and people in the samples are fictional.",
"붙여넣은 방침은 브라우저 안에서만 비교하고, 대조가 끝나면 아무것도 저장하지 않습니다. 보고서·CSV는 사용자가 직접 저장할 때만 만들어집니다. 표본의 기관·인물·연락처는 모두 가상입니다.": "Pastings are compared inside the browser and nothing is stored when the comparison ends. A report or CSV is created only when you save it. The institutions, people and contacts in the samples are fictional.",
"비우기": "Clear",
"빠진 조항이 보인다": "and the missing clause shows",
"빠진 항목 3 · 삭제 조항 3": "3 items missing · 3 clauses removed",
"사용 안내": "How to use",
"삭제": "Removed",
"새 판에 남아 있어야 할 열 가지": "Ten disclosures the new version should keep",
"설치": "installs",
"신구 대조": "Before and after",
"신설": "Added",
"심각도 필터": "Severity filter",
"와": "and",
"왼쪽이 개정 전, 오른쪽이 개정 후입니다. 빨간 글은 삭제, 초록 글은 추가된 문장입니다. 조항 번호만 바뀐 경우는 문장이 바뀐 것으로 세지 않습니다.": "Left is before, right is after. Red text was removed, green text was added. A clause that only changed number is not counted as a content change.",
"이 개정은 설명이 되는가": "Does this revision explain itself",
"이 도구는 브라우저에서 두 문서를 비교합니다. JavaScript를 켜 주세요.": "This tool compares the two documents in your browser. Please turn on JavaScript.",
"인쇄 · PDF": "Print · PDF",
"전송": "sent",
"전체": "All",
"점 만점": "out of 100",
"점수": "Score",
"점수는 네 축의 합입니다. 점수와 별도로, 이 도구가 판정하지 못한 것(내용이 법령에 맞는지, 실제 처리와 방침이 일치하는지)을 항상 함께 적습니다.": "The score is the sum of four axes. Separately, it always records what this tool cannot judge: whether the content is lawful, and whether practice matches the notice.",
"점수를 가장 많이 잃은 축부터 정합니다. 확인이 끝나면 그 자리에 무엇을 적을지 함께 남깁니다.": "It starts with the axis that lost the most points, and notes what to record once the check is done.",
"제3자 제공 조항": "Third-party clause",
"제목으로 조항을 맞댐": "Clauses paired by heading",
"조항 11 → 8": "11 → 8 clauses",
"조항 정합": "Clause alignment",
"조항 표기(제1조·1.·Ⅰ.)가 있으면 그 단위로 나누고, 없으면 빈 줄로 나눕니다. 조항 제목이 같거나 비슷하면 같은 조항으로 보고 문장 단위로 비교합니다. 문서는 저장되지도 전송되지도 않습니다.": "Clause headings (Article 1, 1., I.) divide the text; without them, blank lines do. Clauses with the same or a similar heading are treated as the same clause and compared sentence by sentence. Nothing is stored or sent.",
"조항 표기(제1조·1.·Ⅰ.)로 문서를 나눈 뒤, 조항 제목이 같으면 같은 조항으로 봅니다. 다르면 제목의 두 글자 묶음이 얼마나 겹치는지(55% 이상)로 짝을 찾고, 그래도 없으면 신설·삭제로 남깁니다. 본문은 문장 단위로 비교합니다.": "The text is split by clause headings; clauses with the same heading are treated as the same clause. Otherwise the best overlap of two-character pairs (55% or more) finds the pair, and anything left becomes added or removed. Bodies are compared sentence by sentence.",
"조항마다 무엇이 빠지고 더해졌나": "What each clause lost and gained",
"주요 섹션": "Main sections",
"처리방침 신구 대조": "Privacy notice comparison",
"추가": "added",
"추가된 문장에 수집·제공·위탁·보유 연장 같은 말이 있으면 ‘강화’, 삭제된 문장에 삭제·중단·축소 같은 말이 있으면 ‘완화’, 보유 기간이 늘면 ‘강화’로 표시합니다. 이는 정보주체에게 유리한지 불리한지를 가리키는 실무 표시이며, 법 위반 여부의 판정이 아닙니다.": "Added text that speaks of collecting, sharing, outsourcing or longer retention is marked tighter; removed text that speaks of deletion, suspension or reduction is marked looser; a longer retention period is marked tighter. These are working signals of advantage or disadvantage to data subjects, not a finding of unlawful processing.",
"판정": "Verdict",
"판정 규칙": "Rules",
"표본 · 한빛기록원 2025 → 2026": "Sample · Hanbit Archives 2025 → 2026",
"표본 — 빠진 조항이 있는 개정": "Sample — a revision that loses clauses",
"표본 — 잘 정비된 개정": "Sample — a well-prepared revision",
"표본 신구 대조 요약": "Sample comparison summary",
"할 일": "To do",
"항목": "Item"
};
  var RULES = [];
  var TITLE_EN = "NoticeWatch — Overlay two versions and the missing clause shows";
  var META_EN = {"og:locale": "en_US", "og:title": "Overlay two versions and the missing clause shows", "og:description": "Compare two versions of a privacy notice clause by clause, mark additions and deletions, and check the statutory disclosures. Documents never leave the browser.", "twitter:title": "NoticeWatch — Overlay two versions and the missing clause shows", "twitter:description": "Clause-by-clause privacy notice comparison — changed sentences, new and removed clauses, missing disclosures. In the browser only.", "description": "Paste two versions of a privacy notice and NoticeWatch pairs clauses, marks added and removed sentences, and checks the statutory disclosures. Documents never leave the browser."};
  var SITE_CSS = "";

  var KO = /[\uac00-\ud7af]/;
  var KO_G = /[\uac00-\ud7af]/g;
  var LS_KEY = 'i18n-lang';
  var BOT = /bot|crawl|spider|slurp|bingpreview|facebookexternalhit|embedly|pinterest|kakaotalk|telegrambot|whatsapp|discordbot/i;

  var script = document.currentScript || document.querySelector('script[src*="i18n.js"]');
  var ds = (script && script.dataset) || {};
  var slotSel = ds.slot || '';
  var baseLang = (ds.base || 'ko').toLowerCase().slice(0, 2) === 'en' ? 'en' : 'ko';
  if (ds.key) LS_KEY = ds.key;

  var params = null;
  try { params = new URLSearchParams(location.search); } catch (e) { params = null; }

  function paramLang() {
    try {
      var v = String((params && params.get('lang')) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }

  function storedLang() {
    try {
      var v = String(localStorage.getItem(LS_KEY) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }

  function remember(lang) {
    try { localStorage.setItem(LS_KEY, lang); } catch (e) { /* private mode */ }
  }

  function autoLang() {
    try {
      if (BOT.test(navigator.userAgent || '')) return baseLang;
      var tz = '';
      try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { tz = ''; }
      var nav = String(navigator.language || navigator.userLanguage || '').toLowerCase();
      if (tz === 'Asia/Seoul' || nav.indexOf('ko') === 0) return 'ko';
      return 'en';
    } catch (e) { return baseLang; }
  }

  var qLang = paramLang();
  var lang, source;
  if (qLang) {
    lang = qLang;
    source = 'url';
    remember(lang);          // a shared ?lang=en link keeps its language on later pages
  } else {
    var s = storedLang();
    if (s) { lang = s; source = 'stored'; }
    else { lang = autoLang(); source = 'auto'; }
  }
  var isEN = lang === 'en';

  /* 계열 내비(hub-nav.js)가 실행 순서와 무관하게 같은 언어를 보도록 즉시 동기화한다. */
  try {
    document.documentElement.lang = lang;
    document.documentElement.setAttribute('data-lang', lang);
    document.documentElement.setAttribute('data-i18n-source', source);
  } catch (e) { /* noop */ }

  function norm(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }

  function lookup(s) {
    var k = norm(s);
    if (!k || !KO.test(k)) return null;
    return Object.prototype.hasOwnProperty.call(DICT, k) ? DICT[k] : null;
  }

  /* Dynamic strings (counts, dates, numbers) — an ordered rule list per site. */
  /* 억원 → KRW with a readable magnitude (437억원 → KRW 43.7bn, 74,000억원 → KRW 7.4tn). */
  function eok(n) {
    if (!isFinite(n)) return null;
    var v, u;
    if (n >= 10000) { v = n / 10000; u = 'tn'; }
    else if (n >= 10) { v = n / 10; u = 'bn'; }
    else { v = n * 100; u = 'm'; }
    var d = v >= 100 ? 0 : 1;
    return 'KRW ' + v.toFixed(d).replace(/\.0$/, '') + u;
  }

  function ruleify(s) {
    if (!KO.test(s)) return null;
    var out = s;
    for (var i = 0; i < RULES.length; i++) {
      var r = RULES[i], fmt = r[3] || '';
      try {
        if (fmt === 'eok') {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), function (m, g1) {
            var t = eok(parseFloat(String(g1).replace(/,/g, '')));
            return t == null ? m : t;
          });
        } else {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), r[2]);
        }
      } catch (e) { /* noop */ }
    }
    /* Accept a partial rule pass when most of the Korean is gone — the echo of a
       user's own query (?q=진료기록부) legitimately stays in Korean. */
    if (out === s) return null;
    var before = (s.match(KO_G) || []).length, after = (out.match(KO_G) || []).length;
    return !after || after <= before * 0.4 ? out : null;
  }

  var ATTRS = ['placeholder', 'aria-label', 'title', 'alt', 'aria-description'];

  function applyAttrs(root) {
    var els = root.querySelectorAll('[placeholder],[aria-label],[title],[alt],[aria-description]');
    for (var i = 0; i < els.length; i++) {
      var el = els[i], tag = (el.tagName || '').toLowerCase();
      if (tag === 'script' || tag === 'style') continue;
      for (var j = 0; j < ATTRS.length; j++) {
        var a = ATTRS[j], v = el.getAttribute(a);
        if (!v || !KO.test(v)) continue;
        var t = lookup(v) || ruleify(v);
        if (t != null) el.setAttribute(a, t);
      }
    }
  }

  /* A text node inside <pre>/<code> can hold several lines; translate line by line so the
     terminal layout and its indentation survive. */
  function applyLines(n) {
    var raw = n.nodeValue;
    if (raw.indexOf('\n') < 0) return null;
    var lines = raw.split('\n'), hit = false;
    for (var i = 0; i < lines.length; i++) {
      var m = lines[i].match(/^(\s*)([\s\S]*?)(\s*)$/);
      if (!m || !KO.test(m[2])) continue;
      var t = lookup(m[2]) || ruleify(m[2]);
      if (t != null) { lines[i] = m[1] + t + m[3]; hit = true; }
    }
    return hit ? lines.join('\n') : null;
  }

  function applyTextNodes(root) {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var jobs = [], n, t, r;
    while ((n = walker.nextNode())) {
      if (!n.nodeValue || !KO.test(n.nodeValue)) continue;
      var parent = (n.parentNode && n.parentNode.nodeName || '').toLowerCase();
      if (parent === 'script' || parent === 'style') continue;   /* JS/CSS 문자열은 건드리지 않는다 */
      t = lookup(n.nodeValue);
      if (t != null) { jobs.push([n, t, 1]); continue; }
      var pl = applyLines(n);
      if (pl != null) { jobs.push([n, pl, 0]); continue; }
      r = ruleify(n.nodeValue);
      if (r != null) jobs.push([n, r, 0]);
    }
    for (var i = 0; i < jobs.length; i++) {
      if (!jobs[i][2]) { jobs[i][0].nodeValue = jobs[i][1]; continue; }
      var raw = jobs[i][0].nodeValue;
      var lead = (raw.match(/^\s*/) || [''])[0];
      var trail = (raw.match(/\s*$/) || [''])[0];
      jobs[i][0].nodeValue = lead + jobs[i][1] + trail;
    }
  }

  /* Block pass: a sentence split by inline markup (<b>, <br>, <em>) is matched whole.
     Only an element that holds Korean in its *own* text nodes qualifies — a decorative
     container (<div class="ph"><span class="dots">…</span><b>실측 규모</b></div>) whose
     Korean sits inside styled children keeps its structure; the child is translated by
     the text-node pass instead. Interactive or media descendants are never replaced
     unless the EN edition carries its own <a>/<button> markup. */
  var BLOCK_SEL = 'h1,h2,h3,h4,h5,h6,p,li,td,th,summary,figcaption,dt,dd,blockquote,caption,label,div,strong,em,b,small';
  var GUARD = 'a,button,input,select,textarea,img,svg,video,iframe,audio,[role="button"],[onclick]';

  function ownText(el) {
    var s = '';
    for (var n = el.firstChild; n; n = n.nextSibling) {
      if (n.nodeType === 3) s += n.nodeValue;
    }
    return s;
  }

  function applyBlocks(root) {
    var els = root.querySelectorAll(BLOCK_SEL);
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (!el.children.length) continue;
      if (!KO.test(ownText(el))) continue;
      if (!KO.test(el.textContent)) continue;
      var t = lookup(el.innerText) || lookup(el.textContent);
      if (t == null) continue;
      if (el.querySelector(GUARD) && t.indexOf('<a ') === -1 && t.indexOf('<button') === -1) continue;
      el.innerHTML = t;
    }
  }

  function setMeta() {
    if (!isEN) return;
    if (TITLE_EN && document.title !== TITLE_EN) document.title = TITLE_EN;
    for (var k in META_EN) {
      if (!Object.prototype.hasOwnProperty.call(META_EN, k)) continue;
      var el = document.querySelector('meta[name="' + k + '"],meta[property="' + k + '"]');
      if (el) el.setAttribute('content', META_EN[k]);
    }
  }

  var applying = false;
  function applyAll() {
    if (applying) return;
    applying = true;
    try {
      if (document.body) {
        applyBlocks(document.body);
        applyTextNodes(document.body);
        applyAttrs(document.body);
      }
      setMeta();
    } finally { applying = false; }
  }

  /* ── KO/EN control — header slot, fixed pill as fallback ─────────────────── */
  var CSS = '' +
    '.ls{--ls-line:rgba(127,127,127,.42);--ls-hover:rgba(127,127,127,.14);--ls-on:rgba(127,127,127,.20);' +
    '--ls-ink:#0f172a;color:var(--ls-ink);' +
    'display:inline-flex;align-items:center;gap:0;flex:0 0 auto;padding:2px;border:1px solid var(--ls-line);' +
    'border-radius:999px;font:800 12px/1 ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;' +
    'letter-spacing:.04em;vertical-align:middle}' +
    '.ls[data-ink="light"]{--ls-ink:#f5f7fa;--ls-line:rgba(255,255,255,.46);--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24)}' +
    '.ls a{display:inline-flex;align-items:center;justify-content:center;min-width:44px;min-height:44px;padding:0 10px;' +
    'border-radius:999px;color:var(--ls-ink);text-decoration:none;transition:background-color .18s,color .18s}' +
    '.ls a:hover{background:var(--ls-hover)}' +
    '.ls a:focus-visible{outline:2px solid currentColor;outline-offset:2px}' +
    '.ls a[aria-current="true"]{background:var(--ls-on);text-decoration:underline;text-underline-offset:3px;text-decoration-thickness:2px}' +
    '.ls-sep{width:1px;height:14px;background:var(--ls-line)}' +
    '.ls .ls-d{display:contents}' +
    '.ls .ls-m{display:none}' +
    '@media (max-width:640px){.ls .ls-d{display:none}.ls .ls-m{display:inline-flex}}' +
    /* 떠 있는 필: backdrop-filter/transform 이 걸린 헤더 안에서는 position:fixed 의 기준이
       그 헤더가 되므로 body 로 옮겨 단다. 어두운 판 위에서도 4.5:1 이 넘는 밝은 잉크. */
    '.ls[data-placed="float"]{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    '--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.46);--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24);' +
    'background:rgba(18,22,30,.92);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);' +
    'box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '.ls[data-placed="float"] a{min-width:44px;min-height:44px}' +
    '#ls-fixed{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    'background:rgba(18,22,30,.92);color:#f8fafc;--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.46);' +
    '--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24);' +
    '-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '#ls-fixed a{min-width:44px;min-height:44px}' +
    '#ls-fixed[data-inv="1"]{background:rgba(255,255,255,.94);color:#0f172a;--ls-ink:#0f172a;' +
    '--ls-line:rgba(15,23,42,.20);--ls-hover:rgba(15,23,42,.06);--ls-on:rgba(15,23,42,.12)}' +
    '@media print{.ls,#ls-fixed{display:none}}';

  function hrefFor(target) {
    var u;
    try { u = new URL(location.href); } catch (e) {
      return target === 'en' ? '?lang=en' : '?lang=ko';
    }
    u.searchParams.set('lang', target);   /* KO 쪽도 lang=ko 로 못 박아 공유·재방문에 같은 언어가 뜨게 */
    return u.pathname + (u.search || '') + u.hash;
  }

  function esc(s) { return String(s).replace(/"/g, '%22').replace(/</g, '%3C'); }

  function buildSwitch() {
    if (document.getElementById('ls-fixed') || document.querySelector('.ls')) return;
    var st = document.createElement('style');
    st.textContent = CSS + SITE_CSS;
    document.head.appendChild(st);

    var box = document.createElement('div');
    box.className = 'ls';
    box.setAttribute('data-ink', ds.ink || 'dark');
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', isEN ? 'Language' : 'Language / 언어');
    box.innerHTML =
      '<span class="ls-d">' +
      '<a href="' + esc(hrefFor('ko')) + '" lang="ko" hreflang="ko" data-set="ko"' + (isEN ? '' : ' aria-current="true"') + '>KO</a>' +
      '<span class="ls-sep" aria-hidden="true"></span>' +
      '<a href="' + esc(hrefFor('en')) + '" lang="en" hreflang="en" data-set="en"' + (isEN ? ' aria-current="true"' : '') + '>EN</a>' +
      '</span>' +
      '<a class="ls-m" href="' + esc(hrefFor(isEN ? 'ko' : 'en')) + '" lang="' + (isEN ? 'ko' : 'en') + '"' +
      ' data-set="' + (isEN ? 'ko' : 'en') + '" hreflang="' + (isEN ? 'ko' : 'en') + '"' +
      ' aria-label="' + (isEN ? 'View in Korean' : 'View in English') + '">' +
      (isEN ? 'KO' : 'EN') + '</a>';

    /* 토글 클릭 = 수동 선택 → localStorage 에 남겨 다음 페이지·재방문에도 유지. */
    box.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target;
      while (a && a !== box && !(a.getAttribute && a.getAttribute('data-set'))) a = a.parentNode;
      if (a && a !== box) remember(a.getAttribute('data-set'));
    });

    var host = null;
    if (slotSel) {
      try { host = document.querySelector(slotSel); } catch (e) { host = null; }
    }

    function narrow() {
      try { return window.matchMedia('(max-width:640px)').matches; } catch (e) { return false; }
    }
    /* 헤더에 backdrop-filter 가 있으면 fixed 자식이 뷰포트가 아니라 그 헤더 기준으로
       놓인다 → body 로 옮긴다(transform 은 애니메이션 중인 헤더까지 끌어내지 않도록 보지 않는다). */
    function filtered(el) {
      try {
        var cs = window.getComputedStyle(el);
        var v = cs.backdropFilter || cs.webkitBackdropFilter || '';
        return !!v && v !== 'none';
      } catch (e) { return false; }
    }
    function place() {
      if (!host) {
        box.id = 'ls-fixed';
        box.setAttribute('data-placed', 'float');
        if (box.parentNode !== document.body) document.body.appendChild(box);
        return;
      }
      var float = narrow() || filtered(host);
      var target = float ? document.body : host;
      if (box.parentNode !== target) target.appendChild(box);
      box.setAttribute('data-placed', float ? 'float' : 'header');
    }
    place();
    if (window.matchMedia) {
      try {
        var mq = window.matchMedia('(max-width:640px)');
        if (mq.addEventListener) mq.addEventListener('change', place);
        else if (mq.addListener) mq.addListener(place);
      } catch (e) { /* noop */ }
    }
    window.addEventListener('resize', place, { passive: true });
  }

  function start() {
    if (isEN) applyAll();
    buildSwitch();
    if (!isEN) return;
    // dynamic content (React views, hub-nav, tab panels) — re-apply as it appears
    var pending = false;
    var obs = new MutationObserver(function () {
      if (pending) return;
      pending = true;
      setTimeout(function () { pending = false; applyAll(); }, 60);
    });
    obs.observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  function boot() {
    var delay = Number(ds.delay || 0);
    if (ds.when === 'load') setTimeout(start, delay || 150);
    else start();
  }
  if (document.readyState === 'complete') boot();
  else if (ds.when === 'load') window.addEventListener('load', boot);
  else if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
