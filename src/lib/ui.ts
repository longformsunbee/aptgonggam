// 이야기 카드·배지·공감 막대 등 화면 조각 (브라우저 전용)
import { h } from './dom';
import { CATEGORIES, STATUSES, labelOf, progress, timeAgo, resSummary, type ResFields } from './rules';
import type { PostRow } from './sb';

export const statusBadge = (s: string) => {
  const st = STATUSES.find((x) => x.v === s) ?? STATUSES[0];
  return h('span', { class: `badge ${st.tone}` }, st.label);
};

export const where = (p: Pick<PostRow, 'sido' | 'sigungu' | 'apt_name'>) =>
  [p.sido, p.sigungu, p.apt_name].filter(Boolean).join(' · ') || '지역 미입력';

export const meter = (count: number, threshold: number) => {
  const pct = progress(count, threshold);
  const full = count >= threshold;
  const bar = h('div', { class: 'bar', role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': threshold, 'aria-valuenow': Math.min(count, threshold), 'aria-label': '공감 모으기 진행' }, h('i', { style: `width:${pct}%` }));
  return h('div', { class: `meter${full ? ' full' : ''}` }, bar,
    h('div', { class: 'lbl' }, h('span', {}, full ? '공감 목표를 넘었어요' : `${threshold - count}명 더 공감하면 함께 해결을 시작해요`), h('span', {}, `${count}/${threshold}`)));
};

export const authorName = (p: PostRow) => {
  const a = p.author;
  if (!a) return h('span', {}, '탈퇴한 회원');
  return h('span', {}, a.nickname, a.role === 'expert' || a.role === 'admin' ? ' ' : '', a.role === 'expert' ? h('span', { class: 'expert-mark' }, '✓ 검증 전문가') : a.role === 'admin' ? h('span', { class: 'expert-mark' }, '운영진') : null);
};

export const storyCard = (p: PostRow, threshold: number) =>
  h('li', {},
    h('a', { class: 'card', href: `/story/?id=${p.id}` },
      h('div', { class: 'top' }, statusBadge(p.status), h('span', { class: 'tag' }, labelOf(CATEGORIES, p.category)), h('span', { class: 'where' }, where(p))),
      h('h3', {}, p.title),
      p.status === 'solved' && p.resolution ? h('p', { class: 'res' }, '해결: ', p.resolution) : h('p', { class: 'ex' }, p.body),
      p.status === 'gathering' ? meter(p.empathy_count, threshold) : null,
      h('div', { class: 'foot' }, h('span', { class: 'heart' }, `♥ 공감 ${p.empathy_count}`), h('span', {}, `댓글 ${p.comment_count}`), h('span', {}, timeAgo(p.created_at)))));

export const emptyBox = (text: string, link?: { href: string; label: string }) =>
  h('div', { class: 'empty' }, h('p', { style: 'margin:0 0 8px' }, text), link ? h('a', { class: 'b pri sm', href: link.href }, link.label) : null);

/** Supabase 연결 전(키가 없을 때) 보여 줄 안내 */
export const notReadyBox = () =>
  h('div', { class: 'notice' }, '아파트공감은 오픈 준비 중이에요. 곧 이야기를 쓰고 공감할 수 있어요.');

/** 목록(ul.cards) 안에 넣는 빈 상태 */
export const emptyItem = (text: string, link?: { href: string; label: string }) => h('li', { class: 'full' }, emptyBox(text, link));

/** '이렇게 해결됐어요' 상자: 문제 / 해결 방법 / 걸린 기간 / 참고 규정(빈 칸은 뺀다) */
export const resolutionBox = (p: ResFields) => {
  const rows = resSummary(p);
  if (!rows.length) return null;
  return h('section', { class: 'resolution' }, h('h2', {}, '이렇게 해결됐어요'),
    h('dl', { class: 'res-dl' }, ...rows.map((r) => h('div', {}, h('dt', {}, r.label), h('dd', {}, r.text)))));
};
