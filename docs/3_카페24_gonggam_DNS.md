# 3. 카페24 DNS — gonggam.bankapt.co.kr 연결 (Aside 브라우저용)

## 목적
금리노트(rate)와 같은 방식으로 **gonggam.bankapt.co.kr** 을 GitHub Pages 에 연결하는 레코드 1개를 추가한다.

## 지켜야 할 것
- 로그인·인증은 **대표님이 직접**. 비밀번호를 입력하지 않는다.
- 결제·유료 상품 화면이 나오면 멈추고 묻는다.
- **기존 `rate` 레코드는 건드리지 않는다.** 다른 레코드 삭제·수정 금지.
- 저장 전에 입력값을 대표님께 보여 주고 확인받는다.

## 순서
1. https://www.cafe24.com 로그인(대표님) → 나의서비스관리 → 도메인 관리 → **bankapt.co.kr** → DNS 관리(레코드 관리).
2. 기존 레코드 목록을 먼저 기록한다(특히 `rate → longformsunbee.github.io` 가 있는지).
3. 별칭(CNAME) 추가

   | 항목 | 값 |
   |---|---|
   | 종류 | CNAME (별칭) |
   | 호스트 | `gonggam` |
   | 값(대상) | `longformsunbee.github.io` |
   | TTL | 기본값 |

   - 값 칸이 끝에 점을 요구하면 `longformsunbee.github.io.`
   - 호스트에 주소 전체를 넣는 화면이면 `gonggam.bankapt.co.kr`
4. 확인받고 저장 → 저장된 목록을 기록한다.

## 끝나면 Claude에게
"카페24 gonggam 끝났어" + 저장된 레코드 목록.

## 나중에: www.aptgonggam.co.kr
도메인을 확보하면 그 도메인 DNS 에 `www` CNAME → `longformsunbee.github.io` 를 추가하고,
GitHub Pages 의 Custom domain 을 www.aptgonggam.co.kr 로 바꾸며, gonggam.bankapt.co.kr 은 새 주소로 넘어가게 한다.
(GitHub Pages 는 저장소 하나에 대표 도메인 1개라서, 그때 방식은 Claude가 따로 지침서로 정리한다.)
