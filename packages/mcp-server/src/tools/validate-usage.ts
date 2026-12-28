import { getComponents, getParts, type PropSpecs } from '../data.js';

export const definition = {
  name: 'validate_usage',
  description: 'Validate component prop usage against the manifest. Reports errors for invalid props and warnings for missing recommended props.',
  inputSchema: {
    type: 'object' as const,
    properties: {
      component: { type: 'string', description: 'Component name.' },
      props: {
        type: 'object',
        description: 'Object of prop names and their values to validate.',
        additionalProperties: true,
      },
    },
    required: ['component', 'props'],
  },
};

/** Common HTML attributes. Manifests often leave them out, so a missing one is no proof of a mistake. */
const HTML_ATTRIBUTES = new Set(
  `id name type value defaultValue checked defaultChecked placeholder disabled required readOnly
   href target rel title lang dir role tabIndex form autoComplete autoFocus inputMode pattern
   min max step minLength maxLength onClick onChange onInput onFocus onBlur onKeyDown onKeyUp
   onSubmit onMouseEnter onMouseLeave onPointerDown onPointerUp`.split(/\s+/),
);

export function handler({ component, props }: { component: string; props: Record<string, unknown> }): object {
  const part = findPart(component);

  if (!part) {
    return { valid: false, errors: [`Component "${component}" not found.`], warnings: [] };
  }

  const { name, props: manifestProps } = part;
  if (!manifestProps) {
    return { valid: true, errors: [], warnings: [`The manifest doesn't list the props of ${name}, so they weren't checked.`] };
  }

  const errors: string[] = [];
  const warnings: string[] = [];

  // Check for unknown props
  for (const propName of Object.keys(props)) {
    if (propName === 'children' || propName === 'className' || propName === 'ref' || propName === 'labels') {
      continue; // Always allowed
    }
    if (propName.startsWith('aria-') || propName.startsWith('data-')) {
      continue; // HTML attributes always allowed
    }
    if (manifestProps[propName]) continue;
    if (HTML_ATTRIBUTES.has(propName)) {
      warnings.push(`"${propName}" is an HTML attribute that the manifest of ${name} doesn't list. Check that it passes it on.`);
    } else {
      errors.push(`Unknown prop "${propName}" on ${name}.`);
    }
  }

  // Check prop value types where possible
  for (const [propName, propValue] of Object.entries(props)) {
    const spec = manifestProps[propName];
    if (!spec) continue;

    // Check union types (e.g. "'small' | 'medium' | 'large'")
    const unionMatch = spec.type.match(/^'([^']+)'(?:\s*\|\s*'([^']+)')+$/);
    if (unionMatch && typeof propValue === 'string') {
      const allowed = spec.type
        .split('|')
        .map((s: string) => s.trim().replace(/^'|'$/g, ''));
      if (!allowed.includes(propValue)) {
        errors.push(
          `Invalid value "${propValue}" for prop "${propName}" on ${name}. Allowed: ${allowed.join(', ')}.`,
        );
      }
    }
  }

  // Warn about required props not provided
  for (const [propName, spec] of Object.entries(manifestProps)) {
    if (spec.required && !(propName in props)) {
      warnings.push(`Required prop "${propName}" is missing on ${name}.`);
    }
  }

  return { valid: errors.length === 0, errors, warnings };
}

/** Finds a component, or a part of one, such as FormLabel in FormControl. */
function findPart(component: string): { name: string; props?: PropSpecs } | undefined {
  const key = component.toLowerCase();
  const manifests = Object.values(getComponents());
  /* A component of its own wins from a part with the same name. */
  manifests.sort((a, b) => Number(b.name.toLowerCase() === key) - Number(a.name.toLowerCase() === key));
  for (const manifest of manifests) {
    const found = Object.entries(getParts(manifest)).find(([name]) => name.toLowerCase() === key);
    if (found) return { name: found[0], props: found[1] };
  }
  return undefined;
}
