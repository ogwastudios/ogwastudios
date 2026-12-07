import { ArrowRight, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageTransition } from '../components/PageTransition';

const LAUNCH_ARTICLE = 'https://thenollywoodreporter.com/news/ogwa-studios-turns-one-launches-publishing-arm-blue-biro/';

export const Publishing = () => (
  <PageTransition>
    <section className="py-28 bg-[#050505] min-h-[70vh]">
      <div className="container mx-auto px-6 max-w-6xl text-left">
        <h1 className="text-4xl md:text-6xl font-light uppercase tracking-tighter leading-none mb-16">
          OGWA <span className="text-[#EBC325]">Publishing.</span>
        </h1>
        <div className="grid gap-10 border-t border-white/10 pt-12 md:grid-cols-12">
          <h2 className="text-5xl md:text-7xl font-light uppercase tracking-tighter leading-none md:col-span-5">
            Blue Biro
          </h2>
          <div className="md:col-span-6 md:col-start-7">
            <p className="text-base md:text-lg text-gray-400 font-light leading-relaxed mb-10">
              Prosper Light's second poetry collection, and the book that launched OGWA Publishing.
            </p>
            <div className="flex flex-col items-start gap-6">
              <Link to="/contact" className="btn-primary inline-flex items-center gap-3">
                Ask about the book <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href={LAUNCH_ARTICLE}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-[#EBC325] hover:text-white"
              >
                Read the launch story <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  </PageTransition>
);
