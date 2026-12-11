import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { autoStatus, progress, canAdminMove, checkLength, findPII, findBanned, safeNext, parseFilters, timeAgo, LIMITS, CATEGORIES, STATUSES, COMMENT_KINDS } from '../src/lib/rules';

describe('해결 단계', () => {
  it('공감 기준을 넘으면 함께 해결 중으로', () => {
    expect(autoStatus('gathering', 29, 30)).toBe('gathering');
    expect(autoStatus('gathering', 30, 30)).toBe('solving');
  });
  it('운영진이 정한 단계는 공감 수로 되돌리지 않는다', () => {
    expect(autoStatus('solved', 100, 30)).toBe('solved');
    expect(autoStatus('solving', 0, 30)).toBe('solving');
  });
  it('해결됨은 요약 10자 이상', () => {
    expect(canAdminMove('solving', 'solved', '짧음')).toMatch(/10자/);
    expect(canAdminMove('solving', 'solved', '관리사무소 협의로 방수공사 완료')).toBeNull();
    expect(canAdminMove('solving', 'solving', '')).toMatch(/같은/);
  });
  it('진행률은 0~100', () => {
    expect(progress(15, 30)).toBe(50);
    expect(progress(99, 30)).toBe(100);
    expect(progress(-1, 30)).toBe(0);
  });
});

describe('입력 확인', () => {
  it('글자 수', () => {
    expect(checkLength('제목', '짧', LIMITS.title)).toMatch(/4자 이상/);
    expect(checkLength('제목', '주차장 누수 문제', LIMITS.title)).toBeNull();
    expect(checkLength('제목', 'ㄱ'.repeat(81), LIMITS.title)).toMatch(/80자까지/);
  });
  it('개인정보 찾기', () => {
    expect(findPII('101동 1203호 사는 사람이')).toContain('동·호수');
    expect(findPII('010-1234-5678로 연락')).toContain('휴대전화 번호');
    expect(findPII('900101-1234567')).toContain('주민등록번호');
    expect(findPII('test@example.com')).toContain('이메일 주소');
    expect(findPII('지하주차장에 물이 새요. 3년째예요.')).toEqual([]);
  });
  it('로그인 뒤 이동은 사이트 안으로만', () => {
    expect(safeNext('/story/?id=3')).toBe('/story/?id=3');
    expect(safeNext('https://evil.example')).toBe('/');
    expect(safeNext('//evil.example')).toBe('/');
    expect(safeNext(String.raw`/\evil`)).toBe('/');
    expect(safeNext(null)).toBe('/');
  });
  it('목록 필터는 알려진 값만', () => {
    const f = parseFilters(new URLSearchParams('cat=worry&status=x&sido=인천&sort=empathy'));
    expect(f).toEqual({ cat: 'worry', status: null, sido: '인천', sort: 'empathy' });
  });
  it('시간 표시', () => {
    const now = new Date('2026-12-10T12:00:00Z');
    expect(timeAgo('2026-12-10T11:58:00Z', now)).toBe('2분 전');
    expect(timeAgo('2026-11-01T00:00:00Z', now)).toBe('2026.11.01');
  });
});

describe('DB 규칙과 화면 규칙이 같다', () => {
  const sql = readFileSync('supabase/schema.sql', 'utf8');
  it('분류·단계·댓글 종류', () => {
    for (const c of CATEGORIES) expect(sql).toContain(`'${c.v}'`);
    for (const s of STATUSES) expect(sql).toContain(`'${s.v}'`);
    for (const k of COMMENT_KINDS) expect(sql).toContain(`'${k.v}'`);
  });
  it('글자 수', () => {
    expect(sql).toContain(`title)) between ${LIMITS.title[0]} and ${LIMITS.title[1]}`);
    expect(sql).toContain(`body)) between ${LIMITS.body[0]} and ${LIMITS.body[1]}`);
    expect(sql).toContain(`body)) between ${LIMITS.comment[0]} and ${LIMITS.comment[1]}`);
    expect(sql).toContain(`nickname) between ${LIMITS.nickname[0]} and ${LIMITS.nickname[1]}`);
  });
  it('모든 표에 RLS', () => {
    for (const t of ['profiles', 'settings', 'posts', 'empathies', 'comments', 'expert_applications', 'reports'])
      expect(sql).toContain(`alter table public.${t} enable row level security`);
  });
});

describe('사이트 문구 금지어', () => {
  const files: string[] = [];
  const walk = (d: string) => readdirSync(d).forEach((f: string) => { const p = join(d, f); statSync(p).isDirectory() ? walk(p) : /\.(astro|ts)$/.test(p) && files.push(p); });
  walk('src/pages'); walk('src/components');
  it.each(files)('%s', (f) => {
    const text = readFileSync(f, 'utf8').replace(/<style[\s\S]*?<\/style>/g, '');
    expect(findBanned(text)).toEqual([]);
  });
});
