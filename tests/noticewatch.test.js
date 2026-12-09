import { describe, it, expect } from "vitest";
import {
  analyze, parseClauses, normalizeKey, similarity, align, diffSentences, diffWords,
  directionOf, toCsv, gradeOf, bandOf, ITEMS, LIMITS, VERSION,
} from "../assets/noticewatch.js";
import {
  SAMPLE_DRAFT_KO_A, SAMPLE_DRAFT_KO_B, SAMPLE_CLEAN_KO_A, SAMPLE_CLEAN_KO_B,
  SAMPLE_DRAFT_EN_A, SAMPLE_DRAFT_EN_B, SAMPLE_CLEAN_EN_A, SAMPLE_CLEAN_EN_B, sample,
} from "../data/samples.js";

const codes = (r) => r.findings.map((f) => f.code);

describe("조항 나누기", () => {
  it("제N조 표기로 나눈다", () => {
    const c = parseClauses("제1조 목적\n가나다라\n\n제2조 처리 항목\n마바사");
    expect(c.length).toBe(2);
    expect(c[0].title).toBe("제1조 목적");
    expect(c[1].body).toContain("마바사");
  });
  it("숫자 표기로 나눈다", () => {
    const c = parseClauses("1. 목적\n내용입니다\n2. 보유 기간\n3년입니다");
    expect(c.length).toBe(2);
    expect(c[1].title).toBe("2. 보유 기간");
  });
  it("숫자 목록은 조항으로 보지 않는다", () => {
    const c = parseClauses("제1조 항목\n다음과 같습니다.\n1. 성명, 생년월일\n2. 휴대전화번호");
    expect(c.length).toBe(1);
    expect(c[0].body).toContain("성명");
  });
  it("표기가 없으면 빈 줄로 나눈다", () => {
    const c = parseClauses("첫 번째 덩어리입니다.\n\n두 번째 덩어리입니다.\n\n세 번째 덩어리입니다.");
    expect(c.length).toBe(3);
  });
  it("머리말을 따로 표시한다", () => {
    const c = parseClauses("한빛기록원 개인정보 처리방침 (2026. 3. 1. 시행)\n\n제1조 목적\n내용");
    expect(c[0].head).toBe(true);
    expect(c[1].head).toBe(false);
  });
  it("로마 숫자·기호 표기를 읽는다", () => {
    expect(parseClauses("Ⅰ. 목적\n내용").length).toBe(1);
    expect(parseClauses("■ 개인정보의 처리 목적\n내용").length).toBe(1);
  });
});

describe("제목 정규화", () => {
  it("조 번호와 꾸밈말을 걷어낸다", () => {
    expect(normalizeKey("제4조 개인정보의 제3자 제공")).toBe(normalizeKey("제7조 개인정보의 제3자 제공에 관한 사항"));
    expect(normalizeKey("1. 처리 목적")).toBe("처리목적");
  });
  it("비슷한 제목의 유사도", () => {
    expect(similarity("개인정보 자동 수집 장치의 설치·운영 및 거부", "개인정보 자동 수집 장치의 설치·운영")).toBeGreaterThan(0.55);
    expect(similarity("처리 목적", "파기")).toBe(0);
  });
});

describe("조항 맞대기", () => {
  const A = parseClauses("제1조 목적\n가\n제2조 보유 기간\n나\n제3조 파기\n다");
  const B = parseClauses("제1조 목적\n가\n제2조 보유 기간\n나바\n제4조 쿠키\n라");

  it("같은 제목은 같은 조항으로", () => {
    const pairs = align(A, B);
    expect(pairs.filter((p) => p.how === "key").length).toBe(2);
  });
  it("짝이 없으면 삭제·신설로 남긴다", () => {
    const pairs = align(A, B);
    const removed = pairs.filter((p) => !p.b).map((p) => p.a.title);
    const added = pairs.filter((p) => !p.a).map((p) => p.b.title);
    expect(removed).toContain("제3조 파기");
    expect(added).toContain("제4조 쿠키");
  });
  it("순서를 잃지 않는다", () => {
    const pairs = align(A, B);
    const titles = pairs.filter((p) => p.a).map((p) => p.a.title);
    expect(titles).toEqual(["제1조 목적", "제2조 보유 기간", "제3조 파기"]);
  });
});

