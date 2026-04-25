import { createContext, useContext } from 'react';

import type { ButtonHTMLAttributes, ReactNode } from 'react';

type TabsContextValue = { activeTab: string; onTabChange: (id: string) => void };
const TabsContext = createContext<TabsContextValue | null>(null);

type TabsProps = {
  activeTab: string;
  onTabChange: (id: string) => void;
  className?: string;
  children: ReactNode;
};

export function Tabs({ activeTab, onTabChange, className, children }: TabsProps) {
  return (
    <TabsContext.Provider value={{ activeTab, onTabChange }}>
      <div role="tablist" className={`tabs tabs-box${className ? ` ${className}` : ''}`}>
        {children}
      </div>
    </TabsContext.Provider>
  );
}

type TabItemProps = ButtonHTMLAttributes<HTMLButtonElement> & { id: string };

export function TabItem({ id, disabled, className, children, ...rest }: TabItemProps) {
  const ctx = useContext(TabsContext);
  if (!ctx) throw new Error('TabItem must be used within <Tabs>');

  const isActive = ctx.activeTab === id;

  return (
    <button
      type="button"
      role="tab"
      className={`tab${isActive ? ' tab-active' : ''}${disabled ? ' tab-disabled' : ''}${className ? ` ${className}` : ''}`}
      disabled={disabled}
      onClick={disabled ? undefined : () => ctx.onTabChange(id)}
      {...rest}
    >
      {children}
    </button>
  );
}
