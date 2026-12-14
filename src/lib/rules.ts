// 아파트공감 규칙 모음. 화면과 테스트가 함께 쓴다.
// DB 쪽 규칙(supabase/schema.sql)과 값이 같아야 한다: 분류·상태·글자 수·공감 기준.

export const CATEGORIES = [
  { v: 'worry', label: '고민', desc: '우리 아파트에 이런 고민이 있어요' },
  { v: 'incident', label: '있었던 일', desc: '우리 아파트에 이런 일이 있었어요' },
  { v: 'story', label: '사연', desc: '우리 아파트의 이런 사연을 들어 주세요' },
  { v: 'request', label: '해결요청', desc: '이것 좀 같이 해결해 주세요' },
] as const;
export type Category = (typeof CATEGORIES)[number]['v'];

export const STATUSES = [
  { v: 'gathering', label: '공감 모으는 중', tone: 'pri' },
  { v: 'solving', label: '함께 해결 중', tone: 'acc' },
  { v: 'solved', label: '해결됨', tone: 'ok' },
] as const;
export type Status = (typeof STATUSES)[number]['v'];

export const COMMENT_KINDS = [
  { v: 'case', label: '우리 단지 사례' },
  { v: 'experience', label: '겪어 본 경험' },
  { v: 'opinion', label: '의견' },
  { v: 'expert', label: '전문가 답변' },
] as const;
export type CommentKind = (typeof COMMENT_KINDS)[number]['v'];

export const EXPERT_FIELDS = [
  '법률(변호사·법무사)', '주택관리(관리사무소·주택관리사)', '하자·시공', '누수·설비', '전기·소방',
  '세무·회계', '금융·대출', '부동산 중개', '층간소음·분쟁 조정', '조경·청소·경비', '기타',
] as const;

export const APP_STATUSES = [
  { v: 'received', label: '접수' },
  { v: 'reviewing', label: '검토 중' },
  { v: 'approved', label: '승인' },
  { v: 'rejected', label: '반려' },
] as const;
export type AppStatus = (typeof APP_STATUSES)[number]['v'];

export const SIDO = [
  '서울', '부산', '대구', '인천', '광주', '대전', '울산', '세종', '경기',
  '강원', '충북', '충남', '전북', '전남', '경북', '경남', '제주',
] as const;

/** 공감 기준 기본값. 실제 값은 DB settings(empathy_threshold)를 따른다. */
export const DEFAULT_THRESHOLD = 30;

export const LIMITS = {
  title: [4, 80],
  body: [10, 5000],
  apt: [0, 40],
  comment: [2, 2000],
  nickname: [2, 16],
  report: [2, 300],
  suggestTitle: [4, 80],
  suggestBody: [10, 2000],
  reply: [0, 2000],
  resProblem: [0, 500],
  resDuration: [0, 50],
  resReference: [0, 500],
} as const;

/** 함께 만들기(사이트에 바라는 점) 처리 단계. DB suggestions.status 와 같다. */
export const SUGGEST_STATUSES = [
  { v: 'received', label: '접수', tone: 'pri' },
  { v: 'reviewing', label: '검토 중', tone: 'acc' },
  { v: 'done', label: '반영했어요', tone: 'ok' },
  { v: 'later', label: '다음에 할게요', tone: '' },
] as const;
export type SuggestStatus = (typeof SUGGEST_STATUSES)[number]['v'];

export const labelOf = <T extends { v: string; label: string }>(list: readonly T[], v: string | null | undefined): string =>
  list.find((x) => x.v === v)?.label ?? '';

/** 공감 수에 따른 자동 상태. 운영진이 정한 상태(solving·solved)는 되돌리지 않는다. */
export const autoStatus = (current: Status, empathy: number, threshold = DEFAULT_THRESHOLD): Status =>
  current === 'gathering' && empathy >= threshold ? 'solving' : current;

/** 공감 진행률(0~100, 정수) */
export const progress = (empathy: number, threshold = DEFAULT_THRESHOLD): number =>
  threshold <= 0 ? 100 : Math.max(0, Math.min(100, Math.floor((empathy / threshold) * 100)));

