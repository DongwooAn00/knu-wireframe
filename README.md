<div align="center">

# KNU Wireframe

**AI 기반 대학 내부 서비스 화면설계서 제작 도구**

자연어로 화면을 설계하고, 기능 명세를 편집한 뒤 PDF 화면설계서로 내보내는<br />
강원대학교 업무 시스템용 프로토타입입니다.

![Next.js](https://img.shields.io/badge/Next.js-16-000000?style=flat-square&logo=nextdotjs)
![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=111827)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Status](https://img.shields.io/badge/status-prototype-f59e0b?style=flat-square)

</div>

---

## 프로젝트 소개

대학 내부 시스템을 개발하려면 실제 구현에 앞서 화면 구성과 컴포넌트의 동작을 정리한 화면설계서가 필요합니다. KNU Wireframe은 이 과정을 단순화하여 사용자가 자연어로 원하는 화면을 설명하고, AI가 생성한 HTML 화면을 편집기에서 확인할 수 있도록 만드는 프로젝트입니다.

화면 미리보기와 기능 명세가 연결되어 있어 설계 내용을 수정하기 쉽고, 완성된 결과는 PDF 형태의 화면설계서로 내보낼 수 있습니다.

## 주요 기능

- 프로젝트별 여러 화면 관리
- 전체 화면·팝업 화면 유형 지원
- 자연어 요청을 AI용 화면 생성 프롬프트로 변환
- AI가 생성한 HTML/CSS 화면 미리보기
- 격리된 `iframe`을 이용한 안전한 화면 표시
- 화면 요소별 목적·동작·유효성 검사 명세 편집
- 화면 전체 설명 작성 및 자동 저장
- 화면 미리보기와 기능 명세를 포함한 PDF 내보내기
- 기존 JSON 렌더러 기반 화면과의 호환

## 동작 방식

```text
자연어 화면 요청
        ↓
AI용 요청문 생성
        ↓
AI가 완성된 HTML/CSS 반환
        ↓
iframe 화면 미리보기
        ↓
기능 명세 확인 및 수정
        ↓
PDF 화면설계서 내보내기
```

AI가 생성하는 주요 HTML 요소에는 화면설계서 정보를 함께 기록합니다.

```html
<button
  data-spec-id="search-button"
  data-spec-name="학생 조회"
  data-spec-purpose="검색 조건에 맞는 학생을 조회합니다."
  data-spec-action="조회 결과를 목록에 표시합니다."
  data-spec-validation="검색 조건이 없으면 전체 학생을 조회합니다."
>
  조회
</button>
```

프로그램은 `data-spec-*` 속성을 읽어 오른쪽 기능 명세 패널과 PDF 문서에 표시합니다.

## 기술 구성

| 구분 | 기술 |
| --- | --- |
| 프레임워크 | Next.js 16 |
| UI | React 19, Tailwind CSS 4 |
| 언어 | TypeScript |
| 화면 저장 | 브라우저 Local Storage |
| HTML 미리보기 | Sandbox iframe |
| PDF 생성 | html-to-image, jsPDF |

## 시작하기

### 요구 환경

- Node.js 20 이상
- npm

### 설치 및 실행

```bash
git clone https://github.com/DongwooAn00/knu-wireframe.git
cd knu-wireframe
npm ci
npm run dev
```

브라우저에서 [http://localhost:3000](http://localhost:3000)에 접속합니다.

### 검사 및 빌드

```bash
npm run lint
npm run build
```

## 현재 개발 단계

### v0.1 — 화면설계서 편집기

- 프로젝트 및 다중 화면 관리
- JSON 컴포넌트 트리 기반 화면 렌더링
- 컴포넌트 기능 설명과 디자인 속성 편집
- Local Storage 저장
- PDF 화면설계서 내보내기

### v0.2 — HTML 기반 AI 화면 생성

- 렌더러에 등록된 컴포넌트만 사용할 수 있던 제약 개선
- AI가 생성한 완성 HTML/CSS를 화면으로 표시
- HTML 요소와 기능 명세 연결
- 자연어를 통한 신규 화면 생성 및 기존 화면 수정 구조 마련

## 향후 계획

- OpenAI API를 이용한 화면 생성·수정 자동화
- 강원대학교 디자인 규칙과 업무 문서를 정리한 Markdown 지식 저장소
- 관련 문서와 화면 예시를 검색하는 키워드 검색 기능
- 문서가 충분히 축적된 이후 벡터 검색 기반 RAG 도입
- 변경 전후 비교 및 실행 취소
- 프로젝트 데이터를 저장할 백엔드와 사용자 인증
- HTML 및 개발 참고 코드 내보내기

## 참고 사항

- 현재 AI API는 연결되지 않았으며, 생성 요청문과 결과 HTML을 복사·붙여넣는 방식으로 테스트합니다.
- 프로젝트 데이터는 브라우저 Local Storage에 저장되므로 다른 컴퓨터나 브라우저와 자동으로 공유되지 않습니다.
- AI가 생성한 `<script>`와 인라인 이벤트 속성은 미리보기 적용 과정에서 제거됩니다.
- 이 프로젝트는 실제 대학 업무 시스템이 아닌 화면설계서 제작을 위한 프로토타입입니다.
