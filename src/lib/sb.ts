// Supabase 연결 (브라우저 전용). 공개용 anon 키만 쓴다. 권한은 DB의 RLS가 막는다(supabase/schema.sql).
import { createClient, type SupabaseClient, type User } from '@supabase/supabase-js';

const URL_ = import.meta.env.PUBLIC_SUPABASE_URL as string | undefined;
const KEY = import.meta.env.PUBLIC_SUPABASE_ANON_KEY as string | undefined;

export const READY = Boolean(URL_ && KEY);

let client: SupabaseClient | null = null;
export const sb = (): SupabaseClient => {
  if (!READY) throw new Error('NOT_READY');
  client ??= createClient(URL_!, KEY!, { auth: { flowType: 'pkce', persistSession: true, detectSessionInUrl: true } });
  return client;
};

export interface Profile { id: string; nickname: string; role: 'member' | 'expert' | 'admin'; expert_field: string | null; sido: string | null; sigungu: string | null; banned_until: string | null }

/** 글쓰기 정지 중이면 풀리는 시각, 아니면 null */
export const bannedUntil = (p: Profile | null): Date | null => {
  const t = p?.banned_until ? new Date(p.banned_until) : null;
  return t && t.getTime() > Date.now() ? t : null;
};

export const currentUser = async (): Promise<User | null> => {
  if (!READY) return null;
  const { data } = await sb().auth.getSession();
  return data.session?.user ?? null;
};

export const myProfile = async (): Promise<Profile | null> => {
  if (!(await currentUser())) return null;
  const { data } = await sb().rpc('my_profile');
  return (Array.isArray(data) ? data[0] : data) ?? null;
};

export const getThreshold = async (): Promise<number> => {
  const { data } = await sb().from('settings').select('value').eq('key', 'empathy_threshold').maybeSingle();
  return data?.value ?? 30;
};

/** 카카오 로그인 시작. 돌아올 곳은 /login/ (거기서 next 로 보낸다) */
export const loginKakao = async (next: string) => {
  const redirectTo = `${location.origin}/login/?next=${encodeURIComponent(next)}`;
  return sb().auth.signInWithOAuth({ provider: 'kakao', options: { redirectTo } });
};

export const logout = () => sb().auth.signOut();

/** 목록·카드에 쓰는 글 칸 */
export const POST_COLS = 'id, category, title, body, apt_name, sido, sigungu, status, resolution, empathy_count, comment_count, created_at, solved_at, hidden, author_id, author:profiles!posts_author_id_fkey(nickname, role, expert_field)';

export interface PostRow {
  id: number; category: string; title: string; body: string; apt_name: string | null; sido: string | null; sigungu: string | null;
  status: 'gathering' | 'solving' | 'solved'; resolution: string | null; empathy_count: number; comment_count: number;
  created_at: string; solved_at: string | null; hidden: boolean; author_id: string;
  author: { nickname: string; role: string; expert_field: string | null } | null;
}

/** 해결 요약 나머지 칸(문제·걸린 기간·참고 규정). 2026-12-13 에 생긴 칸이라 따로 읽는다.
 * DB 에 칸이 아직 없으면 null → 화면은 해결 방법(resolution)만 보여 준다. */
export type ResExtra = { res_problem: string | null; res_duration: string | null; res_reference: string | null };
export const loadResExtra = async (ids: number[]): Promise<Map<number, ResExtra> | null> => {
  if (!ids.length) return new Map();
  const { data, error } = await sb().from('posts').select('id, res_problem, res_duration, res_reference').in('id', ids);
  if (error) return null;
  return new Map(((data ?? []) as (ResExtra & { id: number })[]).map((r) => [r.id, r]));
};

/** DB 오류를 사람이 읽을 문장으로 */
export const errText = (e: { message?: string; code?: string } | null | undefined): string => {
  if (!e) return '';
  const m = e.message ?? '';
  if (/[가-힣]/.test(m)) return m; // 우리가 만든 한국어 오류
  if (e.code === '23505') return '이미 처리된 요청이에요.';
  if (e.code === '42501' || /row-level security|permission/i.test(m)) return '권한이 없어요. 로그인 상태를 확인해 주세요.';
  if (e.code === '23514') return '입력한 내용의 길이나 형식을 확인해 주세요.';
  return '잠시 후 다시 시도해 주세요.';
};
