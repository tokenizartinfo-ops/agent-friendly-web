import {Gunzip, gzipSync} from 'fflate';

// A single implementation makes the canonical gzip portable between the
// Node compiler and the Worker. A host-provided gzip encoder is not part of
// the candidate's byte identity.
export function encodeFiniteCandidateGzip(bytes) {
  return gzipSync(bytes, {level: 9, mtime: 0});
}

// The caller has already bounded both the compressed input and the exact
// decoded size. Feeding small pieces also bounds the inflater's pending output.
export function decodeFiniteCandidateGzip(compressed, expectedSize) {
  const bytes = new Uint8Array(expectedSize);
  let written = 0;
  let finished = false;
  const inflater = new Gunzip((chunk, final) => {
    if (finished || chunk.length > bytes.length - written) {
      throw Error('Finite candidate gzip size mismatch');
    }
    bytes.set(chunk, written);
    written += chunk.length;
    finished = final;
  });

  const chunkSize = 1024;
  for (let offset = 0; offset < compressed.length; offset += chunkSize) {
    const end = Math.min(offset + chunkSize, compressed.length);
    inflater.push(compressed.subarray(offset, end), end === compressed.length);
  }
  if (!finished || written !== expectedSize) {
    throw Error('Finite candidate gzip size mismatch');
  }
  return bytes;
}
