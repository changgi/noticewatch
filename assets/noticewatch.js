/*!
 * noticewatch.js — 개인정보 처리방침 두 판을 맞대어 바뀐 곳과 빠진 곳을 찾는다.
 * 순수 함수만 둔다(브라우저·Node 동일). 입력은 붙여넣은 두 문서의 문자열.
 *
 * 축
 *   ① 법정 항목   처리방침이 반드시 담아야 할 항목이 새 판에 있는가
 *   ② 조항 정합   두 판의 조항이 얼마나 짝을 이루는가
 *   ③ 변경 설명   바뀐 조항이 항번호만 바뀐 것인지, 문장이 실제로 바뀐 것인지
 *   ④ 고지 품질   기관명·시행일·개정 이력·보호책임자 연락처
 */

export const VERSION = "1.0.0";
export const RULE_DATE = "2026-12-09";

export const LIMITS = {
  matchRate: 0.55,     // 조항 제목 유사도 임계값
  minToken: 2,         // 조항으로 볼 최소 글자
  bigChange: 0.5,      // 개정 규모가 크다고 보는 비율
  vagueMany: 3,        // 위임 표현이 많다고 보는 횟수
};

/* ── 법정 고지 항목 (개인정보 보호법 제30조 제1항 각 호 취지) ───────────── */
export const ITEMS = [
  {
    key: "purpose",
    ko: "처리 목적",
    en: "Purposes of processing",
    required: true,
    re: /(처리\s*목적|이용\s*목적|수집\s*목적|purposes?\s+of\s+(processing|collection)|why\s+we\s+collect)/i,
  },
  {
    key: "retention",
    ko: "처리 및 보유 기간",
    en: "Retention period",
    required: true,
    re: /(보유\s*기간|보유기간|처리\s*및\s*보유|retention|how\s+long\s+we\s+keep)/i,
  },
  {
    key: "thirdparty",
    ko: "제3자 제공",
    en: "Provision to third parties",
    required: false,
    re: /(제3자\s*(제공|에게)|third\s+part(y|ies))/i,
  },
  {
    key: "consignment",
    ko: "처리 위탁",
    en: "Outsourced processing",
    required: false,
    re: /(위탁|수탁|outsourc|consign|service\s+providers?\s+process)/i,
  },
  {
    key: "rights",
    ko: "정보주체의 권리·행사방법",
    en: "Rights of data subjects",
    required: true,
    re: /(정보주체.{0,12}권리|열람\s*청구|정정\s*청구|삭제\s*청구|동의\s*철회|rights?\s+of\s+(the\s+)?data\s+subject|you\s+(can|may)\s+request\s+access)/i,
  },
  {
    key: "destruction",
    ko: "개인정보의 파기",
    en: "Destruction of personal data",
    required: true,
    re: /(파기|소멸|destruction|destroy|erase|deletion\s+procedure)/i,
  },
  {
    key: "officer",
    ko: "보호책임자",
    en: "Privacy officer",
    required: true,
    re: /(보호\s*책임자|개인정보\s*보호\s*책임자|privacy\s+officer|data\s+protection\s+officer)/i,
  },
  {
    key: "safeguards",
    ko: "안전성 확보조치",
    en: "Security safeguards",
    required: true,
    re: /(안전성\s*확보|안전\s*조치|암호화|접근\s*통제|safeguards?|security\s+measures?|encrypt)/i,
  },
  {
    key: "changes",
    ko: "처리방침의 변경",
    en: "Changes to this policy",
    required: true,
    re: /(처리방침.{0,10}변경|변경.{0,10}(공지|고지)|개정|시행\s*일|changes?\s+to\s+this\s+policy|we\s+will\s+notify)/i,
  },
  {
    key: "cookies",
    ko: "자동 수집 장치·거부",
    en: "Automatic collection and refusal",
    required: true,
    re: /(쿠키|cookie|자동\s*수집\s*장치|접속\s*정보|자동으로\s*수집)/i,
  },
];

