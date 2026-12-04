'use client';

import type { TabId } from '@/types';
import { Coffee, Bean, SlidersHorizontal, Wrench } from 'lucide-react';

interface BottomNavProps {
  activeTab: TabId;
  onSelectTab: (tab: TabId) => void;
}

const NAV_ITEMS: { id: TabId; label: string; icon: typeof Coffee }[] = [
  { id: 'preparar', label: 'Preparar', icon: Coffee },
  { id: 'graos', label: 'Meus Grãos', icon: Bean },
  { id: 'ajustar', label: 'Ajustar', icon: SlidersHorizontal },
  { id: 'setup', label: 'Setup', icon: Wrench },
];

export default function BottomNav({ activeTab, onSelectTab }: BottomNavProps) {
  return (
    <nav
      aria-label="Navegação principal"
      className="fixed bottom-0 inset-x-0 z-30 bg-surface/95 backdrop-blur border-t border-line pb-safe"
    >
      <div className="mx-auto max-w-md grid grid-cols-4 h-16">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectTab(id)}
              aria-current={isActive ? 'page' : undefined}
              className={`relative flex flex-col items-center justify-center gap-1 text-xs font-medium transition-colors ${
                isActive ? 'text-crema' : 'text-roast-subtle hover:text-roast'
              }`}
            >
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-0.5 rounded-full bg-crema"
                />
              )}
              <Icon className="w-5 h-5" strokeWidth={isActive ? 2.25 : 1.75} />
              <span>{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
