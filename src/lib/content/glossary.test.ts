import { describe, expect, it } from 'vitest';
import { GLOSSARY, linkGlossary } from './glossary';
import { inlineMd } from '../markdown';

describe('glosario', () => {
  it('envuelve solo la primera aparición y respeta <code>', () => {
    const h = linkGlossary(inlineMd('El **cutoff** abre el filtro. Sube el cutoff y `cutoff`.'), 'es');
    expect(h.match(/data-gl="cutoff"/g)).toHaveLength(1);
    expect(h).toContain('<code>cutoff</code>');
  });
  it('no corta palabras y funciona en inglés', () => {
    expect(linkGlossary('submarino', 'es')).not.toContain('data-gl');
    expect(linkGlossary('The envelope', 'en')).toContain('data-gl="envolvente"');
  });
  it('ids únicos', () => {
    expect(new Set(GLOSSARY.map((e) => e.id)).size).toBe(GLOSSARY.length);
  });
});
