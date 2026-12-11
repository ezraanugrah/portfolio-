// Last step of the build: gives the printed PDF its document details
// (title, author, language) and a list of bookmarks, one per section.
// Chromium's own bookmarks are not used: it makes one for every heading and
// glues the lines of a wrapped heading together without a space.
import { PDFDocument, PDFHexString, PDFName, PDFNull, PDFNumber } from "pdf-lib";

/**
 * @param bytes    the PDF as printed
 * @param details  { title, author, subject, creator, language }
 * @param outline  [{ title, page (from 1), top (points from the page's top) }]
 */
export async function finishPdf(bytes, details, outline) {
  const pdf = await PDFDocument.load(bytes, { updateMetadata: false });
  pdf.setTitle(details.title, { showInWindowTitleBar: true });
  pdf.setAuthor(details.author);
  pdf.setSubject(details.subject);
  pdf.setCreator(details.creator);
  pdf.setLanguage(details.language);

  const context = pdf.context;
  const pages = pdf.getPages();
  const rootRef = context.nextRef();
  const refs = outline.map(() => context.nextRef());
  outline.forEach((entry, i) => {
    const page = pages[entry.page - 1];
    const item = context.obj({
      Title: PDFHexString.fromText(entry.title),
      Parent: rootRef,
      // Go to the section's top, keeping the reader's own zoom.
      Dest: [page.ref, PDFName.of("XYZ"), PDFNull, PDFNumber.of(Math.round(page.getHeight() - entry.top)), PDFNull],
    });
    if (i > 0) item.set(PDFName.of("Prev"), refs[i - 1]);
    if (i < refs.length - 1) item.set(PDFName.of("Next"), refs[i + 1]);
    context.assign(refs[i], item);
  });
  context.assign(rootRef, context.obj({ Type: "Outlines", First: refs[0], Last: refs[refs.length - 1], Count: refs.length }));
  pdf.catalog.set(PDFName.of("Outlines"), rootRef);

  // Plain cross-reference table (no object streams): every reader opens it.
  return pdf.save({ useObjectStreams: false });
}
