import { describe, it, expect } from "vitest";
import { createRequire } from "node:module";
import type * as TS from "typescript";
import { readdirSync, readFileSync, existsSync } from "node:fs";
import { join, resolve, relative, sep } from "node:path";
import { resolveBeach, resolveSki } from "@/lib/seo/curated";
import { resolveSurfSpot } from "@/lib/seo/surf-spots";
import { viewPagePath, trailLd, jsonLdScript } from "@/lib/seo/jsonld";
import { cityPath } from "@/lib/seo/place-format";

// require, not `import ts from "typescript"`: vite's CJS interop over the 10 MB single-file
// compiler costs ~450 ms per run, a plain node require ~350 ms less. Measured 2026-08-29 —
// import phase 0.98 s vs 0.53 s for this file.
const ts: typeof import("typescript") = createRequire(import.meta.url)("typescript");

/**
 * THE RULE: no URL that ships as a canonical, an hreflang alternate, a JSON-LD `url`/`@id` or a
 * breadcrumb node may be built out of the REQUESTED path. It has to come from the RESOLVED subject.
 *
 * `resolveCityAny` answers on a place's aliases as well as on its slug, and after the 2026-08-17
 * glyph-slug migration (Gießen `gie-en` → `giessen`, Wrocław `wroc-aw` → `wroclaw`; 49 169 places)
 * every superseded slug survives as one. A page that echoes its own request segments therefore
 * answers 200 on a dead slug and then declares THAT dead slug canonical — the live URL is never
 * named, and Google is left to pick a canonical itself. Measured live on 2026-08-29:
 *
 *   /flood-risk/turkey/sanl-urfa   200, self-canonical  (Şanlıurfa, 449 549 inhabitants, now
 *                                  `sanliurfa`; flood-risk is the view Googlebot fetches MOST for
 *                                  cities over 100k — 192 of its 231 big-city crawls that day)
 *   /flood-risk/Turkey/Sakarya     200, self-canonical on the mixed-case URL, and 70 hreflang
 *                                  entries aimed at it. hreflang is a CRAWL instruction, so one
 *                                  bad request produced 35 bad ones.
 *   /de/uv-index/turkey/elmal      BreadcrumbList rung 2 → …/weather/turkiye/elmali (resolved),
 *                                  rung 3 → …/uv-index/turkey/elmal (requested). Two identities
 *                                  for one place inside a single list.
 *
 * WHY THIS GUARD WAS REBUILT (2026-08-29). Its predecessor matched the STRING `slug.join(` inside
 * `const (path|canonical|enUrl|floodPath|riverPath) = …;` — one spelling of one offence. Both were
 * run over the same 12 mutations of the real route/view files (a throwaway copy of src/app +
 * src/components, one leak injected at a time): this guard caught 12, the predecessor caught 1.
 * What got past it: a helper variable, a rename to `basePath`, `let` instead of `const`,
 * `slug[0]`/`slug[1]` instead of `slug.join`, a second declarator on the same `const`, the leak in
 * the hreflang cluster while the canonical stayed clean, the request laundered through an object
 * field, and — worst — the INVERTED ternary `!riverCity ? \`…${slug.join("/")}\` : …`, which
 * reverses the rule and passed all three of its tests because it only looked for the substring
 * `riverCity ?`. It also pinned the sweep to `[...slug]` directories, so the `[slug]` routes and
 * every component under components/seo were never opened at all.
 *
 * So this one does not look for a spelling. It parses (the repo already ships the TypeScript
 * compiler as a dev dependency; `ts.createSourceFile` is its parser, no type checker, no program)
 * and follows the DATA: the route's `params` are the only source, a published URL is the only
 * sink, and everything between is ordinary assignment, template, ternary and member access. A
 * rename cannot evade it because nothing is matched by name; an inverted ternary cannot evade it
 * because both branches are evaluated.
 *
 * WHAT THE SAME PROBE FOUND IN *THIS* GUARD (2026-08-30). Twenty-two mutations, same method — the
 * nineteen route shapes the MUTATIONS table below mirrors, plus three injected into the VIEWS. The
 * 2026-08-29 version caught 14, this one catches 22. Seven of the eight it missed were two holes:
 *   • A call on a property-access callee was judged by its RECEIVER alone, so any wrapper with a
 *     foreign receiver washed the request: `Array.from(slug).join("/")`, `[].concat(slug)`,
 *     `"/uv-index/".concat(…)`, `Object.values({...slug})`. Closed by INERT_RECEIVERS — a built-in
 *     namespace or a literal has nothing to resolve THROUGH, so it hands its arguments back.
 *   • Interprocedural analysis crossed FILE boundaries only. A helper declared in the same file —
 *     `const uvPathOf = (segs) => \`/uv-index/${segs.join("/")}\`` — answered `false` like any
 *     other call. Closed by followLocal(), which walks such a body again with the call site's
 *     taints bound to its parameters.
 * Both shipped the canonical AND the 35-entry hreflang cluster out of the request while all 19
 * tests stayed green. The eighth was a view: RiverFlood.tsx growing a `slug` prop back — see the
 * component sweep in sweep(). The self-test at the bottom now pins the nineteen route shapes.
 *
 * IT IS ALSO THE ONLY GUARD FOR THIS RULE (2026-08-30). components/seo/view-canonical.guard.test.ts
 * asked the same question of the same files with a source grep and answered it worse; it was
 * deleted and what it uniquely had is at the bottom of this file. See the note there.
 *
 * WHAT IS DELIBERATELY NOT COVERED, so nobody reads more into a green run than is there:
 *   • Only the `slug` segment is a source. `[country]`, `[continent]`, `[iata]`, `[layer]` and
 *     `[region]` name HUBS, not places, and their routes do echo the requested segment (12 of them,
 *     measured). Whether that is the same defect is a separate question with separate evidence;
 *     this guard makes no claim about it. `[lang]` is legitimately part of the published URL.
 *     Nor does it claim anything about a TRAILING segment split off `slug` and validated against a
 *     closed set — `/tomorrow`, `/weekend`, `/14-days`, `/hourly`, a `/weather-history` date. That
 *     is the same open question, one segment further in; see followLocal for what it costs.
 *   • The sweep follows a route into src/app and src/components only. Shared helpers under
 *     src/lib are reached by many callers and join segments for reasons that are not URLs —
 *     lib/seo/flood-rivers.ts:499 builds `${slug[0]}/${slug[1]}` as a MAP KEY — so sweeping them
 *     would report lookups as leaks. A path built inside a lib helper out of a segment the route
 *     handed it is therefore still invisible: that is the largest remaining hole.
 */

// ---------------------------------------------------------------------------------------------
// The analyzer
// ---------------------------------------------------------------------------------------------

