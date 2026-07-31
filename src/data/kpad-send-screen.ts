import type {
  ScreenComponentDescription,
  ScreenNode,
  ScreenDocument,
} from "@/types/screen";

export const kpadSendScreen: ScreenDocument = {
  id: "kpad-send-screen",
  title: "K-패드 전송",
  description:
    "교직원이 조건에 맞는 전송 대상자를 조회하고 제목, 메시지, 이미지 및 첨부파일을 작성하여 K-패드 메시지를 전송하는 화면입니다.",
  template: "kpad-send",
  layout: {
    canvasMode: "fullscreen",
    type: "stack",
    backgroundColor: "#ffffff",
    contentBackgroundColor: "#ffffff",
    maxWidth: "100%",
    padding: "0px",
    gap: "0px",
    contentBorderRadius: "0px",
    contentShadow: "none",
  },
  components: [
    {
      id: "recipient-filters",
      type: "card",
      name: "전송 대상자 검색 조건",
      label: "전송 대상자 검색 조건",
      style: {},
      description: {
        purpose: "신분, 재직 구분, 성별, 학년, 캠퍼스 등으로 전송 대상자를 검색합니다.",
        action: "조건을 선택하고 대상자 조회 버튼을 누르면 대상자 목록을 갱신합니다.",
        validation: "조회 조건 조합이 유효하지 않으면 안내 메시지를 표시합니다.",
      },
      documentation: { include: true, priority: "primary" },
    },
    {
      id: "message-type",
      type: "input",
      name: "K-패드 메시지 구분",
      label: "K-패드명",
      style: {},
      description: {
        purpose: "전송할 메시지의 구분을 선택합니다.",
        action: "개인 알림 등 메시지 유형을 선택합니다.",
      },
      documentation: { include: true },
    },
    {
      id: "message-title",
      type: "input",
      name: "메시지 제목",
      label: "제목",
      style: {},
      description: {
        purpose: "전송 메시지의 제목을 입력합니다.",
        action: "입력한 제목을 대상자에게 표시합니다.",
        validation: "필수 입력값이며 최대 글자 수를 확인합니다.",
      },
      documentation: { include: true },
    },
    {
      id: "message-editor",
      type: "card",
      name: "메시지 내용 편집기",
      label: "내용",
      style: {},
      description: {
        purpose: "서식이 포함된 메시지 본문을 작성합니다.",
        action: "글꼴, 크기, 정렬, 링크, 표 등의 서식을 적용합니다.",
        validation: "내용이 비어 있으면 전송 전에 입력 안내를 표시합니다.",
      },
      documentation: { include: true, priority: "primary" },
    },
    {
      id: "representative-image",
      type: "image",
      name: "대표 이미지 첨부",
      label: "대표이미지",
      style: {},
      description: {
        purpose: "메시지에 표시할 대표 이미지를 첨부합니다.",
        action: "파일 선택창을 열고 선택된 이미지를 업로드합니다.",
        validation: "허용된 이미지 형식과 파일 크기를 확인합니다.",
      },
      documentation: { include: true },
    },
    {
      id: "attachments",
      type: "card",
      name: "첨부파일 목록",
      label: "첨부파일",
      style: {},
      description: {
        purpose: "메시지와 함께 전송할 일반 파일을 관리합니다.",
        action: "파일을 추가하고 첨부 목록에서 확인하거나 제거합니다.",
        validation: "허용 확장자, 개수 및 전체 용량을 확인합니다.",
      },
      documentation: { include: true },
    },
    {
      id: "recipient-list",
      type: "card",
      name: "전송 대상자 목록",
      label: "전송대상자 목록",
      style: {},
      description: {
        purpose: "검색 조건에 맞는 전송 대상자를 표시하고 선택합니다.",
        action: "전체 또는 개별 대상자를 선택하여 실제 전송 범위를 지정합니다.",
        validation: "전송 전 최소 한 명 이상의 대상자가 선택되었는지 확인합니다.",
      },
      documentation: { include: true, priority: "primary" },
    },
    {
      id: "send-button",
      type: "button",
      name: "메시지 전송 버튼",
      label: "전송",
      style: {},
      description: {
        purpose: "작성한 메시지를 선택된 대상자에게 전송합니다.",
        action: "입력값과 대상자를 확인한 뒤 메시지 전송을 요청합니다.",
        validation: "필수값 누락 시 전송을 중단하고 해당 항목을 안내합니다.",
      },
      documentation: { include: true, priority: "primary" },
    },
  ],
};

