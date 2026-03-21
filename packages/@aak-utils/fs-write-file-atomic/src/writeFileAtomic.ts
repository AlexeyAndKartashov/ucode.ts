export type { Options as WriteFileAtomicOptions } from 'write-file-atomic'
export { default as writeFileAtomic, sync as writeFileAtomicSync } from 'write-file-atomic'

/*
const writeFileAtomic = require('write-file-atomic');
const fs = require('fs/promises');

async function processFile(oldPath, newPath, content) {
  try {
    // 1. Создаем новый файл (атомарно внутри себя)
    await writeFileAtomic(newPath, content);

    // 2. Если пути разные, удаляем старый
    if (oldPath !== newPath) {
      await fs.unlink(oldPath);
    }
  } catch (err) {
    console.error(`Ошибка при обработке ${oldPath}:`, err);
    // Здесь старый файл всё еще жив и здоров
  }
}
*/
