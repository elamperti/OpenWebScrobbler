type ContainerProps = React.HTMLAttributes<HTMLDivElement>;

export function Container({ className, children, ...props }: ContainerProps) {
  return (
    <div className={`p-4 rounded-lg bg-surface-1${className ? ` ${className}` : ''}`} {...props}>
      {children}
    </div>
  );
}

export default Container;
