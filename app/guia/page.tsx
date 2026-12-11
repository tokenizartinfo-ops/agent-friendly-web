import type { Metadata } from 'next';
import { Bot, MessageCircleMore, ShieldCheck } from '../components/client-icons';
import { PublicGuideChat } from '../components/public-guide-chat';
import { SiteFooter } from '../components/site-footer';
import { SiteHeader } from '../components/site-header';
import { localizedPath } from '../../lib/site-i18n.mjs';
import { SITE_DESIGN_ANCHOR } from '../../lib/site-design.mjs';
import { SITE_DESIGN_COPY } from '../../lib/site-design-copy.mjs';
import { publicToolsCopy } from '../../lib/public-tools-copy.mjs';
import { localizedRouteMetadata } from '../../lib/localized-route-metadata.mjs';

export const metadata: Metadata = localizedRouteMetadata('guide', 'es') as Metadata;

type Locale = 'es' | 'en' | 'pt';

export function PublicGuideExperience({ locale = 'es' }: { locale?: Locale } = {}) {
  const copy = publicToolsCopy(locale).guide;
  return (
    <main className="public-guide-page" lang={locale}>
      <SiteHeader routeKey="guide" locale={locale} />
      <section className="public-guide-hero">
        <div>
          <span><MessageCircleMore size={16} /> {copy.eyebrow}</span><h1>{copy.title}</h1><p>{copy.intro}</p>
          <a className="public-guide-question-link" href="#public-guide-input">{copy.ask}</a>
          <p><a className="inline-flex min-h-11 items-center font-bold underline underline-offset-4"
            href={localizedPath('assistant', locale, { hash: SITE_DESIGN_ANCHOR })}>{SITE_DESIGN_COPY[locale].entry}</a></p>
        </div>
        <div className="public-guide-hero-note">
          <Bot size={28} /><strong>{copy.noteTitle}</strong><p>{copy.note}</p><span><ShieldCheck size={14} /> {copy.noteLimit}</span>
        </div>
      </section>
      <PublicGuideChat locale={locale} />
      <SiteFooter locale={locale} />
    </main>
  );
}

export default function PublicGuidePage() { return <PublicGuideExperience />; }
