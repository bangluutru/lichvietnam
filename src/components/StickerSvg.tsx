import { STICKER_MAP } from "../data/stickers";

interface StickerSvgProps {
  id: string;
  size?: number;
  className?: string;
}

/**
 * Safely converts static SVG primitive strings from STICKERS into React SVG nodes
 * (avoids dangerouslySetInnerHTML completely).
 */
export function StickerSvg({ id, size = 24, className }: StickerSvgProps) {
  const meta = STICKER_MAP.get(id);
  if (!meta) return null;

  const elements: React.ReactNode[] = [];
  const tagRe = /<(path|circle|rect|ellipse)\s+([^/>]+?)\/?>/g;
  let match: RegExpExecArray | null;
  let idx = 0;

  while ((match = tagRe.exec(meta.body)) !== null) {
    const tag = match[1];
    const attrText = match[2] ?? "";
    const props: Record<string, string> = {};
    const attrRe = /([a-zA-Z-]+)="([^"]*)"/g;
    let am: RegExpExecArray | null;
    while ((am = attrRe.exec(attrText)) !== null) {
      const k = am[1]!;
      const v = am[2]!;
      const reactKey = k.replace(/-([a-z])/g, (_, ch: string) => ch.toUpperCase());
      props[reactKey] = v;
    }
    const key = `${id}-${idx++}`;
    if (tag === "path") elements.push(<path key={key} {...props} />);
    else if (tag === "circle") elements.push(<circle key={key} {...props} />);
    else if (tag === "rect") elements.push(<rect key={key} {...props} />);
    else if (tag === "ellipse") elements.push(<ellipse key={key} {...props} />);
  }

  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      className={className}
      aria-hidden="true"
    >
      {elements}
    </svg>
  );
}