describe("문장 차이", () => {
  it("추가·삭제 문장을 가른다", () => {
    const d = diffSentences("가나다. 라마바. 사아자.", "가나다. 라마바. 차카타.");
    expect(d.kept).toBe(2);
    expect(d.added).toEqual(["차카타."]);
    expect(d.removed).toEqual(["사아자."]);
  });
  it("줄바꿈도 문장 경계로 본다", () => {
    const d = diffSentences("첫 문장\n둘째 문장", "첫 문장\n셋째 문장");
    expect(d.added).toEqual(["셋째 문장"]);
  });
  it("단어 단위 차이", () => {
    const w = diffWords("보유 기간은 3년입니다", "보유 기간은 5년입니다");
    expect(w.added).toContain("5년입니다");
    expect(w.removed).toContain("3년입니다");
  });
});

describe("방향 판정", () => {
  it("수집·제공이 늘면 강화", () => {
    expect(directionOf("주소, 최종학력을 수집합니다", "이메일을 수집합니다")).toBe("harder");
  });
  it("삭제·중단은 완화", () => {
    expect(directionOf("", "이용자는 쿠키를 거부할 수 있습니다")).toBe("softer");
  });
  it("보유 기간이 늘면 강화, 줄면 완화", () => {
    expect(directionOf("5년간 보관합니다", "3년간 보관합니다")).toBe("harder");
    expect(directionOf("2년간 보관합니다", "3년간 보관합니다")).toBe("softer");
  });
  it("양쪽이 섞이면 혼합", () => {
    expect(directionOf("주소를 추가로 수집합니다", "쿠키 거부 조항을 삭제")).toBe("mixed");
  });
  it("아무 신호도 없으면 중립", () => {
    expect(directionOf("이 방침을 수립합니다", "다음과 같이 수립합니다")).toBe("neutral");
  });
  it("영문 방향", () => {
    expect(directionOf("we collect postal address", "we collect email")).toBe("harder");
    expect(directionOf("", "you may no longer refuse cookies")).toBe("softer");
  });
});

describe("등급", () => {
  it("경계값", () => {
    expect(gradeOf(100)).toBe("A+");
    expect(gradeOf(95)).toBe("A+");
    expect(gradeOf(94.9)).toBe("A");
    expect(gradeOf(80)).toBe("B");
    expect(gradeOf(70)).toBe("C");
    expect(gradeOf(60)).toBe("D");
    expect(gradeOf(59.9)).toBe("F");
    expect(bandOf(90)).toBe("ready");
    expect(bandOf(80)).toBe("partial");
    expect(bandOf(60)).toBe("poor");
  });
});

