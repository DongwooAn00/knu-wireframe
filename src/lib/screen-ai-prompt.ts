import type { ScreenDocument } from "@/types/screen";
import type { ScreenRequestMode } from "@/lib/screen-request-mode";
import type { HtmlPatchRegion } from "@/lib/html-region";

export function buildScreenGenerationPrompt(
  request: string,
  currentScreen: ScreenDocument,
  mode: ScreenRequestMode,
  knowledgeContext = "",
  conversationContext = "",
  requiredUdcIds: string[] = [],
): string {
  const currentHtml =
    currentScreen.renderMode === "html" && currentScreen.html
      ? currentScreen.html
      : "<!-- 기존 화면은 레거시 형식이므로 새 HTML 문서를 작성하세요. -->";

  const modeInstruction =
    mode === "create"
      ? "신규 생성: 사용자 요청을 기준으로 화면 전체를 새로 설계하세요."
      : "기존 화면 수정: 현재 HTML의 좋은 부분과 명시되지 않은 영역은 유지하고, 사용자 요청과 직접 관련된 부분만 수정하세요.";
  const requiredUdcInstruction = requiredUdcIds.length
    ? requiredUdcIds
        .map(
          (id) =>
            `- @${id}: 참고 지식의 해당 component.html 구조와 필드, 기능 명세를 실제 화면에 재사용하고 최상위 UDC 컨테이너에 data-udc-id="${id}"를 추가합니다.`,
        )
        .join("\n")
    : "필수 지정 UDC 없음";

  return `당신은 대학 내부 서비스의 화면설계서를 만드는 UI 설계 AI입니다.

요청 유형:
${modeInstruction}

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
9. 요청 유형이 기존 화면 수정이면 기존 HTML의 좋은 부분과 요청하지 않은 영역을 유지합니다.
10. 결과는 브라우저에서 단독으로 열 수 있는 HTML이어야 합니다.
11. 참고 지식이 제공되면 해당 규칙과 컴포넌트 구조를 우선 적용하되, 사용자 요청에 불필요한 요소를 억지로 추가하지 않습니다.
12. 필수 지정 UDC는 단순 참고가 아니라 실제 화면 구성에 반드시 포함해야 하며 data-udc-id를 유지해야 합니다.
13. 화면은 빈 상태를 기본으로 설계합니다. 실제처럼 보이는 이름, 학번, 이메일, 전화번호, 제목, 본문, 날짜, 통계 수치 등의 예시 데이터를 채우지 않습니다.
14. input, textarea, 검색창은 value를 비워 두고 placeholder도 꼭 필요한 형식 안내 외에는 사용하지 않습니다.
15. 표와 목록은 열 제목과 구조는 표시하되 가상의 데이터 행을 만들지 않고 간결한 빈 상태를 표시합니다.
16. 선택 요소는 특정 값을 미리 선택하지 말고 "선택" 또는 "전체" 같은 중립적인 초기 상태를 사용합니다.
17. 카드와 요약 지표에 임의의 숫자를 넣지 말고 값이 필요한 경우 "-"로 표시합니다.
18. 참고 지식이나 UDC의 component.html에 예시 데이터가 있더라도 구조와 기능 명세만 재사용하고 예시 값과 예시 행은 제거합니다.

현재 화면 제목: ${currentScreen.title}
현재 화면 형태: ${currentScreen.layout.canvasMode}

참고 지식:
${knowledgeContext || "관련 참고 지식 없음"}

최근 적용된 수정 대화:
${conversationContext || "이전 대화 없음"}

필수 지정 UDC:
${requiredUdcInstruction}

현재 화면 HTML:
${currentHtml}`;
}

export function buildScreenPatchPrompt(
  request: string,
  currentScreen: ScreenDocument,
  region: HtmlPatchRegion,
  knowledgeContext = "",
  conversationContext = "",
): string {
  return `당신은 대학 내부 서비스 화면의 특정 HTML 컴포넌트만 수정하는 UI 설계 AI입니다.

사용자 요청:
${request.trim()}

수정 대상:
- ID: ${region.spec.id}
- 이름: ${region.spec.name}
- 목적: ${region.spec.purpose}
- 동작: ${region.spec.action}

작성 규칙:
1. 수정 대상 요소 하나의 완성된 HTML만 replacementHtml에 반환합니다.
2. data-spec-id="${region.spec.id}"를 반드시 그대로 유지합니다.
3. 요청하지 않은 기능, 문구, 하위 요소는 유지합니다.
4. JavaScript, script 태그, 인라인 이벤트 속성, 외부 라이브러리를 사용하지 않습니다.
5. 기존 CSS 클래스와 구조를 최대한 재사용합니다.
6. 기능이 달라지면 data-spec-name, purpose, action, validation도 함께 수정합니다.
7. 전체 HTML 문서, head, body는 반환하지 않습니다.
8. 화면설계서이므로 실제 백엔드 호출은 구현하지 않습니다.
9. 입력값, 이름, 이메일, 제목, 본문, 날짜, 수치 및 표 행에 가상 예시 데이터를 새로 만들지 않습니다.
10. input과 textarea의 value는 비워 두고 표와 목록은 필요한 경우 빈 상태로 표시합니다.
11. 기존 수정 대상에 예시 데이터가 있고 사용자 요청과 관련된 영역이라면 구조는 유지하면서 예시 값은 제거합니다.

현재 화면:
- 제목: ${currentScreen.title}
- 형태: ${currentScreen.layout.canvasMode}

관련 기존 CSS:
${region.styles || "별도 CSS 없음"}

참고 지식:
${knowledgeContext || "관련 참고 지식 없음"}

최근 적용된 수정 대화:
${conversationContext || "이전 대화 없음"}

수정 대상 현재 HTML:
${region.html}`;
}
