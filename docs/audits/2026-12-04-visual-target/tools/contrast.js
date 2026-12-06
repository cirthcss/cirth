// Visual target, 2026-12-04: geometry and contrast of the rendered screen.
// Colors are resolved by painting them on a canvas, so any CSS syntax the
// engine computes (oklch, color-mix, color()) becomes sRGB; a translucent
// color is composited over the surface it sits on.
window.__measure = () => {
  const ctx = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  const rgba = (c) => {
    ctx.clearRect(0, 0, 1, 1);
    ctx.fillStyle = "#000";
    ctx.fillStyle = c;
    ctx.fillRect(0, 0, 1, 1);
    const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
    return [r, g, b, a / 255];
  };
  const over = (top, bottom) => top.slice(0, 3).map((v, i) => v * top[3] + bottom[i] * (1 - top[3])).concat(1);
  const lum = ([r, g, b]) => [r, g, b].map((v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return Math.round(((x + 0.05) / (y + 0.05)) * 100) / 100; };
  const $ = (s) => document.querySelector(s);
  const cs = (s, pseudo) => getComputedStyle(typeof s === "string" ? $(s) : s, pseudo);
  // The painted background of an element: its own color over its ancestors'.
  const ground = (el) => {
    const stack = [];
    for (let n = el; n; n = n.parentElement) stack.push(rgba(getComputedStyle(n).backgroundColor));
    return stack.reverse().reduce((acc, c) => over(c, acc), [255, 255, 255, 1]);
  };
  const box = (s) => { const r = $(s).getBoundingClientRect(); return { w: +r.width.toFixed(2), h: +r.height.toFixed(2) }; };
  const sheen = (s, fill) => {
    const v = cs(s).getPropertyValue("--target-sheen-top").trim();
    return v ? over(rgba(v), fill) : fill;
  };

  const card = $("#settings-form").closest(".card");
  const cardGround = ground(card);
  const canvas = ground(document.body);
  // An edge drawn as an inset ring (choice marks) is the first color of the
  // box-shadow; an edge drawn as a border is the border color.
  const edge = (el) => {
    const c = getComputedStyle(el);
    if (parseFloat(c.borderTopWidth) > 0 && rgba(c.borderTopColor)[3] > 0) return rgba(c.borderTopColor);
    const m = c.boxShadow.match(/(rgba?|oklch|oklab|lab|lch|color)\([^)]*\)/);
    return m ? rgba(m[0]) : [0, 0, 0, 0];
  };
  const btn = (s) => {
    const el = $(s);
    const fill = over(rgba(cs(el).backgroundColor), ground(el.parentElement));
    const ink = rgba(cs(el).color);
    return { bottom: ratio(ink, fill), top: ratio(ink, sheen(s, fill)) };
  };
  const field = $("#settings-form input[name=name]");
  const checkbox = $("#settings-form input[name=migrate]");
  const unchecked = $("#settings-form input[name=notify]");
  const sw = $("#settings-form input[role=switch]");
  const track = $("fieldset.segmented");
  // The chosen surface: the track's ::after where the target anchors one,
  // otherwise the checked option's ::before (the library today).
  const glider = cs(track, "::after").content !== "none";
  const chosen = glider ? track : $("fieldset.segmented label:has(:checked)");
  const chosenPseudo = glider ? "::after" : "::before";
  const badge = (k) => { const el = $(`.badge.${k}`); return ratio(rgba(cs(el).color), over(rgba(cs(el).backgroundColor), ground(el.parentElement))); };
  const badgeEdge = (k) => { const el = $(`.badge.${k}`); return ratio(over(rgba(cs(el).borderTopColor), ground(el.parentElement)), ground(el.parentElement)); };
  const navCurrent = $("aside nav [aria-current=page]");
  const firstRow = $("tbody tr");

  return {
    geometry: {
      bodyText: `${cs("main p").fontSize} / ${cs("main p").lineHeight}`,
      button: { ...box("#new-deployment"), padding: cs("#new-deployment").padding, radius: cs("#new-deployment").borderTopLeftRadius },
      textInput: box("#settings-form input[name=name]"),
      select: box("#deployments-env"),
      search: box("#deployments-query"),
      segmentedOption: box("fieldset.segmented label"),
      dropdownSummary: box("#bulk-menu > summary"),
      checkbox: box("#settings-form input[name=migrate]"),
      switch: box("#settings-form input[role=switch]"),
      tableRow: box("tbody tr"),
      tableCellPadding: cs(firstRow.cells[2]).padding,
      badge: { ...box(".badge.success"), font: cs(".badge.success").fontSize, padding: cs(".badge.success").padding },
      navLink: box("aside nav a"),
      paginationLink: box(".card > footer nav a"),
      selectionLabel: box("tbody td.selection > label"),
      choiceLabel: box("#settings-form fieldset label"),
      menuItem: (() => { const d = $("#bulk-menu"); d.open = true; for (const a of document.getAnimations()) a.finish(); const r = box("#bulk-menu > ul > li > button"); d.open = false; return r; })(),
      cardPadding: cs(card).padding,
      cardRadius: cs(card).borderTopLeftRadius,
      chosenRadius: cs(chosen, chosenPseudo).borderTopLeftRadius,
      trackRadius: cs(track).borderTopLeftRadius,
      pointerCoarse: matchMedia("(pointer: coarse)").matches,
    },
    contrast: {
      bodyTextOnCanvas: ratio(rgba(cs("main hgroup p").color), canvas),
      headingOnCanvas: ratio(rgba(cs("main h1").color), canvas),
      metaInCard: ratio(rgba(cs("tbody small").color), ground($("tbody small"))),
      linkInCard: ratio(rgba(cs("tbody a").color), ground($("tbody a"))),
      primaryButtonLabel: btn("#new-deployment"),
      secondaryButtonLabel: btn("main > .toolbar .secondary"),
      dangerButtonLabel: (() => { const el = $("#confirm-rollback .danger"); const fill = rgba(cs(el).backgroundColor); return { bottom: ratio(rgba(cs(el).color), fill), top: ratio(rgba(cs(el).color), sheen("#confirm-rollback .danger", fill)) }; })(),
      fieldEdgeOnCard: ratio(rgba(cs(field).borderTopColor), cardGround),
      fieldFillOnCard: ratio(over(rgba(cs(field).backgroundColor), cardGround), cardGround),
      checkedFillOnCard: ratio(over(rgba(cs(checkbox).backgroundColor), cardGround), cardGround),
      checkedEdgeOnCard: ratio(over(edge(checkbox), cardGround), cardGround),
      uncheckedEdgeOnCard: ratio(over(edge(unchecked), cardGround), cardGround),
      switchEdgeOnCard: ratio(over(edge(sw), cardGround), cardGround),
      switchOnTrackVsCard: ratio(over(rgba(cs(sw).backgroundColor), cardGround), cardGround),
      chosenEdgeOnTrack: ratio(over(rgba(cs(chosen, chosenPseudo).borderTopColor), ground(track)), ground(track)),
      chosenFillOnTrack: ratio(over(rgba(cs(chosen, chosenPseudo).backgroundColor), ground(track)), ground(track)),
      badgeText: { success: badge("success"), error: badge("error"), warning: badge("warning"), secondary: badge("secondary") },
      badgeEdge: { success: badgeEdge("success"), error: badgeEdge("error"), warning: badgeEdge("warning"), secondary: badgeEdge("secondary") },
      navCurrentText: ratio(rgba(cs(navCurrent).color), ground(navCurrent)),
      errorTextInCard: ratio(rgba(cs("#branch-error").color), cardGround),
      placeholderOnField: ratio(rgba(cs("#deployments-query", "::placeholder").color), over(rgba(cs("#deployments-query").backgroundColor), ground($("#deployments-query").parentElement))),
      focusRingOnCard: (() => { const probe = document.createElement("i"); probe.style.color = "var(--cirth-primary-focus)"; card.append(probe); const c = rgba(getComputedStyle(probe).color); probe.remove(); return ratio(c, cardGround); })(),
    },
  };
};
