type SkeletonProps = {
  // Use 'span' inside phrasing content (headings, paragraphs); it renders inline-block at the text's line height
  as?: 'div' | 'span';
  className?: string;
} & React.HTMLAttributes<HTMLElement>;

// Loading placeholder; size and shape come from `className` (e.g. `h-8 w-40`, `rounded-full`)
export default function Skeleton({ as: Element = 'div', className, children, ...args }: SkeletonProps) {
  const isInline = Element === 'span';
  const inlineClass = isInline ? ' inline-block' : '';
  // A non-breaking space gives the inline skeleton the height of a line of text
  const content = children ?? (isInline ? '\u00A0' : null);

  return (
    <Element aria-hidden="true" className={`skeleton${inlineClass}${className ? ' ' + className : ''}`} {...args}>
      {content}
    </Element>
  );
}
