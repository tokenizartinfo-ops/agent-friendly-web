'use client';

import { useId, useState, type MouseEvent } from 'react';
import { ArrowRight, Monitor, Smartphone } from 'lucide-react';
import { MATURITY_STAGES } from '../../lib/maturity-copy.mjs';
import { localizedPath } from '../../lib/site-i18n.mjs';
import { SITE_DESIGN_COPY } from '../../lib/site-design-copy.mjs';
import {
  SITE_DESIGN_ANCHOR, SITE_DESIGN_DEFAULT, SITE_DESIGN_PALETTES,
  SITE_DESIGN_TEMPLATES, SITE_DESIGN_TYPES, saveSiteDesignHandoff,
} from '../../lib/site-design.mjs';
import './site-design-studio.css';

type Locale = keyof typeof SITE_DESIGN_COPY;
export type SiteDesign = {
  template: keyof typeof SITE_DESIGN_TEMPLATES;
  palette: typeof SITE_DESIGN_PALETTES[number];
  type: typeof SITE_DESIGN_TYPES[number];
};

const templates = Object.keys(SITE_DESIGN_TEMPLATES) as SiteDesign['template'][];

export function siteDesignSummary(design: SiteDesign, locale: Locale) {
  const copy = SITE_DESIGN_COPY[locale];
  return [copy.templates[design.template][0], copy.palette[design.palette], copy.font[design.type]].join(' · ');
}

export function SiteDesignStudio({ locale, design, onChange }: {
  locale: Locale; design: SiteDesign; onChange: (design: SiteDesign) => void;
}) {
  const copy = SITE_DESIGN_COPY[locale];
  const id = useId();
  const [device, setDevice] = useState<'desktop' | 'mobile'>('desktop');
  const [, , headline] = copy.templates[design.template];

  return <section className="site-design-studio" aria-labelledby={id + '-title'}>
    <h2 id={id + '-title'}>{copy.title}</h2>
    <p>{copy.intro}</p>
    <div className="site-design-workspace">
      <div className="site-design-controls">
        <fieldset>
          <legend>{copy.styles}</legend>
          <div className="site-design-templates">
            {templates.map(template => <label key={template} className="site-design-template-option">
              <input type="radio" name={id + '-template'} value={template} checked={design.template === template}
                onChange={() => onChange(SITE_DESIGN_TEMPLATES[template])} />
              <span><strong>{copy.templates[template][0]}</strong><small>{copy.templates[template][1]}</small></span>
            </label>)}
          </div>
        </fieldset>
        <fieldset>
          <legend>{copy.palettes}</legend>
          <div className="site-design-options">
            {SITE_DESIGN_PALETTES.map(palette => <label key={palette} data-palette={palette}>
              <input type="radio" name={id + '-palette'} value={palette} checked={design.palette === palette}
                onChange={() => onChange({ ...design, palette })} />
              <span className="site-design-swatch" aria-hidden="true" />
              {copy.palette[palette]}
            </label>)}
          </div>
        </fieldset>
        <fieldset>
          <legend>{copy.fonts}</legend>
          <div className="site-design-options">
            {SITE_DESIGN_TYPES.map(type => <label key={type}>
              <input type="radio" name={id + '-type'} value={type} checked={design.type === type}
                onChange={() => onChange({ ...design, type })} />
              {copy.font[type]}
            </label>)}
          </div>
        </fieldset>
      </div>
      <div className="site-design-stage">
        <div className="site-design-stage-bar">
          <span>{copy.preview}</span>
          <div className="site-design-devices" role="group" aria-label={copy.device}>
            <button type="button" aria-pressed={device === 'desktop'} onClick={() => setDevice('desktop')}>
              <Monitor size={16} aria-hidden="true" />{copy.desktop}
            </button>
            <button type="button" aria-pressed={device === 'mobile'} onClick={() => setDevice('mobile')}>
              <Smartphone size={16} aria-hidden="true" />{copy.mobile}
            </button>
          </div>
        </div>
        <div className="site-design-preview" data-device={device} data-palette={design.palette}
          data-template={design.template} data-type={design.type} role="group" aria-label={copy.preview}>
          <div className="site-design-preview-nav">
            <strong>{copy.sampleBrand}</strong>
            <span className="site-design-preview-nav-items">{copy.sampleNav.map(text => <span key={text}>{text}</span>)}</span>
          </div>
          <div className="site-design-preview-hero">
            <p className="site-design-preview-headline">{headline}</p>
            <div className="site-design-preview-art" aria-hidden="true" />
          </div>
          <div className="site-design-preview-sections">
            {copy.sampleSections.map(text => <span key={text}>{text}</span>)}
          </div>
        </div>
      </div>
    </div>
  </section>;
}

export function SiteDesignGuidance({ locale }: { locale: Locale }) {
  const copy = SITE_DESIGN_COPY[locale];
  return <div className="site-design-guidance">
    <h3>{copy.contentTitle}</h3>
    <p>{copy.content}</p>
    <p>{copy.references}</p>
    <p>{copy.control}</p>
    <details className="site-design-layers">
      <summary>{copy.layersTitle}</summary>
      <p>{copy.layersIntro}</p>
      <ol>
        {MATURITY_STAGES[locale].slice(1).map(([level, title], index) => <li key={level}>
          <strong>{level} · {title}</strong>
          <p>{copy.layers[index]}</p>
        </li>)}
      </ol>
    </details>
  </div>;
}

export function PublicSiteDesignStudio({ locale }: { locale: Locale }) {
  const copy = SITE_DESIGN_COPY[locale];
  const [design, setDesign] = useState<SiteDesign>(SITE_DESIGN_DEFAULT);
  const [storageFailed, setStorageFailed] = useState(false);
  const continueHref = localizedPath('dossier', locale, { hash: 'dossier-continuation' }) || '/expediente#dossier-continuation';
  const accessNote = useId();

  function carryDesign(event: MouseEvent<HTMLAnchorElement>) {
    try {
      if (saveSiteDesignHandoff(window.sessionStorage, design)) return;
    } catch {
      // A blocked storage policy still leaves the ordinary dossier link available.
    }
    event.preventDefault();
    setStorageFailed(true);
  }

  return <section className="site-design-public" id={SITE_DESIGN_ANCHOR}>
    <SiteDesignStudio locale={locale} design={design} onChange={setDesign} />
    <SiteDesignGuidance locale={locale} />
    <div className="site-design-next">
      <a className="primary-action" href={continueHref} onClick={carryDesign} aria-describedby={accessNote}>
        {copy.next}<ArrowRight size={16} aria-hidden="true" />
      </a>
      <p id={accessNote}>{copy.access}</p>
      {storageFailed ? <p role="status">{copy.storage} <a href={continueHref}>{copy.open}</a></p> : null}
    </div>
  </section>;
}
