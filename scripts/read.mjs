import { closeSync, constants, fstatSync, openSync, readSync } from 'node:fs'

const flags = constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK

// Check and read the same descriptor. Bound the read even if the file grows.
export function readRegular(path, limit) {
  const fd = openSync(path, flags)
  try {
    const metadata = fstatSync(fd)
    if (!metadata.isFile() || metadata.size > limit || metadata.mode & 0o111) {
      throw new Error('Expected a small non-executable regular file')
    }
    const data = Buffer.alloc(metadata.size + 1)
    let size = 0
    while (size < data.length) {
      const n = readSync(fd, data, size, data.length - size, null)
      if (!n) break
      size += n
    }
    if (size !== metadata.size) throw new Error('File changed while reading')
    return data.subarray(0, size)
  } finally {
    closeSync(fd)
  }
}
