# 4. GitHub 저장소·Pages 설정 지침 (Aside 브라우저용)

## 목적
새 저장소 **longformsunbee/aptgonggam** 을 만들고, GitHub Actions 로 사이트를 배포하며, gonggam.bankapt.co.kr 을 연결한다.

## 지켜야 할 것
- GitHub 로그인·2단계 인증은 **대표님이 직접**.
- 금리노트 저장소(geumrinote, geumrinote-preview)는 건드리지 않는다.
- 결제·유료 플랜 화면이 나오면 멈추고 묻는다.
- 저장 버튼 전에 값을 대표님께 보여 주고 확인받는다.

## 순서
1. https://github.com/new
   - Owner: `longformsunbee`, Repository name: `aptgonggam`
   - **Public** (무료 GitHub Pages 조건. 비밀 값은 저장소에 들어가지 않는다)
   - README·.gitignore·license 는 **추가하지 않는다**(빈 저장소).
   - Create repository.
2. 만든 뒤 Claude에게 알리면, Claude가 대표님 승인을 받고 코드를 올린다(push).
3. 저장소 **Settings → Secrets and variables → Actions → Variables** 탭 → New repository variable 두 개
   - `PUBLIC_SUPABASE_URL` = Supabase Project URL
   - `PUBLIC_SUPABASE_ANON_KEY` = Supabase anon(public) 키
   - (service_role 키는 넣지 않는다)
4. **Settings → Pages**
   - Build and deployment → Source: **GitHub Actions**. 워크플로 추천 화면이 나와도 아무것도 만들지 않는다(이미 .github/workflows/deploy.yml 이 있다).
   - Custom domain: `gonggam.bankapt.co.kr` → Save → DNS check 결과 문구 기록.
   - **Enforce HTTPS** 켜기(회색이면 인증서 발급 중, 최대 1시간 → "아직 못 켬"으로 보고).

## 끝나면 Claude에게
"GitHub 설정 끝났어" + Source 값, DNS check 문구, HTTPS 상태.
