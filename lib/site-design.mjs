const templates = /** @type {const} */ ({
  editorial: { template: 'editorial', palette: 'clay', type: 'serif' },
  portfolio: { template: 'portfolio', palette: 'ink', type: 'sans' },
  catalog: { template: 'catalog', palette: 'garden', type: 'sans' },
});

export const SITE_DESIGN_TEMPLATES = Object.freeze(templates);
export const SITE_DESIGN_PALETTES = Object.freeze(/** @type {const} */ (['clay', 'ink', 'garden']));
export const SITE_DESIGN_TYPES = Object.freeze(/** @type {const} */ (['serif', 'sans']));
export const SITE_DESIGN_DEFAULT = SITE_DESIGN_TEMPLATES.editorial;
export const SITE_DESIGN_ANCHOR = 'disenar-sitio';

const HANDOFF_KEY = 'afw.site-design.v1';
const HANDOFF_AGE = 30 * 60 * 1000;

/** The only values allowed to move between the public preview and a private draft. */
export function normalizeSiteDesign(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value) || Object.keys(value).length !== 3) return null;
  const { template, palette, type } = value;
  if (!['template', 'palette', 'type'].every(key => Object.hasOwn(value, key))) return null;
  if (typeof template !== 'string' || !Object.hasOwn(SITE_DESIGN_TEMPLATES, template)
    || !SITE_DESIGN_PALETTES.includes(palette) || !SITE_DESIGN_TYPES.includes(type)) return null;
  return { template, palette, type };
}

/** Save visual choices only, in the current tab. The private dossier still asks before applying them. */
export function saveSiteDesignHandoff(storage, value, now = Date.now()) {
  const design = normalizeSiteDesign(value);
  if (!design || !Number.isFinite(now)) return false;
  storage.setItem(HANDOFF_KEY, JSON.stringify({ design, createdAt: now }));
  return true;
}

export function readSiteDesignHandoff(storage, now = Date.now()) {
  try {
    const raw = storage.getItem(HANDOFF_KEY);
    if (!raw) return null;
    const { design, createdAt } = JSON.parse(raw);
    const age = now - createdAt;
    return Number.isFinite(createdAt) && Number.isFinite(now) && age >= 0 && age <= HANDOFF_AGE
      ? normalizeSiteDesign(design)
      : null;
  } catch {
    return null;
  }
}

export function clearSiteDesignHandoff(storage) {
  storage.removeItem(HANDOFF_KEY);
}
