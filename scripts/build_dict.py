#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""NoticeWatch 영문 사전을 만든다(키 = 화면에 보이는 한국어 그대로).

  python3 scripts/build_dict.py     → data/i18n-ko-en.json
"""
from __future__ import annotations

import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parents[1]

DICT = {
    "__title_en": "NoticeWatch — Overlay two versions and the missing clause shows",
    "__meta": {
        "og:locale": "en_US",
        "og:title": "Overlay two versions and the missing clause shows",
        "og:description": "Compare two versions of a privacy notice clause by clause, mark additions and deletions, and check the statutory disclosures. Documents never leave the browser.",
        "twitter:title": "NoticeWatch — Overlay two versions and the missing clause shows",
        "twitter:description": "Clause-by-clause privacy notice comparison — changed sentences, new and removed clauses, missing disclosures. In the browser only.",
        "description": "Paste two versions of a privacy notice and NoticeWatch pairs clauses, marks added and removed sentences, and checks the statutory disclosures. Documents never leave the browser.",
    },
    "__css": "",
    # ── 머리말 · 히어로 ───────────────────────────────────────────
    "NoticeWatch 홈": "NoticeWatch home",
    "처리방침 신구 대조": "Privacy notice comparison",
    "주요 섹션": "Main sections",
    "두 판": "Versions",
    "점수": "Score",
    "대조표": "Comparison",
    "법정 항목": "Required items",
    "할 일": "To do",
    "보고서": "Report",
    "규칙": "Rules",
    "두 판 넣기로 바로 가기": "Skip to the two versions",
    "Two versions, one table": "Two versions, one table",
    "두 판을 겹쳐 놓으면,": "Overlay two versions",
    "빠진 조항이 보인다": "and the missing clause shows",
    "두 판을 겹쳐 놓으면,<br>빠진 조항이 보인다": "Overlay two versions<br>and the missing clause shows",
    "개정 전과 후의 처리방침을 각각 붙여넣으면 조항을 제목으로 맞대고, 바뀐 문장을": "Paste the notice before and after the revision: NoticeWatch pairs clauses by heading and marks changed sentences as",
    "추가": "added",
    "와": "and",
    "로 표시합니다. 조항이 사라졌는지, 정보주체에게 불리한 방향으로 바뀌었는지, 법이 요구하는 고지 항목이 새 판에 남아 있는지까지 한 화면에서 확인합니다.": "removed, then shows in one place whether a clause disappeared, whether the change makes things harder for data subjects, and whether the disclosures the law requires remain in the new version.",
    "개정 전과 후의 처리방침을 각각 붙여넣으면 조항을 제목으로 맞대고, 바뀐 문장을 <b>추가</b>와 <b>삭제</b>로 표시합니다. 조항이 사라졌는지, 정보주체에게 불리한 방향으로 바뀌었는지, 법이 요구하는 고지 항목이 새 판에 남아 있는지까지 한 화면에서 확인합니다.": "Paste the notice before and after the revision: NoticeWatch pairs clauses by heading and marks changed sentences as <b>added</b> and <b>removed</b>, then shows in one place whether a clause disappeared, whether the change makes things harder for data subjects, and whether the disclosures the law requires remain in the new version.",
    "바로 대조하기": "Compare the sample",
    "내 방침 넣기": "Use my notice",
    "판정 규칙": "Rules",
    "법정 항목": "Required items",
    "점 만점": "out of 100",
    "전송": "sent",
    "설치": "installs",
    "표본 신구 대조 요약": "Sample comparison summary",
    "표본 · 한빛기록원 2025 → 2026": "Sample · Hanbit Archives 2025 → 2026",
    "조항 11 → 8": "11 → 8 clauses",
    "빠진 항목 3 · 삭제 조항 3": "3 items missing · 3 clauses removed",
    "네 축": "Four axes",
    "조항 정합": "Clause alignment",
    "변경 설명": "Change clarity",
    "고지 품질": "Notice quality",
    "바뀐 곳": "What changed",
    "방향": "Direction",
    "보유 기간 3년→5년": "Retention 3 → 5 years",
    "강화": "Tighter",
    "제3자 제공 조항": "Third-party clause",
    "삭제": "Removed",
    "보호책임자 조항": "Officer clause",
    # ── 01 두 판 ────────────────────────────────────────────────
    "01 — 두 판": "01 — Versions",
    "개정 전과 후를 나란히 넣으세요": "Put the before and after side by side",
    "조항 표기(제1조·1.·Ⅰ.)가 있으면 그 단위로 나누고, 없으면 빈 줄로 나눕니다. 조항 제목이 같거나 비슷하면 같은 조항으로 보고 문장 단위로 비교합니다. 문서는 저장되지도 전송되지도 않습니다.": "Clause headings (Article 1, 1., I.) divide the text; without them, blank lines do. Clauses with the same or a similar heading are treated as the same clause and compared sentence by sentence. Nothing is stored or sent.",
    "표본 — 빠진 조항이 있는 개정": "Sample — a revision that loses clauses",
    "표본 — 잘 정비된 개정": "Sample — a well-prepared revision",
    "대조하기": "Compare",
    "비우기": "Clear",
    "개정 전": "Before",
    "개정 후": "After",
    "붙여넣은 문서는 이 화면에서만 비교합니다. 표본의 기관·인물은 모두 가상입니다.": "Pasted documents are compared on this screen only. The institutions and people in the samples are fictional.",
    # ── 02 점수 ────────────────────────────────────────────────
    "02 — 점수": "02 — Score",
    "이 개정은 설명이 되는가": "Does this revision explain itself",
    "점수는 네 축의 합입니다. 점수와 별도로, 이 도구가 판정하지 못한 것(내용이 법령에 맞는지, 실제 처리와 방침이 일치하는지)을 항상 함께 적습니다.": "The score is the sum of four axes. Separately, it always records what this tool cannot judge: whether the content is lawful, and whether practice matches the notice.",
    "대조 점수": "Comparison score",
    "높음": "High",
    "보통": "Medium",
    "낮음": "Low",
    "심각도 필터": "Severity filter",
    "전체": "All",
    "발견한 것": "What was found",
    # ── 03 대조표 ──────────────────────────────────────────────
    "03 — 대조표": "03 — Comparison",
    "조항마다 무엇이 빠지고 더해졌나": "What each clause lost and gained",
    "왼쪽이 개정 전, 오른쪽이 개정 후입니다. 빨간 글은 삭제, 초록 글은 추가된 문장입니다. 조항 번호만 바뀐 경우는 문장이 바뀐 것으로 세지 않습니다.": "Left is before, right is after. Red text was removed, green text was added. A clause that only changed number is not counted as a content change.",
    "신구 대조": "Before and after",
    "변경 유형 필터": "Change type filter",
    "변경": "Changed",
    "신설": "Added",
    # ── 04 법정 항목 ───────────────────────────────────────────
    "04 — 법정 항목": "04 — Required items",
    "새 판에 남아 있어야 할 열 가지": "Ten disclosures the new version should keep",
    "「개인정보 보호법」 제30조가 요구하는 고지 항목을 취지대로 열 가지로 나눠 두 판에서 찾습니다. 제3자 제공·위탁은 해당 조항이 있는 경우에만 필수로 셉니다.": "The disclosures required by Article 30 of the Personal Information Protection Act are split into ten items and looked for in both versions. Third-party provision and outsourcing count as required only when the earlier version has them.",
    "항목": "Item",
    "판정": "Verdict",
    # ── 05 할 일 ───────────────────────────────────────────────
    "05 — 할 일": "05 — To do",
    "공고 전에 할 세 가지": "Three things before publishing",
    "점수를 가장 많이 잃은 축부터 정합니다. 확인이 끝나면 그 자리에 무엇을 적을지 함께 남깁니다.": "It starts with the axis that lost the most points, and notes what to record once the check is done.",
    "남은 확인 목록": "Remaining checks",
    # ── 06 보고서 ──────────────────────────────────────────────
    "06 — 보고서": "06 — Report",
    "바뀐 것을 문장으로": "Put the change into sentences",
    "문장마다 그 판단이 나온 조건(조항 수·맞댄 수·판정 규칙)을 함께 적습니다. 이 보고서는 개정의 적법성을 판정하지 않고, 확인할 자리와 근거만 남깁니다.": "Every sentence carries the conditions behind it (clauses, pairs, rules). This report does not judge whether the revision is lawful; it records what to check and why.",
    "문장 복사": "Copy the text",
    "Markdown 저장": "Save Markdown",
    "CSV 저장": "Save CSV",
    "인쇄 · PDF": "Print · PDF",
    # ── 07 규칙 ────────────────────────────────────────────────
    "07 — 규칙": "07 — Rules",
    "무엇을 맞대고, 무엇은 판정하지 않는가": "What is compared, and what is not judged",
    "제목으로 조항을 맞댐": "Clauses paired by heading",
    "조항 표기(제1조·1.·Ⅰ.)로 문서를 나눈 뒤, 조항 제목이 같으면 같은 조항으로 봅니다. 다르면 제목의 두 글자 묶음이 얼마나 겹치는지(55% 이상)로 짝을 찾고, 그래도 없으면 신설·삭제로 남깁니다. 본문은 문장 단위로 비교합니다.": "The text is split by clause headings; clauses with the same heading are treated as the same clause. Otherwise the best overlap of two-character pairs (55% or more) finds the pair, and anything left becomes added or removed. Bodies are compared sentence by sentence.",
    "강화·완화는 방향일 뿐": "Tighter and looser are directions only",
    "추가된 문장에 수집·제공·위탁·보유 연장 같은 말이 있으면 ‘강화’, 삭제된 문장에 삭제·중단·축소 같은 말이 있으면 ‘완화’, 보유 기간이 늘면 ‘강화’로 표시합니다. 이는 정보주체에게 유리한지 불리한지를 가리키는 실무 표시이며, 법 위반 여부의 판정이 아닙니다.": "Added text that speaks of collecting, sharing, outsourcing or longer retention is marked tighter; removed text that speaks of deletion, suspension or reduction is marked looser; a longer retention period is marked tighter. These are working signals of advantage or disadvantage to data subjects, not a finding of unlawful processing.",
    "문서는 남지 않는다": "Documents are not kept",
    "붙여넣은 방침은 브라우저 안에서만 비교하고, 대조가 끝나면 아무것도 저장하지 않습니다. 보고서·CSV는 사용자가 직접 저장할 때만 만들어집니다. 표본의 기관·인물·연락처는 모두 가상입니다.": "Pastings are compared inside the browser and nothing is stored when the comparison ends. A report or CSV is created only when you save it. The institutions, people and contacts in the samples are fictional.",
    "법정 항목 검사는 문서에 그 낱말이 있는지를 봅니다. 조항이 있어도 내용이 비어 있거나 다른 누리집으로 미루기만 하면 ‘부분’으로 남기고, 고지 품질 축에서 감점합니다. 최종 판단은 개인정보 보호책임자와 법령 검토가 합니다.": "The required-item check looks for the words in the document. A clause that exists but is empty, or that only defers to another site, is kept as 'partial' and loses points on notice quality. The privacy officer and legal review make the final call.",
    # ── 바닥글 ─────────────────────────────────────────────────
    "개인정보 처리방침의 개정 전·후를 조항 단위로 맞대어 바뀐 문장과 빠진 법정 항목을 찾는 정적 페이지입니다. 문서를 고치거나 어디로 보내지 않습니다.": "A static page that pairs clauses of a privacy notice before and after revision, marks changed sentences and finds missing required disclosures. It neither edits nor sends your documents.",
    "바닥글 링크": "Footer links",
    "GitHub 저장소": "GitHub repository",
    "사용 안내": "How to use",
    "MIT 라이선스": "MIT licence",
    "만든 사람": "Built by",
    "© 2026 송창기 · MIT License · 개인정보 처리 없음(no server)": "© 2026 Song Changgi · MIT License · no personal data processed (no server)",
    "버전": "Version",
    "· 외부 CDN 0 · 정적 페이지": "· no external CDN · static page",
    "이 도구는 브라우저에서 두 문서를 비교합니다. JavaScript를 켜 주세요.": "This tool compares the two documents in your browser. Please turn on JavaScript.",
}


def main() -> None:
    out = ROOT / "data" / "i18n-ko-en.json"
    out.write_text(json.dumps(DICT, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(f"{out}: {len(DICT)} entries")


if __name__ == "__main__":
    main()
