import { Link } from 'react-router-dom';
import { PageTransition } from '../components/PageTransition';
import { FILMS } from '../components/studios-films';
import opening from '../assets/images/studios/still-opening.webp';
import embrace from '../assets/images/studios/still-embrace.webp';
import reflection from '../assets/images/studios/still-reflection.webp';
import onSet from '../assets/images/studios/on-set.webp';

const WAYS = [
  { title: 'Commissioned productions', detail: 'Film, documentaries, branded content, podcasts and corporate productions.' },
  { title: 'Creative & media partnerships', detail: 'Collaborative storytelling, media partnerships and content initiatives.' },
  { title: 'Institutional & development projects', detail: 'Communication campaigns, social impact storytelling and advocacy productions.' },
  { title: 'Original film & creative collaborations', detail: 'Film projects, creative concepts and original stories developed together.' },
];

const PAGE = 'mx-auto max-w-6xl px-6';
const GAP = 'mt-32 md:mt-52';

const PortfolioLink = () => (
  <a href="/ogwa-portfolio.pdf" download className="inline-block border-b border-[#EBC325] pb-2 text-xs font-bold uppercase tracking-[0.2em] text-[#EBC325] hover:border-white hover:text-white">
    Download portfolio (PDF)
  </a>
);

export const Studios = () => (
  <PageTransition>
    <div className="bg-[#050505] pb-32">
      <header className={`${PAGE} pt-24 pb-16 md:pt-36 md:pb-24`}>
        <p className="mb-8 text-xs font-bold uppercase tracking-[0.3em] text-[#EBC325]">OGWA Studios</p>
        <h1 className="text-5xl md:text-8xl font-light uppercase leading-[0.95] tracking-tighter text-white">
          Boldly human<br />stories.
        </h1>
        <p className="mt-10 max-w-xl text-lg md:ml-auto font-light leading-relaxed text-gray-300">
          A purpose-driven production company creating authentic African stories that are emotionally charged and socially impactful.
        </p>
        <div className="mt-8 max-w-xl md:ml-auto">
          <PortfolioLink />
        </div>
      </header>

      <img src={opening} alt="A young woman looks across a table in a scene from an OGWA film" width={1152} height={334} className="h-72 w-full object-cover md:h-auto" />

      <section aria-labelledby="filmography" className={`${PAGE} ${GAP}`}>
        <h2 id="filmography" className="mb-16 text-3xl md:text-5xl font-light uppercase tracking-tighter text-white">Filmography</h2>
        <ul className="grid grid-cols-2 gap-x-5 gap-y-12 md:grid-cols-3 md:gap-x-12 md:gap-y-20">
          {FILMS.map((film) => (
            <li key={film.title} className="md:[&:nth-child(3n+2)]:translate-y-12">
              <img src={film.poster} alt={`${film.title} poster`} width={385} height={456} loading="lazy" className="w-full" />
              <h3 className="mt-4 text-sm md:text-base uppercase tracking-wide text-white">{film.title}</h3>
              {film.about && <p className="mt-2 hidden text-sm font-light leading-relaxed text-gray-500 md:block">{film.about}</p>}
            </li>
          ))}
        </ul>
      </section>

      <div className={`${PAGE} ${GAP} grid gap-6 md:grid-cols-12`}>
        <img src={embrace} alt="A man hugs a child under an umbrella" width={720} height={450} loading="lazy" className="w-full md:col-span-12" />
        <img src={reflection} alt="A woman seen through a viewfinder grid" width={920} height={693} loading="lazy" className="w-full md:col-span-5 md:mt-16" />
        <img src={onSet} alt="The OGWA crew marking a take on set" width={966} height={625} loading="lazy" className="w-full md:col-span-6 md:col-start-7 md:self-end" />
      </div>

      <section aria-labelledby="ways" className={`${PAGE} ${GAP}`}>
        <h2 id="ways" className="mb-10 text-3xl md:text-5xl font-light uppercase tracking-tighter text-white">Work with us</h2>
        <ul>
          {WAYS.map((way) => (
            <li key={way.title} className="grid gap-2 border-t border-white/10 py-8 md:grid-cols-2 md:gap-12">
              <h3 className="text-xl font-light text-white">{way.title}</h3>
              <p className="font-light leading-relaxed text-gray-400">{way.detail}</p>
            </li>
          ))}
        </ul>
        <p className="border-t border-white/10 pt-8 text-sm font-light leading-loose text-gray-500">
          In good company: The Nollywood Reporter, WARDC, Nile Cinemas. Supported by the British Council.
        </p>
      </section>

      <section className={`${PAGE} ${GAP}`}>
        <h2 className="max-w-3xl text-4xl md:text-6xl font-light uppercase leading-none tracking-tighter text-white">
          Let’s make something <span className="text-[#EBC325]">worth watching.</span>
        </h2>
        <div className="mt-12 flex flex-col items-start gap-8 sm:flex-row sm:items-center">
          <Link to="/contact" className="btn-primary">Get in touch</Link>
          <PortfolioLink />
        </div>
      </section>
    </div>
  </PageTransition>
);
