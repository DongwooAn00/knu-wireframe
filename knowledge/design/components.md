---
id: knu-itservice-components
title: 강원대학교 정보화본부 공통 컴포넌트 규칙
type: design
version: 1.0
priority: required
keywords:
  - 컴포넌트
  - 버튼
  - 입력
  - 조회
  - 표
  - 카드
  - 상태
---

# Context and goals

강원대학교 정보화본부의 대시보드형 웹 애플리케이션에서 반복 사용하는 UI 컴포넌트의 구조, 상태, 상호작용 및 접근성 기준을 정의한다.

모든 컴포넌트는 간결하고 기능 중심이어야 하며, 일회성 스타일보다 `design-system.md`의 토큰과 이 문서의 공통 규칙을 우선해야 한다.

# Component semantic tokens

컴포넌트 구현은 원시 색상값 대신 다음 의미 토큰을 사용해야 한다.

- `component.text.default=color.text.primary`
- `component.text.subtle=color.text.inverse`
- `component.surface.default=color.surface.muted`
- `component.surface.subtle=color.surface.raised`
- `component.surface.brand=color.surface.strong`
- `component.surface.overlay=color.surface.base`
- `component.focus.ring=color.surface.strong`
- `component.radius.control=radius.xs`
- `component.radius.container=radius.sm`
- `component.radius.dialog=radius.md`
- `component.radius.pill=radius.2xl`
- `component.motion.fast=motion.duration.instant`
- `component.motion.normal=motion.duration.fast`

`font.size.xs=0px`는 시각적으로 표시되는 텍스트에 사용하면 안 된다. 가장 작은 사용자 표시 문구는 `font.size.sm`을 사용해야 한다.

`color.text.inverse`는 이름과 실제 값의 의미가 다를 수 있으므로 강한 배경 위 문자색으로 자동 사용하면 안 된다. `component.surface.brand` 위 문자색은 WCAG 2.2 AA 대비 검사를 통과한 별도 의미 토큰으로 확정한 후 사용해야 한다.

# Shared component requirements

모든 상호작용 컴포넌트는 다음 상태를 반드시 정의해야 한다.

- Default
- Hover
- Focus-visible
- Active
- Disabled
- Loading
- Error

모든 상태는 색상만으로 구분하면 안 된다. 테두리, 아이콘, 문구 또는 형태 변화 중 하나 이상을 함께 사용해야 한다.

포인터 입력 영역은 최소 `40px × 40px`이어야 한다. 터치 중심 화면에서는 최소 `44px × 44px`을 사용해야 한다.

상태 변화에는 `component.motion.fast`를 사용해야 한다. 레이아웃을 크게 이동시키거나 사용자의 업무 흐름을 지연시키는 장식 애니메이션은 사용하면 안 된다.

# Button

## Intent

버튼은 사용자가 실행할 수 있는 명확한 업무 동작을 표현해야 한다.

## Anatomy

- 선택 아이콘
- 동작을 나타내는 라벨
- 선택 로딩 표시

라벨은 `저장`, `조회`, `메일 발송`처럼 결과를 예측할 수 있는 동사형 문구를 사용해야 한다. `확인`, `처리`처럼 맥락 없이 모호한 라벨은 사용하면 안 된다.

## Variants

### Primary

- 화면 또는 영역의 대표 동작에 사용해야 한다.
- 한 작업 영역에는 원칙적으로 하나만 사용해야 한다.
- 배경은 `component.surface.brand`를 사용해야 한다.

### Secondary

- 취소, 초기화, 목록 이동 등 보조 동작에 사용해야 한다.
- 배경은 `component.surface.default`를 사용해야 한다.
- Primary보다 시각적 우선순위가 낮아야 한다.

### Destructive

- 삭제, 전체 해제, 영구 취소에만 사용해야 한다.
- 동작 결과를 라벨에 명시해야 한다.
- 복구할 수 없는 작업은 확인 절차를 제공해야 한다.

### Text

- 카드 내부의 낮은 우선순위 동작에 사용해야 한다.
- 주요 저장 또는 발송 동작에 사용하면 안 된다.

## Size and spacing

- 기본 높이는 `40px`이어야 한다.
- 넓은 주요 버튼은 `44px`을 사용할 수 있다.
- 내부 좌우 여백은 `space.6` 또는 `space.7`을 사용해야 한다.
- 버튼 사이 간격은 `space.2`를 사용해야 한다.
- 라벨은 `font.size.md`, 중요 버튼은 `font.weight=600` 이상을 사용해야 한다.

