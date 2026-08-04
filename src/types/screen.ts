export type ScreenComponentType =
  | "text"
  | "input"
  | "button"
  | "link"
  | "image"
  | "card";

export type ScreenLayoutType = "centered" | "stack" | "grid";
export type ScreenCanvasMode = "panel" | "fullscreen";

export interface ScreenLayout {
  canvasMode: ScreenCanvasMode;
  type: ScreenLayoutType;
  backgroundColor: string;
  contentBackgroundColor: string;
  maxWidth: string;
  padding: string;
  gap: string;
  contentBorderRadius: string;
  contentShadow: string;
}

export interface ScreenComponentStyle {
  width?: string;
  minWidth?: string;
  maxWidth?: string;
  height?: string;
  minHeight?: string;
  maxHeight?: string;
  color?: string;
  backgroundColor?: string;
  borderColor?: string;
  borderWidth?: string;
  borderRadius?: string;
  padding?: string;
  margin?: string;
  fontSize?: string;
  fontWeight?: string;
  textAlign?: "left" | "center" | "right";
}

export interface ScreenComponentDescription {
  purpose: string;
  action: string;
  validation?: string;
}

export interface ScreenComponentDocumentation {
  include: boolean;
  group?: string;
  priority?: "primary" | "secondary";
}

export type ScreenNodeType =
  | ScreenComponentType
  | "page"
  | "section"
  | "group"
  | "stack"
  | "grid"
  | "two-column"
  | "panel"
  | "form-row"
  | "select"
  | "text-input"
  | "filter-panel"
  | "rich-editor"
  | "file-upload"
  | "data-table"
  | "toolbar";

export interface BaseScreenNodeProps {
  [key: string]: unknown;
}

export interface PanelNodeProps extends BaseScreenNodeProps {
  title: string;
  description?: string;
  collapsible?: boolean;
}

export interface FormRowNodeProps extends BaseScreenNodeProps {
  label: string;
  required?: boolean;
  labelWidth?: string;
  helpText?: string;
}

export interface SelectNodeProps extends BaseScreenNodeProps {
  label?: string;
  value?: string;
  placeholder?: string;
  options: Array<{
    label: string;
    value: string;
  }>;
  required?: boolean;
  disabled?: boolean;
}

export interface TextInputNodeProps extends BaseScreenNodeProps {
  label?: string;
  value?: string;
  placeholder?: string;
  inputType?: "text" | "email" | "password" | "number" | "tel";
  required?: boolean;
  disabled?: boolean;
}

export interface FilterPanelNodeProps extends BaseScreenNodeProps {
  title?: string;
  columns?: number;
}

export interface RichEditorNodeProps extends BaseScreenNodeProps {
  label?: string;
  placeholder?: string;
  minHeight?: string;
  toolbar?: string[];
}

export interface FileUploadNodeProps extends BaseScreenNodeProps {
  label: string;
  accept?: string[];
  maxSizeMb?: number;
  multiple?: boolean;
}

export interface DataTableNodeProps extends BaseScreenNodeProps {
  columns: Array<{
    key: string;
    label: string;
    width?: string;
  }>;
  selectable?: boolean;
  emptyMessage?: string;
  rows?: Array<Record<string, string | number>>;
}

export interface ToolbarNodeProps extends BaseScreenNodeProps {
  align?: "left" | "center" | "right" | "between";
}

export type ScreenNodeProps =
  | BaseScreenNodeProps
  | PanelNodeProps
  | FormRowNodeProps
  | SelectNodeProps
  | TextInputNodeProps
  | FilterPanelNodeProps
  | RichEditorNodeProps
  | FileUploadNodeProps
  | DataTableNodeProps
  | ToolbarNodeProps;

export interface ScreenNode {
  id: string;
  type: ScreenNodeType;
  name: string;
  props: ScreenNodeProps;
  style: ScreenComponentStyle;
  children?: ScreenNode[];
  spec: ScreenComponentDescription & ScreenComponentDocumentation;
}

export interface ScreenComponent {
  id: string;
  type: ScreenComponentType;
  name: string;
  label: string;
  placeholder?: string;
  inputType?: "text" | "email" | "password" | "number" | "tel";
  prefix?: string;
  imageUrl?: string;
  alt?: string;
  style: ScreenComponentStyle;
  description: ScreenComponentDescription;
  documentation?: ScreenComponentDocumentation;
}

export interface ScreenVersion {
  id: string;
  createdAt: string;
  label: string;
  request?: string;
  html: string;
}

export interface ScreenConversationTurn {
  id: string;
  request: string;
  operation: "create" | "update";
  targetSpecId?: string;
  targetName?: string;
  summary: string;
  createdAt: string;
}

export interface ScreenDocument {
  id: string;
  title: string;
  description: string;
  renderMode?: "tree" | "html";
  html?: string;
  history?: ScreenVersion[];
  historyIndex?: number;
  conversation?: ScreenConversationTurn[];
  template?: "default" | "kpad-send";
  layout: ScreenLayout;
  root?: ScreenNode;
  /** @deprecated 기존 로컬 저장 데이터 마이그레이션에만 사용합니다. */
  components?: ScreenComponent[];
}

export interface ProjectDocument {
  id: string;
  name: string;
  description: string;
  createdAt: string;
  updatedAt: string;
  screens: ScreenDocument[];
}
