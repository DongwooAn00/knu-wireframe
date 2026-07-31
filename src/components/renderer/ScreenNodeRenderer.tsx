import type { CSSProperties } from "react";
import type {
  ScreenComponent,
  ScreenNode,
  ScreenNodeType,
} from "@/types/screen";
import { RenderComponent } from "./RenderComponent";
import { componentRegistry } from "./nodes/component-registry";

interface ScreenNodeRendererProps {
  node: ScreenNode;
  selectedComponentId: string;
  onSelectComponent: (componentId: string) => void;
  showComponentNumbers: boolean;
  componentNumbers?: Record<string, number>;
}

const layoutNodeTypes: ScreenNodeType[] = [
  "page",
  "section",
  "group",
  "stack",
  "grid",
  "two-column",
];

export function ScreenNodeRenderer({
  node,
  selectedComponentId,
  onSelectComponent,
  showComponentNumbers,
  componentNumbers,
}: ScreenNodeRendererProps) {
  const children = node.children?.map((child) => (
    <ScreenNodeRenderer
      key={child.id}
      node={child}
      selectedComponentId={selectedComponentId}
      onSelectComponent={onSelectComponent}
      showComponentNumbers={showComponentNumbers}
      componentNumbers={componentNumbers}
    />
  ));

  if (layoutNodeTypes.includes(node.type)) {
    if (node.type === "group") return <>{children}</>;

    const layoutStyle: CSSProperties = {
      ...node.style,
      display: node.type === "grid" || node.type === "two-column" ? "grid" : "flex",
      flexDirection:
        node.type === "grid" || node.type === "two-column"
          ? undefined
          : "column",
      gridTemplateColumns:
        node.type === "two-column"
          ? typeof node.props.ratio === "string"
            ? node.props.ratio
            : "repeat(2, minmax(0, 1fr))"
          : node.type === "grid"
            ? `repeat(${Number(node.props.columns) || 2}, minmax(0, 1fr))`
            : undefined,
      gap:
        typeof node.props.gap === "string"
          ? node.props.gap
          : node.style.margin,
    };

    return (
      <div style={layoutStyle} data-screen-node={node.id}>
        {children}
      </div>
    );
  }

  const RegisteredComponent = componentRegistry[node.type];

  if (RegisteredComponent) {
    return (
      <div
        role="button"
        tabIndex={0}
        aria-label={`${node.name} 선택`}
        onClick={(event) => {
          event.stopPropagation();
          onSelectComponent(node.id);
        }}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            event.stopPropagation();
            onSelectComponent(node.id);
          }
        }}
        className={`relative rounded-xl transition ${
          node.id === selectedComponentId
            ? "ring-2 ring-blue-500 ring-offset-2"
            : "hover:ring-2 hover:ring-blue-200 hover:ring-offset-2"
        }`}
      >
        {showComponentNumbers && componentNumbers?.[node.id] && (
          <span className="absolute -top-2.5 -left-2.5 z-10 grid size-5 place-items-center rounded-full border-2 border-white bg-blue-600 text-[9px] font-bold text-white shadow-sm">
            {componentNumbers[node.id]}
          </span>
        )}
        <RegisteredComponent node={node}>{children}</RegisteredComponent>
      </div>
    );
  }

  const component = nodeToComponent(node);

  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={`${node.name} 선택`}
      onClick={() => onSelectComponent(node.id)}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onSelectComponent(node.id);
        }
      }}
      className={`relative rounded-lg transition ${
        node.id === selectedComponentId
          ? "ring-2 ring-blue-500 ring-offset-2"
          : "hover:ring-2 hover:ring-blue-200 hover:ring-offset-2"
      }`}
    >
      {showComponentNumbers && componentNumbers?.[node.id] && (
        <span className="absolute -top-2.5 -left-2.5 z-10 grid size-5 place-items-center rounded-full border-2 border-white bg-blue-600 text-[9px] font-bold text-white shadow-sm">
          {componentNumbers[node.id]}
        </span>
      )}
      <RenderComponent component={component} />
    </div>
  );
}

function nodeToComponent(node: ScreenNode): ScreenComponent {
  return {
    id: node.id,
    type: node.type as ScreenComponent["type"],
    name: node.name,
    label: stringProp(node, "label"),
    placeholder: optionalStringProp(node, "placeholder"),
    inputType: node.props.inputType as ScreenComponent["inputType"],
    prefix: optionalStringProp(node, "prefix"),
    imageUrl: optionalStringProp(node, "imageUrl"),
    alt: optionalStringProp(node, "alt"),
    style: node.style,
    description: {
      purpose: node.spec.purpose,
      action: node.spec.action,
      validation: node.spec.validation,
    },
    documentation: {
      include: node.spec.include,
      group: node.spec.group,
      priority: node.spec.priority,
    },
  };
}

function stringProp(node: ScreenNode, key: string) {
  return typeof node.props[key] === "string" ? node.props[key] : "";
}

function optionalStringProp(node: ScreenNode, key: string) {
  return typeof node.props[key] === "string" ? node.props[key] : undefined;
}
