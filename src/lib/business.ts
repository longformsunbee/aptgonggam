// 운영 정보. 금리공감(C:/work/geumrinote 저장소의 src/lib/business.ts)와 같은 운영자. 바뀌면 두 곳을 함께 고친다.
export const BUSINESS = [
  { k: '운영', v: '뱅크아파트공인중개사사무소' },
  { k: '대표자', v: '장선영' },
  { k: '사업자등록번호', v: '122-35-25716', num: true },
  { k: '통신판매업 신고', v: '제2016-인천부평-0843호', num: true },
  { k: '주소', v: '인천광역시 부평구 부평대로 144, 305호 (부평동, 신한타워)' },
] as const;
export const PRIVACY_OFFICER = { name: '장선영', role: '대표' };
export const CONTACT = { email: 'bankapt77@naver.com', phone: '010-4338-1447' };
