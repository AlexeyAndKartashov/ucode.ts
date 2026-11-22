/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */

// import MagicString from 'magic-string'
// import { diffChars } from 'diff'

// const magicString = new MagicString(source);
// const changes = diffChars(source, result);

// if (changes && changes.length > 0) {
//   let idx = 0;

//   changes.forEach((part) => {
//     if (part.added) {
//       magicString.prependLeft(idx, part.value);
//       idx -= part.count;
//     } else if (part.removed) {
//       magicString.remove(idx, idx + part.count);
//     }

//     idx += part.count;
//   });
// }

// return {
//   code: magicString.toString(),
//   map: magicString.generateMap({
//     hires: true,
//   }),
// }
