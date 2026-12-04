# AI 따라잡기 매거진 개발 가이드

v1.0 · 2026-12-03 · 로컬 개발 기준

## 실행

Node.js 24와 npm을 사용합니다. Astro 7.4.14과 검증 도구는 package-lock.json으로 고정합니다.

~~~sh
npm ci
npm run dev
npm run check
npm test
npm run build
npx playwright install chromium
npm run test:e2e
~~~

개발 서버는 http://localhost:4321/mag/ 에서 확인합니다. 빌드 결과는 npm run preview로 확인합니다. Windows에 설치된 Edge로 E2E를 실행할 때는 MAGAZINE_BROWSER_CHANNEL 환경 변수를 msedge로 지정합니다.

## 콘텐츠 계약

- src/content/issues의 호별 JSON을 Astro 빌드 타임 컬렉션에서 읽습니다. 허용된 필드와 타입은 src/lib/issue-model.ts에 있습니다. 공개 승인된 원천의 스냅샷만 이 경로에 배치합니다.
- 홈, 발행호 경로, manifest와 sitemap은 동일한 승인 호 집합을 사용합니다. 공개 값이 없는 초기 출력은 빈 목록, 빈 manifest 배열, 홈 URL만 있는 sitemap입니다.
- 모드 주소는 #quick, #slides, #explore이며 슬라이드와 본문은 #slide-ID와 #section-ID로 공유합니다. 모드 간 canonical은 동일한 발행호 URL입니다.
- sourceCommit은 승인된 원고 스냅샷의 원천 커밋을 가리킵니다. SHA-256 checksum은 스키마 적용 후 객체 키를 재귀적으로 정렬하고 배열 순서를 유지해 직렬화한 UTF-8 JSON을 기준으로 계산합니다. 자산 파일 바이트와 생성된 manifest 자체는 해시 입력에서 제외합니다. 리뷰 시 JSON과 별도로 승인 자산 파일을 대사하고 빌드 로그의 해시를 manifest와 대조합니다.
- publishedAt과 updatedAt은 시간대가 있는 ISO 8601을 사용합니다. 첫 발행 승인 시 사용할 시각은 운영 승인 기록에 남기고 실제 공개 시각은 외부 공개 확인 후 운영 로그에 기록합니다. 표시 시간대는 한국 표준시입니다.
- 창간호의 고정 값은 sourceContentId 001과 슬러그 chatgpt-dots입니다. 이 호는 승인 스냅샷에서 15개 슬라이드를 요구합니다.

## 배포 설계

기본 구성은 site https://a2xai.github.io 와 base /mag입니다. CI는 읽기 권한으로 의존성 설치, 검사, 단위 테스트, 빌드와 브라우저 테스트를 수행합니다.

별도 승인을 받아 Pages Source를 GitHub Actions로 지정한 후 수동 배포 워크플로를 검토합니다. 승인 기록의 전체 커밋 SHA를 입력해 그 커밋을 checkout하고, 검사 및 빌드 후 dist를 Pages artifact로 전달합니다. 배포 작업에만 pages: write와 id-token: write를 할당하고 github-pages 환경을 사용합니다. 실제 공개 URL에서 HTTP/HTTPS, 콘텐츠, 링크, canonical, sitemap, manifest 및 배포 커밋을 대사합니다. 장애 시 배포를 중지하고 직전 정상 승인 SHA를 별도 승인 후 같은 절차로 배포합니다.

후보 도메인 mag.a2x.kr 승인 시 소유권 확인, Pages 도메인 설정, DNS 연결 및 HTTPS 상태를 검증합니다. 이후 site를 승인된 도메인으로 바꾸고 base를 루트로 맞춘 빌드를 검사합니다. 링크, 자산, canonical, manifest, sitemap과 이전 Pages URL의 리디렉션을 다시 확인합니다.

- [Astro의 GitHub Pages 구성](https://docs.astro.build/en/guides/deploy/github/)
- [Astro 콘텐츠 컬렉션](https://docs.astro.build/en/guides/content-collections/)
- [GitHub Pages 발행 소스](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
- [GitHub Pages 사용자 정의 도메인](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site)

© 2026 한국AI활용센터. All rights reserved.