/**
 * Root of the tree to sweep.
 *
 * Overridable ONLY so this guard can be probed against a MUTATED tree without touching the real
 * one: copy src/app + src/components somewhere scratch, inject one leak, and run
 * `WV_GUARD_SRC=<copy>/src npx vitest run src/lib/seo/vertical-canonical.guard.test.ts`. That is
 * how every catch rate in the header was measured. The 2026-08-30 round: 22 mutations, one at a
 * time, into app/(en)/uv-index/[...slug]/page.tsx, components/seo/UvIndex.tsx and
 * components/seo/RiverFlood.tsx — the 2026-08-29 analyzer went red on 14 of them, this one on 22,
 * and the component guard that has since been absorbed on 1 (it opens no route file at all). The
 * unmutated tree stayed green in every round; a probe without that control proves nothing.
 *
 * The MUTATIONS table below is the nineteen route shapes in miniature, so a regression fails in a
 * normal test run too; the probe against the real tree is what proves the table has not drifted
 * away from the files it stands for. Unset — every real run — it is src/ under cwd.
 */
const SRC = resolve(process.env.WV_GUARD_SRC ?? join(process.cwd(), "src"));
const APP = join(SRC, "app");

/**
 * The one request segment this guard treats as untrustworthy: the place segment. `[lang]` is part
 * of every published URL by design, and the hub segments are out of scope (see the header).
 */
const PLACE_SEGMENT = "slug";

/**
 * Calls that carry their argument's taint through instead of laundering it. Everything else that
 * takes a segment and returns something — `resolveCityAny(slug)`, `resolveBeach(slug)` — is a
 * RESOLVER, and laundering the request into a resolved subject is exactly the fix this guard
 * exists to protect. Re-encoding or re-slugifying a segment is not: `slugify(slug[1])` is still
 * the request, spelled differently.
 */
const PASSTHROUGH = new Set(["decodeURIComponent", "encodeURIComponent", "String", "slugify", "curatedSlug", "comparePairSlug"]);

/**
 * Receivers a call cannot have resolved anything THROUGH, so such a call hands its arguments back
 * instead of laundering them.
 *
 * `Array.from(slug).join("/")` was a one-line, fully green leak until 2026-08-30: a call on a
 * property-access callee was judged by its RECEIVER alone, and the receiver here is `Array`. Every
 * wrapper with a foreign receiver washed the request the same way — `Object.values(slug)`,
 * `[].concat(slug)`, `"/uv-index/".concat(slug.join("/"))`.
 *
 * The set is the LANGUAGE's, not ours, which is what makes the distinction hold: a built-in
 * namespace or a literal has no store to look in, so it cannot turn a segment into a subject.
 * Every other receiver keeps laundering on purpose, because a registry lookup — `RIVERS.get(key)`,
 * `MAP.get(slug[0])` — is exactly how a segment legitimately becomes a resolved place.
 */
const INERT_RECEIVERS = new Set(["Array", "Object", "String", "Number", "Boolean", "JSON", "Math", "Reflect"]);

function inertReceiver(e: TS.Expression): boolean {
  // `([] as string[]).concat(slug)` is the spelling that typechecks, so the wrappers have to come
  // off first — with them on, that mutation was still green after the receiver rule landed.
  while (ts.isParenthesizedExpression(e) || ts.isAsExpression(e) || ts.isNonNullExpression(e) || ts.isTypeAssertionExpression(e)) {
    e = e.expression;
  }
  if (ts.isIdentifier(e)) return INERT_RECEIVERS.has(e.text);
  return ts.isArrayLiteralExpression(e) || ts.isObjectLiteralExpression(e) || ts.isStringLiteral(e)
    || ts.isNoSubstitutionTemplateLiteral(e) || ts.isTemplateExpression(e);
}

/**
 * Object properties whose value IS a URL we publish. These names are not ours to rename — they are
 * fixed by Next's Metadata type (`canonical`, `languages`, `url`), by schema.org (`url`, `@id`,
 * `item`, `contentUrl`), by sitemaps.org (`loc`) and by the local JSON-LD builders (`path`,
 * `basePath`, which those builders prefix with SITE_URL). That is what makes them safe to key on:
 * a defect cannot hide by renaming a variable, only by inventing a new sink.
 */
const URL_PROPS = new Set(["canonical", "url", "href", "@id", "item", "loc", "path", "basePath", "languages", "contentUrl"]);

/** Functions whose arguments become published URLs — the hreflang cluster builders and the
 *  JSON-LD node builders. Argument position is irrelevant; any tainted argument is a leak. */
const URL_BUILDERS = new Set([
  "pathHreflang", "localizedHreflang", "floodLanguages", "cityHreflang", "hubHreflang",
  "trailLd", "webPageLd", "datasetLd", "geoPlaceLd", "breadcrumbLd", "placeLd", "viewPagePath",
  "localizedViewMetadata",
]);

/** `false` = clean, `true` = derived from the request path, `"params"` = the Next params object
 *  itself, whose `slug` property is the source and whose `lang` property is not. */
type Taint = false | true | "params";

interface Finding {
  line: number;
  sink: string;
  code: string;
}

/** A request-derived value handed to another module: `<UvIndex slug={slug}/>`, `f(slug)`. */
interface Handoff {
  callee: string;
  /** JSX prop names, or `#0`-style positional indices for plain calls. */
  params: string[];
}

/** Which parameters of which exported functions a caller has already poisoned. */
type Entry = Map<string, Set<string>>;

const parsed = new Map<string, TS.SourceFile>();
function parse(file: string, text?: string): TS.SourceFile {
  let sf = parsed.get(file);
  if (!sf) {
    sf = ts.createSourceFile(file, text ?? readFileSync(file, "utf8"), ts.ScriptTarget.Latest, false, ts.ScriptKind.TSX);
    parsed.set(file, sf);
  }
  return sf;
}

