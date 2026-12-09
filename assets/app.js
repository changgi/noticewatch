/*!
 * app.js — NoticeWatch 화면. 비교는 noticewatch.js, 이 파일은 입력·그리기·내보내기만 한다.
 */
import { analyze, toCsv, ITEMS, LIMITS, VERSION, RULE_DATE } from "./noticewatch.js";
import { sample } from "../data/samples.js";

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const EN = document.documentElement.lang === "en";
const NF = new Intl.NumberFormat(EN ? "en-US" : "ko-KR");

let state = null;
let filter = "all";
let typeFilter = "all";

const AXES = [
  { key: "items", max: 25 },
  { key: "match", max: 25 },
  { key: "change", max: 25 },
  { key: "quality", max: 25 },
];

const T = {
  ko: {
    ready: (s) => `개정 전 ${NF.format(s.aClauses)}조 · 개정 후 ${NF.format(s.bClauses)}조 · 맞댐 ${NF.format(s.matched)}조`,
    empty: "두 판을 기다리는 중입니다.",
    noDoc: "대조할 문서가 없습니다.",
    errorEmpty: "두 판 가운데 비어 있는 것이 있습니다. 개정 전과 후를 모두 넣어 주세요.",
    errorClauses: "조항을 나누지 못했습니다. 조항 표기(제1조·1.)를 넣거나 빈 줄로 나눠 주세요.",
    band: {
      ready: "공고해도 되는 개정 — 남은 것은 사람이 확인할 몫",
      partial: "확인이 필요한 개정 — 빠진 항목부터",
      poor: "공고 전 손볼 자리 많음 — 높은 등급부터",
    },
    scoreNote: (v) => `규칙 ${v}`,
    axesNote: (p) => `${p} / 4 축`,
    sev: { high: "높음", med: "보통", low: "낮음" },
    noFindings: "확인할 자리를 찾지 못했습니다. 남은 것은 사람이 확인할 몫입니다.",
    axes: { items: "법정 항목", match: "조항 정합", change: "변경 설명", quality: "고지 품질" },
    type: { changed: "변경", added: "신설", removed: "삭제", same: "동일", head: "머리" },
    dir: { harder: "강화", softer: "완화", mixed: "혼합", neutral: "중립" },
    status: { full: "있음", partial: "부분", none: "없음" },
    head: "문서 머리",
    sameLine: (n) => `현행과 같음 — 문장 ${n}개`,
    addedLine: (n) => `추가 ${n}문장`,
    removedLine: (n) => `삭제 ${n}문장`,
    before: "개정 전",
    after: "개정 후",
    noticeFull: "개정 전·후에 모두 있음",
    noticePartial: "양쪽에 모두 있으나 한 번만 언급",
    noticeMissing: "개정 후에 없음",
    noticeConditional: "해당 조항 없음 — 필수 아님",
    code: {
      missing_item: {
        title: () => "법정 항목이 빠짐",
        text: (d) => `개정 후에 ${itemNames(d.items)} 항목이 없습니다. 빠진 채로 공고하면 고지 의무를 다하지 못할 수 있습니다.`,
      },
      dropped: {
        title: () => "개정 전에 있던 항목이 사라짐",
        text: (d) => `${itemName(d.item)} 항목이 개정 후에 없습니다. 의도한 삭제인지 확인하고, 삭제 사유를 개정 이력에 남기세요.`,
      },
      low_match: {
        title: () => "조항이 잘 맞지 않음",
        text: (d) => `맞댄 조항이 ${d.rate}%입니다(개정 전 ${d.a}조 · 개정 후 ${d.b}조). 조항 번호 체계가 크게 바뀌었는지 확인하세요.`,
      },
      renumber: {
        title: () => "번호만 바뀐 조항",
        text: (d) => `${NF.format(d.count)}개 조항이 번호만 바뀌었습니다. 내용이 같은데 변경으로 세지 않았습니다.`,
      },
      clause_added: {
        title: () => "신설 조항",
        text: (d) => `${d.titles.slice(0, 3).join(", ")}${d.titles.length > 3 ? ` 외 ${d.titles.length - 3}` : ""} — 새로 생긴 조항의 내용을 검토하세요.`,
      },
      clause_removed: {
        title: () => "삭제된 조항",
        text: (d) => `${d.titles.slice(0, 3).join(", ")}${d.titles.length > 3 ? ` 외 ${d.titles.length - 3}` : ""} — 조항이 통째로 빠졌습니다. 다른 조항으로 옮겼는지 확인하세요.`,
      },
      harder: {
        title: () => "정보주체에게 강화된 방향",
        text: (d) => `${d.titles.slice(0, 3).join(", ")}${d.titles.length > 3 ? ` 외 ${d.titles.length - 3}` : ""} — 수집·제공·보유가 늘어난 방향입니다.`,
      },
      softer: {
        title: () => "완화된 방향",
        text: (d) => `${d.titles.slice(0, 3).join(", ")}${d.titles.length > 3 ? ` 외 ${d.titles.length - 3}` : ""} — 부담이 줄어든 방향입니다.`,
      },
      vague: {
        title: () => "다른 곳으로 미루는 서술",
        text: (d) => `‘${d.phrases.slice(0, 3).join("’, ‘")}’ 같은 표현이 ${NF.format(d.count)}곳 있습니다. 항목·기간을 방침 안에 직접 적는 편이 안전합니다.`,
      },
      q_org: { title: () => "기관명 표기 없음", text: () => "문서 머리에 처리 기관 이름이 보이지 않습니다." },
      q_date: { title: () => "시행일 표기 없음", text: () => "시행일이 없습니다. 언제부터 적용되는지 알 수 없습니다." },
      q_history: { title: () => "개정 이력·버전 없음", text: () => "개정일이나 버전이 없어 이전 판과 비교하기 어렵습니다." },
      q_contact: { title: () => "보호책임자 연락처 없음", text: () => "전화번호나 이메일이 없어 정보주체가 문의할 곳을 알 수 없습니다." },
      q_separate: { title: () => "개정일·시행일 구분 없음", text: () => "개정일과 시행일이 함께 적혀 있지 않습니다." },
      big_change: {
        title: () => "개정 규모가 큼",
        text: (d) => `조항의 ${d.share}%가 바뀌었습니다. 전면 개정이라면 별도 안내와 설명이 필요합니다.`,
      },
    },
    itemNote: (c, r) => `필수 ${NF.format(r)}항목 가운데 ${NF.format(c)}항목이 개정 후에 남아 있습니다.`,
    diffNote: (n) => `${NF.format(n)}개 조항 표시 중`,
    fixLost: (v) => `−${v.toFixed(1)}점`,
    fixNote: (n) => `확인 ${n}건`,
    fixEmpty: "확인할 자리가 없습니다. 다음 개정에도 같은 방식으로 대조하세요.",
    next: {
      items: "빠진 항목을 새 판에 다시 넣습니다. 삭제가 의도된 것이라면 그 사유를 개정 이력에 남깁니다.",
      match: "조항 번호 체계를 맞춰 다시 대조합니다. 전면 개편이라면 조항 대응표를 함께 공개하세요.",
      change: "번호만 바뀐 조항은 내용 변경이 아닙니다. 실제로 바뀐 문장에만 개정 표시를 남기세요.",
      quality: "시행일·개정일·버전·보호책임자 연락처를 문서 머리에 넣습니다. 그래야 다음 대조가 쉬워집니다.",
    },
    report: (r) => {
      const s = r.stats;
      const lines = [];
      lines.push(`개정 전 ${NF.format(s.aClauses)}개 조항과 개정 후 ${NF.format(s.bClauses)}개 조항을 맞대어 ${NF.format(s.matched)}개를 짝지었습니다(규칙 ${r.ruleDate}).`);
      lines.push(`대조 점수는 ${r.score.toFixed(1)}점(${r.grade})입니다. 점수는 법정 항목 25·조항 정합 25·변경 설명 25·고지 품질 25의 합이며, 개정의 적법성 판정이 아닙니다.`);
      lines.push(`변경 ${NF.format(s.changed)}개, 신설 ${NF.format(s.added)}개, 삭제 ${NF.format(s.removed)}개, 그대로 ${NF.format(s.same)}개입니다.`);
      const missing = r.items.filter((i) => i.required && i.b === "none").map((i) => i.ko);
      lines.push(missing.length ? `개정 후에 빠진 법정 항목은 ${missing.join(", ")}입니다.` : `법정 항목 ${NF.format(s.required)}개가 모두 개정 후에 남아 있습니다.`);
      const harder = r.rows.filter((x) => x.direction === "harder").map((x) => x.title);
      const softer = r.rows.filter((x) => x.direction === "softer").map((x) => x.title);
      if (harder.length) lines.push(`정보주체에게 강화된 방향의 조항은 ${harder.slice(0, 4).join(", ")}입니다.`);
      if (softer.length) lines.push(`완화된 방향의 조항은 ${softer.slice(0, 4).join(", ")}입니다.`);
      lines.push("이 도구는 개정 내용이 법령에 맞는지, 실제 처리와 방침이 일치하는지 판정하지 않습니다. 최종 검토는 개인정보 보호책임자가 합니다.");
      return lines;
    },
    copied: "복사했습니다.",
    copyFail: "복사하지 못했습니다. 문장을 직접 선택해 주세요.",
    savedMd: "Markdown 파일을 만들었습니다.",
    savedCsv: "CSV 파일을 만들었습니다.",
  },
  en: {
    ready: (s) => `${NF.format(s.aClauses)} clauses before · ${NF.format(s.bClauses)} after · ${NF.format(s.matched)} paired`,
    empty: "Waiting for two versions.",
    noDoc: "No documents to compare.",
    errorEmpty: "One of the two versions is empty. Put both before and after.",
    errorClauses: "Could not split the text into clauses. Use clause headings (1., Article 1) or blank lines between clauses.",
    band: {
      ready: "Ready to publish — what remains is for a person to check",
      partial: "Needs a check — start with what is missing",
      poor: "Many places to fix before publishing — start with high",
    },
    scoreNote: (v) => `rules ${v}`,
    axesNote: (p) => `${p} / 4 axes`,
    sev: { high: "High", med: "Medium", low: "Low" },
    noFindings: "Nothing to flag. What remains is for a person to check.",
    axes: { items: "Required items", match: "Clause alignment", change: "Change clarity", quality: "Notice quality" },
    type: { changed: "Changed", added: "Added", removed: "Removed", same: "Same", head: "Header" },
    dir: { harder: "Tighter", softer: "Looser", mixed: "Mixed", neutral: "Neutral" },
    status: { full: "present", partial: "partial", none: "absent" },
    head: "Document header",
    sameLine: (n) => `Same as before — ${n} sentences`,
    addedLine: (n) => `${n} sentences added`,
    removedLine: (n) => `${n} sentences removed`,
    before: "Before",
    after: "After",
    noticeFull: "In both versions",
    noticePartial: "In both, but mentioned once",
    noticeMissing: "Missing after the revision",
    noticeConditional: "Clause absent — not required",
    code: {
      missing_item: {
        title: () => "A required item is missing",
        text: (d) => `The revised notice has no ${itemNames(d.items)}. Publishing without it may fail the disclosure duty.`,
      },
      dropped: {
        title: () => "An item present before is gone",
        text: (d) => `${itemName(d.item)} is absent after the revision. Check whether that removal was intended and record the reason in the revision history.`,
      },
      low_match: {
        title: () => "Clauses do not line up well",
        text: (d) => `Only ${d.rate}% of clauses were paired (${d.a} before, ${d.b} after). Check whether the numbering changed wholesale.`,
      },
      renumber: {
        title: () => "Clauses that only changed number",
        text: (d) => `${NF.format(d.count)} clauses changed number only. They are not counted as content changes.`,
      },
      clause_added: {
        title: () => "New clauses",
        text: (d) => `${d.titles.slice(0, 3).join(", ")}${d.titles.length > 3 ? ` and ${d.titles.length - 3} more` : ""} — review what they say.`,
      },
      clause_removed: {
        title: () => "Removed clauses",
        text: (d) => `${d.titles.slice(0, 3).join(", ")}${d.titles.length > 3 ? ` and ${d.titles.length - 3} more` : ""} — whole clauses are gone. Check whether they moved elsewhere.`,
      },
      harder: {
        title: () => "Tighter for data subjects",
        text: (d) => `${d.titles.slice(0, 3).join(", ")}${d.titles.length > 3 ? ` and ${d.titles.length - 3} more` : ""} — collection, sharing or retention grew.`,
      },
      softer: {
        title: () => "Looser",
        text: (d) => `${d.titles.slice(0, 3).join(", ")}${d.titles.length > 3 ? ` and ${d.titles.length - 3} more` : ""} — the burden decreased.`,
      },
      vague: {
        title: () => "Deferred to somewhere else",
        text: (d) => `Phrases such as “${d.phrases.slice(0, 3).join("”, “")}” appear ${NF.format(d.count)} times. Stating items and periods in the notice itself is safer.`,
      },
      q_org: { title: () => "No institution named", text: () => "The document header does not show which institution processes the data." },
      q_date: { title: () => "No effective date", text: () => "Without an effective date, readers cannot tell when the revision applies." },
      q_history: { title: () => "No revision history or version", text: () => "No revision date or version makes comparison with earlier editions hard." },
      q_contact: { title: () => "No privacy officer contact", text: () => "No phone number or email, so data subjects cannot reach anyone." },
      q_separate: { title: () => "Revision and effective dates not distinguished", text: () => "The revision date and the effective date are not both stated." },
      big_change: {
        title: () => "Large revision",
        text: (d) => `${d.share}% of clauses changed. A wholesale revision needs its own notice and explanation.`,
      },
    },
    itemNote: (c, r) => `${NF.format(c)} of ${NF.format(r)} required items remain in the revised version.`,
    diffNote: (n) => `${NF.format(n)} clauses shown`,
    fixLost: (v) => `−${v.toFixed(1)} pts`,
    fixNote: (n) => `${n} to check`,
    fixEmpty: "Nothing to check. Compare the same way next time.",
    next: {
      items: "Put the missing items back into the new version. If removal was intended, record the reason in the revision history.",
      match: "Align the clause numbering and compare again. For a wholesale rewrite, publish a clause mapping table.",
      change: "A number change is not a content change. Mark only the sentences that really changed.",
      quality: "Add the effective date, revision date, version and privacy officer contact to the header. It makes the next comparison easy.",
    },
    report: (r) => {
      const s = r.stats;
      const lines = [];
      lines.push(`Paired ${NF.format(s.matched)} of ${NF.format(s.aClauses)} clauses before and ${NF.format(s.bClauses)} after the revision (rules ${r.ruleDate}).`);
      lines.push(`Score ${r.score.toFixed(1)} (${r.grade}). It sums required items 25, clause alignment 25, change clarity 25 and notice quality 25; it is not a legal verdict.`);
      lines.push(`Changed ${NF.format(s.changed)}, added ${NF.format(s.added)}, removed ${NF.format(s.removed)}, unchanged ${NF.format(s.same)}.`);
      const missing = r.items.filter((i) => i.required && i.b === "none").map((i) => i.en);
      lines.push(missing.length ? `Required items missing after the revision: ${missing.join(", ")}.` : `All ${NF.format(s.required)} required items remain in the revised version.`);
      const harder = r.rows.filter((x) => x.direction === "harder").map((x) => x.title);
      const softer = r.rows.filter((x) => x.direction === "softer").map((x) => x.title);
      if (harder.length) lines.push(`Clauses that became tighter: ${harder.slice(0, 4).join(", ")}.`);
      if (softer.length) lines.push(`Clauses that became looser: ${softer.slice(0, 4).join(", ")}.`);
      lines.push("This tool cannot tell whether the revision is lawful or whether practice matches the notice. The privacy officer makes that call.");
      return lines;
    },
    copied: "Copied.",
    copyFail: "Could not copy. Select the text and copy it.",
    savedMd: "Markdown file created.",
    savedCsv: "CSV file created.",
  },
};

