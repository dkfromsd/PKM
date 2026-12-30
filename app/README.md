# Viewer App

`Docs/`와 `spaces/`의 Markdown을 읽기 전용으로 보여주는 정적 뷰어입니다. 최종 형태는 Android WebView 앱입니다.

`index.html`, `index_en.html`, `index_ko.html`, `style.css`는 Gobi에서 보는 홈페이지이고, 뷰어와는 별개입니다.

## 실행

```bash
node app/build.mjs --serve    # 빌드 후 http://localhost:8080
node app/build.mjs            # app/dist/ 만 생성
```

Node.js 18 이상이 필요하고 `npm install`은 필요 없습니다. 문서를 고치면 다시 빌드합니다.
`dist/index.html`을 파일로 바로 열면 브라우저 보안 정책 때문에 동작하지 않습니다.

## 구성

- `build.mjs`: 문서와 참조된 이미지를 `dist/content/`에 복사하고 `index.json`을 만듭니다.
- `viewer/`: 화면 소스. `vendor/`에 marked, DOMPurify를 포함해 오프라인에서 동작합니다.
- `dist/`: 빌드 결과 (git 제외)

## 기능

폴더 탐색, 최근 문서, 제목·본문 검색, `[[위키링크]]`와 `![[임베드]]`, 표, 이미지, 다크 모드.
웹 주소로 된 이미지는 인터넷 연결이 있어야 보입니다.

## Android (예정)

1. `dist/`를 앱의 assets에 담습니다.
2. `WebViewAssetLoader`로 `https://appassets.androidplatform.net/`에서 제공합니다. `file://`로 열면 `fetch`가 막힙니다.
3. JavaScript를 켜고, 뒤로 가기 버튼은 `webView.goBack()`에 연결합니다. 외부 링크는 브라우저로 엽니다.
4. 이후 원격 repo sync는 같은 형식의 `index.json`과 파일을 내려받고 `viewer.js`의 `BASE`를 바꾸는 방식입니다.