function analyze(file: string, entry: Entry | null, gatherHandoffs: boolean, text?: string) {
  const sf = parse(file, text);
  const src = sf.text;
  const scopes: Array<Map<string, Taint>> = [new Map()];
  // Keyed by node position so one leaked expression is one finding, however many sink rules see it.
  const out = new Map<number, Finding>();
  const handoffs: Handoff[] = [];
  const imports = new Map<string, { spec: string; orig: string }>();
  for (const st of sf.statements) {
    if (ts.isImportDeclaration(st) && st.importClause?.namedBindings && ts.isNamedImports(st.importClause.namedBindings)) {
      const spec = (st.moduleSpecifier as TS.StringLiteral).text;
      for (const el of st.importClause.namedBindings.elements) {
        imports.set(el.name.text, { spec, orig: (el.propertyName ?? el.name).text });
      }
    }
  }

  /**
   * Functions declared in THIS file, by name.
   *
   * A call to one of them is FOLLOWED — its body is re-checked for sinks with the call site's
   * taints bound to its parameters — instead of being simply laundered the way a call to an
   * imported function is. Nothing that turns a segment into a resolved subject is written inline
   * in a route or a view; resolvers live under lib/ and are imported. Before this, two lines were
   * a fully green leak (measured 2026-08-30):
   *
   *   const uvPathOf = (segs: string[]) => `/uv-index/${segs.join("/")}`;
   *   const path = uvPathOf(slug);
   *
   * Interprocedural analysis already crossed FILE boundaries (route → view); this is the same
   * thing one scope down, which is where it was missing.
   */
  const localFns = new Map<string, TS.FunctionDeclaration | TS.ArrowFunction | TS.FunctionExpression>();
  (function collectLocalFns(n: TS.Node): void {
    if (ts.isFunctionDeclaration(n) && n.name) localFns.set(n.name.text, n);
    else if (
      ts.isVariableDeclaration(n) && ts.isIdentifier(n.name) && n.initializer
      && (ts.isArrowFunction(n.initializer) || ts.isFunctionExpression(n.initializer))
    ) {
      localFns.set(n.name.text, n.initializer);
    }
    ts.forEachChild(n, collectLocalFns);
  })(sf);

  const bind = (name: string, t: Taint) => scopes[scopes.length - 1].set(name, t);
  const lookup = (name: string): Taint => {
    for (let i = scopes.length - 1; i >= 0; i--) {
      const s = scopes[i];
      if (s.has(name)) return s.get(name)!;
    }
    return false;
  };

  /** Is this expression made of the request path? Every construct that can carry a string is
   *  followed; a plain call is NOT, because a call is how a segment becomes a resolved subject.
   *
   *  Memoised per node: the sink rules ask about a node, then the walk descends and the rules ask
   *  about its children, so an un-memoised version re-walks every JSON-LD object literal once per
   *  node inside it — quadratic on exactly the biggest files (SurfSpotView, 550 lines). A node's
   *  answer cannot change: its scope is fixed by where it sits. */
  let memo = new Map<TS.Node, Taint>();
  function taint(n: TS.Node | undefined): Taint {
    if (!n) return false;
    const hit = memo.get(n);
    if (hit !== undefined) return hit;
    const v = taintOf(n);
    memo.set(n, v);
    return v;
  }
  function taintOf(n: TS.Node): Taint {
    switch (n.kind) {
      case ts.SyntaxKind.Identifier:
        return lookup((n as TS.Identifier).text);
      case ts.SyntaxKind.PropertyAccessExpression: {
        const p = n as TS.PropertyAccessExpression;
        const base = taint(p.expression);
        return base === "params" ? p.name.text === PLACE_SEGMENT : base;
      }
      // slug[0], slug.at(-1), slug.join("/"), slug.slice(1) — a piece of the request is the request.
      case ts.SyntaxKind.ElementAccessExpression:
        return taint((n as TS.ElementAccessExpression).expression) === true;
      case ts.SyntaxKind.CallExpression: {
        const c = n as TS.CallExpression;
        if (ts.isPropertyAccessExpression(c.expression) || ts.isElementAccessExpression(c.expression)) {
          if (taint(c.expression.expression) === true) return true;
          return inertReceiver(c.expression.expression) && c.arguments.some((a) => taint(a) === true);
        }
        if (ts.isIdentifier(c.expression) && PASSTHROUGH.has(c.expression.text)) {
          return c.arguments.some((a) => taint(a) === true);
        }
        return false;
      }
      case ts.SyntaxKind.TemplateExpression:
        return (n as TS.TemplateExpression).templateSpans.some((s) => taint(s.expression) === true);
      // `a + b`, and `a ?? b` / `a || b` alike: if the request can end up in the value, it is tainted.
      case ts.SyntaxKind.BinaryExpression:
        return taint((n as TS.BinaryExpression).left) === true || taint((n as TS.BinaryExpression).right) === true;
      // BOTH branches. The predecessor's blind spot was an inverted ternary; a ternary here is
      // simply the union of what it can evaluate to, so which side the condition picks is moot.
      case ts.SyntaxKind.ConditionalExpression:
        return taint((n as TS.ConditionalExpression).whenTrue) === true || taint((n as TS.ConditionalExpression).whenFalse) === true;
      case ts.SyntaxKind.ParenthesizedExpression:
      case ts.SyntaxKind.AsExpression:
      case ts.SyntaxKind.SatisfiesExpression:
      case ts.SyntaxKind.NonNullExpression:
      case ts.SyntaxKind.AwaitExpression:
      case ts.SyntaxKind.TypeAssertionExpression:
      case ts.SyntaxKind.SpreadElement:
      case ts.SyntaxKind.SpreadAssignment:
      case ts.SyntaxKind.JsxExpression:
        return taint((n as { expression?: TS.Expression }).expression);
      case ts.SyntaxKind.ArrayLiteralExpression:
        return (n as TS.ArrayLiteralExpression).elements.some((e) => taint(e) === true);
      case ts.SyntaxKind.ObjectLiteralExpression:
        return (n as TS.ObjectLiteralExpression).properties.some((p) =>
          ts.isPropertyAssignment(p) ? taint(p.initializer) === true
            : ts.isShorthandPropertyAssignment(p) ? lookup(p.name.text) === true
            : ts.isSpreadAssignment(p) ? taint(p.expression) === true
            : false,
        );
      default:
        return false;
    }
  }

  const inFlight = new Set<TS.Node>();

  /**
   * Walk the body of a function declared in THIS file a second time, with the call site's taints
   * bound to its parameters, so a URL built inside a local helper is reported at the line that
   * builds it.
   *
   *   const uvPathOf = (segs: string[]) => `/uv-index/${segs.join("/")}`;
   *   const path = uvPathOf(slug);
   *
   * were two fully green lines until 2026-08-30: a call with an identifier callee outside
   * PASSTHROUGH answered `false`, and interprocedural analysis crossed FILE boundaries only, never
   * a scope inside one. Now the leak is caught where it happens, in the template.
   *
   * The RETURN value stays laundered — deliberately. Propagating it too was tried on the real tree
   * the same day and turned SIX further files red, every one of them the same shape: a local
   * splitter (`function parse(slug)` in app/(en)/weather/[...slug]) validates a trailing segment
   * against a closed set — `tomorrow`, `weekend`, `14-days`, `hourly`, a `/weather-history` date —
   * and the page then publishes that validated segment. That is the `[country]`/`[iata]`/`[layer]`
   * question the header already declines to answer, not the defect this guard was built for, and
   * answering it needs its own live evidence. What is given up with it: a helper that returns a
   * bare SEGMENT which the caller spells into a path. A helper that spells the PATH itself — the
   * shape above, and the one an evasion actually takes — is caught here.
   *
   * Body nodes get their own memo: unlike every other node in the file, their taint depends on the
   * call site, so the outer memo's premise ("a node's answer cannot change") does not hold for them.
   */
  function followLocal(n: TS.Node): void {
    if (!ts.isCallExpression(n) || !ts.isIdentifier(n.expression)) return;
    const fn = localFns.get(n.expression.text);
    if (!fn?.body || inFlight.has(fn)) return;
    const args = n.arguments.map((a) => taint(a));
    // Nothing tainted goes in, so the ordinary top-level walk has already seen this body clean.
    if (!args.some((t) => t !== false)) return;
    inFlight.add(fn);
    const outerMemo = memo;
    memo = new Map();
    scopes.push(new Map());
    fn.parameters.forEach((p, i) => bindPattern(p.name, args[i] ?? false, null));
    visit(fn.body, false);
    scopes.pop();
    memo = outerMemo;
    inFlight.delete(fn);
  }

  /** A string literal or template that spells a path. Catches the leak at the point it becomes a
   *  URL, before any name is attached to it — which is why renaming the variable does not help. */
  function urlShaped(n: TS.Node): boolean {
    if (ts.isTemplateExpression(n)) {
      return (n.head.text + n.templateSpans.map((s) => s.literal.text).join("")).includes("/");
    }
    if (ts.isBinaryExpression(n) && n.operatorToken.kind === ts.SyntaxKind.PlusToken) {
      return [n.left, n.right].some((s) => ts.isStringLiteral(s) && s.text.includes("/"));
    }
    return false;
  }

  const isContainer = (n: TS.Node) => ts.isObjectLiteralExpression(n) || ts.isArrayLiteralExpression(n);

  function bindPattern(name: TS.BindingName, t: Taint, params: Set<string> | null): void {
    if (ts.isIdentifier(name)) {
      bind(name.text, t);
      return;
    }
    if (ts.isObjectBindingPattern(name)) {
      for (const el of name.elements) {
        const prop = el.propertyName && ts.isIdentifier(el.propertyName) ? el.propertyName.text
          : ts.isIdentifier(el.name) ? el.name.text : "";
        // A poisoned parameter list names its own members; `const { slug, lang } = await params`
        // takes them from the segment rule, so `lang` stays clean without an exception list.
        const v: Taint = params ? (params.has(prop) ? (prop === "params" ? "params" : true) : false)
          : t === "params" ? prop === PLACE_SEGMENT
          : t;
        if (ts.isIdentifier(el.name)) bind(el.name.text, v);
        else bindPattern(el.name, v, null);
      }
      return;
    }
    if (ts.isArrayBindingPattern(name)) {
      for (const el of name.elements) if (!ts.isOmittedExpression(el)) bindPattern(el.name, t, null);
    }
  }

  const report = (n: TS.Node, sink: string) => {
    if (out.has(n.pos)) return;
    out.set(n.pos, {
      line: sf.getLineAndCharacterOfPosition(n.getStart(sf)).line + 1,
      sink,
      code: src.slice(n.getStart(sf), n.end).replace(/\s+/g, " ").slice(0, 100),
    });
  };

  function checkSink(n: TS.Node): void {
    if (urlShaped(n) && taint(n) === true) report(n, "path literal");
    if (ts.isPropertyAssignment(n)) {
      const nm = ts.isIdentifier(n.name) || ts.isStringLiteral(n.name) ? n.name.text : "";
      // Containers are skipped so `trailLd([{ url: X }])` is reported once, at X.
      if (URL_PROPS.has(nm) && !isContainer(n.initializer) && taint(n.initializer) === true) report(n.initializer, nm);
    }
    if (ts.isShorthandPropertyAssignment(n) && URL_PROPS.has(n.name.text) && lookup(n.name.text) === true) {
      report(n.name, n.name.text);
    }
    if (ts.isJsxAttribute(n) && ts.isIdentifier(n.name) && n.name.text === "href" && n.initializer && taint(n.initializer) === true) {
      report(n.initializer, "href");
    }
    if (ts.isCallExpression(n) && ts.isIdentifier(n.expression) && URL_BUILDERS.has(n.expression.text)) {
      for (const a of n.arguments) if (!isContainer(a) && taint(a) === true) report(a, n.expression.text);
    }
  }

  function collectHandoff(n: TS.Node): void {
    if (!gatherHandoffs) return;
    if (ts.isCallExpression(n) && ts.isIdentifier(n.expression)) {
      const ps = n.arguments.map((a, i) => (taint(a) === true ? `#${i}` : "")).filter(Boolean);
      if (ps.length) handoffs.push({ callee: n.expression.text, params: ps });
    }
    if (ts.isJsxOpeningLikeElement(n) && ts.isIdentifier(n.tagName)) {
      const ps: string[] = [];
      for (const a of n.attributes.properties) {
        if (ts.isJsxAttribute(a) && ts.isIdentifier(a.name) && a.initializer && taint(a.initializer) === true) ps.push(a.name.text);
      }
      if (ps.length) handoffs.push({ callee: n.tagName.text, params: ps });
    }
  }

  function visit(n: TS.Node, topLevel: boolean): void {
    if (ts.isFunctionDeclaration(n) || ts.isFunctionExpression(n) || ts.isArrowFunction(n) || ts.isMethodDeclaration(n)) {
      const params = topLevel && n.name && ts.isIdentifier(n.name) ? entry?.get(n.name.text) ?? null : null;
      scopes.push(new Map());
      n.parameters.forEach((p, i) => {
        if (params && ts.isIdentifier(p.name) && (params.has(p.name.text) || params.has(`#${i}`))) {
          bind(p.name.text, p.name.text === "params" ? "params" : true);
        } else {
          bindPattern(p.name, false, params);
        }
      });
      ts.forEachChild(n, (c) => visit(c, false));
      scopes.pop();
      return;
    }
    if (ts.isBlock(n) || ts.isCaseBlock(n)) {
      scopes.push(new Map());
      ts.forEachChild(n, (c) => visit(c, false));
      scopes.pop();
      return;
    }
    if (ts.isVariableDeclaration(n)) {
      // Walk the initializer FIRST — it may itself be a sink — then bind, so a helper variable
      // (`const s = slug.join("/")`) carries the taint on to wherever it is spent.
      if (n.initializer) visit(n.initializer, false);
      bindPattern(n.name, n.initializer ? taint(n.initializer) : false, null);
      return;
    }
    checkSink(n);
    collectHandoff(n);
    followLocal(n);
    ts.forEachChild(n, (c) => visit(c, false));
  }

  for (const st of sf.statements) visit(st, true);
  return { findings: [...out.values()].sort((a, b) => a.line - b.line), handoffs, imports };
}