const t = T[EN ? "en" : "ko"];

/* ── 입력 ─────────────────────────────────────────────────────────────── */

function useSample(kind) {
  const s = sample(kind, EN ? "en" : "ko");
  $("#doc-a").value = s.a;
  $("#doc-b").value = s.b;
  run();
}

function run() {
  const a = $("#doc-a").value;
  const b = $("#doc-b").value;
  if (!a.trim() || !b.trim()) {
    if (a.trim() || b.trim()) {
      state = { ok: false, error: "empty" };
      render();
      return;
    }
    state = null;
    renderEmpty();
    return;
  }
  state = analyze(a, b);
  render();
}

const sevCount = (r, sev) => r.findings.filter((f) => f.severity === sev).length;

/* 법정 항목 이름은 언어에 맞춰 붙인다(엔진은 key 만 넘긴다). */
const itemName = (key) => {
  const it = ITEMS.find((x) => x.key === key);
  return it ? (EN ? it.en : it.ko) : key;
};
const itemNames = (keys) => (keys || []).map(itemName).join(", ");

function renderEmpty() {
  $("#score").textContent = "—";
  $("#grade").textContent = "—";
  $("#gate").textContent = t.noDoc;
  $("#input-status").textContent = t.empty;
  for (const id of ["#c-high", "#c-med", "#c-low"]) $(id).textContent = "0";
  $("#axis-bars").innerHTML = "";
  $("#findings").innerHTML = "";
  $("#diff-rows").innerHTML = "";
  $("#item-table tbody").innerHTML = "";
  $("#fix-cards").innerHTML = "";
  $("#fix-list").innerHTML = "";
  $("#report-body").innerHTML = "";
  $("#diff-note").textContent = "—";
  $("#items-note").textContent = "—";
}

