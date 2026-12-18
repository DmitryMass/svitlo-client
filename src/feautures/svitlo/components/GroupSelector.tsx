import {
  ArrowLeft,
  ChevronDown,
  ChevronRight,
  LayoutGrid,
  Search,
  X,
} from 'lucide-react';
import { useRef, useState } from 'react';
import type { Group, Provider } from '@/shared/types/svitlo.types';
import { AddressSearch } from './AddressSearch';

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
  const [searching, setSearching] = useState(false);

  function select(group: Group) {
    onValueChange(group);
    dialog.current?.close();
  }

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
        onClose={() => setSearching(false)}
        aria-labelledby="picker-title"
        onClick={(event) => {
          if (event.target === event.currentTarget) dialog.current?.close();
        }}
      >
        <div className="picker-body">
          <div className="picker-heading">
            {searching && (
              <button
                className="icon-button"
                type="button"
                aria-label="До списку груп"
                onClick={() => setSearching(false)}
              >
                <ArrowLeft size={20} aria-hidden />
              </button>
            )}
            <h2 id="picker-title">
              {searching
                ? 'Пошук за адресою'
                : provider === 'dtek'
                  ? 'Група ДТЕК'
                  : 'Група ЦЕК'}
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
          {searching ? (
            <AddressSearch
              key={provider}
              provider={provider}
              groups={groups}
              onSelect={select}
            />
          ) : (
            <>
              <button
                className="address-link"
                type="button"
                onClick={() => setSearching(true)}
              >
                <Search size={19} aria-hidden />
                Знайти групу за адресою
                <ChevronRight size={18} aria-hidden />
              </button>
              <div className="group-grid">
                {groups.map((group) => (
                  <button
                    key={group}
                    type="button"
                    aria-pressed={value === group}
                    onClick={() => select(group)}
                  >
                    {group}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </dialog>
    </>
  );
}