## Interaction and states

- Hover 상태는 배경 또는 테두리 대비를 높여야 한다.
- Focus-visible 상태는 최소 `2px` 외곽선을 표시해야 한다.
- Active 상태는 눌림 상태를 시각적으로 표시해야 한다.
- Disabled 상태는 클릭, 키보드 실행 및 제출을 모두 차단해야 한다.
- Loading 상태에서는 중복 실행을 막고 기존 라벨의 의미를 유지해야 한다.
- 오류 발생 시 버튼 자체만 붉게 바꾸지 말고 오류 원인과 해결 방법을 가까운 위치에 표시해야 한다.

## Keyboard and touch

- `Tab`으로 접근할 수 있어야 한다.
- `Enter`와 `Space`로 실행할 수 있어야 한다.
- 터치 환경에서 인접 버튼 사이에는 최소 `space.2` 간격이 있어야 한다.

# Text input and textarea

## Intent

입력 컴포넌트는 사용자가 입력해야 할 정보, 형식, 오류 원인을 명확하게 전달해야 한다.

## Anatomy

- Label
- 필수 표시
- Input 또는 textarea
- 선택 도움말
- 선택 글자 수
- 오류 메시지

Placeholder는 label을 대신하면 안 된다. 모든 입력 요소는 연결된 label을 반드시 가져야 한다.

## Size and typography

- 한 줄 입력 높이는 `40px` 또는 `44px`이어야 한다.
- 내부 좌우 여백은 `space.4`를 사용해야 한다.
- 입력 문자는 `font.size.md`를 사용해야 한다.
- 도움말과 오류 문구는 `font.size.sm`을 사용해야 한다.
- 모서리는 `component.radius.control`을 사용해야 한다.

## States

- Focus-visible 상태는 명확한 테두리와 외곽선을 함께 표시해야 한다.
- Disabled와 Read-only 상태는 시각적·의미적으로 구분해야 한다.
- Error 상태는 오류 테두리와 구체적인 오류 문구를 함께 표시해야 한다.
- Loading 상태가 필요한 검색 입력은 입력 자체를 막기보다 검색 진행 상태를 별도로 표시해야 한다.

## Long content and edge cases

- 긴 입력은 컴포넌트 너비를 늘리지 않아야 한다.
- Textarea는 기본 높이에서 내용에 따라 제한적으로 확장할 수 있다.
- 최대 높이를 넘으면 textarea 내부 스크롤을 사용해야 한다.
- 글자 수 제한이 있으면 현재 글자 수와 최대값을 표시해야 한다.

# Select, checkbox, and radio

## Select

- 입력 컴포넌트와 동일한 높이, 글자, 모서리를 사용해야 한다.
- 첫 항목은 `선택`, `전체` 또는 명확한 기본값이어야 한다.
- 옵션이 매우 많으면 일반 select 대신 검색 가능한 선택 UI를 사용해야 한다.
- 연관 선택값이 바뀌어 옵션이 초기화되면 사용자에게 변경 사실을 알려야 한다.

## Checkbox

- 복수 선택과 독립적인 설정에 사용해야 한다.
- Checkbox와 라벨 전체를 클릭할 수 있어야 한다.
- 전체 선택은 일부 선택 상태를 시각적으로 표현해야 한다.

## Radio

- 상호 배타적인 단일 선택에 사용해야 한다.
- 선택지가 2~5개일 때 우선 사용해야 한다.
- 선택지가 많으면 select 사용을 고려해야 한다.

## Keyboard behavior

- `Tab`으로 그룹에 접근할 수 있어야 한다.
- Checkbox는 `Space`로 전환할 수 있어야 한다.
- Radio는 방향키로 그룹 내 선택을 이동할 수 있어야 한다.

# Search and filter panel

## Intent

검색 조건을 업무 결과와 명확하게 분리하고 반복 조회를 빠르게 수행할 수 있게 해야 한다.

## Anatomy

- 조건 그룹 제목
- 입력 및 선택 조건
- 초기화 버튼
- 조회 버튼
- 선택 조건 요약

## Rules

