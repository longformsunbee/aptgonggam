const BASE = import.meta.env.BASE_URL.replace(/\/?$/, '/');
export const url = (path = ''): string => BASE + path.replace(/^\//, '');
export const isCurrent = (pathname: string, href: string): boolean => {
  const p = pathname.replace(/\/?$/, '/');
  return href === '' ? p === BASE : p.startsWith(BASE + href);
};
export const SITE_NAME = '아파트공감';
export const GEUMRINOTE = 'https://www.geumrigonggam.co.kr/';

export const MAIN_NAV = [
  { href: 'stories/', label: '이야기' },
  { href: 'solved/', label: '해결된 이야기' },
  { href: 'expert/', label: '전문가 참여' },
  { href: 'together/', label: '함께 만들기' },
  { href: 'about/', label: '아파트공감 소개' },
] as const;

export const TAB_NAV = [
  { href: '', label: '홈', icon: 'home' },
  { href: 'stories/', label: '이야기', icon: 'list' },
  { href: 'write/', label: '쓰기', icon: 'pen' },
  { href: 'solved/', label: '해결됨', icon: 'check' },
  { href: 'me/', label: '내 정보', icon: 'user' },
] as const;
