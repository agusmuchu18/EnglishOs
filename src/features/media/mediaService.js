import { getRecord, putRecord } from '../../db/indexedDb.js';
import { createId } from '../../utils/id.js';
import { readFileAsArrayBuffer } from '../../utils/fileReader.js';

const ALLOWED = ['image/jpeg', 'image/png', 'image/webp', 'audio/mpeg', 'audio/mp4', 'audio/webm', 'video/mp4', 'video/webm'];
const MAX_SIZE = 50 * 1024 * 1024;

export async function saveLocalMedia(file, { cardId, altText = '' } = {}) {
  if (!ALLOWED.includes(file.type)) throw new Error('Formato no permitido. Usá JPEG, PNG, WebP, MP3/MP4 o WebM.');
  if (!file.size || file.size > MAX_SIZE) throw new Error('El archivo debe pesar entre 1 byte y 50 MB.');
  const id = createId('media');
  const mediaType = file.type.startsWith('image/') ? 'image' : file.type.startsWith('audio/') ? 'audio' : 'video';
  const bytes = await readFileAsArrayBuffer(file);
  const record = { id, cardId, name: file.name, mimeType: file.type, byteSize: file.size, mediaType, altText, bytes, createdAt: new Date().toISOString() };
  await putRecord('media_metadata', record);
  return { id, name: file.name, mimeType: file.type, byteSize: file.size, mediaType, altText };
}

export async function mediaObjectURL(id) {
  const record = await getRecord('media_metadata', id);
  return record?.bytes ? URL.createObjectURL(new Blob([record.bytes], { type: record.mimeType })) : null;
}
