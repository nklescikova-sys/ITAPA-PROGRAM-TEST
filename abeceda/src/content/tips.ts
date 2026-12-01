/**
 * Všeobecné tipy na hru s rodičmi bez obrazovky.
 * Zobrazujú sa v časti pre rodičov (karta Tipy na hru). Rovnaké tipy sú aj na landing page (index.html).
 */
export interface Tip {
  title: string;
  text: string;
}

export const GENERAL_TIPS: Tip[] = [
  {
    title: 'Písmenkový detektív',
    text: 'Na prechádzke hľadajte písmenko, ktoré sa dieťa práve naučilo: na tabuliach, autách, obaloch aj v knižkách.',
  },
  {
    title: 'Písanie všetkými zmyslami',
    text: 'Píšte písmenká prstom do piesku, krupice alebo peny, modelujte ich z plastelíny, kreslite kriedou na chodník.',
  },
  {
    title: 'Písmeno na chrbát',
    text: 'Nakreslite dieťaťu písmenko prstom na chrbát a nech hádá, ktoré to je. Potom sa vymeňte.',
  },
  {
    title: 'Na čo myslím?',
    text: '„Myslím na zvieratko, ktoré začína na B.“ Hádajte striedavo, dieťa môže vymýšľať hádanky aj pre vás.',
  },
  {
    title: 'Tlieskanie slabík',
    text: 'Vytlieskajte spolu meno dieťaťa, názvy zvieratiek alebo veci z nákupného zoznamu: ba-nán, mlie-ko.',
  },
  {
    title: 'Krátko a radšej častejšie',
    text: 'Jedno písmenko denne úplne stačí. Skončite, kým to dieťa ešte baví, a nabudúce sa k nemu vráťte.',
  },
  {
    title: 'Chváľte snahu',
    text: 'Viac pomôže „Pekne, začínaš hore pri bodke“ ako „To je krásne“. Dieťa vie, čo sa mu podarilo.',
  },
  {
    title: 'Ceruzka do štipky',
    text: 'Pri písaní v zošite ukážte úchop: ceruzku drží palec a ukazovák, prostredník ju podopiera zospodu.',
  },
];
