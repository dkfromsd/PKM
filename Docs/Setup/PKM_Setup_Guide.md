# PKM 설정 가이드

새 PC에서 이 저장소를 쓰고 앱을 빌드하는 방법입니다. 폴더 구조와 작업 흐름은 [README](../../README.md)에 있습니다.

## 1. 준비물

| 도구 | 용도 |
|---|---|
| Git | 동기화 |
| [Obsidian](https://obsidian.md) | 노트 작성 |
| AI 에이전트 (Claude Code, Muse 등) | 대화 내용 정리 |
| Node.js 18 이상 | 뷰어 빌드 |
| Android Studio | 앱 빌드와 설치 |

## 2. 저장소 받기

```bash
git clone https://github.com/dkfromsd/PKM.git
```

Obsidian에서 `Open folder as vault`로 받은 폴더를 엽니다.

## 3. Obsidian 설정

`.obsidian/`은 git에 포함되지 않아 PC마다 설정합니다.

- `Settings > Files and links > Default location for new attachments`를 `Attachments` 폴더로 지정합니다.
- `Community plugins`에서 **Git**(Obsidian Git)과 **Copilot**을 설치하고 켭니다.
- 작업 전에 pull, 작업 후에 push합니다. Obsidian Git의 자동 동기화를 써도 됩니다.

## 4. 에이전트로 문서 저장

저장소 폴더에서 에이전트를 실행하고 폴더를 지정해 요청합니다.

> 지금 나눈 내용 정리해서 `Docs/Music`에 저장해줘

규칙은 [AGENTS.md](../../AGENTS.md)에 있습니다. Google Drive 작업은 이 저장소와 연동하지 않고 Claude나 Muse의 MCP로 따로 합니다.

## 5. 앱 빌드

문서를 고친 뒤에는 저장소 루트에서 뷰어를 다시 만듭니다.

```bash
node app/build.mjs
```

브라우저로 미리 보려면 `node app/build.mjs --serve`를 실행하고 http://localhost:8080 을 엽니다.

그다음 Android Studio에서:

1. `File > Open`으로 `app/android` 폴더를 엽니다. `app`이 아니고, `Import`도 아닙니다.
2. Gradle을 묻는 창에서는 폴더에 포함된 wrapper를 고릅니다.
3. sync와 indexing이 끝나면 기기나 에뮬레이터를 고르고 Run을 누릅니다.

`node app/build.mjs`를 빼먹으면 이전 문서가 담긴 앱이 설치됩니다.

## 문제 해결

| 증상 | 확인할 것 |
|---|---|
| Run 버튼이 비활성화 | sync·indexing·업데이트가 끝났는지, 실행 구성이 `app`인지, 기기가 선택됐는지 |
| 빌드 오류 "뷰어 빌드 결과가 없습니다" | `node app/build.mjs` 실행 |
| 문서가 앱에 없음 | `Docs/`나 `spaces/`에 저장했는지, 다시 빌드했는지 |
