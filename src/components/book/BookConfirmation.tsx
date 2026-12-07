import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

type Result = { format?: 'ebook' | 'paperback'; email?: string; emailed?: boolean; download?: string; error?: string };

export const BookConfirmation = ({ reference }: { reference: string }) => {
  const [result, setResult] = useState<Result | null>(null);

  useEffect(() => {
    let isCurrent = true;
    fetch(`/api/book/confirm?reference=${encodeURIComponent(reference)}`)
      .then((response) => response.json())
      .catch(() => ({ error: 'We could not check your payment. Refresh to try again.' }))
      .then((data: Result) => isCurrent && setResult(data));
    return () => {
      isCurrent = false;
    };
  }, [reference]);

  if (!result) return <p role="status" className="text-gray-400">Checking your payment…</p>;

  return (
    <div role="status" className="border-t border-white/10 pt-8">
      {result.error ? (
        <p className="text-[#EBC325]">{result.error}</p>
      ) : result.format === 'ebook' ? (
        <>
          <p className="mb-6 text-white">Payment confirmed. Your copy is ready.</p>
          <a href={result.download} className="btn-primary inline-block">Download e-book</a>
          <p className="mt-4 text-xs text-gray-400">
            {result.emailed ? `We also emailed the link to ${result.email}.` : 'Download it now and save this page’s address.'}
          </p>
        </>
      ) : (
        <p className="text-white">
          Payment confirmed. OGWA will contact you at {result.email} to arrange delivery and its fee.
        </p>
      )}
      <p className="mt-6 text-xs text-gray-500">Order reference: {reference}</p>
      <Link to="/publishing" className="mt-6 inline-block text-[10px] font-bold uppercase tracking-widest text-[#EBC325]">
        Back to the book
      </Link>
    </div>
  );
};
