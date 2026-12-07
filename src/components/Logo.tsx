import React from 'react';
import { motion } from "framer-motion";
import logo from "../assets/images/logo.svg";

const Wordmark = () => (
  <svg viewBox="455 155 1730 373" role="img" aria-label="OGWA" className="h-[22px] w-auto fill-[#EBC325]">
    <path
      fillRule="evenodd"
      d="M455 341.5C455 235 540 155 652.5 155S850 235 850 341.5 765 528 652.5 528 455 448 455 341.5ZM539.5 341.5C539.5 408 588 457 652.5 457S765.5 408 765.5 341.5 717 226 652.5 226 539.5 275 539.5 341.5Z"
    />
    <path d="M1232 217L1178.5 266.5C1153 240 1122 226 1085 226C1016 226 967.5 274 967.5 341.5S1016 457 1083 457C1107 457 1129 452 1149 441.5V335.5H1225.5V482C1188 510 1134 528 1078 528C964 528 883 447 883 341.5S964 155 1081 155C1144 155 1196 177 1232 217Z" />
    <path d="M1254 161H1340L1422 415L1507 161H1584L1667 417L1751 161H1830L1712 522H1623L1544 277L1461 522H1373Z" />
    <path d="M1942 161.5H2024L2185 522H2099L1982.5 243L1866 522H1781Z" />
  </svg>
);

export const Logo: React.FC<{ className?: string }> = ({ className = '' }) => {
  return (
    <div
      className={`flex items-center gap-3 font-display tracking-tight select-none cursor-pointer ${className}`}
    >
      <div className="relative flex items-center justify-center">
        <motion.img
          src={logo}
          alt=""
          className="w-10 h-10"
          whileHover={{ rotate: 180 }}
          transition={{ duration: 1.5, ease: [0.16, 1, 0.3, 1] }}
        />

        {/* Subtle Ambient circular halo behind the logo */}
        <div className="absolute inset-0 bg-[#EBC325]/10 rounded-full blur-xs pointer-events-none"></div>
      </div>

      <div className="flex flex-col gap-1.5">
        <Wordmark />
        <span className="text-[7.5px] leading-none tracking-[0.22em] font-semibold text-gray-300 uppercase whitespace-nowrap">
          Authentic & Bold
        </span>
      </div>
    </div>
  );
};
