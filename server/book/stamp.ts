import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';

export async function stampPdf(source: Uint8Array, buyer: string): Promise<Uint8Array> {
  const doc = await PDFDocument.load(source);
  const font = await doc.embedFont(StandardFonts.Helvetica);
  // The built-in font only covers Latin characters.
  const line = `Licensed to ${buyer.replace(/[^\x20-\x7e]/g, '?')}. Please do not share.`;
  for (const page of doc.getPages()) {
    const size = 7;
    const x = (page.getWidth() - font.widthOfTextAtSize(line, size)) / 2;
    page.drawText(line, { x, y: 10, size, font, color: rgb(0.5, 0.5, 0.5) });
  }
  return doc.save();
}