const VAGUE = [
  "각 부서", "소관 누리집", "해당 누리집", "별도로 안내", "별도 안내",
  "홈페이지에서 확인", "해당 부서", "개별 안내", "각 사업부서",
  "each department", "its own site", "on its own website", "for details", "separately announced",
];

/* ── 문서 쪼개기 ─────────────────────────────────────────────────────── */

const HEAD_JOSA = /^\s*(제\s*\d+\s*조(?:\s*의\s*\d+)?)\s*[(\[]?(.{0,60}?)[)\]]?\s*$/;
const HEAD_NUM = /^\s*(\d{1,2})\s*[.)]\s*([^\n]{2,60})$/;
const HEAD_ROMAN = /^\s*([ⅠⅡⅢⅣⅤⅥⅦⅧⅨⅩ]+)\s*[.)]\s*(.{2,60})$/;
const HEAD_SENT = /^\s*([가-힣A-Za-z][가-힣A-Za-z\s·]{1,28}(?:에 관한 사항|에 관한 사항|사항))\s*$/;
const HEAD_MARK = /^\s*[■□○●◆◇▶※]\s*(.{2,60})$/;
const HEAD_EN = /^\s*(?:Article\s+)?(\d{1,2})[.)]\s+([A-Z][^\n]{3,70})$/;

const norm = (s) => String(s == null ? "" : s).replace(/\s+/g, " ").trim();

export function normalizeKey(title) {
  return norm(title)
    .replace(/^제\s*\d+\s*조(?:\s*의\s*\d+)?/, "")
    .replace(/^[0-9ⅠⅡⅢⅣⅤⅥⅦⅧⅨⅩ]+\s*[.)]?/, "")
    .replace(/[()[\]:;·,."'“”‘’<>]/g, "")
    .replace(/(에\s*관한\s*사항|관한\s*사항|사항)$/g, "")
    .replace(/\s+/g, "")
    .toLowerCase();
}

function isHeading(line, ctx = {}) {
  const l = norm(line);
  if (!l) return false;
  if (HEAD_JOSA.test(l)) {
    ctx.style = "josa";            // 제N조 문서에서는 "1." 줄을 본문 목록으로 본다
    return true;
  }
  if (HEAD_ROMAN.test(l) || HEAD_SENT.test(l) || HEAD_MARK.test(l)) return true;
  if (ctx.style === "josa") return false;
  const mNum = l.match(HEAD_NUM) || l.match(HEAD_EN);
  if (mNum) {
    const n = Number(mNum[1]);
    const body = mNum[2].trim();
    // "1. 수집하는 개인정보 항목"은 제목, "1. 성명, 생년월일"은 본문 목록.
    // 번호가 앞 제목 다음 수(1,2,3…)일 때만 제목으로 본다 — 본문 목록은 1부터 다시 센다.
    const sequential = !ctx.lastNum || n === ctx.lastNum + 1;
    const headingish = body.length <= 40 && !/[.。]$/.test(body) && !/,/.test(body) && !/\d{4}/.test(body);
    if (sequential && headingish) {
      ctx.lastNum = n;
      return true;
    }
    return false;
  }
  return false;
}

export function parseClauses(text) {
  const raw = String(text || "").replace(/\r\n?/g, "\n").split("\n");
  const lines = raw.map((l) => l.trimEnd());
  const clauses = [];
  const ctx = { lastNum: 0 };
  let cur = null;
  const push = () => {
    if (cur) {
      cur.body = cur.body.trim();
      if (cur.title || cur.body) clauses.push(cur);
    }
  };
  for (const line of lines) {
    if (!norm(line)) continue;
    if (isHeading(line, ctx)) {
      push();
      cur = { no: clauses.length + 1, title: norm(line), body: "" };
      continue;
    }
    if (!cur) cur = { no: 1, title: "", head: true, body: "" };
    cur.body += (cur.body ? "\n" : "") + norm(line);
  }
  push();

  if (clauses.length <= 1) {
    // 조항 표기가 없으면 빈 줄로 나눈 덩어리를 조항으로 본다.
    const blocks = String(text || "").split(/\n\s*\n/).map(norm).filter((b) => b.length >= LIMITS.minToken);
    if (blocks.length > 1) {
      return blocks.map((b, i) => ({
        no: i + 1,
        title: b.slice(0, 40) + (b.length > 40 ? "…" : ""),
        body: b,
      }));
    }
  }
  return clauses.map((c, i) => ({
    ...c,
    order: i,
    head: !!c.head || (!c.title && i === 0),
    key: normalizeKey(c.title),
    text: norm(c.title + " " + c.body),
  }));
}

/* ── 문장·단어 단위 차이 ─────────────────────────────────────────────── */

function sentences(body) {
  return String(body || "")
    .split(/\n+|(?<=[.。])\s+/)
    .map(norm)
    .filter((s) => s.length >= 2);
}

function lcs(a, b, eq) {
  const n = a.length;
  const m = b.length;
  const dp = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      dp[i][j] = eq(a[i], b[j]) ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
  }
  const keptA = new Set();
  const keptB = new Set();
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (eq(a[i], b[j])) { keptA.add(i); keptB.add(j); i++; j++; }
    else if (dp[i + 1][j] >= dp[i][j + 1]) i++;
    else j++;
  }
  return { keptA, keptB };
}