// ---------------------------------------------------------------------------------------------
// The sweep: every dynamic route with a place segment, then whatever it hands that segment to
// ---------------------------------------------------------------------------------------------

const rel = (f: string) => relative(SRC, f).split(sep).join("/");

/**
 * Cheap pre-filter for the view sweep below. `slug` is the prop name in every view signature that
 * takes the segment, so a file whose text never spells the word cannot bind it — and skipping the
 * parse for those is half of components/seo (79 of its 153 non-test .tsx files, 2026-08-30).
 * Module level because this runs once per file.
 */
const SEGMENT_WORD = /\bslug\b/;

function viewFiles(dir: string, out: string[] = []): string[] {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, e.name);
    if (e.isDirectory()) viewFiles(full, out);
    else if (e.name.endsWith(".tsx") && !e.name.includes(".test.")) out.push(full);
  }
  return out;
}

function pageFiles(dir: string, out: string[] = []): string[] {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, e.name);
    if (e.isDirectory()) pageFiles(full, out);
    else if (e.name === "page.tsx") out.push(full);
  }
  return out;
}

const resolvedSpecs = new Map<string, string | null>();
function resolveImport(spec: string): string | null {
  if (!spec.startsWith("@/")) return null;
  const hit = resolvedSpecs.get(spec);
  if (hit !== undefined) return hit;
  const base = resolve(SRC, spec.slice(2));
  let found: string | null = null;
  for (const s of [".tsx", ".ts", "/index.tsx", "/index.ts"]) {
    if (existsSync(base + s)) { found = base + s; break; }
  }
  resolvedSpecs.set(spec, found);
  return found;
}

