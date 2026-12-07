import sun from '../assets/images/wall/sun.webp';
import rainbow from '../assets/images/wall/rainbow.webp';
import zoe from '../assets/images/wall/zoe.webp';
import sheWasHere from '../assets/images/wall/she-was-here.webp';

const COLUMNS = [
  { posters: [sun, zoe, rainbow, sheWasHere], duration: '90s', reverse: false, visibility: 'flex' },
  { posters: [rainbow, sheWasHere, zoe, sun], duration: '110s', reverse: true, visibility: 'flex' },
  { posters: [zoe, sun, sheWasHere, rainbow], duration: '100s', reverse: false, visibility: 'hidden md:flex' },
];

// Each half must be taller than the wall, or the loop shows a gap.
const COPIES_PER_HALF = 3;

export const PosterWall = () => (
  <div aria-hidden="true" className="wall-in absolute inset-0 -z-10 overflow-hidden">
    <div className="absolute -inset-[25%] grid -rotate-[9deg] grid-cols-2 gap-3 md:grid-cols-3 md:gap-5">
      {COLUMNS.map((column, c) => {
        const half = Array.from({ length: COPIES_PER_HALF }, () => column.posters).flat();
        return (
          <div key={c} className={`${column.visibility} min-h-0 flex-col`}>
            <div
              className="wall-roll flex flex-col"
              style={{ animationDuration: column.duration, animationDirection: column.reverse ? 'reverse' : 'normal' }}
            >
              {[...half, ...half].map((src, i) => (
                <img key={i} src={src} alt="" width={960} height={540} className="aspect-video w-full object-cover pb-3 md:pb-5" />
              ))}
            </div>
          </div>
        );
      })}
    </div>
    <div className="absolute inset-0 bg-black/55" />
    <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgb(0_0_0/0.88)_0%,rgb(0_0_0/0.7)_40%,transparent_80%)]" />
    <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black to-transparent" />
    <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black/80 to-transparent" />
  </div>
);
