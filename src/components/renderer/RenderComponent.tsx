import type { CSSProperties } from "react";
import type { ScreenComponent } from "@/types/screen";

interface RenderComponentProps {
  component: ScreenComponent;
}

function toCssProperties(component: ScreenComponent): CSSProperties {
  const style: CSSProperties = { ...component.style };

  if (component.style.borderWidth && !style.borderStyle) {
    style.borderStyle = "solid";
  }

  return style;
}

export function RenderComponent({ component }: RenderComponentProps) {
  const style = toCssProperties(component);

  switch (component.type) {
    case "text":
      return (
        <p
          style={{
            ...style,
            display:
              component.style.width && component.style.height
                ? "grid"
                : undefined,
            placeItems:
              component.style.width && component.style.height
                ? "center"
                : undefined,
          }}
        >
          {component.label}
        </p>
      );

    case "input":
      return (
        <label className="block text-sm font-medium text-slate-700">
          <span>{component.label}</span>
          <input
            type={component.inputType ?? "text"}
            placeholder={component.placeholder}
            style={style}
            className="mt-2 block outline-none transition focus:ring-3 focus:ring-blue-100"
          />
        </label>
      );

    case "button":
      return (
        <button type="button" style={style}>
          {component.label}
        </button>
      );

    case "link":
      return (
        <p
          style={{
            margin: component.style.margin,
            textAlign: component.style.textAlign,
          }}
        >
          {component.prefix && (
            <span className="mr-1.5 text-xs text-slate-500">
              {component.prefix}
            </span>
          )}
          <button type="button" style={style}>
            {component.label}
          </button>
        </p>
      );

    case "image":
      return component.imageUrl ? (
        // Generated screen documents may contain regular remote or data URLs.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={component.imageUrl}
          alt={component.alt ?? component.name}
          style={style}
        />
      ) : (
        <div
          style={style}
          className="grid min-h-32 place-items-center bg-slate-100 text-sm text-slate-400"
        >
          이미지
        </div>
      );

    case "card":
      return (
        <div style={style}>
          <p className="text-sm font-semibold">{component.label}</p>
        </div>
      );
  }
}
