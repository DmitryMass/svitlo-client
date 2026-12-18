import * as z from 'zod/mini';
import { isGroup, type DsoId } from '@/shared/types/svitlo.types';
import { axiosInstance } from './axios-instance';

export type AddressRequest =
  | { kind: 'streets'; query: string }
  | { kind: 'houses'; streetId: number; query: string }
  | { kind: 'group'; streetId: number; houseId: number };

const suggestions = z.array(
  z.object({
    id: z.int().check(z.positive()),
    value: z.string().check(z.minLength(1)),
  }),
);
export type Suggestion = z.infer<typeof suggestions>[number];

// TanStack cancels this signal as soon as the input changes or the picker unmounts.
function debounce(signal: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    if (signal.aborted) return reject(signal.reason);
    const cancel = () => {
      clearTimeout(timer);
      reject(signal.reason);
    };
    const timer = setTimeout(() => {
      signal.removeEventListener('abort', cancel);
      resolve();
    }, 300);
    signal.addEventListener('abort', cancel, { once: true });
  });
}

export async function searchAddress(
  dsoId: DsoId,
  request: AddressRequest,
  signal: AbortSignal,
) {
  if (request.kind !== 'group' && request.query) await debounce(signal);
  const { data } = await axiosInstance.post<unknown>(
    `addresses/${dsoId}`,
    request,
    { signal },
  );
  if (request.kind !== 'group') return suggestions.parse(data);
  if (
    data &&
    typeof data === 'object' &&
    'group' in data &&
    (data.group === null || isGroup(data.group))
  )
    return data.group;
  throw new Error('Invalid group response');
}
