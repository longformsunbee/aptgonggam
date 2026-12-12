// 금리노트 첫 화면 '아파트공감 이야기' 카드가 읽는 공개 피드. 배포(매시간 재배포 포함) 때 만든다.
// 숨김 아닌 공개 이야기의 제목·분류·상태·공감 수만 담는다(작성자·본문·지역은 넣지 않음).
import type { APIRoute } from 'astro';
import { buildHotFeed, type HotRow } from '../../lib/rules';

export const GET: APIRoute = async () => {
  const base = import.meta.env.PUBLIC_SUPABASE_URL as string | undefined;
  const key = import.meta.env.PUBLIC_SUPABASE_ANON_KEY as string | undefined;
  let rows: HotRow[] = [];
  if (base && key) {
    try {
      const r = await fetch(`${base}/rest/v1/posts?select=id,title,category,status,empathy_count&hidden=eq.false&order=empathy_count.desc,id.desc&limit=6`, {
        headers: { apikey: key, Authorization: `Bearer ${key}` },
      });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      rows = await r.json();
    } catch (e) {
      console.warn('[feed] 이야기 목록을 못 불러와 빈 피드를 만들어요:', e);
    }
  }
  return new Response(JSON.stringify(buildHotFeed(rows)), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
};
