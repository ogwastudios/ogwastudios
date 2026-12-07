import sunsGlory from '../assets/images/studios/poster-suns-glory.webp';
import zoe from '../assets/images/studios/poster-zoe.webp';
import bi30 from '../assets/images/studios/poster-bi30.webp';
import sheWasHere from '../assets/images/studios/poster-she-was-here.webp';
import rainbow from '../assets/images/studios/poster-rainbow.webp';
import aladi from '../assets/images/studios/poster-aladi.webp';

export interface Film {
  title: string;
  poster: string;
  about?: string;
}

export const FILMS: Film[] = [
  { title: 'The Sun’s Glory', poster: sunsGlory, about: 'Identity, visibility and the lived realities of people with albinism.' },
  { title: 'Zoe', poster: zoe, about: 'The realities of living with sickle cell, and the power of community.' },
  { title: 'BI30: The Courage to Know', poster: bi30, about: 'A short film and campaign challenging HIV stigma.' },
  { title: 'She Was Here', poster: sheWasHere, about: 'A documentary preserving the stories of women whose lives were lost to unsafe maternal health practices.' },
  { title: 'A Rainbow for Christmas', poster: rainbow, about: 'Identity, belonging, family and the courage to be fully seen.' },
  { title: 'Aladi', poster: aladi },
];
