// The Foundations pages: the roles a reader is most likely to look for,
// grouped by what they shape, each with a sample, what it means and where
// it takes effect. Values are not written here: the pages print the
// export's defaults and, with the script, what the browser computes now.
// Kinds are not written here either: they are read from the Token
// reference's inventory, the one place that classifies every token.

const fs = require("node:fs");
const path = require("node:path");

const inventory = fs.readFileSync(path.join(__dirname, "../pages/tokens.md"), "utf8").split("## Complete property inventory")[1] ?? "";
/** @type {Record<string, string>} */
const kinds = {};
for (const match of inventory.matchAll(/\{\{ "(--cirth-[a-z0-9-]+)" \| tokenName(?:\("([a-z]+)"\))? \| safe \}\} \| ([a-z]+) \|/g)) {
	// The kind is written twice in a row: for the name's phone copy and in
	// its column. They have to agree.
	if (match[2] && match[2] !== match[3]) throw new Error(`[foundations] ${match[1]}: tokenName("${match[2]}") but its Kind column says ${match[3]}`);
	kinds[match[1]] = match[3];
}

/**
 * @typedef {{ token: string, sample: string, type?: string, meaning: string, context?: string }} Entry
 * @param {Entry[]} entries
 */
const withKinds = (entries) =>
	entries.map((entry) => {
		const kind = kinds[entry.token];
		if (!kind) throw new Error(`[foundations] ${entry.token} is not in the Token reference inventory`);
		return { ...entry, kind, type: entry.type ?? "length" };
	});

