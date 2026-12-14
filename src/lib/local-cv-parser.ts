import "server-only";

import { createCanvas } from "@napi-rs/canvas";
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";
import type { PDFDocumentProxy, PDFPageProxy } from "pdfjs-dist";
import { createWorker, type Worker } from "tesseract.js";

const MAX_PAGES = 50;
const MAX_TEXT_LENGTH = 80_000;
const MIN_PAGE_TEXT_LENGTH = 30;
const MAX_OCR_PAGE_DIMENSION = 2400;
const OCR_SCALE = 2;

export class LocalCvProcessingError extends Error {
  constructor(
    message: string,
    readonly status = 422
  ) {
    super(message);
    this.name = "LocalCvProcessingError";
  }
}

export async function extractLocalCvText(bytes: Uint8Array): Promise<string> {
  let document: PDFDocumentProxy | undefined;
  let ocrWorker: Worker | undefined;

  try {
    const loadingTask = getDocument({
      data: bytes,
      isEvalSupported: false,
      disableFontFace: true,
      useSystemFonts: true,
    });
    document = await loadingTask.promise;

    if (document.numPages > MAX_PAGES) {
      throw new LocalCvProcessingError(
        `This PDF has ${document.numPages} pages. The local parser supports up to ${MAX_PAGES}.`,
        413
      );
    }

    const pages: string[] = [];
    for (let pageNumber = 1; pageNumber <= document.numPages; pageNumber += 1) {
      const page = await document.getPage(pageNumber);
      try {
        const content = await page.getTextContent();
        let pageText = content.items
          .map((item) => {
            if (!("str" in item) || typeof item.str !== "string") return "";
            return `${item.str}${item.hasEOL ? "\n" : " "}`;
          })
          .join("");

        if (pageText.trim().length < MIN_PAGE_TEXT_LENGTH) {
          const image = await renderPageForOcr(page);
          try {
            ocrWorker ??= await createWorker("eng");
            pageText = (await ocrWorker.recognize(image)).data.text;
          } catch (error) {
            console.error("Local CV OCR failed", getErrorDetails(error));
            throw new LocalCvProcessingError(
              "Local OCR could not run. Check your internet connection and try again.",
              503
            );
          }
        }

        pages.push(pageText);
      } finally {
        await page.cleanup();
      }
    }

    const text = normalizeText(pages.join("\n"));
    if (!text) {
      throw new LocalCvProcessingError(
        "No readable text was found, even after OCR. Check that the PDF is clear and contains English text."
      );
    }

    return text;
  } catch (error) {
    if (error instanceof LocalCvProcessingError) throw error;
    const details = getErrorDetails(error);
    console.error("Local CV PDF parsing failed", details);

    if (details.name === "PasswordException") {
      throw new LocalCvProcessingError(
        "This PDF is password-protected. Remove its password and upload it again."
      );
    }

    if (details.message.includes("Setting up fake worker failed")) {
      throw new LocalCvProcessingError(
        "The local PDF parser could not start. Restart the development server and try again.",
        503
      );
    }

    throw new LocalCvProcessingError(
      "The PDF could not be opened. It may be damaged or use an unsupported format. Re-export it as a new PDF and try again."
    );
  } finally {
    try {
      if (ocrWorker) await ocrWorker.terminate();
    } finally {
      if (document) await document.destroy();
    }
  }
}

async function renderPageForOcr(page: PDFPageProxy): Promise<Buffer> {
  const pageViewport = page.getViewport({ scale: 1 });
  const scale = Math.min(
    OCR_SCALE,
    MAX_OCR_PAGE_DIMENSION / Math.max(pageViewport.width, pageViewport.height)
  );
  const viewport = page.getViewport({ scale });
  const canvas = createCanvas(Math.ceil(viewport.width), Math.ceil(viewport.height));

  try {
    await page.render({
      // PDF.js uses the DOM context type; napi-rs provides its Node equivalent.
      canvasContext: canvas.getContext("2d") as unknown as CanvasRenderingContext2D,
      viewport,
    }).promise;
    return canvas.toBuffer("image/png");
  } finally {
    canvas.width = 0;
    canvas.height = 0;
  }
}

function getErrorDetails(error: unknown): { name: string; message: string } {
  if (error instanceof Error) {
    return { name: error.name, message: error.message };
  }
  return { name: "UnknownError", message: String(error) };
}

function normalizeText(text: string): string {
  return text
    .replace(/\u00a0/g, " ")
    .replace(/\r/g, "\n")
    .replace(/[ \t]+/g, " ")
    .replace(/[ \t]*\n[ \t]*/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .slice(0, MAX_TEXT_LENGTH)
    .trim();
}
