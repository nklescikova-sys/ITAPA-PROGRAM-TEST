import { useEffect, useMemo, useRef, useState } from 'react';
import { PHRASES } from '../content/phrases';
import { STICKERS, STICKER_PAGES, isEarned, type Sticker, type StickerPage } from '../content/stickers';
import { speak, stopSpeaking } from '../lib/speech';
import { navigate } from '../lib/router';
import { useStore } from '../lib/store';
import { AnimalPic, RoundButton } from '../components/ui';
import { IconBack, IconHome, IconMap, IconNext } from '../components/icons';
import { Scenery } from '../components/Scenery';
import { Guide } from '../components/Guide';

/**
 * Dve strany vedľa seba (otvorená knižka), keď je na ne dosť miesta, inak jedna.
 * Rozhoduje skutočný priestor pre knižku, nie veľkosť celého okna.
 */
function usePerSpread(ref: React.RefObject<HTMLDivElement | null>): number {
  const [per, setPer] = useState(1);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      const { width, height } = el.getBoundingClientRect();
      // dve strany sa oplatia, len ak nebudú oveľa menšie ako jedna strana
      const twoPageW = Math.min(width, height * 1.38) / 2;
      const onePageW = Math.min(width, height * 0.7, 460);
      setPer(twoPageW >= onePageW * 0.8 && width >= 520 ? 2 : 1);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return per;
}

/** Stabilné „náhodné“ natočenie nálepky podľa jej id. */
function tiltOf(id: string): number {
  let h = 0;
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) | 0;
  return ((Math.abs(h) % 11) - 5) * 1.2;
}

/** Ozdoby na pozadí strany podľa témy (len dekorácia). */
const DECOR: Record<StickerPage['theme'], string[]> = {
  meadow: ['🌼', '🌷'],
  ocean: ['🐚', '🐠'],
  sunny: ['🌈', '🎈'],
  berry: ['🍓', '🌸'],
};

interface SlotProps {
  sticker?: Sticker;
  earned: boolean;
  isNew: boolean;
}

function Slot({ sticker, earned, isNew }: SlotProps) {
  if (!sticker) {
    // voľné miesto pripravené na budúce nálepky
    return (
      <div className="slot empty" aria-hidden>
        <span className="slot-star">★</span>
      </div>
    );
  }
  if (!earned) {
    return (
      <div className="slot waiting" aria-label="prázdne miesto na nálepku">
        <AnimalPic animal={sticker} silhouette />
      </div>
    );
  }
  return (
    <button
      type="button"
      className={`slot sticker ${isNew ? 'is-new' : ''}`}
      style={{ ['--tilt' as string]: `${tiltOf(sticker.id)}deg` }}
      aria-label={sticker.name}
      onClick={() =>
        speak(
          { text: sticker.name, audio: `audio/sk/${sticker.id}.mp3` },
          { text: sticker.nameEn, lang: 'en', audio: `audio/en/${sticker.id}.mp3` },
        )
      }
    >
      <AnimalPic animal={sticker} />
      <span className="shine" aria-hidden />
      {isNew && (
        <span className="sparkle" aria-hidden>
          ✨
        </span>
      )}
    </button>
  );
}

function Page({ page, newIds }: { page: StickerPage; newIds: Set<string> }) {
  const { active } = useStore();
  const items = STICKERS.filter((s) => s.page === page.id);
  const earnedCount = items.filter((s) => isEarned(s, active?.progress)).length;
  const slots = Array.from({ length: Math.max(page.capacity, items.length) }, (_, i) => items[i]);
  return (
    <section className={`book-page page-theme-${page.theme}`} aria-label={page.title}>
      <div className="page-decor" aria-hidden>
        {DECOR[page.theme].map((d, i) => (
          <span key={i} className={`decor decor-${i}`}>
            {d}
          </span>
        ))}
      </div>
      <header className="page-head">
        <span className="page-ribbon">
          <span className="page-icon" aria-hidden>
            {page.icon}
          </span>
          <span className="page-title">{page.title}</span>
        </span>
        <span className="page-count" aria-label={`${earnedCount} z ${page.capacity} nálepiek`}>
          ★ {earnedCount}/{page.capacity}
        </span>
      </header>
      <div className="slot-grid">
        {slots.map((s, i) => (
          <Slot key={s?.id ?? `empty-${i}`} sticker={s} earned={!!s && isEarned(s, active?.progress)} isNew={!!s && newIds.has(s.id)} />
        ))}
      </div>
    </section>
  );
}

export function StickerBook() {
  const { data, active, update } = useStore();
  const areaRef = useRef<HTMLDivElement>(null);
  const per = usePerSpread(areaRef);
  const [spread, setSpread] = useState(0);
  const spreads = Math.ceil(STICKER_PAGES.length / per);
  const current = Math.min(spread, spreads - 1);
  const pages = STICKER_PAGES.slice(current * per, current * per + per);

  // nové nálepky (získané od poslednej návštevy knižky) sa zvýraznia
  const earnedIds = useMemo(() => STICKERS.filter((s) => isEarned(s, active?.progress)).map((s) => s.id), [active]);
  const newIds = useRef<Set<string>>(new Set(earnedIds.filter((id) => !(active?.seenStickers ?? []).includes(id))));
  useEffect(() => {
    speak(PHRASES.stickerBook);
    if (active && newIds.current.size) {
      // otvoríme rovno na strane s prvou novou nálepkou
      const first = STICKERS.find((s) => newIds.current.has(s.id));
      const idx = STICKER_PAGES.findIndex((p) => p.id === first?.page);
      if (idx > 0) setSpread(Math.floor(idx / per));
      update((d) => ({
        ...d,
        profiles: d.profiles.map((p) => (p.id === active.id ? { ...p, seenStickers: earnedIds } : p)),
      }));
    }
    return () => stopSpeaking();
  }, []); // eslint-disable-line

  return (
    <div className={`screen book ${data.settings.leftHanded ? 'left' : ''}`}>
      <Scenery />
      <header className="topbar">
        <RoundButton label="Domov" variant="home" onClick={() => navigate('/')}>
          <IconHome />
        </RoundButton>
        <span className="screen-badge book" aria-hidden>
          📒
        </span>
        <div className="topbar-right">
          <Guide size={64} className="guide-top" />
          <RoundButton label="Mapa" variant="primary" onClick={() => navigate('/mapa')}>
            <IconMap />
          </RoundButton>
        </div>
      </header>
      <main className="book-layout">
        <div className="book-area" ref={areaRef}>
          <div className={`book-cover pages-${pages.length}`}>
            <div className="book-spread" key={`${per}-${current}`}>
              {pages.map((p) => (
                <Page key={p.id} page={p} newIds={newIds.current} />
              ))}
              {pages.length === 2 && (
                <div className="spiral" aria-hidden>
                  {Array.from({ length: 9 }, (_, i) => (
                    <span key={i} />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
        <div className="book-nav">
          <RoundButton label="Predchádzajúca strana" variant="sun" disabled={current === 0} onClick={() => setSpread(current - 1)}>
            <IconBack />
          </RoundButton>
          <div className="book-dots" aria-hidden>
            {Array.from({ length: spreads }, (_, i) => (
              <span key={i} className={i === current ? 'on' : ''} />
            ))}
          </div>
          <RoundButton label="Ďalšia strana" variant="sun" disabled={current >= spreads - 1} onClick={() => setSpread(current + 1)}>
            <IconNext />
          </RoundButton>
        </div>
      </main>
    </div>
  );
}