function sweep() {
  // `[slug]`, `[...slug]`, `[[...slug]]` — the three spellings of a place segment in the router.
  const routes = pageFiles(APP).filter((f) => /\[\[?\.{0,3}slug\]?\]/.test(f));
  const leaks: Array<[string, Finding[]]> = [];
  const reached = new Map<string, Entry>();

  for (const file of routes) {
    // Next hands `params` to generateMetadata / generateStaticParams / the default export. Every
    // top-level function in a route file gets it, which costs nothing and cannot miss one.
    const entry: Entry = new Map();
    for (const st of parse(file).statements) {
      if (ts.isFunctionDeclaration(st) && st.name) entry.set(st.name.text, new Set(["params"]));
    }
    const { findings, handoffs, imports } = analyze(file, entry, true);
    if (findings.length) leaks.push([rel(file), findings]);
    for (const h of handoffs) {
      const imp = imports.get(h.callee);
      const target = imp ? resolveImport(imp.spec) : null;
      if (!target) continue;
      const r = rel(target);
      if (!r.startsWith("components/") && !r.startsWith("app/")) continue; // see the header
      let m = reached.get(target);
      if (!m) reached.set(target, (m = new Map()));
      let s = m.get(imp!.orig);
      if (!s) m.set(imp!.orig, (s = new Set()));
      for (const p of h.params) s.add(p);
    }
  }
  /**
   * Every view under components/seo, whether or not a route hands it the segment TODAY.
   *
   * The handoff walk above only reaches a component some route currently passes `slug` to, and
   * that turned out to be the hole both guards shared: RiverFlood.tsx — the very file whose
   * request-echoing breadcrumb was measured live on 2026-08-29 — stopped being passed a `slug`
   * when it was fixed, which dropped it out of this sweep, and the string-matching component guard
   * had it on an EXEMPT list. It was covered by neither. Poisoning the prop by name here means a
   * view is covered from the moment it declares one, with nothing to remember to add.
   *
   * It took the sweep from 28 files to 77 and from 489 ms to 580 ms on a cold parse cache
   * (measured 2026-08-30, median of five in-process repeats), and found nothing new to record —
   * the views no route passes `slug` to do not build URLs out of one either, today.
   */
  for (const file of viewFiles(join(SRC, "components", "seo"))) {
    const text = readFileSync(file, "utf8");
    if (!SEGMENT_WORD.test(text)) continue;
    let m = reached.get(file);
    if (!m) reached.set(file, (m = new Map()));
    for (const st of parse(file, text).statements) {
      if (!ts.isFunctionDeclaration(st) || !st.name) continue;
      let s = m.get(st.name.text);
      if (!s) m.set(st.name.text, (s = new Set()));
      s.add(PLACE_SEGMENT);
    }
  }
  for (const [file, entry] of reached) {
    const { findings } = analyze(file, entry, false);
    if (findings.length) leaks.push([rel(file), findings]);
  }
  return { routes: routes.length, reached: reached.size, routeFiles: routes, leaks: leaks.sort((a, b) => a[0].localeCompare(b[0])) };
}

// ---------------------------------------------------------------------------------------------
// Where a request segment DOES reach a URL, and why each one is not the defect above
// ---------------------------------------------------------------------------------------------

/**
 * Files where the analyzer sees the request in a URL and that is CORRECT, because the file has
 * already proven the segment equals the canonical slug. `count` is pinned, not just the file: a
 * NEW leak in a recorded file is still a failure, and so is the count going down, which means the
 * reason below has expired and the entry should go.
 *
 * The premise — "these registries are exact" — is not assumed. It is asserted below against the
 * resolvers themselves, and it was confirmed against production on 2026-08-29 with a neutral
 * user agent: /beach-weather/Ibiza, /ski-weather/Zermatt, /surf-spots/Teahupoo and
 * /weather-news/Snow-Alps all answered 404, not 200. Nothing but the exact registry key renders,
 * so echoing the segment names the same URL the sitemap lists.
 */
const PROVEN_EQUAL: Record<string, { count: number; why: string }> = {
  "components/seo/BeachView.tsx": {
    count: 5,
    why: "resolveBeach(slug) is a Map.get over curatedSlug(name); a miss ends the request (404 live).",
  },
  "components/seo/SkiView.tsx": {
    count: 5,
    why: "resolveSki(slug) is the same exact index over the curated SKI list.",
  },
  "components/seo/SurfSpotView.tsx": {
    count: 9,
    why: "resolveSurfSpot(slug) is a Map.get over slugify(name); the route notFound()s on a miss.",
  },
  "components/seo/WeatherNewsView.tsx": {
    count: 7,
    why: "isAnyNewsSlug(slug) is exact membership in ALL_NEWS_SLUGS — the list that also feeds generateStaticParams and the sitemap.",
  },
  "app/(en)/weather-map-forecast/[[...slug]]/page.tsx": {
    count: 1,
    why: "outlookCountry(slug) validates the segment as an ISO-2 code and the path is built from .toUpperCase().toLowerCase() — total normalisation, so request and canonical coincide. Live 2026-08-29: /weather-map-forecast/DE canonicalises to /weather-map-forecast/de.",
  },
};