describe("표본 대조", () => {
  it("빠진 조항이 있는 개정은 D", () => {
    const r = analyze(SAMPLE_DRAFT_KO_A, SAMPLE_DRAFT_KO_B);
    expect(r.score).toBe(68.3);
    expect(r.grade).toBe("D");
    expect(r.stats.aClauses).toBe(12);
    expect(r.stats.bClauses).toBe(9);
    expect(r.stats.matched).toBe(9);
    expect(r.stats.changed).toBe(6);
    expect(r.stats.removed).toBe(3);
    expect(r.stats.required).toBe(10);
    expect(r.stats.covered).toBe(7);
    expect(r.axes).toEqual({ items: 17.5, match: 20.8, change: 25, quality: 5 });
    expect(codes(r)).toContain("missing_item");
    expect(codes(r)).toContain("clause_removed");
    expect(codes(r)).toContain("q_contact");
    expect(codes(r)).toContain("q_date");
    expect(r.findings.length).toBe(10);
  });

  it("빠진 항목을 짚는다", () => {
    const r = analyze(SAMPLE_DRAFT_KO_A, SAMPLE_DRAFT_KO_B);
    const missing = r.items.filter((i) => i.required && i.b === "none").map((i) => i.ko);
    expect(missing).toContain("제3자 제공");
    expect(missing).toContain("처리 위탁");
    expect(missing).toContain("보호책임자");
  });

  it("잘 정비된 개정은 A+", () => {
    const r = analyze(SAMPLE_CLEAN_KO_A, SAMPLE_CLEAN_KO_B);
    expect(r.score).toBe(100);
    expect(r.grade).toBe("A+");
    expect(r.stats.matched).toBe(12);
    expect(r.stats.changed).toBe(1);
    expect(r.findings.length).toBe(1);
    expect(r.findings[0].code).toBe("softer");
  });

  it("영문 표본도 같은 점수를 낸다", () => {
    expect(analyze(SAMPLE_DRAFT_EN_A, SAMPLE_DRAFT_EN_B).score).toBe(68.3);
    expect(analyze(SAMPLE_CLEAN_EN_A, SAMPLE_CLEAN_EN_B).score).toBe(100);
  });

  it("sample() 은 언어와 종류를 따른다", () => {
    expect(sample("clean", "en").a).toBe(SAMPLE_CLEAN_EN_A);
    expect(sample("draft", "ko").b).toBe(SAMPLE_DRAFT_KO_B);
  });

  it("머리말은 변경으로 세지 않는다", () => {
    const r = analyze(SAMPLE_DRAFT_KO_A, SAMPLE_DRAFT_KO_B);
    const head = r.rows.find((x) => x.head);
    expect(head.type).toBe("head");
    expect(r.stats.changed).toBe(6);
  });

  it("빈 문서는 오류", () => {
    expect(analyze("", "제1조 목적\n내용").error).toBe("empty");
    expect(analyze(SAMPLE_DRAFT_KO_A, "   ").error).toBe("empty");
  });
});

describe("법정 항목", () => {
  it("열 가지를 정의한다", () => {
    expect(ITEMS.length).toBe(10);
    expect(ITEMS.filter((i) => i.required).length).toBe(8);
    expect(ITEMS.find((i) => i.key === "officer").re.test("개인정보 보호책임자")).toBe(true);
    expect(ITEMS.find((i) => i.key === "cookies").re.test("쿠키")).toBe(true);
  });
  it("조건부 항목은 앞 판에 있을 때만 필수", () => {
    const r = analyze("제1조 목적\n개인정보 처리 목적\n제2조 보유기간\n3년", "제1조 목적\n개인정보 처리 목적\n제2조 보유기간\n2년");
    const third = r.items.find((i) => i.key === "thirdparty");
    expect(third.required).toBe(false);
  });
});

describe("내보내기", () => {
  it("CSV 머리글과 행 수", () => {
    const r = analyze(SAMPLE_DRAFT_KO_A, SAMPLE_DRAFT_KO_B);
    const csv = toCsv(r, "ko");
    const lines = csv.replace(/^\uFEFF/, "").trim().split(/\r?\n/);
    expect(lines[0]).toContain("조항");
    expect(lines[0]).toContain("방향");
    expect(lines.length).toBe(1 + r.rows.length + 1);
  });
  it("영문 CSV", () => {
    const csv = toCsv(analyze(SAMPLE_CLEAN_EN_A, SAMPLE_CLEAN_EN_B), "en");
    expect(csv).toContain("Clause");
    expect(csv).toContain("looser");
  });
});

describe("규칙 상수", () => {
  it("화면 설명과 같은 값", () => {
    expect(LIMITS.matchRate).toBe(0.55);
    expect(LIMITS.bigChange).toBe(0.5);
    expect(VERSION).toBe("1.0.0");
  });
});