/** 운영진이 바꿀 수 있는 상태 이동. 해결됨은 요약이 있어야 한다. */
export const canAdminMove = (from: Status, to: Status, resolution: string): string | null => {
  if (from === to) return '같은 단계예요.';
  if (to === 'solved' && resolution.trim().length < 10) return '해결 요약을 10자 이상 적어 주세요.';
  return null;
};

/** 글자 수 확인. 문제가 없으면 null */
export const checkLength = (label: string, s: string, [min, max]: readonly [number, number]): string | null => {
  const n = s.trim().length;
  if (n < min) return `${label}을(를) ${min}자 이상 적어 주세요.`;
  if (n > max) return `${label}은(는) ${max}자까지 쓸 수 있어요. (지금 ${n}자)`;
  return null;
};

/** 개인정보로 보이는 내용 찾기. 막지는 않고 글쓴이에게 알린다. */
const PII: { re: RegExp; label: string }[] = [
  { re: /\d{6}\s*-\s*[1-4]\d{6}/, label: '주민등록번호' },
  { re: /01[016789][\s.-]?\d{3,4}[\s.-]?\d{4}/, label: '휴대전화 번호' },
  { re: /0\d{1,2}[\s.-]\d{3,4}[\s.-]\d{4}/, label: '전화번호' },
  { re: /\d{2,4}\s*동\s*\d{1,4}\s*호/, label: '동·호수' },
  { re: /[\w.+-]+@[\w-]+\.[\w.]+/, label: '이메일 주소' },
  { re: /\d{2,6}-\d{2,6}-\d{2,8}/, label: '계좌번호' },
];
export const findPII = (s: string): string[] => [...new Set(PII.filter((p) => p.re.test(s)).map((p) => p.label))];

/* ───────── 욕설·비방 ─────────
 * 욕설: 등록을 막는다. DB(supabase/schema.sql 의 has_profanity)에도 같은 목록이 있어 화면을 건너뛰어도 막힌다.
 * 비난 표현: 막지 않고 부드럽게 바꾸도록 알린다(화면만).
 * 목록을 바꾸면 schema.sql 도 함께 바꾼다(tests 가 대조한다). */
export const PROFANITY = [
  '씨발', '시발', '씨바', '씨빨', '씨팔', '시팔', 'ㅅㅂ', 'ㅆㅂ', 'ㅆㅃ', '썅', '쌍년', '쌍놈',
  '개새끼', '개새기', '개색기', '개색히', '개세끼', '새끼야', '병신', '븅신', '빙신', '등신',
  '좆', '존나', 'ㅈㄴ', '지랄', 'ㅈㄹ', '미친놈', '미친년', '미친새끼', '또라이', '엠창', '느금마', '니애미', '니미럴',
  '호로새끼', '후레자식', '개소리', '개같은', '찐따', '한남충', '김치녀', '맘충', '틀딱', '급식충', '창녀',
] as const;
/** 욕설로 오해받는 정상 낱말. 검사 전에 지운다. */
export const PROFANITY_ALLOW = ['시발점', '시발역', '시발택시'] as const;
/** 띄어쓰기는 남기고 숫자·기호를 지운다('시1발', '시.발' 도 잡는다). DB 의 clean_text 와 같다. */
export const cleanText = (s: string): string => s.toLowerCase().replace(/[^가-힣ㄱ-ㅎㅏ-ㅣa-z\s]/g, '');
export const findProfanity = (s: string): string[] => {
  let t = cleanText(s);
  for (const w of PROFANITY_ALLOW) t = t.replaceAll(w, '');
  return PROFANITY.filter((w) => t.includes(w));
};

export const HARSH = ['미친', '쓰레기', '무능', '사기꾼', '도둑놈', '꺼져', '닥쳐', '한심', '멍청', '극혐', '역겹', '저질', '양아치', '개념없', '개념 없'] as const;
export const findHarsh = (s: string): string[] => HARSH.filter((w) => s.includes(w));

/** 도배 방지: 짧은 시간(min 분)에 n 개, 하루에 day 개까지. 운영진은 제한 없음.
 * DB(supabase/schema.sql 의 rate_check 호출)와 같아야 한다(tests 가 대조한다). */
export const RATE_LIMITS = {
  posts: { n: 3, min: 10, day: 10, label: '이야기' },
  comments: { n: 10, min: 10, day: 100, label: '댓글' },
  suggestions: { n: 3, min: 10, day: 5, label: '바라는 점' },
} as const;
export const REPORT_DAY_LIMIT = 20;

