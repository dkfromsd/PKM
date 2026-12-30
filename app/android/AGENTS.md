# Android WebView 앱

`app/dist/`의 정적 뷰어를 보여주는 단일 Activity 앱입니다. 화면은 `app/viewer/`에서 고칩니다.

## 빌드

저장소 루트에서 뷰어를 먼저 만들고, 이 폴더에서 APK를 만듭니다. 문서가 바뀌면 둘 다 다시 실행합니다.

```bash
node app/build.mjs
cd app/android && ./gradlew assembleDebug   # Windows PowerShell: .\gradlew.bat assembleDebug
```

APK: `app/build/outputs/apk/debug/app-debug.apk`

## 구조

- `app/build.gradle.kts`: `copyViewerAssets` task가 `../dist`를 `assets/www`에 담습니다.
- `MainActivity.kt`: `WebViewAssetLoader`, 뒤로 가기, 외부 링크, 시스템 바 여백.
- 주소는 `https://appassets.androidplatform.net/assets/www/index.html`. `file://`은 쓰지 않습니다.

## 남은 일

- 실제 휴대폰에서 확인
- 앱 아이콘 교체 (지금은 템플릿 기본값)
- release 서명 설정. keystore와 비밀번호는 git에 올리지 않습니다.
- 원격 repo sync (뷰어의 `BASE`와 다운로드 로직)
