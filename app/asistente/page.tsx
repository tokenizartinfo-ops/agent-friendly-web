import type { Metadata } from 'next';
import { BadgeInfo } from '../components/client-icons';
import { PublicSiteDesignStudio } from '../components/site-design-studio';
import { SITE_DESIGN_ANCHOR } from '../../lib/site-design.mjs';
import { SITE_DESIGN_COPY } from '../../lib/site-design-copy.mjs';
import { IntakeAssistantPrototype } from '../components/intake-assistant-prototype';
import { SiteFooter } from '../components/site-footer';
import { SiteHeader } from '../components/site-header';
import { publicToolsCopy } from '../../lib/public-tools-copy.mjs';
import { localizedRouteMetadata } from '../../lib/localized-route-metadata.mjs';

export const metadata: Metadata = localizedRouteMetadata('assistant', 'es') as Metadata;

type Locale = 'es' | 'en' | 'pt';

export function AssistantExperience({ locale = 'es' }: { locale?: Locale } = {}) {
  const copy = publicToolsCopy(locale).assistant;
  return (
    <main lang={locale}>
      <SiteHeader routeKey="assistant" locale={locale} />
      <section className="document-hero assistant-hero">
        <span>{copy.eyebrow}</span><h1>{copy.title}</h1><p>{copy.intro}</p>
        <div className="illustrative-note"><BadgeInfo size={18} /><p>{copy.note}</p></div>
        <a className="site-design-entry" href={'#' + SITE_DESIGN_ANCHOR}>{SITE_DESIGN_COPY[locale].entry}</a>
      </section>
      <IntakeAssistantPrototype locale={locale} />
      <PublicSiteDesignStudio locale={locale} />
      <SiteFooter locale={locale} />
    </main>
  );
}

export default function AssistantPage() { return <AssistantExperience />; }