/** 공유 미리보기 설명: 본문 앞부분을 한 줄로(줄바꿈·여러 칸 공백은 한 칸으로), 90자 넘으면 줄임표 */
export function shareExcerpt(body: string, max = 90): string {
  const t = body.replace(/\s+/g, ' ').trim();
  return t.length > max ? t.slice(0, max - 1).trimEnd() + '…' : t;
}

/* ───────── 금리공감 연결(같은 운영자). 개인정보는 주고받지 않고 공개 값만 쓴다. ───────── */
export const SITE_URL = 'https://gonggam.bankapt.co.kr';
export const GEUMRI_URL = 'https://www.geumrigonggam.co.kr';
/** 금리공감로 가는 주소에 어디서 왔는지(utm) 붙이기 */
export const geumriLink = (path: string, medium: string): string =>
  `${GEUMRI_URL}${path.startsWith('/') ? path : '/' + path}?utm_source=gonggam&utm_medium=${encodeURIComponent(medium)}`;

/** 이야기 제목·본문에 대출 관련 말이 있으면 금리공감 계산기 카드 1장(앞쪽 규칙이 우선) */
export const LOAN_TOPICS = [
  { re: /재건축|재개발|이주비/, path: '/redev/', label: '재건축·재개발 이주비 대출, 내 조건으로 계산해 보기' },
  { re: /중도금|청약|분양/, path: '/apply/', label: '중도금·분양 대출, 내 조건으로 계산해 보기' },
  { re: /대환|갈아타/, path: '/tools/refinance/', label: '대출 갈아타기, 줄어드는 이자 계산해 보기' },
  { re: /전세/, path: '/jeonse/', label: '전세대출 금리, 은행별로 비교해 보기' },
  { re: /잔금|주담대|주택\s?담보/, path: '/loans/balance/', label: '잔금대출 금리, 내 조건으로 계산해 보기' },
  { re: /대출/, path: '/tools/payment/', label: '대출 월 상환액, 내 조건으로 계산해 보기' },
] as const;
export function loanTopic(text: string): { href: string; label: string } | null {
  const t = LOAN_TOPICS.find((x) => x.re.test(text));
  return t ? { href: geumriLink(t.path, 'story_card'), label: t.label } : null;
}

/** 금리공감 첫 화면 카드가 읽는 공개 피드(/feed/hot.json). 숨김 아닌 이야기만, 공감 많은 순 6개. */
export type HotRow = { id: number; title: string; category: string; status: string; empathy_count: number };
export function buildHotFeed(rows: HotRow[], now: Date = new Date()) {
  return {
    updatedAt: now.toISOString(),
    stories: [...rows]
      .sort((a, b) => (b.empathy_count | 0) - (a.empathy_count | 0) || b.id - a.id)
      .slice(0, 6)
      .map((r) => ({
        id: r.id,
        title: r.title,
        category: labelOf(CATEGORIES, r.category),
        status: r.status,
        empathy: Math.max(0, Math.trunc(r.empathy_count || 0)),
        url: `${SITE_URL}/story/?id=${r.id}`,
      })),
  };
}

/** 금리공감 공개 지표(feed/indicators.json) 검사. 이상하면 null → 숫자 없이 링크만 보여 준다. */
export type Indicator = { id: string; name: string; value: number; change: number; label: string };
export function parseIndicators(j: unknown): { url: string; items: Indicator[] } | null {
  if (!j || typeof j !== 'object') return null;
  const o = j as { url?: unknown; items?: unknown };
  if (!Array.isArray(o.items)) return null;
  const items = o.items
    .filter((x): x is Record<string, unknown> => !!x && typeof x === 'object')
    .filter((x) => typeof x.name === 'string' && typeof x.value === 'number' && Number.isFinite(x.value))
    .slice(0, 4)
    .map((x) => ({
      id: String(x.id ?? ''),
      name: String(x.name).slice(0, 20),
      value: x.value as number,
      change: typeof x.change === 'number' && Number.isFinite(x.change) ? x.change : 0,
      label: typeof x.label === 'string' ? x.label.slice(0, 20) : '',
    }));
  if (!items.length) return null;
  const url = typeof o.url === 'string' && o.url.startsWith(GEUMRI_URL + '/') ? o.url : `${GEUMRI_URL}/rates/indicators/`;
  return { url, items };
}
export const fmtRate = (v: number): string => `${v.toFixed(2)}%`;
export const fmtChange = (c: number): string => (c > 0 ? `▲${c.toFixed(2)}` : c < 0 ? `▼${Math.abs(c).toFixed(2)}` : '변동 없음');

