import { PDFDocument } from 'pdf-lib';

/**
 * Extract metadata from PDF files
 * @param {File} file - PDF file object
 * @returns {Promise<object>} Extracted metadata
 */
export async function extractPdfMetadata(file) {
  try {
    // Read file as ArrayBuffer
    const arrayBuffer = await file.arrayBuffer();

    // Load PDF document
    const pdfDoc = await PDFDocument.load(arrayBuffer, {
      updateMetadata: false,
    });

    // Get basic PDF information
    const pageCount = pdfDoc.getPageCount();

    // Extract metadata
    const title = pdfDoc.getTitle();
    const author = pdfDoc.getAuthor();
    const subject = pdfDoc.getSubject();
    const keywords = pdfDoc.getKeywords();
    const producer = pdfDoc.getProducer();
    const creator = pdfDoc.getCreator();
    const creationDate = pdfDoc.getCreationDate();
    const modificationDate = pdfDoc.getModificationDate();

    // Build metadata object
    const metadata = {
      // File information
      fileName: file.name,
      fileSize: file.size,
      fileType: file.type,
      pageCount: pageCount,

      // PDF metadata
      title: title || undefined,
      author: author || undefined,
      subject: subject || undefined,
      keywords: keywords || undefined,
      producer: producer || undefined,
      creator: creator || undefined,
      creationDate: creationDate || undefined,
      modificationDate: modificationDate || undefined,

      // PDF version (extracted from the document)
      pdfVersion: getPdfVersion(arrayBuffer),
    };

    // Remove undefined values
    Object.keys(metadata).forEach(key => {
      if (metadata[key] === undefined) {
        delete metadata[key];
      }
    });

    return metadata;
  } catch (error) {
    console.error('Error extracting PDF metadata:', error);

    // Return basic file information even if PDF parsing fails
    return {
      fileName: file.name,
      fileSize: file.size,
      fileType: file.type,
      error: 'Could not extract metadata from this PDF',
    };
  }
}

/**
 * Extract PDF version from file header
 * @param {ArrayBuffer} arrayBuffer - PDF file data
 * @returns {string|null} PDF version (e.g., "1.7")
 */
function getPdfVersion(arrayBuffer) {
  try {
    // Read first 8 bytes which should contain "%PDF-X.Y"
    const bytes = new Uint8Array(arrayBuffer.slice(0, 8));
    const header = String.fromCharCode(...bytes);

    // Extract version using regex
    const match = header.match(/%PDF-(\d+\.\d+)/);
    return match ? match[1] : null;
  } catch (error) {
    console.error('Error extracting PDF version:', error);
    return null;
  }
}
