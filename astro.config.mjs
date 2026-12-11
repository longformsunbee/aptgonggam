// @ts-check
import { defineConfig } from 'astro/config';

// GitHub Pages + 자체 도메인: https://gonggam.bankapt.co.kr/ (public/CNAME, 카페24 DNS: gonggam CNAME → longformsunbee.github.io)
// 나중에 www.aptgonggam.co.kr 을 대표 주소로 바꾸면 site 와 public/CNAME 을 함께 바꾼다.
export default defineConfig({
  site: 'https://gonggam.bankapt.co.kr',
  base: '/',
  output: 'static',
  trailingSlash: 'always',
  devToolbar: { enabled: false },
});