- 패널 배경은 `component.surface.default`를 사용해야 한다.
- 내부 여백은 `space.7`을 사용해야 한다.
- 조건 간 간격은 `space.4` 또는 `space.6`을 사용해야 한다.
- 초기화 버튼은 조회 버튼 왼쪽에 배치해야 한다.
- 조회 버튼은 조건 영역의 오른쪽 아래에 배치해야 한다.
- 필수 조회 조건은 label에서 명확히 표시해야 한다.
- 조건이 많으면 자주 사용하는 조건을 먼저 보여주고 나머지는 확장 영역으로 분리해야 한다.

## Responsive behavior

- 넓은 화면에서는 2~4열을 사용해야 한다.
- 좁은 화면에서는 한 열로 변경해야 한다.
- 버튼 영역은 작은 화면에서 입력 조건 아래로 이동해야 한다.

# Card and summary metric

## Card

- 관련 정보만 하나의 카드로 묶어야 한다.
- 배경은 `component.surface.default`를 사용해야 한다.
- 모서리는 `component.radius.container`를 사용해야 한다.
- 기본 내부 여백은 `space.7`을 사용해야 한다.
- 카드 전체를 클릭할 수 있다면 키보드 접근과 focus-visible 상태를 제공해야 한다.

## Summary metric

- 지표 이름, 주요 값, 기준 또는 산출 근거 순으로 표시해야 한다.
- 주요 값은 `font.size.3xl` 또는 `font.size.4xl`을 사용할 수 있다.
- 단위는 값과 가까운 위치에 표시해야 한다.
- 증가·감소 상태는 색상과 방향 또는 문구를 함께 사용해야 한다.
- 값이 없으면 `0`으로 오해되지 않도록 `자료 없음` 또는 `산출 불가`를 표시해야 한다.

# Data table

## Intent

표는 많은 업무 데이터를 빠르게 비교하고 필요한 행을 선택하거나 상세 화면으로 이동할 수 있게 해야 한다.

## Anatomy

- 선택 결과 요약
- Column header
- Data rows
- 선택 행 동작
- Empty state
- Pagination

## Visual rules

- 표는 가용 너비를 모두 사용해야 한다.
- Header는 `component.surface.subtle`을 사용해야 한다.
- Header 문자는 `font.size.sm`, 본문은 `font.size.sm` 또는 `font.size.md`를 사용해야 한다.
- 셀 좌우 여백은 `space.4`, 상하 여백은 `space.3`을 사용해야 한다.
- 숫자와 비율은 오른쪽 정렬해야 한다.
- 상태와 주요 식별 정보는 왼쪽 정렬해야 한다.

## Interaction

- 정렬 가능한 열은 정렬 상태와 방향을 표시해야 한다.
- 행 선택은 checkbox를 사용해야 한다.
- 행 전체가 상세 이동 기능을 가지면 키보드로도 실행할 수 있어야 한다.
- Hover 상태만으로 선택 또는 현재 위치를 표현하면 안 된다.

## Long content and overflow

- 긴 텍스트는 말줄임 처리하고 전체 값 확인 수단을 제공해야 한다.
- 열이 많으면 표 컨테이너에만 가로 스크롤을 사용해야 한다.
- 페이지 전체에 가로 스크롤을 만들면 안 된다.
- Header 고정 기능을 사용하면 키보드 포커스와 행 내용을 가리면 안 된다.

## Empty, loading, and error

- Empty 상태는 조회 결과가 없다는 문구와 다음 행동을 제공해야 한다.
- Loading 상태는 기존 표 구조가 크게 흔들리지 않게 표시해야 한다.
- Error 상태는 실패 원인과 다시 시도 동작을 제공해야 한다.

# Tabs

- 탭은 같은 맥락의 정보를 전환할 때만 사용해야 한다.
- 현재 선택된 탭은 색상 외에 테두리 또는 위치 표시를 함께 사용해야 한다.
- `Tab`으로 탭 목록에 접근하고 방향키로 탭을 이동할 수 있어야 한다.
- 탭 라벨이 많아 한 줄을 넘으면 드롭다운 또는 별도 내비게이션을 고려해야 한다.
- 탭 전환 시 사용자가 작성 중인 값을 잃지 않아야 한다.

# Modal and dialog

