# Forma House Paint Studio

[Open the 3D studio](https://home-paint-studio.vercel.app)

Explore the exterior and interiors, select individual walls or groups, and preview paint colours and finishes. In multi-select mode, tap a wall again to remove it from the selection. One undo reverses the whole batch.

## Development

Use Node.js 22.12 or newer. Run `npm ci` to install dependencies.

| Command | Result |
| --- | --- |
| `npm start` | Build and preview the studio at http://127.0.0.1:5173 |
| `npm test` | Run the Node.js tests in `test/` |
| `npm run build` | Write the offline studio to `dist/index.html` |
| `npm run build -- --public` | Write the public studio to `dist/site/index.html` |

The application code and shade catalogue live in `src/`. The three rendering textures live in `src/textures/`.

## Local files and deployment

The 3D studio works without reference files. An offline build with the local reference set in `references/photos/` and `references/plans/` also provides photo comparisons. The standalone photo editor stays in `Exterior-Palettes/`. Both folders are excluded from Git and Vercel uploads.

Deploy only `dist/site/`. The public build checks the embedded images against the three rendering textures. The offline file in `dist/index.html` can contain private photos and plans.
