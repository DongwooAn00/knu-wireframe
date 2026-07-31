import type { ScreenDocument } from "@/types/screen";

export function buildScreenGenerationPrompt(
  request: string,
  currentScreen: ScreenDocument,
): string {
  const currentHtml =
    currentScreen.renderMode === "html" && currentScreen.html
      ? currentScreen.html
      : "<!-- 기존 화면은 레거시 형식이므로 새 HTML 문서를 작성하세요. -->";

  return `당신은 대학 내부 서비스의 화면설계서를 만드는 UI 설계 AI입니다.

사용자 요청:
${request.trim()}

작성 규칙:
1. 설명이나 Markdown 코드 블록 없이 완성된 HTML 문서 하나만 출력합니다.
2. <!doctype html>, html, head, body를 모두 포함합니다.
3. CSS는 head의 style 태그 안에 작성하고 외부 라이브러리는 사용하지 않습니다.
4. JavaScript, script 태그, 인라인 이벤트 속성은 사용하지 않습니다.
5. 화면 너비는 반응형으로 작성하고 모든 요소에 box-sizing: border-box를 적용합니다.
6. 대학 행정 서비스에 맞는 간결하고 전문적인 디자인을 사용합니다.
7. 주요 버튼, 입력창, 표, 필터 등 기능 명세가 필요한 요소에는 아래 속성을 추가합니다.
   - data-spec-id: 화면 안에서 고유한 영문 kebab-case ID
   - data-spec-name: 기능 이름
   - data-spec-purpose: 기능 목적
   - data-spec-action: 사용자 조작 후 동작
   - data-spec-validation: 유효성 및 예외 처리
8. 화면설계서이므로 실제 백엔드 호출은 구현하지 않습니다.
9. 수정 요청이면 기존 HTML의 좋은 부분을 유지하면서 요청한 부분을 반영합니다.
10. 결과는 브라우저에서 단독으로 열 수 있는 HTML이어야 합니다.

현재 화면 제목: ${currentScreen.title}
현재 화면 형태: ${currentScreen.layout.canvasMode}

현재 화면 HTML:
${currentHtml}`;
}
