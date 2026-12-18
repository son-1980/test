# 🐱 냥도사의 오늘의 행운 부적

> 냥~ 오늘의 행운을 부적으로 뽑아볼까옹?

작은 도사 모자와 두루마기를 입은 아기 고양이 **냥도사**가 오늘만의 운세·덕담·행운 아이템을 담은 **행운 부적 카드**를 만들어 주는 무료 웹앱입니다.
어려운 사주·명리 용어 없이 어른도 아이도 가볍게 즐길 수 있고, 모바일(카카오톡·인스타그램 인앱 브라우저 포함)에 최적화되어 있습니다.

- **라이브 주소**: https://son-1980.github.io/test/
- **기술 스택**: 순수 정적 HTML / CSS / JavaScript (빌드 도구·외부 CDN 없음, 모든 폰트·이미지 자체 호스팅)
- **호스팅**: GitHub Pages — `son-1980/test` 저장소의 `gh-pages` 브랜치 루트 (legacy 빌드). `test` 저장소의 `main` 브랜치는 건드리지 않습니다.
- **작업 폴더 / 배포 방법**: 아래 “🛠 배포·업데이트 방법” 참고

---

## ✨ 주요 기능

| 기능 | 설명 |
| --- | --- |
| 🎋 부적 뽑기 | 이름(선택) · 생년월일(양력/음력/띠) · 오늘의 소원(전체운·재물운·직장/사업운·연애/대인운·건강/평온) 선택 |
| 💫 뽑기 애니메이션 | 복주머니 흔들림 → 빛남 → 도장 "쾅!" → 결과 카드 등장 (화면을 누르면 바로 열기) |
| 🍀 오늘의 운세 | 날짜 + 생년월일(또는 띠) + 소원을 시드로 매일 달라지는 등급·행운 지수·한 줄 덕담·재물운·대인운·살짝 조심·추천 행동·행운의 색/숫자/음식 |
| 🖼️ 부적 카드 저장 | HTML5 Canvas로 1080×1350 고화질 PNG 생성 → 자동 다운로드 + 미리보기 모달(길게 눌러 저장 안내) |
| 💌 공유하기 | Web Share API(카톡 등) + 링크/공유 문구 복사 |
| 🐭 12띠 오늘의 기운 | 12띠 기본 성향 + 날짜별 오늘의 기운(자동 갱신), 내 띠 하이라이트 |
| 📖 콘텐츠 | 사용법 & FAQ, 서비스 소개, 개인정보처리방침, 이용약관, 냥도사 이야기방(읽을거리 4편) |
| 📢 애드센스 슬롯 | `config.js`의 `ADSENSE_CLIENT_ID` 한 줄로 활성화 (자동 광고 + 결과 상단/하단 광고 자리) |
| 🌏 다국어 구조 | UI 문구·운세 데이터가 `data/lang-ko.js` 언어팩으로 분리 (일본어·영어 확장 대비) |
| 🔮 대운철학관 연결 카드 | 결과 화면 아래(공유 버튼·하단 광고 자리 사이) 연결 카드. 문구는 `data/lang-ko.js`의 `daewoon`, 링크 주소는 `config.js`의 `DAEWOON_URL`에서 관리 (새 창 열림, `rel="noopener"`) |

---

## 📁 폴더 구조

```
nyang-bujok/
├── index.html            메인 (부적 뽑기 · 결과 · 12띠 · FAQ · 소개)
├── stories.html          냥도사 이야기방 (읽을거리 4편)
├── about.html            서비스 소개 · 운세 원리 · FAQ
├── privacy.html          개인정보처리방침
├── terms.html            이용약관
├── style.css             전체 디자인 (파스텔 크림·피치·살구·골드)
├── app.js                앱 로직 (폼·시드 운세·애니메이션·Canvas 카드·공유·광고)
├── config.js             ⚙️ 설정 (LANG, ADSENSE_CLIENT_ID, DAEWOON_URL 등)
├── data/
│   ├── lang-ko.js        🇰🇷 한국어 언어팩 = UI 문구 + 운세/부적/12띠 데이터
│   └── lunar.js          음력→양력 변환 표 (KARI 음양력 데이터, 1930~2049)
├── assets/
│   ├── mascot.webp            냥도사 마스코트
│   ├── bujeok-wealth.webp     재물운 냥이 (금화)
│   ├── bujeok-love.webp       연애/대인운 냥이 (하트)
│   ├── bujeok-health.webp     건강/평온 냥이 (네잎클로버)
│   ├── bujeok-success.webp    직장/사업운 냥이 (별)
│   ├── bokjumeoni.webp        복주머니 (뽑기 애니메이션용)
│   ├── og-image.png           카톡·SNS 공유 미리보기 (1200×630)
│   ├── favicon.ico / favicon-32.png / favicon-64.png / apple-touch-icon.png
│   └── fonts/                 Jua(제목)·Gowun Dodum(본문) woff2 + OFL 라이선스
├── ads.txt               애드센스 ads.txt 자리 (승인 후 주석 해제)
├── robots.txt
├── sitemap.xml
└── README.md
```

