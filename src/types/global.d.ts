// Types available in every file without an import. Keep this file free of import/export,
// or TypeScript treats it as a module and the types are no longer global.

/** A node in a rich text field from the CMS (Lexical), reduced to what's needed to read its text */
type TextNode = { text?: string; children?: TextNode[] };
