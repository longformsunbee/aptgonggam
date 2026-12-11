# 아파트공감

아파트 입주민이 우리 아파트의 고민·일·사연·해결요청을 쓰고, 공감을 모아 다른 단지 사례·검증 전문가와 함께 해결하는 커뮤니티.
https://gonggam.bankapt.co.kr

- 화면: Astro 정적 사이트 → GitHub Pages
- 데이터·로그인: Supabase (카카오 로그인), 권한은 RLS (`supabase/schema.sql`)

## 개발
```
npm install
copy .env.example .env   # Supabase URL·anon 키 입력
npm run dev              # http://localhost:4321
npm run build            # 테스트 + 타입 검사 + 빌드
```

## 오픈 순서
`docs/` 의 지침서 1→4 순서로 진행.
