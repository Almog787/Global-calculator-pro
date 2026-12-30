import JSZip from 'jszip';

export interface ZipEntry {
  filename: string;
  content: string | Uint8Array | Blob;
}

/**
 * Packages multiple files into a single .zip archive completely in browser memory.
 */
export async function buildZipBlob(entries: ZipEntry[]): Promise<Blob> {
  const zip = new JSZip();
  for (const entry of entries) {
    const safeName = entry.filename.replace(/^[/\\]+/, '').replace(/\.\.[/\\]/g, '') || 'file.txt';
    zip.file(safeName, entry.content);
  }
  return zip.generateAsync({ type: 'blob', compression: 'DEFLATE' });
}

export async function downloadZipBundle(zipFilename: string, entries: ZipEntry[]): Promise<number> {
  const blob = await buildZipBlob(entries);
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = zipFilename.endsWith('.zip') ? zipFilename : `${zipFilename}.zip`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return blob.size;
}
