import type { ScreenDocument } from "@/types/screen";

export const dashboardScreen: ScreenDocument = {
  id: "ai-portal-dashboard",
  title: "AI 포털 대시보드",
  description:
    "사용자가 AI 포털에 접속한 뒤 자신의 서비스 현황을 확인하고 주요 기능으로 이동하는 대시보드 화면입니다.",
  layout: {
    canvasMode: "fullscreen",
    type: "centered",
    backgroundColor: "#f8fafc",
    contentBackgroundColor: "#ffffff",
    maxWidth: "720px",
    padding: "48px",
    gap: "20px",
    contentBorderRadius: "24px",
    contentShadow: "0 24px 70px rgba(15, 23, 42, 0.09)",
  },
  components: [
    {
      id: "portal-badge",
      type: "text",
      name: "AI 포털 배지",
      label: "AI PORTAL",
      style: {
        width: "fit-content",
        color: "#2563eb",
        backgroundColor: "#dbeafe",
        borderRadius: "999px",
        padding: "7px 12px",
        margin: "0 auto",
        fontSize: "11px",
        fontWeight: "700",
        textAlign: "center",
      },
      description: {
        purpose: "AI 포털 대시보드임을 표시합니다.",
        action: "사용자에게 현재 서비스 영역을 알려줍니다.",
      },
      documentation: {
        include: false,
      },
    },
    {
      id: "dashboard-greeting",
      type: "text",
      name: "사용자 환영 문구",
      label: "홍길동님, 안녕하세요",
      style: {
        color: "#0f172a",
        margin: "6px 0 0 0",
        fontSize: "30px",
        fontWeight: "700",
        textAlign: "center",
      },
      description: {
        purpose: "현재 로그인한 사용자의 이름과 환영 문구를 표시합니다.",
        action: "로그인 사용자 정보에서 이름을 불러와 표시합니다.",
      },
      documentation: {
        include: true,
        group: "사용자 정보",
        priority: "primary",
      },
    },
    {
      id: "dashboard-subtitle",
      type: "text",
      name: "대시보드 안내 문구",
      label: "나만의 AI 서비스를 한곳에서 관리해 보세요.",
      style: {
        color: "#64748b",
        margin: "-8px 0 12px 0",
        fontSize: "14px",
        textAlign: "center",
      },
      description: {
        purpose: "대시보드에서 수행할 수 있는 작업을 안내합니다.",
        action: "사용자의 AI 서비스 관리를 유도합니다.",
      },
      documentation: {
        include: false,
      },
    },
    {
      id: "service-count-card",
      type: "card",
      name: "AI 서비스 수 카드",
      label: "등록된 AI 서비스  1개",
      style: {
        width: "100%",
        color: "#1e3a8a",
        backgroundColor: "#eff6ff",
        borderColor: "#bfdbfe",
        borderWidth: "1px",
        borderRadius: "16px",
        padding: "26px",
        fontSize: "20px",
        fontWeight: "700",
        textAlign: "center",
      },
      description: {
        purpose: "사용자가 등록한 AI 서비스의 전체 개수를 보여줍니다.",
        action: "등록된 AI 서비스 데이터를 조회해 현재 개수를 표시합니다.",
        validation: "등록된 서비스가 없으면 0개로 표시합니다.",
      },
      documentation: {
        include: true,
        group: "서비스 현황",
        priority: "primary",
      },
    },
    {
      id: "open-service-button",
      type: "button",
      name: "AI 서비스 확인 버튼",
      label: "내 AI 서비스 확인하기",
      style: {
        width: "100%",
        height: "48px",
        color: "#ffffff",
        backgroundColor: "#2563eb",
        borderRadius: "12px",
        fontSize: "14px",
        fontWeight: "700",
        textAlign: "center",
      },
      description: {
        purpose: "사용자의 AI 서비스 목록으로 이동합니다.",
        action: "선택하면 내 AI 서비스 목록 화면을 표시합니다.",
      },
      documentation: {
        include: true,
        group: "서비스 관리",
        priority: "primary",
      },
    },
  ],
};