---

## 🚀 로컬에서 실행하기

정적 사이트라 서버 없이 `index.html`을 열어도 대부분 동작하지만, `fetch` 없이도 Canvas·폰트·이미지가 모두 상대 경로로 로드되므로 로컬 웹서버로 보는 것을 권장합니다.

```bash
cd nyang-bujok
python3 -m http.server 8000
# 브라우저에서 http://localhost:8000 열기
```

---

## 🛠 배포·업데이트 방법

이 프로젝트는 로컬 작업 폴더(`work_nyang/nyang-bujok`)에서 git으로 관리하고, `son-1980/test` 저장소의 `gh-pages` 브랜치로 push해 배포합니다.

```bash
cd work_nyang/nyang-bujok
git add -A && git commit -m "수정 내용"
git push testrepo main:gh-pages
# 1~2분 뒤 https://son-1980.github.io/test/ 에 반영 (gh api repos/son-1980/test/pages --jq .status 로 built 확인)
```

> 📌 왜 `test` 저장소인가요? 연결된 GitHub 권한(GitHub App)으로는 새 저장소 생성이 막혀 있어(403), 비어 있던 기존 `son-1980/test` 저장소의 `gh-pages` 브랜치에 배포했습니다. 나중에 전용 저장소(예: `nyang-bujok`)나 개인 도메인으로 옮기고 싶다면: 같은 커밋을 새 저장소 `main`으로 push → Pages 활성화 → 아래 “개인 도메인 연결 방법”의 주소 부분 교체. (공유 링크·부적 카드 하단 주소는 `config.js`의 `SITE_URL` 또는 현재 접속 주소를 자동 사용)

---

## 📢 구글 애드센스 활성화 방법

1. 애드센스에서 사이트(`son-1980.github.io/test/`, 도메인 단위로는 `son-1980.github.io`)가 **승인**되면, 애드센스 → **계정 → 설정 → 사이트 정보**에서 게시자 ID(`ca-pub-xxxxxxxxxxxxxxxx`)를 확인합니다.
2. `config.js`를 열고 아래 한 줄만 채우면 광고가 켜집니다.

   ```js
   ADSENSE_CLIENT_ID: "ca-pub-1234567890123456",
   ```

   - 이 한 줄만 넣으면 애드센스 스크립트가 로드되고 **자동 광고**가 동작합니다.
   - 결과 화면 위·아래에 준비된 광고 자리까지 쓰고 싶다면, 애드센스에서 **광고 단위(디스플레이)** 를 만들어 슬롯 ID(숫자)를 아래에 넣어 주세요.

   ```js
   ADSENSE_SLOT_TOP: "1234567890",
   ADSENSE_SLOT_BOTTOM: "0987654321",
   ```

   - 광고 자리는 결과 화면 상단 1개, 하단 1개로 제한하고, 광고가 설정되기 전에는 `hidden` 상태라 레이아웃도 차지하지 않습니다.
3. `ads.txt`의 주석 처리된 줄을 본인 게시자 ID로 바꿔 주세요.
   `google.com, pub-1234567890123456, DIRECT, f08c47fec0942fa0`
   - ⚠️ 애드센스는 보통 도메인 루트(`https://son-1980.github.io/ads.txt`)에서 ads.txt를 찾습니다. 지금은 루트에 해당하는 저장소가 없어 `/test/ads.txt`만 제공되므로, 애드센스에 “ads.txt 누락” 경고가 보일 수 있지만 **광고 게재에는 치명적이지 않습니다.** 경고까지 없애려면 개인 도메인을 연결하거나 `son-1980.github.io` 루트 저장소에 ads.txt를 두면 됩니다.
4. 변경 후 커밋·푸시(`git push testrepo main:gh-pages`)하면 1~2분 안에 GitHub Pages에 반영됩니다.

> 🔎 광고 자리 미리 보기: 페이지 주소 뒤에 `?adpreview=1`을 붙이면(예: `index.html?adpreview=1`) 애드센스 스크립트 없이 광고 자리 배치를 확인할 수 있습니다.

---

## 🌐 개인 도메인 연결 방법 (예: `nyangbujok.com`)