- 중요한 확인, 짧은 등록, 선택 업무에 사용해야 한다.
- 화면 전체 업무를 모달 안에 넣으면 안 된다.
- 제목, 본문, 작업 버튼 영역을 구분해야 한다.
- 닫기 버튼은 오른쪽 위에 배치해야 한다.
- 취소는 왼쪽, 대표 동작은 오른쪽에 배치해야 한다.
- 열릴 때 초점을 내부로 이동하고 닫힐 때 호출 요소로 복원해야 한다.
- `Escape`로 닫을 수 있어야 한다. 단, 데이터 손실 가능성이 있으면 확인 절차를 제공해야 한다.
- 모달 뒤의 요소는 키보드와 스크린리더에서 접근되지 않아야 한다.
- 긴 본문은 모달 전체가 아닌 본문 영역에서만 스크롤해야 한다.

# File attachment

- 파일 선택과 드래그 앤 드롭을 모두 제공할 수 있다.
- 허용 확장자, 파일별 최대 용량, 전체 최대 용량을 표시해야 한다.
- 첨부 후 파일명, 용량, 상태, 삭제 기능을 표시해야 한다.
- 업로드 실패 시 실패한 파일과 원인을 개별 표시해야 한다.
- 드래그 앤 드롭을 유일한 입력 방법으로 사용하면 안 된다.

# Navigation and link

- 링크는 이동, 버튼은 동작에 사용해야 한다.
- 링크 라벨은 목적지를 예측할 수 있어야 한다.
- 현재 메뉴는 `aria-current`와 시각적 표시를 함께 사용해야 한다.
- 링크가 많은 화면에서는 계층, 그룹 및 검색 기능을 제공해야 한다.
- 방문 여부만 색상으로 구분하면 안 된다.

# Content standards

- 문구는 짧고 확신 있게 작성해야 한다.
- 사용자가 해야 할 행동을 먼저 표현해야 한다.
- 오류 문구는 문제와 해결 방법을 함께 제공해야 한다.
- 성공 문구는 수행된 결과를 구체적으로 알려야 한다.

좋은 예:

- `수신 대상자를 한 명 이상 선택해 주세요.`
- `메일이 128명에게 발송되었습니다.`
- `첨부파일은 파일당 20MB까지 등록할 수 있습니다.`

나쁜 예:

- `오류가 발생했습니다.`
- `처리하시겠습니까?`
- `확인`

# Anti-patterns

- 원시 hex 값을 컴포넌트마다 직접 사용하면 안 된다.
- 동일한 역할의 버튼에 서로 다른 크기와 모서리를 사용하면 안 된다.
- Placeholder만으로 입력 목적을 설명하면 안 된다.
- Hover 상태만 제공하고 focus-visible 상태를 생략하면 안 된다.
- 표 안에 너무 많은 버튼을 반복 배치하면 안 된다.
- 아이콘만 있는 버튼에 접근 가능한 이름을 생략하면 안 된다.
- 로딩 중인 동작을 반복 실행할 수 있게 두면 안 된다.

# Accessibility acceptance criteria

- 모든 상호작용 요소는 키보드로 도달하고 실행할 수 있어야 한다.
- Focus-visible 표시가 배경과 최소 3:1 대비를 가져야 한다.
- 일반 문자는 배경과 최소 4.5:1 대비를 가져야 한다.
- 큰 문자는 배경과 최소 3:1 대비를 가져야 한다.
- 입력 오류는 색상 외에 문구로 식별할 수 있어야 한다.
- 모든 입력 요소는 프로그램적으로 연결된 label을 가져야 한다.
- 모달은 초점 가두기와 초점 복원을 지원해야 한다.
- 터치 대상 크기는 최소 `44px × 44px`을 권장하며 `40px × 40px` 미만이면 안 된다.

# QA checklist

- [ ] 원시 색상값 대신 의미 토큰을 사용했는가?
- [ ] Default부터 Error까지 모든 필수 상태를 정의했는가?
- [ ] 키보드, 포인터, 터치 동작을 확인했는가?
- [ ] Focus-visible 표시가 항상 보이는가?
- [ ] 긴 문구와 작은 화면에서도 레이아웃이 깨지지 않는가?
- [ ] Empty, Loading, Error 상태가 정의되어 있는가?
- [ ] 모호하지 않은 동작 라벨을 사용했는가?
- [ ] 접근성 대비 기준을 통과했는가?
- [ ] 기능 명세 대상에 고유한 `data-spec-*` 속성이 있는가?
