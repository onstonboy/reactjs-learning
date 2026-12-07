import type { ReactNode } from 'react';

interface DataListProps<T> {
  items: T[];
  getKey: (item: T) => string;
  renderItem: (item: T) => ReactNode;
  emptyMessage?: string;
}

export function DataList<T>({
  items,
  getKey,
  renderItem,
  emptyMessage = 'No items found.',
}: DataListProps<T>) {
  if (items.length === 0) {
    return <div className="state-panel">{emptyMessage}</div>;
  }

  return (
    <ul className="list">
      {items.map((item) => (
        <li key={getKey(item)}>{renderItem(item)}</li>
      ))}
    </ul>
  );
}