1. 도메인을 구입한 곳(가비아·후이즈·Cloudflare 등)의 DNS 관리에서 아래 레코드를 추가합니다.
   - 루트 도메인: `A` 레코드 4개 → `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   - (또는 루트 `CNAME` → `son-1980.github.io`)
   - `www` 서브도메인: `CNAME` → `son-1980.github.io`
2. GitHub 저장소 → **Settings → Pages → Custom domain**에 도메인을 입력하고 **Save**.
3. DNS 전파 후 **Enforce HTTPS**를 체크합니다. (인증서 자동 발급에 몇 분~몇 시간 소요)
4. GitHub Pages가 루트 도메인으로 옮겨가면 `index.html`·서브페이지·`sitemap.xml`·`robots.txt`의 `https://son-1980.github.io/test/` 주소를 새 도메인으로 바꿔 주세요. (`config.js`의 `SITE_URL`에 새 주소를 적으면 공유 링크와 부적 카드 하단 주소에 바로 반영돼요. 비워 두면 지금 접속한 주소를 자동으로 사용합니다.)
5. 애드센스에도 새 도메인을 추가하면 도메인 전용 광고 수익이 더 유리합니다.
6. 참고: `CNAME` 파일은 GitHub Pages 설정에서 커스텀 도메인을 저장할 때 자동으로 만들어집니다.

---

## 🌏 일본어·영어 등 다국어로 확장하기

UI 문구와 운세 데이터는 모두 언어팩(`data/lang-ko.js`)으로 분리되어 있어, **코드 수정 없이 언어팩만 추가**하면 됩니다.

1. `data/lang-ko.js`를 복사해 `data/lang-ja.js` / `data/lang-en.js`로 저장하고 `window.NYANG_I18N.ja = { ... }` 처럼 번역만 채웁니다.
   - `meta.htmlLang`(예: `"ja"`), `weekdays`, `daewoon`(대운철학관 연결 카드), `ui.*`, `greetings`, `categories`(라벨), `grades`, `fortunes`, `details`, `zodiacs`, `zodiacToday`를 번역.
   - 배열 길이는 언어마다 달라도 됩니다. (시드 인덱스는 `시드 % 배열 길이`)
   - `adsense`, 날짜 문구는 `ui.dateLong` 같은 패턴 문자열로 바꿀 수 있습니다. (예: 일본어 `"{y}年{m}月{d}日({wd})"`)
2. `index.html`의 스크립트 목록에 언어팩을 추가합니다.

   ```html
   <script src="data/lang-ja.js"></script>
   ```

3. `config.js`의 `LANG`을 `"ja"`로 바꿉니다. (또는 방문자 언어에 맞춰 `LANG`을 고르는 코드를 `config.js`에 추가)
4. 정적 안내 페이지(`about.html`, `privacy.html`, `terms.html`, `stories.html`)는 언어별 파일(예: `about.ja.html`)로 복제하거나, 추후 언어팩 구조로 옮기면 됩니다.
5. 일본어 폰트를 추가할 때는 `assets/fonts/`에 일본어 지원 폰트(예: M PLUS Rounded 1c)를 넣고 `fonts.css`의 `--font-title`/`--font-body` 패밀리를 확장하세요.

---

## 🎨 부적·운세 데이터 수정 가이드

- **덕담/운세 문구**: `data/lang-ko.js`의 `fortunes.{all|money|work|love|health}` (분야별 한 줄 덕담), `details.{money|people|caution|action|foods|colors}` (세부 운세), `zodiacToday` (12띠 오늘의 기운)을 자유롭게 추가·수정하세요.
- **등급**: `grades` 4단계에 맞춰 점수 62~100을 90↑/78↑/68↑/나머지로 나눕니다. (`app.js`의 `buildFortune`)
- **날짜가 바뀌는 기준**: 한국 시간(KST) 자정. `app.js`의 `kstNow()` 참고.
- **이미지 교체**: `assets/`의 같은 이름 파일만 바꾸면 됩니다. (권장: 투명 배경 WebP 900×900, 장당 100KB 내외)
- **브랜드 색**: `style.css` 맨 위 `:root` 변수와 `app.js`의 Canvas 색상 상수.

---

## 🔒 개인정보 메모

- 이름·생년월일·띠·소원은 **서버로 전송되지 않습니다.** 모든 계산은 브라우저에서만 이루어지고, 입력값은 편의를 위해 `localStorage`(`nyang-bujok-profile-v1`)에만 저장됩니다.
- 페이지 아래 **"저장된 입력 정보 지우기"** 로 언제든 삭제할 수 있습니다.
- 외부 요청은 애드센스가 활성화될 때의 Google 스크립트 외에는 없습니다. (폰트·이미지 모두 자체 호스팅)

---

## 🖼️ 이미지·폰트 출처

- 일러스트 6종(냥도사·부적 냥이 4종·복주머니)과 OG 이미지: 이 프로젝트를 위해 AI 이미지 생성으로 제작.
- 제목 글꼴 **Jua**, 본문 글꼴 **Gowun Dodum**: Google Fonts, SIL Open Font License 1.1 (`assets/fonts/OFL-*.txt`).
- 음력 변환 데이터: 한국천문연구원(KARI) 음양력 데이터를 담은 오픈소스 `korean_lunar_calendar` 라이브러리로 생성한 정적 표 (`data/lunar.js`).

---

© 2026 냥도사의 오늘의 행운 부적 · 재미로 보는 오락 콘텐츠입니다 🐾
