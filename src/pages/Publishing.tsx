import { ExternalLink } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { PageTransition } from '../components/PageTransition';
import { BookOrderForm } from '../components/book/BookOrderForm';
import { BookConfirmation } from '../components/book/BookConfirmation';
import cover from '../assets/images/blue-biro-cover.webp';

const LAUNCH_ARTICLE = 'https://thenollywoodreporter.com/news/ogwa-studios-turns-one-launches-publishing-arm-blue-biro/';

export const Publishing = () => {
  const reference = useSearchParams()[0].get('reference');

  return (
    <PageTransition>
      <section className="py-16 md:py-28 bg-[#050505] min-h-screen">
        <div className="container mx-auto px-6 max-w-6xl text-left">
          <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#EBC325] mb-10">OGWA Publishing</p>
          <div className="grid gap-12 md:grid-cols-12">
            <div className="md:col-span-5">
              <img src={cover} alt="Blue Biro: Verse and Vision, by Prosper Light" width={800} height={1135} className="w-full max-w-sm shadow-[0_30px_80px_rgba(40,20,90,0.45)]" />
              <a href={LAUNCH_ARTICLE} target="_blank" rel="noopener noreferrer" className="mt-8 inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-[#EBC325] hover:text-white">
                Read the launch story <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
            <div className="md:col-span-6 md:col-start-7">
              <h1 className="text-5xl md:text-7xl font-light uppercase tracking-tighter leading-none mb-4">Blue Biro</h1>
              <p className="text-gray-400 font-light leading-relaxed mb-10">
                Verse and vision. Prosper Light&apos;s second poetry collection.
              </p>
              {reference ? <BookConfirmation reference={reference} /> : <BookOrderForm />}
            </div>
          </div>
        </div>
      </section>
    </PageTransition>
  );
};