function render() {
  const r = state;
  if (!r || r.ok === false) {
    if (r && r.error === "empty") $("#input-status").textContent = t.errorEmpty;
    else if (r && r.error === "clauses") $("#input-status").textContent = t.errorClauses;
    renderEmpty();
    return;
  }
  $("#input-status").textContent = t.ready(r.stats);
  $("#score").textContent = r.score.toFixed(1);
  $("#grade").textContent = r.grade;
  $("#grade").dataset.grade = r.grade;
  $("#gate").textContent = t.band[r.band];
  $("#gate").dataset.pass = r.band === "ready" ? "1" : "0";
  $("#score-note").textContent = t.scoreNote(r.ruleDate);
  const passed = AXES.filter((a) => r.axes[a.key] >= a.max * 0.9).length;
  $("#axes-note").textContent = t.axesNote(passed);
  $("#c-high").textContent = String(sevCount(r, "high"));
  $("#c-med").textContent = String(sevCount(r, "med"));
  $("#c-low").textContent = String(sevCount(r, "low"));

  renderBars(r);
  renderFindings(r);
  renderDiff(r);
  renderItems(r);
  renderFixes(r);
  renderReport(r);
}

function renderBars(r) {
  const box = $("#axis-bars");
  box.innerHTML = "";
  for (const a of AXES) {
    const v = r.axes[a.key];
    const row = document.createElement("div");
    row.className = "axis";
    row.dataset.on = v >= a.max * 0.9 ? "1" : "0";
    const name = document.createElement("span");
    name.className = "axis__name";
    name.textContent = t.axes[a.key];
    const track = document.createElement("span");
    track.className = "axis__track";
    const fill = document.createElement("i");
    fill.style.transform = `scaleX(${Math.max(0, Math.min(100, (v / a.max) * 100)) / 100})`;
    track.appendChild(fill);
    const val = document.createElement("span");
    val.className = "axis__val";
    val.textContent = `${v.toFixed(1)} / ${a.max}`;
    row.append(name, track, val);
    box.appendChild(row);
  }
}

