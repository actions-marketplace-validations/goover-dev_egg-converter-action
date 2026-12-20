import yaml from 'js-yaml';

function parseMaybeJson(value, fallback) {
  if (value === null || value === undefined) return fallback;
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!trimmed) return fallback;
    try {
      return JSON.parse(trimmed);
    } catch {
      return fallback;
    }
  }
  return value;
}

function normalizeRulesArray(rules) {
  if (Array.isArray(rules)) {
    return rules.map((r) => String(r).trim()).filter(Boolean);
  }
  if (typeof rules === 'string' && rules.trim() !== '') {
    return rules.split('|').map((r) => r.trim()).filter(Boolean);
  }
  return ['nullable', 'string'];
}

function normalizeRulesString(rules) {
  return normalizeRulesArray(rules).join('|');
}

function normalizeStartupCommands(egg) {
  if (egg.startup_commands && typeof egg.startup_commands === 'object' && !Array.isArray(egg.startup_commands)) {
    const entries = Object.entries(egg.startup_commands).filter(([, v]) => typeof v === 'string' && v.trim() !== '');
    if (entries.length > 0) {
      return Object.fromEntries(entries);
    }
  }
  if (typeof egg.startup === 'string' && egg.startup.trim() !== '') {
    return { Default: egg.startup };
  }
  return { Default: '' };
}

function primaryStartupString(egg) {
  const map = normalizeStartupCommands(egg);
  if (typeof map.Default === 'string') return map.Default;
  const first = Object.values(map)[0];
  return typeof first === 'string' ? first : '';
}

function normalizeStringArray(value) {
  if (Array.isArray(value)) return value.map(String);
  return [];
}

/**
 * Parse a Pelican YAML or JSON egg string and verify it is a Pelican egg.
 */
export function parsePelicanEgg(content) {
  const doc = yaml.load(content);
  if (!doc || typeof doc !== 'object') return null;
  const version = String(doc?.meta?.version ?? '');
  if (!version.startsWith('PLCN_')) return null;
  if (!doc.name || !doc.scripts?.installation) return null;
  return doc;
}

/**
 * Convert a parsed Pelican egg object to Pterodactyl PTDL_v2 JSON object.
 */
export function toPterodactyl(egg, { updateUrl = null } = {}) {
  const filesObj = parseMaybeJson(egg.config?.files, {});
  const startupObj = parseMaybeJson(egg.config?.startup, {});
  const logsObj = parseMaybeJson(egg.config?.logs, {});

  const features = normalizeStringArray(egg.features);
  const fileDenylist = normalizeStringArray(egg.file_denylist);

  return {
    _comment: 'DO NOT EDIT: FILE GENERATED AUTOMATICALLY BY EGG-CONVERTER-ACTION',
    meta: {
      version: 'PTDL_v2',
      update_url: updateUrl,
    },
    exported_at: egg.exported_at || new Date().toISOString().replace(/\.\d{3}Z$/, '+00:00'),
    name: egg.name,
    author: egg.author || 'eggs@goover.dev',
    description: egg.description || '',
    features: features.length > 0 ? features : null,
    docker_images: egg.docker_images && typeof egg.docker_images === 'object' ? egg.docker_images : {},
    file_denylist: fileDenylist,
    startup: primaryStartupString(egg),
    config: {
      files: JSON.stringify(filesObj, null, 4),
      startup: JSON.stringify(startupObj, null, 4),
      logs: JSON.stringify(logsObj),
      stop: egg.config?.stop ?? '^C',
    },
    scripts: {
      installation: {
        script: String(egg.scripts?.installation?.script ?? '').replace(/\r\n/g, '\n'),
        container: egg.scripts?.installation?.container || 'ghcr.io/pelican-eggs/installers:debian',
        entrypoint: egg.scripts?.installation?.entrypoint || 'bash',
      },
    },
    variables: (Array.isArray(egg.variables) ? egg.variables : []).map((v) => ({
      name: v.name || '',
      description: v.description || '',
      env_variable: v.env_variable || '',
      default_value: v.default_value === null || v.default_value === undefined ? '' : String(v.default_value),
      user_viewable: Boolean(v.user_viewable),
      user_editable: Boolean(v.user_editable),
      rules: normalizeRulesString(v.rules),
      field_type: v.field_type || 'text',
    })),
  };
}

/**
 * Convert a parsed Pelican egg object to native Calagopus ExportedNestEgg JSON object.
 */
export function toCalagopus(egg, { updateUrl = null } = {}) {
  const filesObj = parseMaybeJson(egg.config?.files, {});
  const startupObj = parseMaybeJson(egg.config?.startup, {});
  const features = normalizeStringArray(egg.features);
  const fileDenylist = normalizeStringArray(egg.file_denylist);

  const result = {
    _comment: 'DO NOT EDIT: FILE GENERATED AUTOMATICALLY BY EGG-CONVERTER-ACTION',
    meta: {
      version: 'CALA_v1',
      update_url: updateUrl,
    },
    exported_at: egg.exported_at || new Date().toISOString().replace(/\.\d{3}Z$/, '+00:00'),
    author: egg.author || 'eggs@goover.dev',
    name: egg.name,
    description: egg.description || '',
    features,
    docker_images: egg.docker_images && typeof egg.docker_images === 'object' ? egg.docker_images : {},
    file_denylist: fileDenylist,
    startup_commands: normalizeStartupCommands(egg),
    config: {
      files: filesObj,
      startup: startupObj,
      stop: egg.config?.stop ?? '^C',
    },
    scripts: {
      installation: {
        script: String(egg.scripts?.installation?.script ?? '').replace(/\r\n/g, '\n'),
        container: egg.scripts?.installation?.container || 'ghcr.io/pelican-eggs/installers:debian',
        entrypoint: egg.scripts?.installation?.entrypoint || 'bash',
      },
    },
    variables: (Array.isArray(egg.variables) ? egg.variables : []).map((v, idx) => ({
      name: v.name || '',
      description: v.description || '',
      env_variable: v.env_variable || '',
      default_value: v.default_value === null || v.default_value === undefined ? '' : String(v.default_value),
      user_viewable: Boolean(v.user_viewable),
      user_editable: Boolean(v.user_editable),
      rules: normalizeRulesArray(v.rules),
      order: typeof v.sort === 'number' ? v.sort : idx + 1,
    })),
  };

  if (egg.uuid) {
    result.uuid = egg.uuid;
  }

  return result;
}