export function diffSentences(oldBody, newBody) {
  const a = sentences(oldBody);
  const b = sentences(newBody);
  const { keptA, keptB } = lcs(a, b, (x, y) => x === y);
  const removed = a.filter((_, i) => !keptA.has(i));
  const added = b.filter((_, i) => !keptB.has(i));
  return { removed, added, kept: a.filter((_, i) => keptA.has(i)).length };
}

export function diffWords(oldText, newText, cap = 420) {
  const ta = norm(oldText).split(" ");
  const tb = norm(newText).split(" ");
  if (ta.length > cap || tb.length > cap) {
    return { added: [], removed: [], note: "long" };
  }
  const { keptA, keptB } = lcs(ta, tb, (x, y) => x === y);
  return {
    removed: ta.filter((_, i) => !keptA.has(i)),
    added: tb.filter((_, i) => !keptB.has(i)),
  };
}

/* ── 조항 맞대기 ─────────────────────────────────────────────────────── */

function bigrams(s) {
  const out = new Set();
  for (let i = 0; i < s.length - 1; i++) out.add(s.slice(i, i + 2));
  return out;
}

export function similarity(x, y) {
  const a = bigrams(normalizeKey(x));
  const b = bigrams(normalizeKey(y));
  if (!a.size || !b.size) return 0;
  let hit = 0;
  for (const g of a) if (b.has(g)) hit++;
  return hit / Math.max(a.size, b.size);
}

export function align(oldClauses, newClauses) {
  const usedB = new Set();
  const pairs = [];
  const restA = [];

  for (const a of oldClauses) {
    if (a.head) {
      const hi = newClauses.findIndex((b, i) => !usedB.has(i) && b.head);
      if (hi >= 0) { usedB.add(hi); pairs.push({ a, b: newClauses[hi], how: "head" }); continue; }
    }
    const idx = newClauses.findIndex((b, i) => !usedB.has(i) && b.key && b.key === a.key);
    if (idx >= 0) {
      usedB.add(idx);
      pairs.push({ a, b: newClauses[idx], how: "key" });
    } else restA.push(a);
  }
  const stillB = newClauses.map((b, i) => ({ b, i })).filter(({ i }) => !usedB.has(i));
  for (const a of restA) {
    let best = null;
    let bestScore = 0;
    for (const cand of stillB) {
      if (usedB.has(cand.i)) continue;
      const s = similarity(a.title, cand.b.title);
      if (s > bestScore) { bestScore = s; best = cand; }
    }
    if (best && bestScore >= LIMITS.matchRate) {
      usedB.add(best.i);
      pairs.push({ a, b: best.b, how: "similar", score: Math.round(bestScore * 100) / 100 });
    } else {
      pairs.push({ a, b: null, how: "removed" });
    }
  }
  for (const cand of stillB) {
    if (!usedB.has(cand.i)) pairs.push({ a: null, b: cand.b, how: "added" });
  }
  pairs.sort((x, y) => {
    const ax = x.a ? x.a.order : Number.MAX_SAFE_INTEGER;
    const ay = y.a ? y.a.order : Number.MAX_SAFE_INTEGER;
    return ax - ay;
  });
  return pairs;
}