function renderFindings(r) {
  const box = $("#findings");
  box.innerHTML = "";
  const list = r.findings.filter((f) => filter === "all" || f.severity === filter);
  if (!list.length) {
    const li = document.createElement("li");
    li.className = "finding--empty";
    li.textContent = t.noFindings;
    box.appendChild(li);
    return;
  }
  for (const f of list) {
    const c = t.code[f.code] || { title: () => f.code, text: () => "" };
    const li = document.createElement("li");
    li.dataset.sev = f.severity;
    const badge = document.createElement("span");
    badge.className = "sev";
    badge.dataset.sev = f.severity;
    badge.textContent = t.sev[f.severity];
    const body = document.createElement("div");
    body.className = "finding__body";
    const head = document.createElement("div");
    head.className = "finding__head";
    const h = document.createElement("b");
    h.className = "finding__title";
    h.textContent = c.title(f.data);
    head.appendChild(h);
    const p = document.createElement("p");
    p.className = "finding__text";
    p.textContent = c.text(f.data);
    body.append(head, p);
    li.append(badge, body);
    box.appendChild(li);
  }
}

function chip(text, kind) {
  const s = document.createElement("span");
  s.className = "nw-chip";
  s.dataset.k = kind;
  s.textContent = text;
  return s;
}

function renderDiff(r) {
  const box = $("#diff-rows");
  box.innerHTML = "";
  const rows = r.rows.filter((x) => typeFilter === "all" || x.type === typeFilter);
  if (!rows.length) {
    const li = document.createElement("li");
    li.className = "hint";
    li.textContent = EN ? "No clause of this kind." : "이 유형의 조항이 없습니다.";
    box.appendChild(li);
  }
  for (const row of rows) {
    const li = document.createElement("li");
    li.className = "nw-row";
    li.dataset.type = row.type;
    const head = document.createElement("div");
    head.className = "nw-row__head";
    const title = document.createElement("b");
    title.className = "nw-row__title";
    title.textContent = row.head ? t.head : row.title;
    head.appendChild(title);
    head.appendChild(chip(t.type[row.type] || row.type, row.type));
    if (row.type !== "same" && row.type !== "head" && row.direction !== "neutral") {
      head.appendChild(chip(t.dir[row.direction], row.direction));
    }
    if (row.how === "similar") {
      const sim = document.createElement("span");
      sim.className = "nw-row__sim";
      sim.textContent = EN ? `${Math.round((row.score || 0) * 100)}% title match` : `제목 유사 ${Math.round((row.score || 0) * 100)}%`;
      head.appendChild(sim);
    }
    li.appendChild(head);

    if (row.type === "same") {
      const p = document.createElement("p");
      p.className = "nw-row__same";
      p.textContent = t.sameLine(row.kept);
      li.appendChild(p);
      box.appendChild(li);
      continue;
    }

    const grid = document.createElement("div");
    grid.className = "nw-cols";
    const colA = document.createElement("div");
    const colB = document.createElement("div");
    colA.className = "nw-col";
    colB.className = "nw-col";
    const la = document.createElement("span");
    la.className = "nw-col__label";
    la.textContent = t.before;
    const lb = document.createElement("span");
    lb.className = "nw-col__label";
    lb.textContent = t.after;
    colA.appendChild(la);
    colB.appendChild(lb);
    const pa = document.createElement("p");
    const pb = document.createElement("p");
    if (!row.a) {
      pa.className = "nw-row__same";
      pa.textContent = "—";
    } else if (row.removed.length) {
      for (const s of row.removed) {
        const mark = document.createElement("span");
        mark.className = "nw-del";
        mark.textContent = s;
        pa.appendChild(mark);
        pa.appendChild(document.createTextNode(" "));
      }
    } else {
      pa.className = "nw-row__same";
      pa.textContent = row.head ? (row.a.body || "—") : EN ? "No change" : "바뀐 문장 없음";
    }
    if (!row.b) {
      pb.className = "nw-row__same";
      pb.textContent = "—";
    } else if (row.added.length) {
      for (const s of row.added) {
        const mark = document.createElement("span");
        mark.className = "nw-add";
        mark.textContent = s;
        pb.appendChild(mark);
        pb.appendChild(document.createTextNode(" "));
      }
    } else {
      pb.className = "nw-row__same";
      pb.textContent = row.head ? (row.b.body || "—") : EN ? "No change" : "바뀐 문장 없음";
    }
    colA.appendChild(pa);
    colB.appendChild(pb);
    grid.append(colA, colB);
    li.appendChild(grid);
    box.appendChild(li);
  }
  $("#diff-note").textContent = t.diffNote(rows.length);
}

