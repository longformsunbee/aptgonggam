// 공개 이야기 페이지(/stories/번호/) 사이트맵. 배포 때(매시간) 다시 만든다. robots.txt 에 주소가 있다.
import type { APIRoute } from 'astro';
import { publicPosts } from '../lib/buildData';
import { storySitemap } from '../lib/rules';

export const GET: APIRoute = async () => {
  const posts = await publicPosts();
  return new Response(storySitemap(posts), { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
