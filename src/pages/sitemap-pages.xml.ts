// 고정 페이지 사이트맵(수정일 포함). 홈·이야기 목록은 가장 최근에 바뀐 이야기 날짜를 쓴다. 목록 파일은 public/sitemap.xml.
import type { APIRoute } from 'astro';
import { publicPosts } from '../lib/buildData';
import { pageSitemap } from '../lib/rules';

export const GET: APIRoute = async () => {
  const posts = await publicPosts();
  return new Response(pageSitemap(posts), { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
