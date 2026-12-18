import { useQuery } from '@tanstack/react-query';
import {
  ChevronRight,
  LoaderCircle,
  MapPin,
  Pencil,
  Search,
} from 'lucide-react';
import { useState } from 'react';
import {
  searchAddress,
  type AddressRequest,
  type Suggestion,
} from '@/shared/api/addresses';
import { errorMessage } from '@/shared/api/axios-instance';
import {
  operators,
  type Group,
  type Provider,
} from '@/shared/types/svitlo.types';
import { useCooldown } from '../hooks/useOutages';

interface Props {
  provider: Provider;
  groups: Group[];
  onSelect: (group: Group) => void;
}

export function AddressSearch({ provider, groups, onSelect }: Props) {
  const [text, setText] = useState('');
  const [street, setStreet] = useState<Suggestion | null>(null);
  const [number, setNumber] = useState('');
  const [house, setHouse] = useState<Suggestion | null>(null);
  const dsoId = operators[provider];
  // Accept a pasted street and house number, keeping the explicit selection of both.
  const combined = text.trim().match(/^(.{2,}?)[,\s]+(\d+[\p{L}\d/-]*)$/u);
  const query = (combined?.[1] ?? text).trim();
  const request: AddressRequest = street
    ? house
      ? { kind: 'group', streetId: street.id, houseId: house.id }
      : { kind: 'houses', streetId: street.id, query: number.trim() }
    : { kind: 'streets', query };
  const enabled = request.kind !== 'streets' || query.length >= 2;
  const { data, error, isFetching, isPaused, refetch } = useQuery({
    queryKey: ['address', dsoId, request],
    queryFn: ({ signal }) => searchAddress(dsoId, request, signal),
    enabled,
    retry: false,
    gcTime: 0,
    refetchInterval: false,
    refetchOnWindowFocus: false,
  });
  const retryIn = useCooldown(error);

  function choose(option: Suggestion) {
    if (street) setHouse(option);
    else {
      setStreet(option);
      setNumber(combined?.[2] ?? '');
    }
  }

  return (
    <div className="address-search">
      <p className="address-city">
        <MapPin size={16} aria-hidden /> Дніпро ·{' '}
        {provider === 'dtek' ? 'ДТЕК' : 'ЦЕК'}
      </p>
      {street && (
        <button
          className="address-choice"
          type="button"
          onClick={() => {
            setStreet(null);
            setHouse(null);
          }}
        >
          {street.value}
          <Pencil size={16} aria-hidden />
          <span className="sr-only">Змінити вулицю</span>
        </button>
      )}
      {house ? (
        <button
          type="button"
          className="address-choice"
          onClick={() => setHouse(null)}
        >
          Будинок {house.value}
          <Pencil size={16} aria-hidden />
          <span className="sr-only">Змінити будинок</span>
        </button>
      ) : (
        <label className="address-input">
          <Search size={18} aria-hidden />
          <input
            key={street?.id ?? 'street'}
            autoFocus
            type="search"
            autoComplete="off"
            spellCheck={false}
            aria-label={street ? 'Номер будинку' : 'Вулиця'}
            placeholder={street ? 'Номер будинку' : 'Введіть назву вулиці'}
            maxLength={100}
            value={street ? number : text}
            onChange={(e) =>
              street ? setNumber(e.target.value) : setText(e.target.value)
            }
          />
        </label>
      )}
      <div className="address-results" aria-live="polite">
        {!enabled ? (
          <p>
            Введіть щонайменше 2 літери. Для пошуку запит передається YASNO.
            Зберігаємо лише вибір групи й оператора.
          </p>
        ) : isPaused ? (
          <p>Для пошуку потрібне підключення до інтернету.</p>
        ) : isFetching ? (
          <p>
            <LoaderCircle className="rotating" size={18} aria-hidden />{' '}
            {house ? 'Визначаємо групу…' : 'Шукаємо…'}
          </p>
        ) : error ? (
          <>
            <p>{errorMessage(error)}</p>
            <button
              type="button"
              className="address-choice"
              disabled={!!retryIn}
              onClick={() => void refetch()}
            >
              {retryIn ? `Повторити через ${retryIn} с` : 'Спробувати ще раз'}
            </button>
          </>
        ) : Array.isArray(data) ? (
          data.length ? (
            <ul className={street ? 'house-list' : 'street-list'}>
              {data.map((item) => (
                <li key={item.id}>
                  <button type="button" onClick={() => choose(item)}>
                    {item.value}
                    {!street && <ChevronRight size={16} aria-hidden />}
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p>
              {street
                ? 'Будинок не знайдено. Перевірте номер або оберіть інший варіант назви вулиці.'
                : 'Вулицю не знайдено. Перевірте назву та оператора.'}
            </p>
          )
        ) : data && groups.includes(data) ? (
          <button
            className="address-apply"
            type="button"
            onClick={() => onSelect(data)}
          >
            Відкрити графік · Група {data}
            <ChevronRight size={18} aria-hidden />
          </button>
        ) : (
          <p>
            Для цієї адреси немає доступної групи. Перевірте оператора або
            оберіть групу вручну.
          </p>
        )}
      </div>
    </div>
  );
}