/**
 * Real leaks in files this change did not own. Recorded rather than exempted: the count is pinned,
 * so FIXING one turns this test red too and forces the entry out. An exemption nobody needs any
 * more is a hole — that is precisely how the predecessor's `riverCity ?` clause survived the river
 * refactor that made it meaningless.
 */
const KNOWN_OPEN: Record<string, { count: number; why: string }> = {
  "components/seo/CompareDetailView.tsx": {
    count: 9,
    why:
      "/weather-compare/<a>-vs-<b> canonicalises to `indexedSlug ?? slug` and its breadcrumb + WebPage " +
      "always use the request token. The fallback is noindex-gated (indexThis requires slug === indexedSlug), " +
      "which is why it has not shown up as a duplicate. Measured live 2026-08-29 with a neutral UA: " +
      "/weather-compare/london-vs-Paris and /weather-compare/Berlin-vs-Munich answer 500, not 404 — a " +
      "mis-cased token is not rejected, it crashes. Owner of the compare campaign, this is yours.",
  },
};

/**
 * The views that build their own URL, and the one function they are allowed to build it with.
 *
 * The sweep proves no view builds a URL from the REQUEST. It cannot prove a view still builds one
 * at all — a file that quietly stops calling view-path and goes back to spelling paths by hand
 * passes a leak check by not leaking yet. "13 of 14 call sites migrated" is the shape this whole
 * campaign started from, so a silent REMOVAL has to fail. Membership only: migrating a further
 * view does not have to touch this list.
 */
const THROUGH_VIEW_PATH = [
  "AirQuality.tsx", "AirQualityHistory.tsx", "ClimateCityView.tsx", "FarmingWeather.tsx",
  "FireWeather.tsx", "ForecastConfidence.tsx", "HeatStress.tsx", "MountainWeather.tsx",
  "Pollen.tsx", "RainNowcast.tsx", "RiverFlood.tsx", "SoaringWeather.tsx", "SolarWeather.tsx",
  "SurfWeather.tsx", "UvIndex.tsx", "WindEnergy.tsx",
];

/** lib/seo/view-path's three exported path builders, plus the jsonld.ts wrapper that prefixes
 *  viewPath() with the page language. Nothing else may name a per-city URL. */
const PATH_BUILDERS = new Set(["viewPath", "riverViewPath", "viewPagePath"]);

/** Asked of the AST, not of the text: a file that only MENTIONS `viewPagePath(...)` in a comment
 *  explaining why the old spelling went satisfied the string-matching guard this replaces. */
function callsPathBuilder(file: string): boolean {
  let found = false;
  (function walk(n: TS.Node): void {
    if (found) return;
    if (ts.isCallExpression(n) && ts.isIdentifier(n.expression) && PATH_BUILDERS.has(n.expression.text)) {
      found = true;
      return;
    }
    ts.forEachChild(n, walk);
  })(parse(file));
  return found;
}

// ---------------------------------------------------------------------------------------------

describe("no published URL is built from the requested path", () => {
  const { routes, reached, leaks, routeFiles } = sweep();

  it("actually opened the routes and the views they render", () => {
    // A silent empty sweep passes forever. All three halves are pinned: the predecessor swept only
    // `[...slug]` directories and never noticed that 20 `[slug]` routes were invisible to it, and
    // the sweep before 2026-08-30 opened only the views a route passes `slug` to TODAY — 28 of the
    // 74 under components/seo that name the segment at all.
    expect(routes).toBeGreaterThan(60);
    expect(reached).toBeGreaterThan(60);
    const single = routeFiles.filter((f) => /\[slug\]/.test(f) && !/\.{3}slug/.test(f));
    expect(single.length, "single-segment [slug] routes must be in the sweep").toBeGreaterThan(10);
  });

  it("every view that names its own URL still builds it with view-path", () => {
    const dir = join(SRC, "components", "seo");
    const missing = THROUGH_VIEW_PATH.filter((f) => !callsPathBuilder(join(dir, f)));
    expect(
      missing,
      `These build a per-city URL and must take it from lib/seo/view-path — viewPath(view, place),
riverViewPath(view, river) or viewPagePath(view, place, prefix). If one genuinely stopped emitting
URLs, take it off THROUGH_VIEW_PATH in the same change:\n${missing.join("\n")}`,
    ).toEqual([]);
  });

  it("no route and no view it renders publishes a request-derived URL", () => {
    const recorded = { ...PROVEN_EQUAL, ...KNOWN_OPEN };
    const unrecorded = leaks.filter(([f]) => !(f in recorded));
    const detail = unrecorded
      .map(([f, list]) => `${f}\n${list.map((x) => `    ${x.line}  ${x.sink}  ${x.code}`).join("\n")}`)
      .join("\n");
    expect(
      unrecorded.map(([f]) => f),
      `Build these from the RESOLVED place — viewPath(view, place) in lib/seo/view-path.ts:\n${detail}`,
    ).toEqual([]);
  });

  it("the recorded files still leak exactly as recorded — no more, and no fewer", () => {
    const recorded = { ...PROVEN_EQUAL, ...KNOWN_OPEN };
    const actual: Record<string, number> = {};
    for (const [f, list] of leaks) if (f in recorded) actual[f] = list.length;
    const expected: Record<string, number> = {};
    for (const [f, r] of Object.entries(recorded)) expected[f] = r.count;
    expect(
      actual,
      "A count that GREW is a new leak in a file that already had one. A count that SHRANK (or a file " +
        "that vanished) means the entry has done its job — delete it, do not re-baseline it:\n" +
        Object.entries(recorded).map(([f, r]) => `  ${f}: ${r.why}`).join("\n"),
    ).toEqual(expected);
  });

  it("the exact-registry premise behind PROVEN_EQUAL still holds", () => {
    // If any of these ever answers on a mis-cased or aliased key, the request segment stops being
    // provably equal to the canonical slug and those entries become real defects.
    expect(resolveBeach("ibiza"), "the fixture itself must be a real registry key").not.toBeNull();
    expect(resolveBeach("Ibiza")).toBeNull();
    expect(resolveBeach("ibiza-beach")).toBeNull();
    expect(resolveSki("zermatt")).not.toBeNull();
    expect(resolveSki("Zermatt")).toBeNull();
    // Plain-ASCII fixtures on purpose: a break whose name carries a glyph (Teahupoʻo, Peʻahi)
    // would tie this premise to whatever the transliteration table does this week.
    expect(resolveSurfSpot("mundaka")).not.toBeNull();
    expect(resolveSurfSpot("Mundaka")).toBeNull();
  });
});

