import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import art from '../../assets/images/blue-biro-christmas.webp';

export const ChristmasSaleCard = () => (
  <motion.div
    initial={{ opacity: 0, y: 40 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay: 0.5, duration: 0.8 }}
    className="w-full overflow-hidden rounded-2xl border border-white/10 bg-neutral-950 shadow-[0_0_50px_rgba(0,0,0,0.8)]"
  >
    <Link to="/publishing" className="block">
      <img src={art} alt="Everybody deserves to read Blue Biro: 40% off at ogwainsider.org" width={1600} height={1067} className="block h-auto w-full" />
    </Link>
    <div className="flex flex-col gap-5 p-5 text-left md:flex-row md:items-center md:justify-between md:p-10">
      <div className="max-w-xl">
        <span className="rounded-xs border border-[#EBC325]/30 bg-[#EBC325]/10 px-3 py-1 font-mono text-[9px] uppercase tracking-widest text-[#EBC325]">
          Christmas gift
        </span>
        <h3 className="mt-4 text-lg font-bold uppercase tracking-tight text-white md:text-2xl">Enjoy 40% off your copy of Blue Biro</h3>
        <p className="mt-1 text-xs leading-relaxed text-gray-300 md:text-sm">E-book and paperback. Normal prices return on 26 December.</p>
      </div>
      <Link to="/publishing" className="btn-primary flex shrink-0 items-center justify-center gap-3">
        Claim now
        <ArrowRight className="h-4 w-4" />
      </Link>
    </div>
  </motion.div>
);
