# 1. Supabase 설정 지침 (대표님 직접 / Aside 브라우저용)

## 목적
아파트공감의 글·댓글·공감·회원을 저장할 무료 데이터베이스를 만든다.

## 지켜야 할 것
- 가입·로그인·결제 화면은 **대표님이 직접** 한다. 유료 플랜(Pro)은 고르지 않는다. **Free** 플랜만.
- `service_role` 키(비밀 키)는 어디에도 붙여 넣지 않고 Claude에게도 보내지 않는다. 필요한 것은 **Project URL**과 **anon(public) 키** 두 개뿐이다.
- 화면이 설명과 다르면 추측해서 누르지 않고 화면 내용을 알려 준다.

## 순서
1. https://supabase.com 접속 → **Start your project** → GitHub 계정으로 가입(로그인은 대표님이).
2. **New project**
   - Name: `aptgonggam`
   - Database Password: 대표님이 정해서 따로 보관(Claude에게 보내지 않음)
   - Region: **Northeast Asia (Seoul)** 이 있으면 그것, 없으면 Tokyo
   - Plan: **Free**
3. 프로젝트가 만들어지면(1~2분) 왼쪽 메뉴 **SQL Editor** → **New query**.
4. 이 폴더의 `supabase/schema.sql` 내용을 통째로 붙여 넣고 **Run**. "Success. No rows returned"가 나오면 된다.
5. 왼쪽 **Project Settings → API** (또는 **Data API / API Keys**)에서 두 값을 복사해 Claude에게 보낸다.
   - Project URL (예: `https://abcd1234.supabase.co`)
   - anon / public 키 (`eyJ...` 로 시작하는 긴 값, 또는 `sb_publishable_...`)
6. 왼쪽 **Authentication → URL Configuration**
   - Site URL: `https://gonggam.bankapt.co.kr`
   - Redirect URLs에 아래 두 줄 추가
     - `https://gonggam.bankapt.co.kr/**`
     - `http://localhost:4321/**` (내 PC 미리보기용)
   - 나중에 www.aptgonggam.co.kr 을 연결하면 `https://www.aptgonggam.co.kr/**` 도 추가한다.

## 끝나면 Claude에게
"Supabase 설정 끝났어" + Project URL + anon 키. 그러면 Claude가 내 PC 미리보기에 연결해 글쓰기·공감·댓글을 확인한다.
