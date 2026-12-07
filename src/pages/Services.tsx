import { PageTransition } from '../components/PageTransition';
import { Link } from 'react-router-dom';

const divisions = [
  {
    num: '01',
    name: 'Studios',
    tagline: 'Film & Creative Production',
    desc: 'From original films and documentaries to commissioned productions and brand storytelling, OGWA Studios develops and produces visually compelling stories for audiences, organisations and brands.',
    listLabel: 'Our capabilities',
    items: ['Film & Documentary Production', 'Creative Development & Direction', 'Brand Films & Campaigns', 'Audio & Visual Production'],
    cta: 'Explore OGWA Studios',
    href: '/studios',
  },
  {
    num: '02',
    name: 'Stream',
    tagline: 'Film. Discover. Experience.',
    desc: 'A home for compelling short-form storytelling. OGWA Stream brings together OGWA Originals, independent productions and emerging filmmakers, creating opportunities for distinctive stories to reach new audiences.',
    listLabel: 'Our focus',
    items: ['OGWA Originals', 'Independent Films', 'Emerging Filmmakers', 'Film Distribution & Streaming'],
    cta: 'Explore OGWA Stream',
    // Stream is not live yet: linked only in local development.
    href: import.meta.env.DEV ? '/stream' : null,
  },
  {
    num: '03',
    name: 'Publishing',
    tagline: 'Stories Beyond the Screen.',
    desc: 'We publish, develop and preserve stories in written form. From original literary works to commissioned publications and editorial projects, OGWA Publishing creates space for stories to be read, shared and remembered.',
    listLabel: 'Our offerings',
    items: ['Books & Literary Publishing', 'Editorial & Publications', 'Commissioned Writing & Storytelling', 'Copyright & Publishing Rights'],
    cta: 'Explore OGWA Publishing',
    href: '/publishing',
  },
];

const CTA = 'inline-block border-b border-[#EBC325] pb-2 text-sm font-bold uppercase tracking-[0.2em] text-[#EBC325] transition-colors hover:border-white hover:text-white';

export const Services = () => {
  return (
    <PageTransition>
      <section className="bg-[#050505] pt-28 pb-32">
        <div className="container mx-auto px-6 max-w-6xl">
          <header className="pb-20 md:pb-32">
            <p className="mb-8 text-xs font-bold uppercase tracking-[0.3em] text-[#EBC325]">What we do</p>
            <h1 className="text-5xl md:text-8xl font-light uppercase leading-[0.95] tracking-tighter text-white">
              Three divisions.<br />
              <span className="text-[#EBC325]">One creative vision.</span>
            </h1>
            <p className="mt-10 max-w-2xl text-lg md:ml-auto md:text-xl font-light leading-relaxed text-gray-300">
              OGWA brings stories to life across film, digital experiences and publishing. Through our three divisions, we develop, produce, distribute and publish original and commissioned works that connect people, preserve perspectives and inspire meaningful engagement.
            </p>
          </header>

          {divisions.map((division) => (
            <article key={division.num} className="grid gap-10 border-t border-white/15 py-16 md:grid-cols-12 md:py-28">
              <div className="md:col-span-5 md:sticky md:top-28 md:self-start">
                <p className="text-sm font-bold tracking-[0.3em] text-gray-500">{division.num}</p>
                <h2 className="mt-4 uppercase leading-none tracking-tighter text-white">
                  <span className="block text-lg tracking-[0.3em] text-[#EBC325]">OGWA</span>
                  <span className="mt-2 block text-5xl lg:text-6xl font-light">{division.name}</span>
                </h2>
                <p className="mt-5 text-lg font-light text-gray-400">{division.tagline}</p>
              </div>

              <div className="md:col-span-7">
                <p className="text-2xl md:text-3xl font-light leading-snug text-white">{division.desc}</p>

                <h3 className="mt-14 mb-2 text-xs font-bold uppercase tracking-[0.3em] text-gray-500">{division.listLabel}</h3>
                <ul>
                  {division.items.map((item) => (
                    <li key={item} className="border-b border-white/10 py-4 text-lg font-light text-gray-200">{item}</li>
                  ))}
                </ul>

                <div className="mt-12">
                  {division.href ? (
                    <Link to={division.href} className={CTA}>{division.cta} →</Link>
                  ) : (
                    <p className="text-sm font-bold uppercase tracking-[0.2em] text-gray-500">Coming soon</p>
                  )}
                </div>
              </div>
            </article>
          ))}

          <div className="border-t border-white/15 pt-20 md:pt-28">
            <h2 className="max-w-3xl text-4xl md:text-6xl font-light uppercase leading-none tracking-tighter text-white">
              Have a story waiting to be told?
            </h2>
            <Link to="/contact" className="btn-primary mt-10 inline-block">Get in touch</Link>
          </div>
        </div>
      </section>
    </PageTransition>
  );
};