function renderItems(r) {
  const tb = $("#item-table tbody");
  tb.innerHTML = "";
  for (const it of r.items) {
    const tr = document.createElement("tr");
    const th = document.createElement("th");
    th.scope = "row";
    th.textContent = EN ? it.en : it.ko;
    tr.appendChild(th);
    for (const side of ["a", "b"]) {
      const td = document.createElement("td");
      const c = chip(t.status[it[side]], it[side]);
      td.appendChild(c);
      tr.appendChild(td);
    }
    const td = document.createElement("td");
    let verdict;
    if (!it.required) verdict = chip(t.noticeConditional, "na");
    else if (it.b === "none") verdict = chip(t.noticeMissing, "none");
    else if (it.b === "partial") verdict = chip(t.noticePartial, "partial");
    else verdict = chip(t.noticeFull, "full");
    td.appendChild(verdict);
    tr.appendChild(td);
    tb.appendChild(tr);
  }
  $("#items-note").textContent = t.itemNote(r.stats.covered, r.stats.required);
}

function renderFixes(r) {
  const box = $("#fix-cards");
  box.innerHTML = "";
  const ranked = AXES.map((a) => ({ a, lost: Math.round((a.max - r.axes[a.key]) * 10) / 10 })).sort((x, y) => y.lost - x.lost);
  const top = ranked.filter((x) => x.lost > 0.05).slice(0, 3);
  if (!top.length) {
    const p = document.createElement("p");
    p.className = "hint";
    p.textContent = t.fixEmpty;
    box.appendChild(p);
  }
  top.forEach(({ a, lost }, i) => {
    const card = document.createElement("article");
    card.className = "fixcard";
    const num = document.createElement("span");
    num.className = "fixcard__num";
    num.textContent = String(i + 1).padStart(2, "0");
    const h = document.createElement("h3");
    h.textContent = t.axes[a.key];
    const lostEl = document.createElement("span");
    lostEl.className = "fixcard__lost";
    lostEl.textContent = t.fixLost(lost);
    const next = document.createElement("p");
    next.className = "fixcard__next";
    next.textContent = t.next[a.key];
    card.append(num, h, lostEl, next);
    box.appendChild(card);
  });

  const ol = $("#fix-list");
  ol.innerHTML = "";
  for (const f of r.findings.slice(0, 12)) {
    const c = t.code[f.code] || { title: () => f.code, text: () => "" };
    const li = document.createElement("li");
    li.textContent = `${c.title(f.data)} — ${c.text(f.data)}`;
    ol.appendChild(li);
  }
  $("#fix-note").textContent = t.fixNote(r.findings.length);
}

