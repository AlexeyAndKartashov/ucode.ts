/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */

export type { Options as WriteFileAtomicOptions } from 'write-file-atomic'
export { default as writeFileAtomic, sync as writeFileAtomicSync } from 'write-file-atomic'

/*
const writeFileAtomic = require('write-file-atomic');
const fs = require('fs/promises');

async function processFile(oldPath, newPath, content) {
  try {
    // Создаем новый файл атомарно
    await writeFileAtomic(newPath, content);

    // Если пути разные, удаляем старый
    if (oldPath !== newPath) {
      await fs.unlink(oldPath);
    }
  } catch (err) {
    // Здесь старый файл всё еще жив и здоров
  }
}
*/
