import { useState, type FormEvent } from 'react';
import { ArrowRight } from 'lucide-react';
import { PRICE_KOBO, SALE_PERCENT, priceKobo, totalKobo } from '../../../server/book/order';
import { useChristmasSale } from '../useChristmasSale';

type Format = 'ebook' | 'paperback';

const FORMATS: { id: Format; label: string; note: string }[] = [
  { id: 'ebook', label: 'E-book', note: 'PDF download after payment' },
  { id: 'paperback', label: 'Paperback', note: 'Delivery fee paid separately' },
];

const naira = (kobo: number) => `₦${(kobo / 100).toLocaleString('en-NG', { maximumFractionDigits: 2 })}`;

const DELIVERY = [
  { name: 'name', label: 'Full name', autoComplete: 'name' },
  { name: 'phone', label: 'Phone number', autoComplete: 'tel' },
  { name: 'address', label: 'Street address', autoComplete: 'street-address' },
  { name: 'city', label: 'City', autoComplete: 'address-level2' },
  { name: 'state', label: 'State', autoComplete: 'address-level1' },
  { name: 'country', label: 'Country', autoComplete: 'country-name' },
];

const INPUT = 'w-full border-b border-white/25 bg-transparent py-3 text-white outline-none focus:border-[#EBC325]';
const LABEL = 'text-[10px] font-bold uppercase tracking-[0.2em] text-gray-400';

export const BookOrderForm = () => {
  const [format, setFormat] = useState<Format>('ebook');
  const [error, setError] = useState('');
  const [isSending, setIsSending] = useState(false);
  const isSale = useChristmasSale();
  const price = (id: Format) => naira(priceKobo(id));

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setIsSending(true);
    try {
      const response = await fetch('/api/book/checkout', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ ...Object.fromEntries(new FormData(event.currentTarget)), format }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error);
      window.location.assign(result.paymentUrl);
    } catch (reason) {
      setError(reason instanceof Error && reason.message ? reason.message : 'Something went wrong. Please try again.');
      setIsSending(false);
    }
  }

  return (
    <form onSubmit={submit}>
      {isSale && (
        <p className="mb-6 border-l-2 border-[#EBC325] pl-4 text-sm leading-relaxed text-gray-300">
          <span className="block font-bold uppercase tracking-widest text-[#EBC325]">Christmas gift: {SALE_PERCENT}% off</span>
          Normal prices return on 26 December.
        </p>
      )}
      <fieldset className="mb-8 border-t border-white/10">
        <legend className="sr-only">Choose a format</legend>
        {FORMATS.map((option) => (
          <label key={option.id} className={`flex cursor-pointer items-center justify-between gap-4 border-b py-5 ${format === option.id ? 'border-[#EBC325]' : 'border-white/10'}`}>
            <span className="flex items-center gap-4">
              <input type="radio" name="format-choice" checked={format === option.id} onChange={() => setFormat(option.id)} className="accent-[#EBC325]" />
              <span>
                <span className="block text-lg uppercase text-white">{option.label}</span>
                <span className="block text-xs text-gray-500">{option.note}</span>
              </span>
            </span>
            <span className="text-right">
              {isSale && <s className="block text-xs text-gray-500">{naira(PRICE_KOBO[option.id])}</s>}
              <span className="text-lg text-[#EBC325]">{price(option.id)}</span>
            </span>
          </label>
        ))}
      </fieldset>

      <div className="grid gap-6">
        <label>
          <span className={LABEL}>Email</span>
          <input name="email" type="email" required autoComplete="email" className={INPUT} />
        </label>
        {format === 'paperback' &&
          DELIVERY.map((field) => (
            <label key={field.name}>
              <span className={LABEL}>{field.label}</span>
              <input name={field.name} required maxLength={200} autoComplete={field.autoComplete} className={INPUT} />
            </label>
          ))}
      </div>

      {format === 'paperback' && (
        <p className="mt-6 text-xs leading-relaxed text-gray-400">
          {price('paperback')} covers the book only. Delivery depends on where you are, so OGWA will contact you to arrange and collect it.
        </p>
      )}
      <p role="alert" className="mt-4 min-h-5 text-sm text-[#EBC325]">{error}</p>
      <button type="submit" disabled={isSending} className="btn-primary flex w-full items-center justify-center gap-3 disabled:opacity-60">
        {isSending ? 'Opening Paystack' : `Pay ${naira(totalKobo(format))}`} <ArrowRight className="w-4 h-4" />
      </button>
      <p className="mt-3 text-center text-xs text-gray-500">Includes Paystack’s {naira(totalKobo(format) - priceKobo(format))} transaction charge.</p>
    </form>
  );
};
