# Mickey's PKM

공개해도 되는 문서를 모으는 개인 지식 저장소(public open documents)입니다.
Obsidian과 AI 에이전트가 Markdown을 쌓고, Android 앱으로 읽는 것이 목표입니다.

- 홈 대시보드: [BRAIN.md](./BRAIN.md)
- 에이전트 작업 규칙: [AGENTS.md](./AGENTS.md)
- 초기 설치 기록: [PKM_Setup_Guide](./Docs/Setup/PKM_Setup_Guide.md)

## 폴더 구조

| 폴더 | 쓰는 주체 | 내용 | 앱에 표시 |
|---|---|---|---|
| `Docs/` | 나, AI 에이전트 | 주제별 정리 문서 | O |
| `spaces/` | Muse | Muse 작업 공간 | O |
| `Stock/` | Claude Code (orchestration) | 분석 입력과 결과 | X |
| `Study/` | 나, 에이전트 | agent analytics 실험실 | X |
| `Attachments/` | Obsidian | 노트에 붙인 이미지 | 문서에서 참조한 것만 |
| `copilot/` | Obsidian Copilot | Copilot 사용 결과 동기화 | X |
| `html-skill/` | 나, 에이전트 | HTML/홈페이지 학습 자료 | X |
| `app/` | 개발 | 뷰어 앱 소스 | - |

## 작업 흐름

1. **작성**: Obsidian에서 직접 쓰거나, 에이전트에게 말로 설명합니다.
2. **저장 요청**: 대화를 마치며 폴더를 지정합니다.
   - "지금 나눈 내용 정리해서 `Docs/Music`에 저장해줘"
   - 에이전트는 [AGENTS.md](./AGENTS.md)의 규칙대로 `.md` 파일을 만듭니다.
3. **동기화**: Obsidian Git 플러그인 또는 git으로 GitHub에 push합니다. 다른 기기에서는 작업 전에 pull합니다.
4. **읽기**: 앱(예정)에서 `Docs/`와 `spaces/`를 봅니다.

Google Drive / Google Docs는 이 저장소와 연동하지 않습니다. Drive 작업은 Claude나 Muse의 MCP로 Drive 안에서 따로 합니다.

## 공개 원칙

push한 내용은 공개된다고 생각합니다. 비밀번호, API 키, 개인정보, 비공개 메모는 올리지 않습니다.
비공개 노트는 git에서 제외된 `study_notes/`, `references/`에 둡니다.

## 앱 로드맵

| 단계 | 내용 | 상태 |
|---|---|---|
| 1 | 저장소 구조와 에이전트 저장 규칙 정리 | 완료 |
| 2 | `app/`을 Gobi SDK 없이 동작하는 정적 뷰어로 변경 | 완료 |
| 3 | Android WebView 앱으로 빌드해 설치 | 예정 |
| 4 | 다른 repo의 내용을 sync해서 보여주기 | 예정 |

설계는 [app/README.md](./app/README.md)에 있습니다.