kpadSendScreen.root = {
  id: "kpad-page",
  type: "page",
  name: "K-패드 전송 화면",
  props: { gap: "12px" },
  style: {
    width: "100%",
    minHeight: "100%",
    padding: "12px",
  },
  spec: layoutSpec("K-패드 전송 화면의 전체 레이아웃입니다."),
  children: [
    {
      id: "kpad-toolbar",
      type: "toolbar",
      name: "상단 도구 모음",
      props: { align: "between" },
      style: {
        width: "100%",
        padding: "0 0 8px 0",
        borderColor: "#115e59",
        borderWidth: "0 0 2px 0",
      },
      spec: layoutSpec("현재 메뉴 경로와 주요 실행 버튼을 배치합니다."),
      children: [
        {
          id: "kpad-breadcrumb",
          type: "text",
          name: "현재 메뉴 경로",
          props: {
            label: "K-Cloud > 직원서비스 > 공통 > K-패드 > K-패드 전송",
          },
          style: {
            color: "#475569",
            fontSize: "12px",
            fontWeight: "500",
          },
          spec: layoutSpec("현재 화면의 메뉴 위치를 표시합니다."),
        },
        {
          id: "toolbar-actions",
          type: "toolbar",
          name: "조회 및 전송 버튼",
          props: { align: "right" },
          style: {},
          spec: layoutSpec("대상자 조회와 메시지 전송 기능을 배치합니다."),
          children: [
            {
              id: "recipient-search-button",
              type: "button",
              name: "대상자 조회 버튼",
              props: { label: "대상자조회" },
              style: {
                color: "#ffffff",
                backgroundColor: "#0f766e",
                borderRadius: "4px",
                padding: "8px 14px",
                fontSize: "12px",
                fontWeight: "700",
              },
              spec: {
                include: false,
                purpose: "검색 조건에 맞는 전송 대상자를 조회합니다.",
                action: "조건을 서버에 전달하고 대상자 목록을 갱신합니다.",
              },
            },
            componentNode("send-button", {
              label: "전송",
            }),
          ],
        },
      ],
    },
    {
      id: "recipient-filters",
      type: "filter-panel",
      name: "전송 대상자 검색 조건",
      props: {
        title: "전송 대상자 검색 조건",
        columns: 4,
      },
      style: { width: "100%" },
      spec: componentSpec("recipient-filters"),
      children: [
        selectRow("target-type", "전송대상구분", [
          "강원대전체",
          "권한부서",
          "엑셀업로드",
        ]),
        selectRow("identity", "신분", ["전체", "학생", "교직원"]),
        selectRow("employment", "재직구분", ["전체", "재직", "휴직"]),
        selectRow("gender", "성별", ["전체", "남성", "여성"]),
        selectRow("grade", "학년", ["전체", "1학년", "2학년", "3학년", "4학년"]),
        selectRow("campus", "캠퍼스", ["전체", "춘천", "삼척"]),
        selectRow("college", "대학", ["선택하세요", "전체 대학"]),
        {
          id: "target-id-row",
          type: "form-row",
          name: "전송 대상자 ID 조건",
          props: { label: "전송대상자(ID)", labelWidth: "105px" },
          style: { backgroundColor: "#ffffff" },
          spec: layoutSpec("전송 대상자의 ID를 직접 입력하는 조건입니다."),
          children: [
            {
              id: "target-id-input",
              type: "text-input",
              name: "전송 대상자 ID",
              props: { placeholder: "대상자 ID 입력" },
              style: {},
              spec: {
                include: false,
                purpose: "특정 대상자의 ID를 직접 입력합니다.",
                action: "입력한 ID를 대상자 조회 조건으로 사용합니다.",
              },
            },
          ],
        },
      ],
    },
    {
      id: "kpad-content-columns",
      type: "two-column",
      name: "메시지와 대상자 영역",
      props: { ratio: "2fr 1fr", gap: "16px" },
      style: { width: "100%" },
      spec: layoutSpec("메시지 작성과 대상자 목록을 좌우로 배치합니다."),
      children: [
        {
          id: "message-panel",
          type: "panel",
          name: "메시지 입력 영역",
          props: { title: "메시지 입력" },
          style: {},
          spec: layoutSpec("메시지의 제목, 내용과 첨부파일을 작성합니다."),
          children: [
            {
              id: "message-type-row",
              type: "form-row",
              name: "K-패드명 입력 행",
              props: { label: "K-패드명", required: true },
              style: {},
              spec: layoutSpec("메시지 구분을 선택하는 행입니다."),
              children: [
                {
                  id: "message-type",
                  type: "select",
                  name: "K-패드 메시지 구분",
                  props: {
                    value: "personal",
                    options: [{ label: "개인알림", value: "personal" }],
                  },
                  style: { maxWidth: "180px" },
                  spec: componentSpec("message-type"),
                },
              ],
            },
            {
              id: "message-title-row",
              type: "form-row",
              name: "제목 입력 행",
              props: { label: "제목", required: true },
              style: {},
              spec: layoutSpec("메시지 제목을 입력하는 행입니다."),
              children: [
                {
                  id: "message-title",
                  type: "text-input",
                  name: "메시지 제목",
                  props: { placeholder: "메시지 제목을 입력하세요." },
                  style: {},
                  spec: componentSpec("message-title"),
                },
              ],
            },
            {
              id: "message-editor-row",
              type: "form-row",
              name: "내용 입력 행",
              props: { label: "내용", required: true },
              style: {},
              spec: layoutSpec("메시지 본문을 작성하는 행입니다."),
              children: [
                {
                  id: "message-editor",
                  type: "rich-editor",
                  name: "메시지 내용 편집기",
                  props: {
                    placeholder: "메시지 내용을 입력하세요.",
                    minHeight: "210px",
                  },
                  style: {},
                  spec: componentSpec("message-editor"),
                },
              ],
            },
            uploadRow(
              "representative-image",
              "대표이미지",
              ["image/png", "image/jpeg"],
              false,
            ),
            uploadRow(
              "attachments",
              "첨부파일",
              [".pdf", ".hwp", ".docx", ".xlsx", ".zip"],
              true,
            ),
          ],
        },
        {
          id: "recipient-panel",
          type: "panel",
          name: "전송 대상자 목록 영역",
          props: { title: "전송대상자 목록" },
          style: {},
          spec: layoutSpec("조회된 전송 대상자를 표시합니다."),
          children: [
            {
              id: "recipient-list",
              type: "data-table",
              name: "전송 대상자 목록",
              props: {
                selectable: true,
                emptyMessage: "조회된 전송 대상자가 없습니다.",
                columns: [
                  { key: "no", label: "No", width: "50px" },
                  { key: "id", label: "아이디" },
                  { key: "name", label: "이름" },
                  { key: "phone", label: "전화번호" },
                  { key: "email", label: "Email" },
                ],
              },
              style: { width: "100%" },
              spec: componentSpec("recipient-list"),
            },
          ],
        },
      ],
    },
  ],
};

