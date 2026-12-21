interface HydraView {
  'hydra:next'?: string;
  next?: string;
}

export interface HydraCollection<T> {
  'hydra:member'?: T[];
  member?: T[];
  'hydra:view'?: HydraView;
  view?: HydraView;
}

export function unwrap<T>(data: HydraCollection<T>): T[] {
  return data['hydra:member'] ?? data.member ?? [];
}

export function nextPageUrl<T>(data: HydraCollection<T>): string | null {
  const view = data['hydra:view'] ?? data.view;
  return view?.['hydra:next'] ?? view?.next ?? null;
}
