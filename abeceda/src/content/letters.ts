import type { LetterContent } from './types';

/** Pracovný názov aplikácie – zmeň tu a všade sa prejaví. */
export const APP_NAME = 'Abeceda';

/**
 * Všetok obsah písmen. Nové písmeno (F–Z) pridáš tak, že sem doplníš ďalší objekt
 * a do strokes.ts doplníš definície ťahov pre veľké aj malé písmeno.
 */
export const LETTERS: LetterContent[] = [
  {
    id: 'a',
    colors: { main: '#6CC04A', soft: '#EAF7E1', deep: '#2F8A1E' },
    upper: 'A',
    lower: 'a',
    animal: {
      id: 'aligator',
      name: 'aligátor',
      nameEn: 'alligator',
      image: 'images/aligator.svg',
      emoji: '🐊',
      color: '#DDF0D0',
      fact: 'Aligátor má v papuli asi osemdesiat zubov. Keď mu nejaký vypadne, narastie mu nový.',
      mapPlace: 'svet',
      worldPlace: 'Amerika',
      soundPath: null,
    },
    extra: {
      upper: 'Ä',
      lower: 'ä',
      animal: {
        id: 'zrieba',
        name: 'žriebä',
        nameEn: 'foal',
        image: 'images/zrieba.svg',
        emoji: '🐴',
        color: '#F6E6D3',
        fact: 'Žriebä sa postaví na nohy už krátko po narodení.',
        mapPlace: 'dedina',
        soundPath: null,
        highlight: 'ä',
        neuter: true,
      },
    },
    parentTips: [
      'Spočítajte spolu zúbky v zrkadle. Koľko ich má dieťa a koľko vy?',
      'Hľadajte doma veci, ktoré sa začínajú na A: auto, ananás, autobus. Kto nájde viac?',
      'Zahrajte sa na aligátora: ruky sú papuľa, ktorá chňapne vždy, keď poviete slovo na A.',
      'Pri slove žriebä vyslovujte spolu pomaly ž-r-i-e-b-ä. Kde sa schovalo ä?',
    ],
  },
  {
    id: 'b',
    colors: { main: '#FF9F43', soft: '#FFF1E0', deep: '#B85C00' },
    upper: 'B',
    lower: 'b',
    animal: {
      id: 'bobor',
      name: 'bobor',
      nameEn: 'beaver',
      image: 'images/bobor.svg',
      emoji: '🦫',
      color: '#F3E3D3',
      fact: 'Bobor má oranžové zuby, ktoré mu rastú celý život. Obrusuje si ich tým, že hryzie stromy.',
      mapPlace: 'dunaj',
      soundPath: null,
    },
    parentTips: [
      'Opýtajte sa dieťaťa, kde žije bobor a čo stavia. Postavte spolu hrádzu z kociek alebo paličiek.',
      'Hľadajte veci na B: banán, balón, bábika. Bobor ich môže „ohryzkať“ prstami.',
      'Vytlieskajte slabiky: bo-bor, ba-nán, ba-ló-nik. Koľkokrát ste tlesli?',
    ],
  },
  {
    id: 'c',
    colors: { main: '#FFC83D', soft: '#FFF8DA', deep: '#9A6E00' },
    upper: 'C',
    lower: 'c',
    animal: {
      id: 'cvrcek',
      name: 'cvrček',
      nameEn: 'cricket',
      image: 'images/cvrcek.svg',
      emoji: '🦗',
      color: '#E6F4D8',
      fact: 'Cvrček cvrliká tak, že si šúcha krídla o seba. A uši má na predných nohách!',
      mapPlace: 'luka',
      soundPath: null,
    },
    extra: {
      upper: 'Č',
      lower: 'č',
      animal: {
        id: 'cmeliak',
        name: 'čmeliak',
        nameEn: 'bumblebee',
        image: 'images/cmeliak.svg',
        emoji: '🐝',
        color: '#FFF3C4',
        fact: 'Čmeliak má chlpaté telíčko, preto mu nie je zima ani v chladnom počasí.',
        mapPlace: 'luka',
        soundPath: null,
      },
    },
    parentTips: [
      'Večer vonku spolu počúvajte, či počuť cvrčky. Skúste cvrlikanie napodobniť trením dlaní.',
      'Č ako čmeliak: bzučte bzzz a hľadajte veci na Č, napríklad čiapku, čaj alebo čokoládu.',
      'Nakreslite písmeno C prstom do piesku, krupice alebo na zarosené okno.',
    ],
  },
  {
    id: 'd',
    colors: { main: '#4FB3E8', soft: '#E3F4FD', deep: '#1D74A3' },
    upper: 'D',
    lower: 'd',
    animal: {
      id: 'delfin',
      name: 'delfín',
      nameEn: 'dolphin',
      image: 'images/delfin.svg',
      emoji: '🐬',
      color: '#D6ECF7',
      fact: 'Keď delfín spí, odpočíva mu len polovica mozgu. Druhá polovica dáva pozor.',
      mapPlace: 'svet',
      worldPlace: 'more',
      soundPath: null,
    },
    extra: {
      upper: 'Ď',
      lower: 'ď',
      animal: {
        id: 'datel',
        name: 'ďateľ',
        nameEn: 'woodpecker',
        image: 'images/datel.svg',
        emoji: '🐦',
        color: '#F7DCDC',
        fact: 'Ďateľ bubnuje zobákom do stromov a hľadá v kôre chrobáky.',
        mapPlace: 'les',
        soundPath: null,
      },
    },
    parentTips: [
      'Opýtajte sa dieťaťa, kde žije delfín. Pozrite si spolu fotky mora alebo z dovolenky.',
      'Zahrajte sa na delfíny: jedno oko zatvorené, lebo pol mozgu práve spí.',
      'Ď ako ďateľ: ťuknite prstom do stola ťuk-ťuk vždy, keď začujete slovo na D.',
    ],
  },
  {
    id: 'e',
    colors: { main: '#A98BE8', soft: '#F2ECFD', deep: '#6447AE' },
    upper: 'E',
    lower: 'e',
    animal: {
      id: 'emu',
      name: 'emu',
      nameEn: 'emu',
      image: 'images/emu.svg',
      emoji: '🦤',
      color: '#EDE3F3',
      fact: 'Emu nevie lietať, ale veľmi rýchlo behá. Na vajíčkach sedí ocko emu.',
      mapPlace: 'svet',
      worldPlace: 'Austrália',
      soundPath: null,
    },
    parentTips: [
      'Porozprávajte sa, kto sa doma o čo stará, tak ako ocko emu sedí na vajíčkach.',
      'Bežte spolu na mieste rýchlo ako emu. Kto vydrží dlhšie?',
      'Hľadajte písmeno E na obaloch v kuchyni a na nápisoch počas prechádzky.',
    ],
  },
];

export function findLetter(id: string): LetterContent | undefined {
  return LETTERS.find((l) => l.id === id.toLowerCase());
}