/* ── 방향 판정 ───────────────────────────────────────────────────────── */

const HARDER_RE = /(수집|제공|위탁|수탁|국외|이전|연장|추가|확대|준영구|collect|provid|shar(e|ing)|disclos|outsourc|retain|extend|transfer|third\s+part|additional?)/i;
const SOFTER_RE = /(삭제|중단|축소|단축|폐지|제한|중지|철회|거부|delet|remov|no\s+longer|stop|cease|shorten|limit|refus|withdraw)/i;

const NUM_WORDS = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10 };

const yearsIn = (t) => {
  const src = String(t || "");
  const out = [...src.matchAll(/(\d+)\s*년/g)].map((m) => Number(m[1]));
  for (const m of src.matchAll(/\b(one|two|three|four|five|six|seven|eight|nine|ten)[\s-]+year/gi)) {
    out.push(NUM_WORDS[m[1].toLowerCase()]);
  }
  return out;
};

export function directionOf(addedText, removedText) {
  const add = String(addedText || "");
  const rem = String(removedText || "");
  const harder = HARDER_RE.test(add);
  const softer = SOFTER_RE.test(rem);
  const ay = yearsIn(add);
  const ry = yearsIn(rem);
  /* 첫 번째로 나오는 "N년"을 주 대상의 보유 기간으로 본다(교육생 → 강사 순으로 적는 관행). */
  const comparable = ay.length && ry.length;
  const longer = comparable && ay[0] > ry[0];
  const shorter = comparable && ay[0] < ry[0];
  if ((harder || longer) && (softer || shorter)) return "mixed";
  if (harder || longer) return "harder";
  if (softer || shorter) return "softer";
  return "neutral";
}

/* ── 목적·항목 점검 ─────────────────────────────────────────────────── */

function itemStatus(text, re) {
  const hits = (String(text).match(new RegExp(re.source, "gi")) || []).length;
  if (!hits) return { status: "none", hits: 0 };
  return { status: hits >= 2 ? "full" : "partial", hits };
}

const HAS_EFFECTIVE = /(시행\s*일?\s*[:.]?\s*\d{4}|effective\s*(date|from)?\s*[:.]?\s*(\d{1,2}\s+\w+\s+\d{4}|\d{4})|\d{4}\s*\.\s*\d{1,2}\s*\.\s*\d{1,2}\s*시행)/i;
const HAS_REVISED = /(개정\s*(\d{4}|일|이력|내역)|amended|revised|revision)/i;

function qualityChecks(text) {
  const t = String(text || "");
  const head = t.slice(0, 400);
  const orgKo = /(원|부|청|처|센터|기관|대학|위원회)\s*(은|는|의|개인정보)/.test(head);
  const orgEn = /(archives?|agency|ministry|institute|center|centre|records|department|university|commission)\b/i.test(head);
  return [
    { key: "org", ko: "기관명 표기", en: "Institution named", ok: (orgKo || orgEn) && head.length > 10 },
    { key: "date", ko: "시행일 표기", en: "Effective date", ok: HAS_EFFECTIVE.test(t) },
    { key: "history", ko: "개정 이력·버전", en: "Revision history", ok: /((개정|시행|제정)\s*(이력|내역)|버전|\bv\d|revision\s+history|amended.{0,40}(amended|revised))/i.test(t) },
    { key: "contact", ko: "보호책임자 연락처", en: "Officer contact", ok: /(☎|\d{2,4}-\d{3,4}-\d{4}|이메일\s*[:：]|e-?mail\s*[:：]|@[a-z0-9.-]+\.[a-z]{2,})/i.test(t) },
    { key: "separate", ko: "개정·시행일 구분", en: "Revision and effective dates", ok: HAS_EFFECTIVE.test(t) && HAS_REVISED.test(t) },
  ];
}