function renderReport(r) {
  const ol = $("#report-body");
  ol.innerHTML = "";
  for (const line of t.report(r)) {
    const li = document.createElement("li");
    li.textContent = line;
    ol.appendChild(li);
  }
}

function reportText() {
  if (!state || state.ok === false) return "";
  return t.report(state).map((l, i) => `${i + 1}. ${l}`).join("\n");
}

function download(name, text, type) {
  const blob = new Blob([text], { type });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

async function copyText(text, statusEl) {
  try {
    await navigator.clipboard.writeText(text);
    statusEl.textContent = t.copied;
  } catch (e) {
    statusEl.textContent = t.copyFail;
  }
}

function wire() {
  $("#run-btn").addEventListener("click", run);
  $("#clear-btn").addEventListener("click", () => {
    $("#doc-a").value = "";
    $("#doc-b").value = "";
    state = null;
    renderEmpty();
    $("#doc-a").focus();
  });
  $("#doc-a").addEventListener("input", () => { if ($("#doc-a").value.trim() && $("#doc-b").value.trim()) run(); });
  $("#doc-b").addEventListener("input", () => { if ($("#doc-a").value.trim() && $("#doc-b").value.trim()) run(); });
  $("#sample-draft").addEventListener("click", () => useSample("draft"));
  $("#sample-draft-2").addEventListener("click", () => useSample("draft"));
  $("#sample-clean").addEventListener("click", () => useSample("clean"));

  $$(".seg").forEach((b) => {
    b.addEventListener("click", () => {
      filter = b.dataset.sev;
      $$(".seg").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      if (state && state.ok !== false) renderFindings(state);
    });
  });
  $$(".seg2").forEach((b) => {
    b.addEventListener("click", () => {
      typeFilter = b.dataset.type;
      $$(".seg2").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      if (state && state.ok !== false) renderDiff(state);
    });
  });

  $("#copy-report").addEventListener("click", () => copyText(reportText(), $("#report-status")));
  $("#export-md").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    const md = `# ${EN ? "Privacy notice comparison" : "개인정보 처리방침 신구 대조"}\n\n` + t.report(state).map((l) => `- ${l}`).join("\n") + "\n";
    download("noticewatch-report.md", md, "text/markdown;charset=utf-8");
    $("#report-status").textContent = t.savedMd;
  });
  $("#export-csv").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    download("noticewatch-clauses.csv", toCsv(state, EN ? "en" : "ko"), "text/csv;charset=utf-8");
    $("#report-status").textContent = t.savedCsv;
  });
  $("#print-report").addEventListener("click", () => window.print());
}

wire();
useSample("draft");
