import type { Dict } from "./i18n";

/**
 * Fills the official Relax letterhead (public/templates/relax-letter-template.docx).
 * Only the body of word/document.xml and the document title change; header, footer, logo,
 * margins, styles and embedded fonts stay exactly as supplied. To change the template,
 * replace that file: it needs one body with its section settings (w:sectPr) at the end.
 */
export const TEMPLATE_URL = "/templates/relax-letter-template.docx";

const clean = (s: string) =>
  s
    // Characters that XML 1.0 does not allow would make Word reject the file.
    .replace(/[^\t\n\r\u0020-\uD7FF\uE000-\uFFFD\u{10000}-\u{10FFFF}]/gu, "")
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function paragraph(text: string, kind: "title" | "body") {
  const [font, size, color, extra, after, line] =
    kind === "title" ? ["Newsreader", 40, "4D3E75", "<w:i/>", 320, 264] : ["Hanken Grotesk", 22, "2A2233", "", 200, 320];
  const rpr = `<w:rPr><w:rFonts w:ascii="${font}" w:hAnsi="${font}" w:eastAsia="${font}" w:cs="${font}"/>${extra}<w:color w:val="${color}"/><w:sz w:val="${size}"/><w:szCs w:val="${size}"/></w:rPr>`;
  const runs = text.split("\n").map((l, i) => `${i ? "<w:br/>" : ""}<w:t xml:space="preserve">${clean(l)}</w:t>`).join("");
  return `<w:p><w:pPr>${kind === "title" ? "<w:keepNext/>" : "<w:widowControl/>"}<w:spacing w:before="0" w:after="${after}" w:line="${line}" w:lineRule="auto"/></w:pPr><w:r>${rpr}${runs}</w:r></w:p>`;
}

export async function buildDocx(letter: string, t: Dict): Promise<Blob> {
  const [{ default: JSZip }, res] = await Promise.all([import("jszip"), fetch(TEMPLATE_URL)]);
  if (!res.ok) throw new Error("Template missing");
  const zip = await JSZip.loadAsync(await res.arrayBuffer());
  const xml = await zip.file("word/document.xml")!.async("string");
  const body = xml.match(/^([\s\S]*<w:body>)[\s\S]*?(<w:sectPr[\s\S]*<\/w:body>[\s\S]*)$/);
  if (!body) throw new Error("Unexpected template");
  const paragraphs = letter.replace(/\r\n?/g, "\n").trim().split(/\n{2,}/);
  const content = [paragraph(t.letter.title, "title"), ...paragraphs.map((p) => paragraph(p, "body"))].join("");
  zip.file("word/document.xml", body[1] + content + body[2]);
  return zip.generateAsync({
    type: "blob", compression: "DEFLATE",
    mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  });
}