/* ── 분석 ───────────────────────────────────────────────────────────── */

export function gradeOf(score) {
  if (score >= 95) return "A+";
  if (score >= 90) return "A";
  if (score >= 80) return "B";
  if (score >= 70) return "C";
  if (score >= 60) return "D";
  return "F";
}

export function bandOf(score) {
  if (score >= 90) return "ready";
  if (score >= 75) return "partial";
  return "poor";
}

const round = (x, d = 1) => {
  const p = Math.pow(10, d);
  return Math.round(x * p) / p;
};

export function analyze(oldText, newText, opts = {}) {
  const aRaw = String(oldText || "");
  const bRaw = String(newText || "");
  if (!norm(aRaw) || !norm(bRaw)) return { ok: false, error: "empty" };
  const A = parseClauses(aRaw);
  const B = parseClauses(bRaw);
  if (!A.length || !B.length) return { ok: false, error: "clauses" };

  const pairs = align(A, B);
  const rows = pairs.map((p) => {
    const aBody = p.a ? p.a.body : "";
    const bBody = p.b ? p.b.body : "";
    const d = diffSentences(aBody, bBody);
    const isHead = !!(p.a && p.a.head) || !!(p.b && p.b.head);
    let type = "same";
    if (!p.a) type = "added";
    else if (!p.b) type = "removed";
    else if (isHead) type = "head";
    else if (d.added.length || d.removed.length) type = "changed";
    const numbered = type === "changed" && p.a && p.b && normalizeKey(p.a.title) === normalizeKey(p.b.title) && !d.added.length && !d.removed.length;
    const direction = type === "added" ? directionOf(d.added.join(" "), "")
      : type === "removed" ? directionOf("", d.removed.join(" "))
      : type === "changed" ? directionOf(d.added.join(" "), d.removed.join(" ")) : "neutral";
    return {
      a: p.a, b: p.b, how: p.how, type, direction,
      added: d.added, removed: d.removed, kept: d.kept,
      title: (p.b || p.a).title,
      head: isHead,
      numbered,
    };
  });

  const changed = rows.filter((r) => r.type === "changed");
  const added = rows.filter((r) => r.type === "added");
  const removed = rows.filter((r) => r.type === "removed");
  const matched = rows.filter((r) => r.a && r.b).length;

  // ① 법정 항목
  const itemRows = ITEMS.map((it) => {
    const sa = itemStatus(aRaw, it.re);
    const sb = itemStatus(bRaw, it.re);
    const required = it.required || sa.status !== "none";
    return { key: it.key, ko: it.ko, en: it.en, required, a: sa.status, b: sb.status, hitsA: sa.hits, hitsB: sb.hits };
  });
  const requiredItems = itemRows.filter((i) => i.required);
  const covered = requiredItems.filter((i) => i.b !== "none").length;
  const itemRatio = requiredItems.length ? covered / requiredItems.length : 0;

  // ② 조항 정합
  const matchRatio = matched / Math.max(A.length, B.length, 1);

  // ③ 변경 설명 (번호만 바뀐 조항은 설명으로 보지 않는다)
  const substantive = changed.filter((r) => r.added.length || r.removed.length);
  const changeRatio = changed.length ? substantive.length / changed.length : 1;

  // ④ 고지 품질
  const q = qualityChecks(bRaw);
  const qRatio = q.filter((x) => x.ok).length / q.length;

  const axes = {
    items: round(25 * itemRatio, 1),
    match: round(25 * Math.min(1, matchRatio / 0.9), 1),
    change: round(25 * changeRatio, 1),
    quality: round(25 * qRatio, 1),
  };
  const score = round(axes.items + axes.match + axes.change + axes.quality, 1);

  // 위임 표현
  const vagueHits = [];
  for (const v of VAGUE) {
    let idx = bRaw.indexOf(v);
    while (idx >= 0) {
      vagueHits.push(v);
      idx = bRaw.indexOf(v, idx + v.length);
      if (vagueHits.length > 40) break;
    }
  }

  const findings = [];
  const add = (code, severity, data) => findings.push({ code, severity, data: data || {} });

  const missing = requiredItems.filter((i) => i.b === "none");
  if (missing.length) add("missing_item", "high", { items: missing.map((i) => i.key) });
  const dropped = itemRows.filter((i) => i.a !== "none" && i.b === "none");
  for (const i of dropped) if (!missing.includes(i)) add("dropped", "high", { item: i.key });
  if (matchRatio < 0.7) add("low_match", "med", { rate: round(matchRatio * 100), a: A.length, b: B.length });
  if (changed.length && substantive.length < changed.length) add("renumber", "low", { count: changed.length - substantive.length });
  if (added.length) add("clause_added", "med", { titles: added.map((r) => r.title) });
  if (removed.length) add("clause_removed", "high", { titles: removed.map((r) => r.title) });
  const harder = rows.filter((r) => r.direction === "harder");
  const softer = rows.filter((r) => r.direction === "softer");
  if (harder.length) add("harder", "med", { titles: harder.map((r) => r.title) });
  if (softer.length) add("softer", "low", { titles: softer.map((r) => r.title) });
  if (vagueHits.length >= LIMITS.vagueMany) add("vague", "med", { count: vagueHits.length, phrases: [...new Set(vagueHits)] });
  for (const c of q) if (!c.ok) add(`q_${c.key}`, c.key === "contact" || c.key === "date" ? "high" : "low", {});
  const changeShare = matched ? (changed.length + added.length + removed.length) / Math.max(A.length, 1) : 0;
  if (changeShare >= LIMITS.bigChange) add("big_change", "low", { share: round(changeShare * 100) });

  return {
    ok: true,
    score, grade: gradeOf(score), band: bandOf(score), axes,
    stats: {
      aClauses: A.length, bClauses: B.length, matched,
      changed: changed.length, added: added.length, removed: removed.length,
      same: rows.filter((r) => r.type === "same").length,
      required: requiredItems.length, covered,
      vague: vagueHits.length,
    },
    items: itemRows, quality: q, rows, findings,
    ruleDate: RULE_DATE, version: VERSION,
  };
}

