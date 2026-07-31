import type { ScreenComponent } from "@/types/screen";

export function isDocumentedComponent(component: ScreenComponent) {
  if (typeof component.documentation?.include === "boolean") {
    return component.documentation.include;
  }

  return ["input", "button", "link", "card"].includes(component.type);
}
