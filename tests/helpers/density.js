// The heights of specs/density-and-metrics.md, in one place for the specs
// that pin them. The behavior projects run with a fine pointer, so a
// control is 36px there; wherever any coarse pointer exists it is 44px.

/** A one-line control (button, field, select) with a fine pointer. */
const controlHeight = 36;

/** A control, a navigation row or a choice row wherever any coarse pointer exists. */
const touchHeight = 44;

/** A row that is a target but not a control (navigation, menu, pagination). */
const rowHeight = 32;

module.exports = { controlHeight, rowHeight, touchHeight };
