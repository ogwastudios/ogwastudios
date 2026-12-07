import { useState } from 'react';
import { api, naira, when, type OrderRow } from './api';

const STATES = [
  ['to-send', 'To send'],
  ['sent', 'Sent'],
  ['delivered', 'Delivered'],
] as const;

function Action({ order, onSaved }: { order: OrderRow; onSaved: () => Promise<void> }) {
  const [note, setNote] = useState('');

  if (order.format === 'ebook') {
    const copy = async () => {
      try {
        await navigator.clipboard.writeText(order.download!);
        setNote('Copied. Works for 7 days.');
      } catch {
        setNote('Could not copy on this device.');
      }
    };
    return (
      <div>
        <button type="button" onClick={copy} className="text-sm text-white underline underline-offset-4 hover:text-[#EBC325]">
          Copy download link
        </button>
        {note && <p role="status" className="mt-1 text-xs text-gray-500">{note}</p>}
      </div>
    );
  }

  const save = async (delivery: string) => {
    setNote('Saving…');
    try {
      await api('orders', { method: 'POST', body: { reference: order.reference, delivery } });
      await onSaved();
      setNote('');
    } catch (error) {
      setNote(error instanceof Error && error.message ? error.message : 'Could not save.');
    }
  };

  return (
    <div>
      <select
        aria-label={`Delivery status for ${order.name}`}
        value={order.delivery}
        onChange={(event) => save(event.target.value)}
        className={`border bg-black px-3 py-2 text-sm ${order.delivery === 'to-send' ? 'border-[#EBC325] text-[#EBC325]' : 'border-white/20 text-gray-300'}`}
      >
        {STATES.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
      </select>
      {note && <p role="status" className="mt-1 text-xs text-gray-500">{note}</p>}
    </div>
  );
}

export function Orders({ orders, onSaved }: { orders: OrderRow[]; onSaved: () => Promise<void> }) {
  if (orders.length === 0) return <p className="py-8 text-gray-500">No orders yet.</p>;

  // Books still waiting to be posted come first.
  const sorted = [...orders].sort(
    (a, b) => Number(b.delivery === 'to-send') - Number(a.delivery === 'to-send') || b.paidAt.localeCompare(a.paidAt),
  );

  return (
    <ul>
      {sorted.map((order) => (
        <li key={order.reference} className="grid gap-3 border-t border-white/10 py-5 sm:grid-cols-[1fr_auto] sm:gap-8">
          <div className="min-w-0">
            <p className="break-words text-white">{order.format === 'paperback' ? order.name : order.email}</p>
            <p className="mt-1 text-sm text-gray-500">
              {order.format === 'paperback' ? 'Paperback' : 'E-book'} · {naira(order.received)} · {when(order.paidAt)}
            </p>
            {order.format === 'paperback' && (
              <p className="mt-2 break-words text-sm text-gray-300">
                {order.address}, {order.city}, {order.state}, {order.country}
                <br />
                <a href={`tel:${order.phone}`} className="underline underline-offset-4">{order.phone}</a> · {order.email}
              </p>
            )}
          </div>
          <Action order={order} onSaved={onSaved} />
        </li>
      ))}
    </ul>
  );
}
