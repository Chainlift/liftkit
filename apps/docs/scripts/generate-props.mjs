// Generates the API reference data for component docs pages from the real types.
//
//   node scripts/generate-props.mjs select dialog      (or: pnpm docs:props select dialog)
//
// For each exported part of a LiftKit component (e.g. Select, SelectTrigger), it reads:
//   - the props, from the wrapper's props type (descriptions are Markdown, as Base UI writes them; short type names
//     like `Side` are spelled out, see readableType): props declared in @base-ui/react are marked "base-ui", props declared in
//     LiftKit's own source are marked "liftkit", and props inherited from React's types (every HTML attribute) are
//     skipped;
//   - the part's description and the element it renders, from the JSDoc of the Base UI part the wrapper renders;
//   - data attributes and CSS variables, from the *DataAttributes.d.ts and *CssVars.d.ts files next to that part.
// It writes content/components/<slug>/props.generated.json. The page merges it with meta.ts; hand-written entries win.
//
// Uses the TypeScript compiler API. In this app `typescript` is the TS 6 compatibility package, which has the API.

import fs from "node:fs";
import path from "node:path";
import ts from "typescript";

const DOCS = path.resolve(import.meta.dirname, "..");
const LIB = path.resolve(DOCS, "../../packages/liftkit");
const COMPONENTS = path.join(LIB, "src/components");

const slugs = process.argv.slice(2);
if (slugs.length === 0) {
  console.error("Usage: node scripts/generate-props.mjs <slug> [<slug> ...]");
  process.exit(1);
}

const config = ts.readConfigFile(path.join(LIB, "tsconfig.json"), ts.sys.readFile);
const parsedConfig = ts.parseJsonConfigFileContent(config.config, ts.sys, LIB);
const program = ts.createProgram(parsedConfig.fileNames, parsedConfig.options);
const checker = program.getTypeChecker();

const baseUiPackage = JSON.parse(
  fs.readFileSync(path.join(LIB, "node_modules/@base-ui/react/package.json"), "utf8"),
);

const isBaseUi = (file) => file.includes(`${path.sep}@base-ui${path.sep}react${path.sep}`);
const isLiftKit = (file) => file.startsWith(path.join(LIB, "src") + path.sep);

/** "alert-dialog" -> "AlertDialog" */
const pascal = (slug) => slug.replace(/(^|-)(\w)/g, (_, __, c) => c.toUpperCase());

/**
 * JSDoc text as Markdown: Base UI's descriptions use lists and backticks, which the docs render. Keeps line breaks
 * (a list needs them), drops trailing spaces and runs of blank lines.
 */
