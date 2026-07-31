import type {
  ScreenComponent,
  ScreenDocument,
  ScreenNode,
} from "@/types/screen";

export function createFlatScreenRoot(
  screenId: string,
  components: ScreenComponent[],
): ScreenNode {
  return {
    id: `${screenId}-root`,
    type: "group",
    name: "화면 루트",
    props: {},
    style: {},
    spec: {
      include: false,
      purpose: "화면의 컴포넌트를 묶습니다.",
      action: "하위 컴포넌트를 순서대로 배치합니다.",
    },
    children: components.map(componentToScreenNode),
  };
}

export function ensureScreenRoot(screen: ScreenDocument): ScreenNode {
  return screen.root ?? createFlatScreenRoot(screen.id, screen.components ?? []);
}

export function flattenScreenNodes(
  root: ScreenNode | undefined,
  includeRoot = false,
): ScreenNode[] {
  if (!root) return [];
  const descendants = (root.children ?? []).flatMap((child) => [
    child,
    ...flattenScreenNodes(child),
  ]);
  return includeRoot ? [root, ...descendants] : descendants;
}

export function findScreenNode(
  root: ScreenNode | undefined,
  nodeId: string,
): ScreenNode | undefined {
  if (!root) return undefined;
  if (root.id === nodeId) return root;
  for (const child of root.children ?? []) {
    const found = findScreenNode(child, nodeId);
    if (found) return found;
  }
  return undefined;
}

export function getDocumentedScreenNodes(
  root: ScreenNode | undefined,
): ScreenNode[] {
  return flattenScreenNodes(root, true).filter((node) => node.spec.include);
}

export function cloneScreenRoot(root: ScreenNode): ScreenNode {
  return {
    ...root,
    props: { ...root.props },
    style: { ...root.style },
    spec: { ...root.spec },
    children: root.children?.map(cloneScreenRoot),
  };
}

function componentToScreenNode(component: ScreenComponent): ScreenNode {
  return {
    id: component.id,
    type: component.type,
    name: component.name,
    props: {
      label: component.label,
      placeholder: component.placeholder,
      inputType: component.inputType,
      prefix: component.prefix,
      imageUrl: component.imageUrl,
      alt: component.alt,
    },
    style: { ...component.style },
    spec: {
      include:
        component.documentation?.include ??
        ["input", "button", "link", "card"].includes(component.type),
      group: component.documentation?.group,
      priority: component.documentation?.priority,
      purpose: component.description.purpose,
      action: component.description.action,
      validation: component.description.validation,
    },
  };
}