module.exports = {
	color: withKinds([
		{ token: "--cirth-primary", sample: "fill", type: "color", meaning: "The accent: the one colour you set to rebrand.", context: "Links, primary buttons, focus ring and checked controls derive from it." },
		{ token: "--cirth-primary-text", sample: "ink", type: "color", meaning: "The accent as text, held at 4.5:1 on every surface level.", context: "Links, the current position in a nav, the focus ring." },
		{ token: "--cirth-primary-surface", sample: "fill", type: "color", meaning: "The accent as a fill.", context: "A primary button, a checked checkbox, radio or switch." },
		{ token: "--cirth-canvas", sample: "fill", type: "color", meaning: "The page: the second input. Every surface level and edge derives from it.", context: "The document background." },
		{ token: "--cirth-surface-raised", sample: "fill", type: "color", meaning: "One level above the page.", context: "Cards, notices, neutral buttons and key caps." },
		{ token: "--cirth-surface-overlay", sample: "fill", type: "color", meaning: "What floats above the page.", context: "Dialogs, popovers, a select's picker." },
		{ token: "--cirth-surface-recessed", sample: "fill", type: "color", meaning: "One level below the page.", context: "Code blocks and wells." },
		{ token: "--cirth-ink", sample: "ink", type: "color", meaning: "Body text.", context: "Paragraphs, lists, cells." },
		{ token: "--cirth-muted-color", sample: "ink", type: "color", meaning: "Secondary text that still reads at AA.", context: "Captions, help text, column heads." },
		{ token: "--cirth-muted-border-color", sample: "edge", type: "color", meaning: "The separator: the weakest edge.", context: "Table rules, card bands, horizontal rules." },
		{ token: "--cirth-container-border-color", sample: "edge", type: "color", meaning: "The container edge, between separator and control.", context: "Code blocks, table heads, flat presets and cards under increased contrast." },
		{ token: "--cirth-form-element-border-color", sample: "edge", type: "color", meaning: "The control edge, 3:1 on every level.", context: "Fields, checkboxes, selects and key caps." },
		{ token: "--cirth-success-surface", sample: "fill", type: "color", meaning: "A status family's tint; success, warning and error each have one.", context: "Notices, badges and tinted popovers, beside the family's text and border roles." },
	]),
	typography: withKinds([
		{ token: "--cirth-base-size", sample: "size", meaning: "The root text size input, 0.875rem (14px) at application density.", context: "Every font size, heading step, spacing knob and text-bound metric derives from it. Set in rem; the editorial layer sets 1rem (16px)." },
		{ token: "--cirth-font-family", sample: "family", type: "font", meaning: "The body face.", context: "Everything that is not code or a display heading. The system stack by default." },
		{ token: "--cirth-font-family-display", sample: "family", type: "font", meaning: "The face for headings and display text.", context: "Presets set it; by default it is the body face." },
		{ token: "--cirth-font-family-mono", sample: "family", type: "font", meaning: "The code face.", context: "code, kbd, samp, pre." },
		{ token: "--cirth-display-font-size", sample: "size", meaning: "The largest role, fluid between 40 and 64px.", context: "A hero heading set with the display role." },
		{ token: "--cirth-h1-font-size", sample: "size", meaning: "The page title, 26px on a 32px line.", context: "h1." },
		{ token: "--cirth-h2-font-size", sample: "size", meaning: "A card or dialog title, 22px on a 28px line.", context: "h2." },
		{ token: "--cirth-h3-font-size", sample: "size", meaning: "A title inside a card or a form, 20px.", context: "h3. h4 to h6 take 18, 16 and 14px from their own tokens, a major second down to the size of running text, so a preset sets the whole ladder." },
		{ token: "--cirth-font-size-md", sample: "size", meaning: "The body step, equal to --cirth-base-size (14px at the default).", context: "Paragraphs, controls and fields (fields take 16px or more wherever a coarse pointer exists, so phones do not zoom on focus)." },
		{ token: "--cirth-label-font-size", sample: "size", meaning: "The label role, 13px at the default.", context: "A field's label and a fieldset legend." },
		{ token: "--cirth-meta-font-size", sample: "size", meaning: "The meta role, 12px at the default.", context: "Captions, column heads, help text, badges." },
		{ token: "--cirth-heading-font-weight", sample: "weight", type: "weight", meaning: "The weight of h1 and h2.", context: "Also the display role unless you set it apart." },
		{ token: "--cirth-font-weight-medium", sample: "weight", type: "weight", meaning: "A step of the weight scale, 500.", context: "Captions, the current item of a navbar, a badge." },
		{ token: "--cirth-line-height-normal", sample: "leading", type: "number", meaning: "A step of the leading scale, 1.5.", context: "Captions and editorial prose; running text, controls and summaries take --cirth-line-height, 14px on a 20px line." },
		{ token: "--cirth-tracking-optical", sample: "none", type: "number", meaning: "A coefficient, not a length: letter-spacing tightens above 16px and opens below it.", context: "Every role computes calc(var(--cirth-tracking-optical) * (1rem - 1em))." },
	]),
	spacing: withKinds([
		{ token: "--cirth-spacing", sample: "space", meaning: "The rhythm knob, 16px by default.", context: "The flow steps between blocks, grid gaps and the padding of landmarks and sections. Changing it does not change padding inside components or control targets." },
		{ token: "--cirth-component-spacing", sample: "space", meaning: "The component spacing knob, 16px by default.", context: "Drives the space scale (--cirth-space-1 to -24) and the padding inside cards, dialogs, popovers, notices and table cells, without moving flow rhythm or control heights." },
		{ token: "--cirth-flow-line", sample: "space", meaning: "Binds a thing to what belongs to it.", context: "A label and its field, a field and its help text, a heading and what follows it." },
		{ token: "--cirth-flow-element", sample: "space", meaning: "Separates two things of one kind.", context: "Two blocks: paragraphs, lists, tables, fields." },
		{ token: "--cirth-flow-group", sample: "space", meaning: "Separates sets of things.", context: "A block and an h3 to h6, a fieldset and its neighbours, two articles." },
		{ token: "--cirth-flow-section", sample: "space", meaning: "Opens a new subject.", context: "A block and an h1 or h2, two sections." },
		{ token: "--cirth-flow-chapter", sample: "space", meaning: "Opens a new part of the page.", context: "Two top-level sections of main." },
		{ token: "--cirth-block-spacing-horizontal", sample: "space", meaning: "The inline padding of a container.", context: "Landmarks and sections read --cirth-spacing; cards read --cirth-space-4 from --cirth-component-spacing." },
		{ token: "--cirth-container-gutter", sample: "space", meaning: "The page's side gutter, between 16 and 48px.", context: ".container and the landmarks of the classless build." },
		{ token: "--cirth-container-max-width", sample: "none", meaning: "The width the centre track stops growing at, 100% by default for application screens.", context: ".container and classless landmarks; the editorial layer restores 60rem (960px)." },
		{ token: "--cirth-grid-min-column", sample: "none", meaning: "The narrowest column of a .grid before it wraps.", context: "With --cirth-grid-max-columns, the grid's whole responsive behaviour." },
		{ token: "--cirth-space-2", sample: "space", meaning: "A step of the space scale, 8px (half of --cirth-component-spacing).", context: "The scale component interiors pick from: 4, 8, 12, 16, 20, 24, 32px and up." },
		{ token: "--cirth-space-4", sample: "space", meaning: "A step of the space scale, 16px (equal to --cirth-component-spacing).", context: "A card's padding and a notice's inline inset." },
	]),
	borders: withKinds([
		{ token: "--cirth-border-radius", sample: "radius", meaning: "The base radius: the corner of controls.", context: "Fields and buttons use it; the card, checkbox and code radii derive from it, so zero squares them all. Radios and switches keep their shapes." },
		{ token: "--cirth-card-border-radius", sample: "radius", meaning: "A container's corner, 1.5 times the base radius, so it is rounder than the controls inside it.", context: "Cards, code blocks, popovers." },
		{ token: "--cirth-radius-pill", sample: "radius", meaning: "A step of the radius scale for a fully rounded end.", context: "Badges." },
		{ token: "--cirth-radius-sm", sample: "radius", meaning: "A step of the radius scale, 4px.", context: "Caps the checkbox and inline code corners." },
		{ token: "--cirth-border-width", sample: "stroke", meaning: "The width of every border at rest, on all four sides.", context: "Fields, cards, the lines of tables." },
		{ token: "--cirth-border-width-2", sample: "stroke", meaning: "A step of the border-width scale, used as a marker.", context: "The current entry of a horizontal nav, a selected row." },
		{ token: "--cirth-outline-width", sample: "stroke", meaning: "The focus ring's width.", context: "Every focusable control." },
		{ token: "--cirth-outline-offset", sample: "none", meaning: "The gap between a control and its focus ring.", context: "As wide as the ring, so the ring never touches the edge." },
	]),
	depth: withKinds([
		{ token: "--cirth-elevation-1", sample: "shadow", type: "shadow", meaning: "Level 1: raised surfaces.", context: "Composed into cards, the segmented choice and current navigation items." },
		{ token: "--cirth-elevation-2", sample: "shadow", type: "shadow", meaning: "Level 2: intermediate lift.", context: "Available for presets (such as material menus) and panels between cards and overlays." },
		{ token: "--cirth-elevation-3", sample: "shadow", type: "shadow", meaning: "Level 3: menus and popovers.", context: "Composed into popovers and select pickers." },
		{ token: "--cirth-elevation-4", sample: "shadow", type: "shadow", meaning: "Level 4: dialogs.", context: "Composed into modal dialog panels." },
		{ token: "--cirth-rim", sample: "shadow", type: "shadow", meaning: "The top-edge highlight of a floating untinted surface.", context: "Composed with an elevation level on cards, overlays and dialogs; omitted on buttons and tinted popovers." },
		{ token: "--cirth-floating-background-mix", sample: "none", type: "text", meaning: "Opaque share of translucent floating panels (88% light, 100% dark).", context: "Neutral popovers and select pickers; 100% in flat presets, increased contrast and reduced transparency." },
		{ token: "--cirth-floating-backdrop-filter", sample: "none", type: "text", meaning: "Backdrop filter behind translucent floating panels.", context: "Neutral popovers and select pickers; none in flat presets and increased contrast." },
		{ token: "--cirth-z-index-modal", sample: "none", type: "number", meaning: "The top of the stacking scale.", context: "A dialog shown with the open attribute, outside the top layer that showModal() uses." },
		{ token: "--cirth-motion-state", sample: "none", type: "duration", meaning: "State change duration, 150ms by default.", context: "Hover, focus and active states, plus reduced-motion overlay fades." },
		{ token: "--cirth-motion-press", sample: "none", type: "duration", meaning: "Press duration, 90ms by default.", context: "Raised buttons settling when pressed." },
		{ token: "--cirth-motion-small-in", sample: "none", type: "duration", meaning: "Small overlay entrance duration, 220ms by default.", context: "Popovers and select pickers opening; small-out is 140ms." },
		{ token: "--cirth-motion-large-in", sample: "none", type: "duration", meaning: "Large overlay entrance duration, 320ms by default.", context: "Dialogs and accordions opening; large-out is 200ms." },
		{ token: "--cirth-ease-enter", sample: "none", type: "easing", meaning: "Decelerating curve for arriving panels and states.", context: "Dialogs, popovers, pickers and accordions entering." },
		{ token: "--cirth-ease-exit", sample: "none", type: "easing", meaning: "Accelerating curve for leaving panels.", context: "Dialogs and popovers closing." },
		{ token: "--cirth-ease-spring", sample: "none", type: "easing", meaning: "Spring curve for overlay travel.", context: "Dialog and popover motion over --cirth-motion-travel; presets can replace it with --cirth-ease-enter." },
		{ token: "--cirth-control-press-offset", sample: "none", meaning: "How far a pressed raised button settles, 0.5px by default.", context: "Inside prefers-reduced-motion: no-preference; zero removes movement." },
	]),
};
