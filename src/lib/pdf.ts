// Dynamic import keeps pdf-lib (~428 KB) out of any chunk that doesn't actually
// open it. Returns the module namespace; callers `await loadPdfLib()` then use
// e.g. `pdfLib.PDFDocument.load(...)`.
export const loadPdfLib = () => import("pdf-lib");
