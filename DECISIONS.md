# Implementation decisions

## Voxel foundation

- The two suggested repositories were inspected in temporary folders. `0kzh/minicraft` describes itself as MIT in its README but has no `LICENSE` file, and GitHub reports no detected license. `context-labs/minecraft-ai` has no `LICENSE` file and GitHub reports no detected license. Per the project requirements, no code or assets were copied from either repository.
- The voxel room renderer, block registry, and room palettes are original implementations using the project's existing Three.js dependency. Rooms use a generated local texture atlas and omit interior block faces.
- The current four pendulum types remain the level lineup. They already have separate physics, controls, and teaching material; substituting a double pendulum or changing their equations would violate that behavior.
- Each level is JSON. Vite discovers all JSON files in `src/game/levels/`, so a new level is loaded from data without editing the level loader. Numeric period questions read the active model parameters and use the project's physics functions.
- The existing site is a JavaScript/Vite application, so the game panel and voxel world are integrated into it instead of creating a second application or replacing the site shell.
- Only the active room is rendered during a single-pendulum level. The existing four-pendulum comparison mode creates all four rooms; changing modes disposes the unused room geometries, materials, and atlas.
- Progress is stored under `pendulum-lab-game-progress-v1` in local storage. Clearing progress requires the in-app reset action.

## Scope boundary

This implementation adds the reusable block registry, voxel room generator, four JSON levels, quiz validation, rewards, and saved unlock state. The original pendulum simulations and their existing mathematical lesson panels remain available. This is not a standalone infinite-world engine, and it does not replace all existing site text with a new localization system.

## Room viewing and controls

- Each generated room is at least 16×16×10 meters. The camera fit may enlarge a single-pendulum room when required by the model bounds or the current viewport; it does not scale down the pendulum.
- Orbit monitoring is the default. Camera presets and the `R` key reframe the active model; first-person walking is an explicit mode, bounded to the active room, with mouse/touch look and keyboard/touch movement.
- The scene readouts report current time, period, and displacement (linear for the spring model, angular for the other pendulums). Existing pendulum models and physics are left unchanged.
- The visual legend describes scene elements and can be opened on demand; model labels can be toggled separately.

## Web installation and current distribution

- The current release path is the hosted website, installable on Android as a Progressive Web App. A native Android package and app-store listing are not required.
- The installation notice appears when the site opens, summarizes quick home-screen access, the 3D pendulum simulations and comparison, and access to previously cached content. Its install button requests the browser's native installation flow when available; otherwise it explains the browser-menu option. After installation, the notice records the installed state and offers an Open action.
- The PWA uses a web manifest, platform icons, a service worker, and a launch handler that prefers reusing an existing app window. It requires HTTPS when hosted publicly; previously visited files are cached for later offline access.
- GitHub Pages builds use a repository-aware Vite base path. Capacitor remains an optional route for producing a standalone APK if that becomes necessary.
- Automatic Vite HMR remains disabled during development so page updates stay under manual control.