/* ── 내보내기 ───────────────────────────────────────────────────────── */

export function toCsv(r, lang = "ko") {
  const ko = lang !== "en";
  const head = ko
    ? ["조항", "구분", "방향", "추가 문장", "삭제 문장", "유지 문장"]
    : ["Clause", "Change", "Direction", "Sentences added", "Sentences removed", "Sentences kept"];
  const typeKo = { same: "동일", changed: "변경", added: "신설", removed: "삭제" };
  const dirKo = { harder: "강화", softer: "완화", mixed: "혼합", neutral: "중립" };
  const typeEn = { same: "same", changed: "changed", added: "added", removed: "removed" };
  const dirEn = { harder: "tighter", softer: "looser", mixed: "mixed", neutral: "neutral" };
  const lines = [head.join(",")];
  for (const row of r.rows) {
    const cells = [
      `"${String(row.title).replace(/"/g, '""')}"`,
      ko ? typeKo[row.type] : typeEn[row.type],
      ko ? dirKo[row.direction] : dirEn[row.direction],
      row.added.length, row.removed.length, row.kept,
    ];
    lines.push(cells.join(","));
  }
  lines.push([ko ? "점수" : "Score", r.score, r.grade, "", "", ""].join(","));
  return "\uFEFF" + lines.join("\r\n") + "\r\n";
}
