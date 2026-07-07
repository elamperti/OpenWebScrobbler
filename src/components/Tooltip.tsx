import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

export type TooltipProps = ({ i18nKey: string; msg?: never } | { msg: string; i18nKey?: never }) & {
  className?: string;
  children: React.ReactNode;
  placement?: 'top' | 'bottom' | 'left' | 'right';
} & React.HTMLAttributes<HTMLDivElement>;

export default function Tooltip({
  i18nKey = '',
  msg = '',
  children,
  className,
  placement = 'top',
  ...args
}: TooltipProps) {
  const { t } = useTranslation();
  const message = useMemo(() => {
    return i18nKey ? t(i18nKey) : msg;
  }, [i18nKey, msg, t]);

  return (
    <div
      className={`tooltip z-1000 tooltip-${placement}${className ? ' ' + className : ''}`}
      data-tip={message}
      {...args}
    >
      {children}
    </div>
  );
}