/* ───────── 검색용 이야기 페이지(/stories/번호/) ───────── */
type LdAuthor = { nickname: string; role: string } | null;
const ldPerson = (a: LdAuthor) => ({ '@type': 'Person', name: a ? a.nickname : '탈퇴한 회원' });
/** 검색엔진이 '게시판 글'로 알아보게 하는 구조화 데이터(JSON-LD) 문자열 */
export function storyJsonLd(
  p: { title: string; body: string; created_at: string; updated_at: string; empathy_count: number; comment_count: number; author: LdAuthor },
  comments: { body: string; created_at: string; author: LdAuthor }[],
  url: string,
): string {
  return JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'DiscussionForumPosting',
    headline: p.title,
    text: p.body,
    url,
    datePublished: p.created_at,
    dateModified: p.updated_at,
    author: ldPerson(p.author),
    interactionStatistic: [
      { '@type': 'InteractionCounter', interactionType: 'https://schema.org/LikeAction', userInteractionCount: p.empathy_count },
      { '@type': 'InteractionCounter', interactionType: 'https://schema.org/CommentAction', userInteractionCount: p.comment_count },
    ],
    comment: comments.map((c) => ({ '@type': 'Comment', text: c.body, datePublished: c.created_at, author: ldPerson(c.author) })),
  });
}
/** 이야기 사이트맵 XML */
export function storySitemap(posts: { id: number; updated_at: string }[]): string {
  const urls = posts.map((p) => `  <url><loc>${SITE_URL}/stories/${p.id}/</loc><lastmod>${p.updated_at.slice(0, 10)}</lastmod></url>`).join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}${urls ? '\n' : ''}</urlset>\n`;
}

/** 신고가 이만큼 쌓이면 운영진 확인 전까지 자동으로 숨긴다(DB settings.report_hide_threshold 기본값과 같다). */
export const REPORT_HIDE_THRESHOLD = 3;
/** 운영진이 줄 수 있는 글쓰기 정지 기간(일). 0 = 정지 풀기 */
export const BAN_DAYS = [7, 30] as const;

/** 공감 약속(글쓰기·댓글 화면) */
export const PLEDGE = '이웃을 존중하고, 사람이 아닌 문제에 대해 해결을 바라며 씁니다.';
/** 글쓰기 틀 */
export const WRITE_TEMPLATE = '■ 어떤 일이 있었나요?\n\n\n■ 어떤 점이 힘든가요?\n\n\n■ 어떻게 되면 좋겠어요?\n';

/** 운영 문구 금지어(과장·보장 표현). 사이트가 직접 쓰는 문구에만 적용한다. */
export const BANNED = ['최저', '최고', '최다', 'No.1', '100%', '무조건', '보장'] as const;
export const findBanned = (s: string): string[] => BANNED.filter((w) => s.includes(w));

/** '3분 전', '2일 전', 오래되면 날짜 */
export const timeAgo = (iso: string, now: Date = new Date()): string => {
  const t = new Date(iso);
  const sec = Math.floor((now.getTime() - t.getTime()) / 1000);
  if (sec < 60) return '방금';
  if (sec < 3600) return `${Math.floor(sec / 60)}분 전`;
  if (sec < 86400) return `${Math.floor(sec / 3600)}시간 전`;
  if (sec < 86400 * 7) return `${Math.floor(sec / 86400)}일 전`;
  const k = new Date(t.getTime() + 9 * 3600 * 1000); // KST
  return `${k.getUTCFullYear()}.${String(k.getUTCMonth() + 1).padStart(2, '0')}.${String(k.getUTCDate()).padStart(2, '0')}`;
};

/** 로그인 뒤 돌아갈 주소: 사이트 안 경로만 허용(외부 주소로 보내지 않는다) */
export const safeNext = (next: string | null | undefined): string =>
  next && next.startsWith('/') && !next.startsWith('//') && !next.includes('\\') ? next : '/';

/** 목록 필터 쿼리 정리 */
export const parseFilters = (q: URLSearchParams) => {
  const cat = q.get('cat');
  const status = q.get('status');
  const sido = q.get('sido');
  const sort = q.get('sort');
  return {
    cat: CATEGORIES.some((c) => c.v === cat) ? (cat as Category) : null,
    status: STATUSES.some((s) => s.v === status) ? (status as Status) : null,
    sido: SIDO.includes(sido as (typeof SIDO)[number]) ? sido : null,
    sort: sort === 'empathy' ? ('empathy' as const) : ('new' as const),
  };
};

/* ───────── 해결 요약 4칸 (DB posts.res_problem / resolution / res_duration / res_reference) ───────── */
export type ResFields = { resolution: string | null; res_problem?: string | null; res_duration?: string | null; res_reference?: string | null };
/** 해결 요약을 '문제 → 해결 방법 → 걸린 기간 → 참고 규정' 순서로. 빈 칸은 뺀다. */
export const resSummary = (p: ResFields): { label: string; text: string }[] =>
  [
    { label: '문제', text: p.res_problem },
    { label: '해결 방법', text: p.resolution },
    { label: '걸린 기간', text: p.res_duration },
    { label: '참고 규정', text: p.res_reference },
  ]
    .map((x) => ({ label: x.label, text: (x.text ?? '').trim() }))
    .filter((x) => x.text);

/* ───────── 검색용: 기본 사이트맵, 기관 정보 ───────── */
/** 고정 페이지와 마지막으로 고친 날. 페이지 문구를 고치면 날짜도 바꾼다. null = 이야기가 바뀔 때마다 바뀌는 페이지 */
export const SITE_PAGES: { path: string; updated: string | null }[] = [
  { path: '/', updated: null },
  { path: '/stories/', updated: null },
  { path: '/solved/', updated: null },
  { path: '/together/', updated: '2026-12-12' },
  { path: '/expert/', updated: '2026-12-11' },
  { path: '/about/', updated: '2026-12-13' },
  { path: '/rules/', updated: '2026-12-12' },
  { path: '/terms/', updated: '2026-12-12' },
  { path: '/privacy/', updated: '2026-12-12' },
];
/** 고정 페이지 사이트맵 XML. 이야기 목록 페이지는 가장 최근에 바뀐 이야기 날짜를 쓴다. */
export function pageSitemap(posts: { updated_at: string; solved_at?: string | null }[]): string {
  const latest = posts.flatMap((p) => [p.updated_at, p.solved_at ?? '']).filter(Boolean).sort().pop()?.slice(0, 10) ?? null;
  const urls = SITE_PAGES.map((pg) => {
    const d = pg.updated ?? latest;
    return `  <url><loc>${SITE_URL}${pg.path}</loc>${d ? `<lastmod>${d}</lastmod>` : ''}</url>`;
  }).join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

/** 운영 기관 바깥 주소(구조화 데이터 sameAs). 확인된 주소만 넣는다. */
export const BLOG_URL = 'https://blog.naver.com/bankapt77';
export const KAKAO_CHANNEL_URL = 'https://pf.kakao.com/_xncxjNX';
export const ORG_SAME_AS: string[] = [GEUMRI_URL + '/', BLOG_URL, KAKAO_CHANNEL_URL];
/** 홈에 넣는 기관 구조화 데이터(JSON-LD) 문자열 */
export function orgJsonLd(sameAs: string[] = ORG_SAME_AS): string {
  return JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#website`,
        name: '아파트공감',
        url: `${SITE_URL}/`,
        inLanguage: 'ko-KR',
        description: '아파트 입주민이 고민·있었던 일·사연을 나누고, 공감이 모이면 다른 단지 사례와 검증된 전문가와 함께 해결하는 커뮤니티',
        publisher: { '@id': `${SITE_URL}/#org` },
      },
      {
        '@type': 'Organization',
        '@id': `${SITE_URL}/#org`,
        name: '뱅크아파트공인중개사사무소',
        alternateName: '아파트공감',
        url: `${SITE_URL}/about/`,
        logo: `${SITE_URL}/icon-512.png`,
        address: { '@type': 'PostalAddress', addressLocality: '인천광역시 부평구', addressCountry: 'KR' },
        sameAs,
      },
    ],
  });
}