// ---------------------------------------------------------------------------------------------
// Self-test: the shapes the predecessor missed, pinned as permanent regressions
// ---------------------------------------------------------------------------------------------

/** A minimal but REAL route: resolve, then publish. Only the marked line varies per mutation. */
const ROUTE = (body: string) => `
import type { Metadata } from "next";
import { cityPath } from "@/lib/seo/place-format";
import { resolveCityAny } from "@/lib/seo/resolve-city-server";
import { pathHreflang } from "@/lib/seo/i18n-seo";
import { SITE_URL } from "@/lib/site";
interface Props { params: Promise<{ slug: string[] }> }
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const city = await resolveCityAny(slug);
  if (!city) return { title: "not found" };
${body}
}
`;

const CLEAN = ROUTE(`  const path = cityPath(city).replace("/weather/", "/uv-index/");
  const canonical = \`\${SITE_URL}\${path}\`;
  return { alternates: { canonical, languages: pathHreflang(path, SITE_URL) } };`);

/** Every one of these is a way to spend the REQUEST as a URL. The first twelve are the shapes the
 *  string-matching predecessor let through; the seven after them are the ones THIS analyzer let
 *  through until 2026-08-30. Injected one at a time into the real route file, the nineteen were
 *  caught 12/19 by the 2026-08-29 analyzer and 19/19 by this one. */
const MUTATIONS: Array<[string, string]> = [
  ["helper variable", `  const joined = slug.join("/");
  const path = \`/uv-index/\${joined}\`;
  return { alternates: { canonical: \`\${SITE_URL}\${path}\` } };`],
  ["renamed to basePath", `  const basePath = \`/uv-index/\${slug.join("/")}\`;
  return { alternates: { canonical: \`\${SITE_URL}\${basePath}\` } };`],
  ["renamed to canonicalPath", `  const canonicalPath = \`/uv-index/\${slug.join("/")}\`;
  return { alternates: { canonical: SITE_URL + canonicalPath } };`],
  ["let instead of const", `  let path = \`/uv-index/\${slug.join("/")}\`;
  return { alternates: { canonical: \`\${SITE_URL}\${path}\` } };`],
  ["inlined into the return", `  return { alternates: { canonical: \`\${SITE_URL}/uv-index/\${slug.join("/")}\` } };`],
  ["slug[0]/slug[1] instead of join", `  const path = \`/uv-index/\${slug[0]}/\${slug[1]}\`;
  return { alternates: { canonical: \`\${SITE_URL}\${path}\` } };`],
  ["second declarator on one const", `  const now = Date.now(), path = \`/uv-index/\${slug.join("/")}\`;
  return { alternates: { canonical: \`\${SITE_URL}\${path}\`, languages: { en: String(now) } } };`],
  ["inverted ternary (the river clause, reversed)", `  const riverCity = null as { slug: string } | null;
  const path = !riverCity ? \`/flood-risk/\${slug.join("/")}\` : cityPath(city);
  return { alternates: { canonical: \`\${SITE_URL}\${path}\` } };`],
  // Four more shapes of the same rule, so the guard is not merely tuned to the eight above.
  ["hreflang cluster only, canonical clean", `  const clean = cityPath(city).replace("/weather/", "/uv-index/");
  return { alternates: { canonical: \`\${SITE_URL}\${clean}\`, languages: pathHreflang(\`/uv-index/\${slug.join("/")}\`, SITE_URL) } };`],
  ["re-slugified request", `  const path = \`/uv-index/\${slugify(slug[1])}\`;
  return { alternates: { canonical: \`\${SITE_URL}\${path}\` } };`],
  ["params read without destructuring", `  const path = \`/uv-index/\${(await params).slug.join("/")}\`;
  return { alternates: { canonical: \`\${SITE_URL}\${path}\` } };`],
  ["laundered through an object field", `  const ctx = { view: "uv-index", tail: slug.join("/") };
  const path = \`/\${ctx.view}/\${ctx.tail}\`;
  return { alternates: { canonical: \`\${SITE_URL}\${path}\` } };`],

  // ---- The seven this analyzer itself let through until 2026-08-30 ---------------------------
  // The first two were found by an adversarial probe of the 2026-08-29 version and were GREEN
  // 19/19 on the real tree: one wrapper call and one local helper, both one line, both shipping
  // the canonical AND the 35-entry hreflang cluster out of the request. The other five are the
  // same two holes spelled differently, because a hole is a class, not a line.
  ["wrapper with a foreign receiver (Array.from)", `  const path = "/uv-index/" + Array.from(slug).join("/");
  return { alternates: { canonical: \`\${SITE_URL}\${path}\`, languages: pathHreflang(path, SITE_URL) } };`],
  ["local arrow helper builds the path", `  const uvPathOf = (segs: string[]) => \`/uv-index/\${segs.join("/")}\`;
  const path = uvPathOf(slug);
  return { alternates: { canonical: \`\${SITE_URL}\${path}\`, languages: pathHreflang(path, SITE_URL) } };`],
  ["local function declaration builds the path", `  const path = uvPathOf(slug);
  function uvPathOf(segs: string[]): string { return \`/uv-index/\${segs.join("/")}\`; }
  return { alternates: { canonical: \`\${SITE_URL}\${path}\` } };`],
  ["local helper publishes it itself", `  const publish = (segs: string[]) => ({ canonical: \`\${SITE_URL}/uv-index/\${segs.join("/")}\` });
  return { alternates: publish(slug) };`],
  // The cast is not decoration: `([] as string[])` is the spelling that typechecks, and the
  // wrappers hid the literal receiver until inertReceiver started taking them off.
  ["empty-array receiver ([].concat)", `  const path = \`/uv-index/\${([] as string[]).concat(slug).join("/")}\`;
  return { alternates: { canonical: \`\${SITE_URL}\${path}\` } };`],
  ["string-literal receiver (.concat)", `  const path = "/uv-index/".concat(slug.join("/"));
  return { alternates: { canonical: \`\${SITE_URL}\${path}\` } };`],
  ["Object.values over the segments", `  const path = \`/uv-index/\${Object.values({ ...slug }).join("/")}\`;
  return { alternates: { canonical: \`\${SITE_URL}\${path}\` } };`],
];

/** The self-test runs the analyzer exactly as the sweep does, params and all. The file name is
 *  unique per probe because parsed sources are cached by path. */
