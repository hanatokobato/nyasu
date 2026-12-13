// The card's two faces, built from the boxes. Thêm thẻ (typing and filling
// with AI) and the drafts on the suggestion page all use these, so the faces
// read the same every way.
export interface FaceBoxes {
  word?: string;
  translate?: string;
  spelling?: string;
  example?: string;
}

export const frontOf = (values: FaceBoxes) => values.example ?? '';
export const backOf = (values: FaceBoxes) =>
  `<h1>${values.word}</h1>\r\n\r\n${values.spelling}\r\n\r\n**${values.translate}**`;
