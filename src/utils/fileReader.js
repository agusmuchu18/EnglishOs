function readFile(file, method) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.addEventListener('load', () => resolve(reader.result), { once: true });
    reader.addEventListener('error', () => reject(reader.error ?? new Error('No pudimos leer el archivo seleccionado.')), { once: true });
    reader.addEventListener('abort', () => reject(new Error('La lectura del archivo fue cancelada.')), { once: true });
    reader[method](file);
  });
}

export async function readFileAsText(file) {
  const result = await readFile(file, 'readAsText');
  return typeof result === 'string' ? result : '';
}

export async function readFileAsArrayBuffer(file) {
  const result = await readFile(file, 'readAsArrayBuffer');
  if (!(result instanceof ArrayBuffer)) throw new Error('El archivo no devolvió datos binarios válidos.');
  return result;
}
