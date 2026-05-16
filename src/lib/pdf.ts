import * as pdfLib from "pdf-lib";

export async function loadPdfLib(): Promise<typeof pdfLib> {
  return pdfLib;
}