function cleanMarkdown(text) {
  return text
    .split("\n")
    .map((line) => line.trimEnd())
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/** One line, without the trailing "| undefined" every optional prop carries. */
function cleanType(text) {
  return text
    .replace(/\s+/g, " ")
    .replace(/\s*\|\s*undefined\b/g, "")
    .replace(/^undefined\s*\|\s*/, "")
    .trim();
}

function jsDocTag(node, name) {
  const tag = ts.getJSDocTags(node).find((t) => t.tagName.text === name);
  if (!tag) return undefined;
  const text = ts.getTextOfJSDocComment(tag.comment);
  return text?.trim() || undefined;
}

/**
 * The Base UI part a wrapper renders: the `Something.Part` JSX element that receives the wrapper's rest props
 * (`{...props}`), since a wrapper like TooltipContent renders Portal > Positioner > Popup and passes its props to one of
 * them. Falls back to the first `Something.Part` element.
 */
function findPartTag(fn) {
  const param = fn.parameters[0];
  let restName;
  if (param && ts.isIdentifier(param.name)) restName = param.name.text;
  else if (param && ts.isObjectBindingPattern(param.name)) {
    const rest = param.name.elements.find((e) => e.dotDotDotToken);
    if (rest && ts.isIdentifier(rest.name)) restName = rest.name.text;
  }
  let first;
  let spreadTarget;
  const visit = (n) => {
    if (spreadTarget) return;
    if ((ts.isJsxOpeningElement(n) || ts.isJsxSelfClosingElement(n)) && ts.isPropertyAccessExpression(n.tagName)) {
      first ??= n.tagName;
      const spreads = n.attributes.properties.some(
        (a) => ts.isJsxSpreadAttribute(a) && ts.isIdentifier(a.expression) && a.expression.text === restName,
      );
      if (restName && spreads) spreadTarget = n.tagName;
    }
    ts.forEachChild(n, visit);
  };
  visit(fn.body);
  return spreadTarget ?? first;
}

function resolveSymbol(symbol) {
  return symbol && symbol.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol;
}

/** Splits a Base UI part's JSDoc into its description and the element it renders (null: it renders none). */
function describePart(symbol) {
  const doc = ts.displayPartsToString(symbol.getDocumentationComment(checker));
  let renders;
  const rendersMatch = doc.match(/Renders an? `([^`]+)` element\.?/);
  if (rendersMatch) renders = rendersMatch[1];
  else if (/Doesn['’]t render its own HTML element/.test(doc)) renders = null;
  const description = doc
    .split("\n")
    .filter((line) => !/^Documentation:/.test(line.trim()))
    .join(" ")
    .replace(/Renders an? `[^`]+` element\.?/, "")
    .replace(/Doesn['’]t render its own HTML element\.?/, "")
    .replace(/\s+/g, " ")
    .trim();
  return { description: description || undefined, renders };
}

/** `export declare const x = "data-x";` entries with their JSDoc, from a *DataAttributes.d.ts or *CssVars.d.ts file. */
function readConstantsFile(file) {
  const source = ts.createSourceFile(file, fs.readFileSync(file, "utf8"), ts.ScriptTarget.Latest, true);
  const entries = [];
  for (const statement of source.statements) {
    if (!ts.isVariableStatement(statement)) continue;
    for (const decl of statement.declarationList.declarations) {
      if (!decl.initializer || !ts.isStringLiteral(decl.initializer)) continue;
      const docs = ts.getJSDocCommentsAndTags(decl).filter(ts.isJSDoc);
      const description = cleanMarkdown(docs.map((d) => ts.getTextOfJSDocComment(d.comment) ?? "").join("\n\n"));
      const typeTag = ts.getJSDocTags(decl).find((t) => t.tagName.text === "type");
      const type = typeTag?.typeExpression ? cleanType(typeTag.typeExpression.type.getText(source)) : undefined;
      entries.push({ name: decl.initializer.text, ...(type ? { type } : {}), description: description || undefined });
    }
  }
  return entries;
}

function readPartFiles(partFile, suffix) {
  const dir = path.dirname(partFile);
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(`${suffix}.d.ts`))
    .flatMap((f) => readConstantsFile(path.join(dir, f)));
}

const PRINT =
  ts.TypeFormatFlags.NoTruncation |
  ts.TypeFormatFlags.UseSingleQuotesForStringLiteralType |
  ts.TypeFormatFlags.UseAliasDefinedOutsideCurrentScope;
const isLiteral = (t) =>
  (t.flags & (ts.TypeFlags.StringLiteral | ts.TypeFlags.NumberLiteral | ts.TypeFlags.BooleanLiteral)) !== 0;

/**
 * The union members of a type, printed, with `undefined` dropped and `false | true` shown as `boolean`.
 * Each member keeps its own name (an interface, another alias) and isn't expanded further.
 */
function unionMembers(type) {
  const members = (type.isUnion() ? type.types : [type]).filter((t) => !(t.flags & ts.TypeFlags.Undefined));
  const printed = [];
  let bool = false;
  for (const m of members) {
    if (m.flags & ts.TypeFlags.BooleanLiteral) {
      if (!bool) printed.push("boolean");
      bool = true;
    } else printed.push(checker.typeToString(m, undefined, PRINT));
  }
  return { members, printed };
}

/** Longest expansion of a named type the table shows; a longer one keeps its name. */
const MAX_EXPANDED = 120;
/** A list of plain values reads more easily than other types, so it may be longer (12 font classes fit; 1,600 icon names don't). */
const MAX_LITERALS = 200;

/**
 * One member of a declared prop type, as a reader needs it. A name that stands for something else is spelled out:
 * an alias of a union (`Side`, `Align`, `SelectFontClass`, `Padding`) becomes its members when they're all literal
 *   values, or when the result is short and says more than the name did (some member is a literal, a primitive or an
 *   object; `SideFlipMode | SideShiftMode` would only trade one name for two, so `CollisionAvoidance` stays).
 * Anything else (function types, interfaces like `HTMLElement`, React's aliases like `React.Ref`) keeps the source
 * text.
 */
/** A type parameter (`Multiple`, `Value`) as its constraint (`boolean`), or `any` when it has none. */
function typeParameterText(type) {
  const constraint = checker.getBaseConstraintOfType(type);
  if (!constraint || constraint.flags & ts.TypeFlags.Unknown || constraint === type) return "any";
  return unionMembers(constraint).printed.join(" | ");
}

function containsTypeParameter(node) {
  let found = false;
  const visit = (n) => {
    if (found) return;
    if (ts.isTypeReferenceNode(n) && checker.getTypeFromTypeNode(n).flags & ts.TypeFlags.TypeParameter) found = true;
    else ts.forEachChild(n, visit);
  };
  visit(node);
  return found;
}

/** Aliases from React's or the DOM's types (`React.Ref`) keep their well-known names. */
const isOwnAlias = (type) => {
  const file = type.aliasSymbol?.declarations?.[0]?.getSourceFile().fileName ?? "";
  return !file.includes(`${path.sep}@types${path.sep}`) && !file.includes(`${path.sep}typescript${path.sep}lib${path.sep}`);
};

/**
 * The prop's type as TypeScript resolves it where the wrapper uses it, for a declared type with type parameters in it:
 * Base UI's shared `State` becomes the part's own (`SelectTriggerState`), Dialog's `Payload` becomes `unknown`. Type
 * parameters still left are the wrapper's own generics (Select's `Value`, `Multiple`), replaced by their constraint.
 */
function instantiatedType(symbol, param, fn) {
  let text = checker.typeToString(
    checker.getTypeOfSymbolAtLocation(symbol, param),
    param,
    ts.TypeFormatFlags.NoTruncation |
      ts.TypeFormatFlags.UseSingleQuotesForStringLiteralType |
      ts.TypeFormatFlags.UseAliasDefinedOutsideCurrentScope,
  );
  for (const tp of fn.typeParameters ?? []) {
    text = text.replace(new RegExp(`\\b${tp.name.text}\\b`, "g"), typeParameterText(checker.getTypeAtLocation(tp)));
  }
  // React.ReactElement's default type arguments, spelled out by the checker, add nothing
  return text.replace(/React\.ReactElement<unknown, string \| React\.JSXElementConstructor<any>>/g, "React.ReactElement");
}

function readableMember(node) {
  const text = node.getText(node.getSourceFile());
  // `InputProps["fontClass"]` only points at another type: always resolve it, unless the result is too long
  if (ts.isIndexedAccessTypeNode(node)) {
    // Prefer the type as written on the prop it points at (keeps names like `Input.ChangeEventDetails`)
    const index = node.indexType;
    if (ts.isLiteralTypeNode(index) && ts.isStringLiteral(index.literal)) {
      const target = checker.getPropertyOfType(checker.getTypeFromTypeNode(node.objectType), index.literal.text);
      const targetDecl = target?.valueDeclaration ?? target?.declarations?.[0];
      if (targetDecl?.type) return readableType(targetDecl.type);
    }
    const { members, printed } = unionMembers(checker.getTypeFromTypeNode(node));
    const joined = cleanType(printed.join(" | "));
    return joined.length <= (members.every(isLiteral) ? MAX_LITERALS : MAX_EXPANDED) ? joined : text;
  }
  if (!ts.isTypeReferenceNode(node)) return text;
  const type = checker.getTypeFromTypeNode(node);
  if (!type.isUnion() || !isOwnAlias(type)) return text;
  const { members, printed } = unionMembers(type);
  const joined = cleanType(printed.join(" | "));
  if (members.every(isLiteral)) return joined.length <= MAX_LITERALS ? joined : text;
  const informative = printed.some((t) => /^['"\d{]|^(boolean|number|string|null|any|unknown)$/.test(t));
  return informative && joined.length <= MAX_EXPANDED ? joined : text;
}

function readableType(typeNode) {
  const nodes = ts.isUnionTypeNode(typeNode) ? typeNode.types : [typeNode];
  const parts = nodes
    .filter((n) => n.kind !== ts.SyntaxKind.UndefinedKeyword)
    .map((n) => readableMember(n));
  // One quote style, as Base UI's docs write string values ('none', not "none")
  return [...new Set(parts)].join(" | ").replace(/"([\w-]*)"/g, "'$1'");
}

function propsOf(fn) {
  const param = fn.parameters[0];
  if (!param) return [];
  const type = checker.getTypeAtLocation(param);
  const props = [];
  for (const symbol of checker.getPropertiesOfType(type)) {
    // A prop declared both by React's types and by LiftKit or Base UI (Card's `color`, an HTML attribute too) is
    // documented from LiftKit's or Base UI's declaration
    const decls = symbol.declarations ?? [];
    const decl =
      decls.find((d) => isLiftKit(d.getSourceFile().fileName)) ??
      decls.find((d) => isBaseUi(d.getSourceFile().fileName)) ??
      symbol.valueDeclaration ??
      decls[0];
    if (!decl) continue;
    const file = decl.getSourceFile().fileName;
    const source = isLiftKit(file) ? "liftkit" : isBaseUi(file) ? "base-ui" : null;
    if (!source) continue; // inherited from React's types
    const typeText =
      decl.type && !ts.isFunctionLike(decl)
        ? containsTypeParameter(decl.type)
          ? instantiatedType(symbol, param, fn)
          : readableType(decl.type)
        : checker.typeToString(checker.getTypeOfSymbolAtLocation(symbol, param));
    const description = cleanMarkdown(ts.displayPartsToString(symbol.getDocumentationComment(checker)));
    const defaultValue = jsDocTag(decl, "default");
    props.push({
      name: symbol.name,
      type: cleanType(typeText),
      ...(defaultValue ? { defaultValue } : {}),
      ...(description ? { description } : {}),
      ...(symbol.flags & ts.SymbolFlags.Optional ? {} : { required: true }),
      source,
    });
  }
  // A default the wrapper sets in its parameter list (e.g. `alignItemWithTrigger = false`) replaces Base UI's
  if (ts.isObjectBindingPattern(param.name)) {
    for (const element of param.name.elements) {
      if (!element.initializer) continue;
      const name = (element.propertyName ?? element.name).getText();
      const prop = props.find((p) => p.name === name);
      if (prop) prop.defaultValue = element.initializer.getText().replace(/^"([^"']*)"$/, "'$1'");
    }
  }
  // LiftKit's own props first, then Base UI's in declaration order
  return [...props.filter((p) => p.source === "liftkit"), ...props.filter((p) => p.source === "base-ui")];
}

function generate(slug) {
  const file = path.join(COMPONENTS, slug, `${slug}.tsx`);
  const source = program.getSourceFile(file);
  if (!source) throw new Error(`${file} isn't part of the liftkit program`);
  const prefix = pascal(slug);

  // Components are written several ways: `function X` with `export { X }`, `export function X`,
  // `export const X = React.forwardRef(function X(...) {...})`, and `const X = ((props) => ...) as typeof Part`
  const functions = new Map();
  const exported = [];
  const isExported = (node) => ts.getCombinedModifierFlags(node) & ts.ModifierFlags.Export;
  for (const statement of source.statements) {
    if (ts.isFunctionDeclaration(statement) && statement.name) {
      functions.set(statement.name.text, statement);
      if (isExported(statement)) exported.push(statement.name.text);
    }
    if (ts.isVariableStatement(statement)) {
      for (const decl of statement.declarationList.declarations) {
        if (!ts.isIdentifier(decl.name) || !decl.initializer) continue;
        // Unwrap `React.forwardRef(...)`, `(...)` and `(...) as typeof Primitive.Root` down to the function
        let init = decl.initializer;
        while (true) {
          if (ts.isCallExpression(init) && init.arguments.length) init = init.arguments[0];
          else if (ts.isParenthesizedExpression(init) || ts.isAsExpression(init) || ts.isSatisfiesExpression(init))
            init = init.expression;
          else break;
        }
        if (!ts.isFunctionExpression(init) && !ts.isArrowFunction(init)) continue;
        functions.set(decl.name.text, init);
        if (isExported(decl)) exported.push(decl.name.text);
      }
    }
    if (ts.isExportDeclaration(statement) && statement.exportClause && ts.isNamedExports(statement.exportClause)) {
      for (const el of statement.exportClause.elements) exported.push(el.name.text);
    }
  }

  const parts = {};
  for (const name of exported) {
    const fn = functions.get(name);
    // Components only (PascalCase); skips exported helpers like goldenbox's propsToDataAttrs
    if (!fn || !fn.body || !/^[A-Z]/.test(name)) continue;
    // Case-insensitive, since a slug doesn't record capitals inside a word ("goldenbox" is GoldenBox)
    const lower = name.toLowerCase();
    const key = lower === prefix.toLowerCase() ? "Root" : lower.startsWith(prefix.toLowerCase()) ? name.slice(prefix.length) : name;
    const entry = {};
    const tag = findPartTag(fn);
    const partSymbol = tag && resolveSymbol(checker.getSymbolAtLocation(tag));
    const partDecl = partSymbol?.valueDeclaration ?? partSymbol?.declarations?.[0];
    if (partSymbol && partDecl && isBaseUi(partDecl.getSourceFile().fileName)) {
      const { description, renders } = describePart(partSymbol);
      if (description) entry.description = description;
      if (renders !== undefined) entry.renders = renders;
      const dataAttributes = readPartFiles(partDecl.getSourceFile().fileName, "DataAttributes");
      const cssVariables = readPartFiles(partDecl.getSourceFile().fileName, "CssVars");
      if (dataAttributes.length) entry.dataAttributes = dataAttributes;
      if (cssVariables.length) entry.cssVariables = cssVariables;
    }
    entry.props = propsOf(fn);
    parts[key] = entry;
  }

  const out = {
    $comment: "Generated by scripts/generate-props.mjs. Don't edit; change meta.ts (it wins) or re-run the script.",
    generatedFrom: `@base-ui/react@${baseUiPackage.version}`,
    parts,
  };
  const target = path.join(DOCS, "content/components", slug, "props.generated.json");
  fs.writeFileSync(target, JSON.stringify(out, null, 2) + "\n");
  const counts = Object.entries(parts)
    .map(([k, p]) => `${k} ${p.props.length}p/${p.dataAttributes?.length ?? 0}d/${p.cssVariables?.length ?? 0}c`)
    .join(", ");
  console.log(`${slug}: ${Object.keys(parts).length} parts (${counts})`);
}

for (const slug of slugs) generate(slug);
