// Convierte una data URL de imagen ("data:image/webp;base64,...") en bytes y tipo MIME.
export interface DecodedImage {
  contentType: string;
  bytes: Buffer;
}

export function decodeImageDataUrl(dataUrl: string): DecodedImage | null {
  const match = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
  if (!match) return null;
  return { contentType: match[1], bytes: Buffer.from(match[2], 'base64') };
}
