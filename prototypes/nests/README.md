# Nests a child can tell apart

A throwaway, to show the owner two ideas before anything is built. Not used by the app.

- `eggs.py` dyes the app's own felt egg to hint at each of the 30 creatures.
- `mock.patch` shows them, and a small picture on each sign, in the real app. It leaves out lessons 2a to 2d.

```
python3 prototypes/nests/eggs.py src/wood/pictures/egg.webp prototypes/nests/eggs
git apply prototypes/nests/mock.patch
npm run dev     # then open /?eggs&signs, /?eggs or /?signs
```

What it showed: brown eggs disappear in a brown nest, so those animals' eggs are light. Wooden things disappear on a wooden
sign, so *ch* has a chest, not a bench. On a phone a sign can be 200 units wide before it touches the next one.
When this is built, the shells in the `-hatching` pictures need the same dye, because a baby still sits in the old spotted egg.
