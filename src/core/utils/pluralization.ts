/**
 * Centralized Pluralization Utility
 *
 * Handles English pluralization rules including irregular plurals,
 * uncountable nouns, and already-plural words.
 *
 * Used consistently across all generators (routes, migrations, UI, etc.)
 */

/**
 * Irregular plural forms that don't follow standard rules
 */
const IRREGULAR_PLURALS: Record<string, string> = {
  // Common irregular plurals
  person: 'people',
  child: 'children',
  man: 'men',
  woman: 'women',
  tooth: 'teeth',
  foot: 'feet',
  mouse: 'mice',
  goose: 'geese',

  // Already plural or special cases
  personnel: 'personnel',
  staff: 'staff',
  criteria: 'criteria',
  data: 'data',
  media: 'media',
  series: 'series',
  species: 'species',

  // Business/domain-specific
  equipment: 'equipment',
  information: 'information',
  furniture: 'furniture',
  livestock: 'livestock',
  offspring: 'offspring',

  // Common -y endings that are irregular
  city: 'cities',
  country: 'countries',
  company: 'companies',
  facility: 'facilities',
  policy: 'policies',
  category: 'categories',

  // Common -f/-fe endings
  life: 'lives',
  wife: 'wives',
  knife: 'knives',
  leaf: 'leaves',
  shelf: 'shelves',

  // Common -us endings (Latin)
  cactus: 'cacti',
  focus: 'foci',
  nucleus: 'nuclei',
  radius: 'radii',

  // Common -is endings (Greek)
  analysis: 'analyses',
  basis: 'bases',
  crisis: 'crises',
  diagnosis: 'diagnoses',
  thesis: 'theses',

  // Common -on endings (Greek)
  criterion: 'criteria',
  phenomenon: 'phenomena',
};

/**
 * Pluralize an entity name using English pluralization rules.
 *
 * @param entity - Entity name (e.g., "Facility", "Person", "Equipment")
 * @param preserveCase - If true, preserve original casing; if false, lowercase result
 * @returns Pluralized form
 *
 * @example
 * pluralize("Facility") // "facilities"
 * pluralize("Person") // "people"
 * pluralize("Equipment") // "equipment"
 * pluralize("Policy") // "policies"
 * pluralize("Personnel") // "personnel"
 */
export function pluralize(entity: string, preserveCase = false): string {
  const lower = entity.toLowerCase();

  // Check for irregular plurals first (including already-plural words)
  if (IRREGULAR_PLURALS[lower]) {
    const plural = IRREGULAR_PLURALS[lower];
    if (preserveCase) {
      // Preserve original casing pattern
      return entity[0] === entity[0].toUpperCase()
        ? plural.charAt(0).toUpperCase() + plural.slice(1)
        : plural;
    }
    return plural;
  }

  // Standard English pluralization rules

  // Words ending in -s, -ss, -x, -z, -ch, -sh → add -es
  if (
    lower.endsWith('s') ||
    lower.endsWith('ss') ||
    lower.endsWith('x') ||
    lower.endsWith('z') ||
    lower.endsWith('ch') ||
    lower.endsWith('sh')
  ) {
    return lower + 'es';
  }

  // Words ending in consonant + y → change y to ies
  // (e.g., "city" → "cities", "policy" → "policies")
  // But NOT vowel + y (e.g., "day" → "days", "boy" → "boys")
  if (lower.endsWith('y') && !['ay', 'ey', 'iy', 'oy', 'uy'].some(v => lower.endsWith(v))) {
    return lower.slice(0, -1) + 'ies';
  }

  // Words ending in consonant + o → add -es
  // (e.g., "hero" → "heroes", "potato" → "potatoes")
  // But NOT vowel + o (e.g., "zoo" → "zoos", "studio" → "studios")
  if (lower.endsWith('o') && !['ao', 'eo', 'io', 'oo', 'uo'].some(v => lower.endsWith(v))) {
    // Common exceptions to the rule
    const exceptions = ['photo', 'piano', 'halo', 'silo'];
    if (exceptions.includes(lower)) {
      return lower + 's';
    }
    return lower + 'es';
  }

  // Words ending in -f or -fe → change to -ves
  // (e.g., "life" → "lives", "knife" → "knives")
  if (lower.endsWith('f')) {
    return lower.slice(0, -1) + 'ves';
  }
  if (lower.endsWith('fe')) {
    return lower.slice(0, -2) + 'ves';
  }

  // Default: just add -s
  return lower + 's';
}

/**
 * Singularize a plural entity name (inverse of pluralize).
 * Used for converting plural table names back to singular entity names.
 *
 * @param plural - Plural entity name
 * @returns Singular form
 *
 * @example
 * singularize("facilities") // "facility"
 * singularize("people") // "person"
 * singularize("equipment") // "equipment"
 */
export function singularize(plural: string): string {
  const lower = plural.toLowerCase();

  // Check inverse irregular plurals
  const irregularInverse = Object.entries(IRREGULAR_PLURALS).find(
    ([_sing, plur]) => plur === lower
  );
  if (irregularInverse) {
    return irregularInverse[0];
  }

  // Reverse standard rules

  // -ies → -y
  if (lower.endsWith('ies')) {
    return lower.slice(0, -3) + 'y';
  }

  // -ves → -f or -fe (ambiguous, default to -f)
  if (lower.endsWith('ves')) {
    return lower.slice(0, -3) + 'f';
  }

  // -ses, -xes, -zes, -ches, -shes → remove -es
  if (
    lower.endsWith('ses') ||
    lower.endsWith('xes') ||
    lower.endsWith('zes') ||
    lower.endsWith('ches') ||
    lower.endsWith('shes')
  ) {
    return lower.slice(0, -2);
  }

  // -oes → -o
  if (lower.endsWith('oes')) {
    return lower.slice(0, -2);
  }

  // -s → remove -s (default)
  if (lower.endsWith('s') && !lower.endsWith('ss')) {
    return lower.slice(0, -1);
  }

  // Already singular
  return lower;
}

/**
 * Add a custom irregular plural mapping.
 * Useful for domain-specific entity names.
 *
 * @param singular - Singular form
 * @param plural - Plural form
 *
 * @example
 * addIrregularPlural("ProjectWorksheet", "ProjectWorksheets")
 * addIrregularPlural("DamageAssessment", "DamageAssessments")
 */
export function addIrregularPlural(singular: string, plural: string): void {
  IRREGULAR_PLURALS[singular.toLowerCase()] = plural.toLowerCase();
}

/**
 * Get all registered irregular plurals.
 * Useful for debugging or displaying configuration.
 */
export function getIrregularPlurals(): Record<string, string> {
  return { ...IRREGULAR_PLURALS };
}
