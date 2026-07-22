import { describe, expect, it } from 'vitest';
import { readFileAsArrayBuffer, readFileAsText } from '../../src/utils/fileReader.js';

describe('lectura compatible de archivos', () => {
  it('lee un archivo JSON como texto', async () => {
    const file = new globalThis.File(['{"schema_version":"1.0"}'], 'cards.json', { type: 'application/json' });

    await expect(readFileAsText(file)).resolves.toBe('{"schema_version":"1.0"}');
  });

  it('lee multimedia como bytes', async () => {
    const file = new globalThis.File([new Uint8Array([1, 2, 3])], 'image.png', { type: 'image/png' });
    const bytes = await readFileAsArrayBuffer(file);

    expect([...new Uint8Array(bytes)]).toEqual([1, 2, 3]);
  });
});
