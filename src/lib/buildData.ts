// 빌드(배포) 때만 쓰는 공개 데이터 읽기. 브라우저 코드에서 쓰지 않는다.
// 공개 키(anon)로 읽으므로 RLS 가 숨김 글·숨김 댓글을 이미 걸러 주고, 여기서도 hidden=false 로 한 번 더 거른다.
// 매시간 다시 배포되므로 새 글·고친 글·지운 글은 최대 1시간 안에 반영된다.

export type PublicPost = {
  id: number; title: string; body: string; category: string; status: string;
  sido: string | null; sigungu: string | null; resolution: string | null;
  res_problem?: string | null; res_duration?: string | null; res_reference?: string | null;
  empathy_count: number; comment_count: number;
  created_at: string; updated_at: string; solved_at: string | null;
  author: { nickname: string; role: string } | null;
};
export type PublicComment = {
  id: number; post_id: number; kind: string; body: string; created_at: string;
  author: { nickname: string; role: string } | null;
};

const env = () => ({
  base: import.meta.env.PUBLIC_SUPABASE_URL as string | undefined,
  key: import.meta.env.PUBLIC_SUPABASE_ANON_KEY as string | undefined,
});

async function readAll<T>(path: string): Promise<T[]> {
  const { base, key } = env();
  if (!base || !key) return [];
  const rows: T[] = [];
  for (let from = 0; ; from += 1000) {
    const r = await fetch(`${base}/rest/v1/${path}`, {
      headers: { apikey: key, Authorization: `Bearer ${key}`, Range: `${from}-${from + 999}` },
    });
    if (!r.ok) throw new Error(`HTTP ${r.status} ${path.split('?')[0]}`);
    const page = (await r.json()) as T[];
    rows.push(...page);
    if (page.length < 1000) break;
  }
  return rows;
}

let postsP: Promise<PublicPost[]> | null = null;
let commentsP: Promise<PublicComment[]> | null = null;

/** 공개 이야기 전부(단지명 apt_name 은 검색에 노출되지 않도록 아예 읽지 않는다)
 * 해결 요약 칸(res_*)은 2026-12-13 에 생겼다. DB 에 아직 없으면 그 칸만 빼고 다시 읽는다. */
const POST_SELECT = 'id,title,body,category,status,sido,sigungu,resolution,empathy_count,comment_count,created_at,updated_at,solved_at,author:profiles!posts_author_id_fkey(nickname,role)';
const postQuery = (cols: string) => `posts?select=${cols}&hidden=eq.false&order=id`;
export function publicPosts(): Promise<PublicPost[]> {
  postsP ??= readAll<PublicPost>(postQuery(POST_SELECT + ',res_problem,res_duration,res_reference'))
    .catch(() => readAll<PublicPost>(postQuery(POST_SELECT)))
    .catch((e) => { console.warn('[build] 이야기를 못 읽어 이야기 페이지를 건너뛰어요:', e); return []; });
  return postsP;
}

/** 공개 댓글 전부 */
export function publicComments(): Promise<PublicComment[]> {
  commentsP ??= readAll<PublicComment>(
    'comments?select=id,post_id,kind,body,created_at,author:profiles!comments_author_id_fkey(nickname,role)&hidden=eq.false&order=id',
  ).catch((e) => { console.warn('[build] 댓글을 못 읽었어요:', e); return []; });
  return commentsP;
}
