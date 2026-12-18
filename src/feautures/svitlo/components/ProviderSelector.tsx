import type { Provider } from '@/shared/types/svitlo.types';

interface ProviderSelectorProps {
  value: Provider;
  onValueChange: (value: Provider) => void;
}

export function ProviderSelector({
  value,
  onValueChange,
}: ProviderSelectorProps) {
  return (
    <div className="providers" role="group" aria-label="Оператор мережі">
      <button
        type="button"
        aria-pressed={value === 'dtek'}
        onClick={() => onValueChange('dtek')}
      >
        ДТЕК
      </button>
      <button
        type="button"
        aria-pressed={value === 'tsek'}
        onClick={() => onValueChange('tsek')}
      >
        ЦЕК
      </button>
    </div>
  );
}
