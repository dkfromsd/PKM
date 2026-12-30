# 에이전트 작업 규칙

이 저장소는 **공개 문서** 저장소입니다. 폴더 구조는 [README.md](./README.md)를 참고하세요.

## "정리해서 저장해줘" 요청

1. 사용자가 말한 폴더에 저장합니다. 폴더가 지정되지 않았으면 묻습니다. 없는 하위 폴더는 만들어도 됩니다.
2. 파일명은 `YYYY-MM-DD_제목.md`. 그 폴더에 이미 다른 명명 방식이 있으면 그것을 따릅니다.
3. 기존 파일은 덮어쓰지 않습니다. 같은 주제를 이어 쓰라고 하면 해당 파일을 수정합니다.
4. 맨 위에 frontmatter를 둡니다.

   ```yaml
   ---
   title: 문서 제목
   date: YYYY-MM-DD
   tags: []
   source: claude   # 작성한 에이전트
   ---
   ```

5. 대화에서 나온 내용을 정리합니다. 추가한 배경 지식이나 확인하지 못한 내용은 그렇다고 표시합니다.
6. 이미지는 `Attachments/`에 두고 상대 경로 `![설명](../../Attachments/파일명)` 로 연결합니다. 경로의 `../` 개수는 문서 위치에 맞춥니다.
7. 비밀번호, API 키, 개인정보는 쓰지 않습니다. 포함될 것 같으면 먼저 알립니다.
8. commit과 push는 요청받았을 때만 합니다.

## 폴더별 담당

- `Docs/`: 사용자와 에이전트
- `spaces/`: Muse 전용. 다른 에이전트는 요청이 있을 때만 수정
- `Stock/`: Claude Code orchestration 결과. 하위 지침은 `Stock/Stock_Agent/AGENTS.md`
- `Study/`: agent analytics 실험
- `copilot/`, `Attachments/`: Obsidian이 관리
