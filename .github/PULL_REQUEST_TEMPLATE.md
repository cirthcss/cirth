## Summary

Describe what changed and why.

## Type

- [ ] Bug fix
- [ ] Documentation
- [ ] Tooling or build
- [ ] CSS API or behavior
- [ ] Refactor

## Notes

Mention any public API changes, compatibility concerns, or follow-up work.

For API changes, state the scope outcome: native default, existing primitive,
recipe/application CSS, or justified core extension. For a new class or token,
name the demonstrated general need and why the smaller alternatives fall short.

For utilities or removals, weigh frequency, clarity and repeated author CSS
avoided; replacing a useful class with a short CSS recipe is not enough.

## Checklist

- [ ] I kept the change focused and easy to review.
- [ ] I checked native defaults, existing primitives and recipe alternatives; any core API expansion has a demonstrated general need.
- [ ] I ran `npm run lint`.
- [ ] I ran `npm run build`.
- [ ] I ran `npm run check:dist`.
- [ ] I did not commit generated `dist/` files.
- [ ] I updated documentation when behavior, package usage, or contributor workflow changed.
