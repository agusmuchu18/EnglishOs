import { beforeEach, describe, expect, it } from 'vitest';
import { deleteRecord, getAllRecords, putRecord } from '../../src/db/indexedDb.js';

describe('IndexedDB local', () => {
  beforeEach(async () => {
    const items = await getAllRecords('entities');
    await Promise.all(items.map((item) => deleteRecord('entities', item.id)));
  });

  it('persiste entidades aunque la capa de UI se vuelva a renderizar', async () => {
    await putRecord('entities', { id: 'card-1', type: 'card', front: 'hello' });
    expect(await getAllRecords('entities')).toEqual([{ id: 'card-1', type: 'card', front: 'hello' }]);
  });
});
