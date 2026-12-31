# Motion bundle

`motion.js` exports `animate` from `motion/mini` and `spring` from `motion`. It is bundled locally so Croquis can run offline using its existing static server.

The bundle uses Motion 12.23.24, framer-motion 12.43.0, motion-dom 12.43.0, and motion-utils 12.39.0. To regenerate it, install those versions and esbuild 0.25.12 in a temporary directory. Export the two functions from an entry module and bundle it with `esbuild --bundle --minify --format=esm --target=safari16`.

See [the bundled MIT notices](LICENSE.motion.txt).
