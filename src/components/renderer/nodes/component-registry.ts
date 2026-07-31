import type { ComponentType } from "react";
import type { ScreenNodeType } from "@/types/screen";
import {
  type BusinessNodeComponentProps,
  DataTableNode,
  FileUploadNode,
  FilterPanelNode,
  FormRowNode,
  PanelNode,
  RichEditorNode,
  SelectNode,
  TextInputNode,
  ToolbarNode,
} from "./BusinessNodeComponents";

export const componentRegistry: Partial<
  Record<ScreenNodeType, ComponentType<BusinessNodeComponentProps>>
> = {
  panel: PanelNode,
  "form-row": FormRowNode,
  select: SelectNode,
  "text-input": TextInputNode,
  "filter-panel": FilterPanelNode,
  "rich-editor": RichEditorNode,
  "file-upload": FileUploadNode,
  "data-table": DataTableNode,
  toolbar: ToolbarNode,
};