function componentSpec(id: string) {
  const component = kpadSendScreen.components!.find((item) => item.id === id);

  return {
    include: component?.documentation?.include ?? true,
    group: component?.documentation?.group,
    priority: component?.documentation?.priority,
    purpose: component?.description.purpose ?? "",
    action: component?.description.action ?? "",
    validation: component?.description.validation,
  };
}

function layoutSpec(purpose: string): ScreenComponentDescription & { include: boolean } {
  return {
    include: false,
    purpose,
    action: "하위 요소를 화면 구조에 맞게 배치합니다.",
  };
}

function componentNode(
  id: string,
  props: Record<string, unknown>,
): ScreenNode {
  const component = kpadSendScreen.components!.find((item) => item.id === id);

  return {
    id,
    type: component?.type ?? "button",
    name: component?.name ?? id,
    props,
    style: component?.style ?? {
      color: "#ffffff",
      backgroundColor: "#1e40af",
      borderRadius: "4px",
      padding: "8px 14px",
      fontSize: "12px",
      fontWeight: "700",
    },
    spec: componentSpec(id),
  };
}

function selectRow(id: string, label: string, options: string[]): ScreenNode {
  return {
    id: `${id}-row`,
    type: "form-row",
    name: `${label} 검색 조건`,
    props: { label, labelWidth: "90px" },
    style: { backgroundColor: "#ffffff" },
    spec: layoutSpec(`${label} 검색 조건을 표시합니다.`),
    children: [
      {
        id: `${id}-select`,
        type: "select",
        name: `${label} 선택`,
        props: {
          value: options[0],
          options: options.map((option) => ({
            label: option,
            value: option,
          })),
        },
        style: {},
        spec: {
          include: false,
          purpose: `${label} 조건을 선택합니다.`,
          action: "선택한 값을 대상자 조회 조건으로 사용합니다.",
        },
      },
    ],
  };
}

function uploadRow(
  id: string,
  label: string,
  accept: string[],
  multiple: boolean,
): ScreenNode {
  return {
    id: `${id}-row`,
    type: "form-row",
    name: `${label} 입력 행`,
    props: { label },
    style: {},
    spec: layoutSpec(`${label}을 등록하는 행입니다.`),
    children: [
      {
        id,
        type: "file-upload",
        name: label,
        props: { label, accept, maxSizeMb: 20, multiple },
        style: {},
        spec: componentSpec(id),
      },
    ],
  };
}
