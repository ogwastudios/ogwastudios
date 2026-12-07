import { ArrowRight } from 'lucide-react';
import { PageTransition } from '../components/PageTransition';
import sunsGloryPoster from '../assets/images/sgs.jpg';
import rainbowPoster from '../assets/images/rfc.jpg';
import zoePoster from '../assets/images/ZOE.JPG';

const WATCH_URL: string | undefined =
  import.meta.env.VITE_WATCH_URL || (import.meta.env.DEV ? 'http://localhost:3200' : undefined);

const films = [
  {
    title: "The Sun's Glory",
    meta: 'Social Impact Film · 2025',
    desc: 'A film exploring identity, visibility, and the lived realities of people with albinism.',
    poster: sunsGloryPoster,
  },
  {
    title: 'A Rainbow for Christmas',
    meta: 'Narrative Short · 2026',
    desc: 'A story of identity, courage, family, and acceptance set against the backdrop of Christmas Eve.',
    poster: rainbowPoster,
  },
  {
    title: 'ZOE',
    meta: 'Social Impact Film · 2026',
    desc: 'A film exploring the realities of living with sickle cell and the power of community.',
    poster: zoePoster,
  },
];

export const Stream = () => (
  <PageTransition>
    <section className="py-28 bg-[#050505] min-h-screen">
      <div className="container mx-auto px-6 max-w-6xl text-left">
        <header className="mb-20 flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <h1 className="text-4xl md:text-6xl font-light uppercase tracking-tighter leading-none">
            OGWA <span className="text-[#EBC325]">Stream.</span>
          </h1>
          {WATCH_URL ? (
            <a href={WATCH_URL} className="btn-primary inline-flex items-center gap-3 self-start">
              Start watching <ArrowRight className="w-4 h-4" />
            </a>
          ) : (
            <p className="text-xs font-bold uppercase tracking-[0.3em] text-[#EBC325]">Opening soon</p>
          )}
        </header>

        <ul>
          {films.map((film) => (
            <li key={film.title} className="grid gap-8 border-t border-white/10 py-12 md:grid-cols-12 md:items-center">
              <img
                src={film.poster}
                alt={`${film.title} poster`}
                loading="lazy"
                className="w-full aspect-video object-cover rounded-xl md:col-span-7"
              />
              <div className="md:col-span-4 md:col-start-9">
                <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#EBC325] mb-3">{film.meta}</p>
                <h2 className="text-2xl md:text-3xl font-light uppercase mb-4">{film.title}</h2>
                <p className="text-sm text-gray-400 leading-relaxed">{film.desc}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  </PageTransition>
);
