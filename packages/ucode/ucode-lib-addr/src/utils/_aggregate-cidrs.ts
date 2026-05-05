// @ts-nocheck
import { flow, isNumber } from 'ucode-lib-loudash'
import { type Cidr4, type Cidr4Arr, getCidrArr } from '../base/cidr.uc.ts'
import { ip4ToNum, numToIp4 } from '../base/ip.uc.ts'
import { netmask2prefix } from '../base/ipPrefix.uc.ts'

/*
Алгоритм поиска общего префикса (Common Prefix).
1. Поиск общего префикса (берем два числа и смотрим, сколько бит слева у них совпадают).
*/
/**
 * Поиск длины общего префикса двух IPv4 чисел.
 * Т.к. в ucode числа 64-битные, обычный XOR (^) безопасен.
 */
function getCommonPrefixLength(a: number, b: number): number {
  // XOR дает разницу. Накладываем маску 32 бита на всякий случай.
  let diff = (a ^ b) & 0xffffffff
  if (diff === 0) return 32

  let prefix = 32
  // Считаем лидирующие нули. Пока diff не станет 0,
  // сдвигаем вправо и уменьшаем префикс.
  while (diff > 0) {
    diff = diff >> 1
    prefix--
  }
  return prefix
}

/*
2. Алгоритм агрегации (CIDR Aggregator)
- Сортируем сети по возрастанию.
- Идем по списку и пытаемся "склеить" текущую сеть со следующей.
- Склеивание возможно, только если:
  - Префиксы одинаковы.
  - Они стоят вплотную друг к другу.
  - Общий префикс на 1 меньше текущего (объединяем две /24 в одну /23).
  - Результат выровнен (адрес сети делится на новый размер блока)
*/

export function aggregateCidr4(cidrs: (Cidr4 | Cidr4Arr)[]): Cidr4Arr[] {
  // 1. Нормализация и сортировка
  const items = flow(
    () =>
      map(cidrs, (c) => {
        const arr = getCidrArr(c)
        const [ipArr, mop] = arr
        return {
          start: ip4ToNum(ipArr),
          prefix: isNumber(mop) ? mop : netmask2prefix(mop)!,
        }
      }),
    // Сортируем: сначала по адресу, потом по размеру сети (от больших к меньшим)
    (_) => sort(_, (a, b) => a.start - b.start || a.prefix - b.prefix),
  )()

  // 2. Убираем вложенные (Redundant)
  const unique: typeof items = []
  for (let i = 0; i < length(items); i++) {
    const current = items[i]
    const lastIdx = length(unique) - 1

    if (lastIdx < 0) {
      push(unique, current)
      continue
    }

    const last = unique[lastIdx]
    const lastEnd = last.start + 2 ** (32 - last.prefix) - 1
    const currentEnd = current.start + 2 ** (32 - current.prefix) - 1

    if (current.start >= last.start && currentEnd <= lastEnd) {
      continue
    }
    push(unique, current)
  }

  // 3. Склеивание (Summarization)
  // используем накопитель и перезаписываем его
  let result: Cidr4Arr[] = []
  let i = 0
  const uLen = length(unique)

  while (i < uLen) {
    let current = unique[i]
    let canMerge = true

    while (canMerge && i + 1 < uLen) {
      let next = unique[i + 1]
      let commonPrefix = getCommonPrefixLength(current.start, next.start)
      let newSize = 2 ** (32 - commonPrefix)

      // Те же условия агрегации
      if (current.prefix === next.prefix && commonPrefix === current.prefix - 1 && current.start % newSize === 0) {
        // Склеиваем: обновляем current и переходим к следующему элементу
        current = { start: current.start, prefix: commonPrefix }
        i++
      } else {
        canMerge = false
      }
    }

    push(result, [iptoarr(numToIp4(current.start)), current.prefix])
    i++
  }

  return result
}