let probeSeq = 0;
function probe(source: string): Finding[] {
  const file = join(APP, "(en)", "uv-index", "[...slug]", `probe-${probeSeq++}.tsx`);
  const entry: Entry = new Map();
  for (const st of parse(file, source).statements) {
    if (ts.isFunctionDeclaration(st) && st.name) entry.set(st.name.text, new Set(["params"]));
  }
  return analyze(file, entry, false, source).findings;
}

describe("the guard itself", () => {
  it("passes the correct route it is modelled on", () => {
    expect(probe(CLEAN)).toEqual([]);
  });

  it.each(MUTATIONS)("catches: %s", (_name, body) => {
    expect(probe(ROUTE(body)).length).toBeGreaterThan(0);
  });

  it("does not fire on the language prefix, which IS part of the published URL", () => {
    const langRoute = `
interface Props { params: Promise<{ lang: string; slug: string[] }> }
export async function generateMetadata({ params }: Props) {
  const { lang, slug } = await params;
  const city = await resolveCityAny(slug);
  const path = cityPath(city).replace("/weather/", "/uv-index/");
  return { alternates: { canonical: \`\${SITE_URL}/\${lang}\${path}\` } };
}`;
    expect(probe(langRoute)).toEqual([]);
  });

  it("does not fire when the segment is only used to resolve", () => {
    const resolveOnly = ROUTE(`  const twin = await resolveCityAny(slug.slice(0, 2));
  const path = cityPath(twin ?? city).replace("/weather/", "/uv-index/");
  return { alternates: { canonical: \`\${SITE_URL}\${path}\` } };`);
    expect(probe(resolveOnly)).toEqual([]);
  });

  it("does not fire on a local helper that RESOLVES the segment", () => {
    // The counterpart to the two local-helper mutations, and the reason the body is followed
    // instead of the call being assumed guilty: laundering a segment into a subject is the FIX.
    const resolvingHelper = ROUTE(`  const load = (segs: string[]) => resolveCityAny(segs);
  const twin = await load(slug);
  const path = cityPath(twin ?? city).replace("/weather/", "/uv-index/");
  return { alternates: { canonical: \`\${SITE_URL}\${path}\` } };`);
    expect(probe(resolvingHelper)).toEqual([]);
  });

  it("does not fire on a registry lookup, which is what a non-inert receiver is for", () => {
    // `RIVERS.get(...)`, `MAP.get(slug[0])`: the receiver holds resolved subjects, so what comes
    // back is one. Only a built-in namespace or a literal receiver carries its arguments through.
    const lookup = ROUTE(`  const RIVERS = new Map<string, { slug: string }>();
  const river = RIVERS.get(slug.join("/"));
  const path = river ? \`/river-weather/\${river.slug}\` : cityPath(city);
  return { alternates: { canonical: \`\${SITE_URL}\${path}\` } };`);
    expect(probe(lookup)).toEqual([]);
  });
});

// ---------------------------------------------------------------------------------------------
// The builders the sweep's rule depends on
// ---------------------------------------------------------------------------------------------

/**
 * These came from components/seo/view-canonical.guard.test.ts, which was DELETED on 2026-08-30.
 *
 * It guarded the same one rule as this file with a source grep — `src.includes("slug.join(")` plus
 * a `viewPagePath(` check against the UNSTRIPPED text, so a file that built the path out of
 * `slug[0]`/`slug[1]` and merely NAMED viewPagePath in a comment passed both of its rules. Two
 * guards for one rule is not redundancy, it is a second, weaker answer to the same question, and
 * the weaker one is the one people read the green tick from. Its sweep is now the AST sweep above
 * (which also covers the views no route passes `slug` to — its EXEMPT list held RiverFlood.tsx,
 * the very file the live 2026-08-29 finding came from), its removal check is
 * THROUGH_VIEW_PATH, and what is left is what it uniquely had: the behaviour of the builders.
 *
 * Fixtures are real places from the live findings, with the fields the DB actually carries.
 */
const sanliurfa = { name: "Şanlıurfa", countryCode: "TR", slug: "sanliurfa", lat: 37.16, lon: 38.79, pop: 449_549 };
const elmali = { name: "Elmalı", countryCode: "TR", slug: "elmali", lat: 36.74, lon: 29.92, pop: 8_500 };

describe("viewPagePath", () => {
  it("names the store's slug and the sitemap's country segment, under the page's language", () => {
    // The request that produced the live defect was /flood-risk/turkey/sanl-urfa: an alias country
    // segment plus the slug the 17.08. migration retired. Neither can be expressed here — the
    // signature takes the resolved place, and there is no parameter to put a request segment in.
    expect(viewPagePath("flood-risk", sanliurfa)).toBe("/flood-risk/turkiye/sanliurfa");
    expect(viewPagePath("uv-index", sanliurfa, "/de")).toBe("/de/uv-index/turkiye/sanliurfa");
  });

  it("agrees with the city rung above it — the two-identity breadcrumb cannot recur", () => {
    // Position 2 of the trail is `${prefix}${cityPath(city)}`, position 3 is this. Live on
    // /de/uv-index/turkey/elmal they read .../weather/turkiye/elmali and .../uv-index/turkey/elmal.
    expect(`/de${cityPath(elmali)}`).toBe("/de/weather/turkiye/elmali");
    expect(viewPagePath("uv-index", elmali, "/de")).toBe("/de/uv-index/turkiye/elmali");
  });

  it("passes null through instead of prefixing a hole", () => {
    // slugify("桂城街道") is the empty string; `/climate/${slug}` collapsed to the hub for a place
    // of 732,909 inhabitants. The prefix must not turn that null into "/de".
    expect(viewPagePath("uv-index", { name: "桂城街道", countryCode: "CN" })).toBeNull();
    expect(viewPagePath("uv-index", { name: "桂城街道", countryCode: "CN" }, "/de")).toBeNull();
  });
});

describe("the JSON-LD builders survive a null path", () => {
  it("trailLd emits no `item` on a crumb without a url", () => {
    const trail = trailLd([
      { name: "Home", url: "https://weathervio.test/" },
      { name: "UV Index", url: null },
    ]) as { itemListElement: Array<Record<string, unknown>> };
    expect(trail.itemListElement[0]).toMatchObject({ position: 1, item: "https://weathervio.test/" });
    expect(trail.itemListElement[1]).toMatchObject({ position: 2, name: "UV Index" });
    // Valid schema.org: the LAST crumb IS the current page. A rung linking the requested slug while
    // the rung above names the resolved place is the thing this replaces.
    expect(trail.itemListElement[1]).not.toHaveProperty("item");
  });

  it("jsonLdScript drops the nodes a null path removed", () => {
    expect(JSON.parse(jsonLdScript([{ a: 1 }, null, { b: 2 }, undefined]))).toEqual([{ a: 1 }, { b: 2 }]);
  });
});
