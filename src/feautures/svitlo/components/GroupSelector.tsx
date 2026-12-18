import { ChevronDown, LayoutGrid, X } from 'lucide-react';
import { useRef } from 'react';
import type { Group, Provider } from '@/shared/types/svitlo.types';

interface GroupSelectorProps {
  value: Group;
  onValueChange: (value: Group) => void;
  groups: Group[];
  provider: Provider;
  missing: boolean;
}

export function GroupSelector({
  value,
  onValueChange,
  groups,
  provider,
  missing,
}: GroupSelectorProps) {
  const dialog = useRef<HTMLDialogElement>(null);

  function open() {
    dialog.current?.showModal();
    dialog.current
      ?.querySelector<HTMLButtonElement>('[aria-pressed="true"]')
      ?.focus();
  }

  return (
    <>
      <button
        type="button"
        className="group-trigger"
        aria-haspopup="dialog"
        onClick={open}
        disabled={!groups.length}
      >
        <LayoutGrid size={18} aria-hidden />
        <span>{missing ? 'Обрати групу' : `Група ${value}`}</span>
        <ChevronDown size={17} aria-hidden />
      </button>
      <dialog
        ref={dialog}
        className="group-picker"
        aria-labelledby="picker-title"
        onClick={(event) => {
          if (event.target === event.currentTarget) dialog.current?.close();
        }}
      >
        <div className="picker-body">
          <div className="picker-heading">
            <h2 id="picker-title">
              Група {provider === 'dtek' ? 'ДТЕК' : 'ЦЕК'}
            </h2>
            <button
              type="button"
              className="icon-button"
              aria-label="Закрити"
              onClick={() => dialog.current?.close()}
            >
              <X aria-hidden size={20} />
            </button>
          </div>
          <div className="group-grid">
            {groups.map((group) => (
              <button
                key={group}
                type="button"
                aria-pressed={value === group}
                onClick={() => {
                  onValueChange(group);
                  dialog.current?.close();
                }}
              >
                {group}
              </button>
            ))}
          </div>
        </div>
      </dialog>
    </>
  );
}
