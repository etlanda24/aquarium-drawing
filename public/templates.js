// Creature templates — shared by the drawing page (editing/export)
// and used to render previews. All creatures face LEFT in a 512x384 space.
//
// Each template:
//   parts: drawn back-to-front; each part is colorable (tap-to-fill).
//   decor: stroked detail lines (gills, stripes, dots) drawn on top.
//   eyes:  drawn automatically (white + pupil + sparkle).
//   mouth: stroked smile.
//   kind:  movement style in the aquarium (swim / paddle / scuttle / crawl /
//          drift (jellyfish pulse) / hover (octopus)).

const VIEW_W = 512;
const VIEW_H = 384;
const OUTLINE = '#173753';

const TEMPLATES = {
  fish: {
    name: 'Fish',
    emoji: '🐠',
    kind: 'swim',
    parts: [
      { id: 'dorsal', label: 'Top fin', base: '#fb8500', path: 'M 170 122 C 200 58 290 58 310 118 C 260 96 210 98 170 122 Z' },
      { id: 'tail', label: 'Tail', base: '#ffd166', path: 'M 340 192 L 468 110 C 446 168 446 216 468 274 Z' },
      { id: 'belly-fin', label: 'Bottom fin', base: '#fb8500', path: 'M 200 262 C 210 312 260 318 286 300 C 258 288 232 276 200 262 Z' },
      { id: 'body', label: 'Body', base: '#ffb703', path: 'M 96 192 C 120 100 320 92 368 192 C 320 292 120 284 96 192 Z' },
    ],
    decor: ['M 178 142 C 160 168 160 214 178 240'],
    eyes: [{ x: 152, y: 170, r: 13 }],
    mouth: 'M 98 204 C 108 212 118 212 126 206',
  },

  nemo: {
    name: 'Nemo',
    emoji: '🐡',
    kind: 'swim',
    parts: [
      { id: 'dorsal', label: 'Top fin', base: '#f77f00', path: 'M 180 124 C 210 86 280 84 300 120 C 260 104 220 106 180 124 Z' },
      { id: 'tail', label: 'Tail', base: '#f77f00', path: 'M 370 192 C 400 160 430 150 462 156 C 446 180 446 204 462 228 C 430 234 400 224 370 192 Z' },
      { id: 'belly-fin', label: 'Bottom fin', base: '#f77f00', path: 'M 210 262 C 220 300 258 308 282 294 C 256 284 232 274 210 262 Z' },
      { id: 'body', label: 'Body', base: '#ff8800', path: 'M 90 192 C 120 110 320 100 380 192 C 320 284 120 274 90 192 Z' },
      { id: 'stripe-1', label: 'Stripe', base: '#ffffff', path: 'M 146 130 C 128 172 128 212 146 254 C 168 246 174 220 174 192 C 174 164 164 138 146 130 Z' },
      { id: 'stripe-2', label: 'Stripe', base: '#ffffff', path: 'M 240 110 C 224 164 224 220 240 274 C 264 268 270 230 270 192 C 270 154 260 118 240 110 Z' },
      { id: 'stripe-3', label: 'Stripe', base: '#ffffff', path: 'M 344 136 C 334 172 334 212 344 248 C 362 240 366 216 366 192 C 366 168 358 144 344 136 Z' },
    ],
    decor: [],
    eyes: [{ x: 134, y: 170, r: 11 }],
    mouth: 'M 92 206 C 102 212 112 212 120 208',
  },

  longfish: {
    name: 'Zoomer fish',
    emoji: '🐟',
    kind: 'swim',
    parts: [
      { id: 'dorsal', label: 'Top fin', base: '#4361ee', path: 'M 214 142 C 238 94 284 94 300 136 C 270 122 244 122 214 142 Z' },
      { id: 'tail', label: 'Tail', base: '#4895ef', path: 'M 384 192 L 472 122 C 454 170 454 214 472 262 Z' },
      { id: 'belly-fin', label: 'Bottom fin', base: '#4361ee', path: 'M 226 246 C 240 286 274 290 292 276 C 270 268 248 258 226 246 Z' },
      { id: 'body', label: 'Body', base: '#4cc9f0', path: 'M 78 192 C 128 128 336 128 404 192 C 336 256 128 256 78 192 Z' },
      { id: 'stripe', label: 'Stripe', base: '#ffffff', path: 'M 102 188 C 200 170 300 170 386 190 C 300 208 200 206 102 188 Z' },
    ],
    decor: ['M 152 154 C 138 176 138 208 152 230'],
    eyes: [{ x: 128, y: 180, r: 11 }],
    mouth: 'M 80 200 C 90 206 98 206 104 202',
  },

  goldfish: {
    name: 'Goldfish',
    emoji: '🧡',
    kind: 'swim',
    parts: [
      { id: 'dorsal', label: 'Top fin', base: '#f9a620', path: 'M 180 134 C 200 80 260 66 300 76 C 270 100 252 126 248 148 Z' },
      { id: 'tail', label: 'Tail', base: '#fdc057', path: 'M 340 190 C 380 140 420 118 470 116 C 444 152 440 172 444 192 C 470 200 480 220 484 250 C 430 250 380 230 340 198 Z' },
      { id: 'belly-fin', label: 'Bottom fin', base: '#f9a620', path: 'M 200 248 C 204 286 230 306 262 308 C 242 282 224 264 200 248 Z' },
      { id: 'body', label: 'Body', base: '#ff9f1c', path: 'M 90 196 C 110 124 260 110 330 168 C 348 182 354 190 358 196 C 330 252 200 270 130 240 C 104 228 92 212 90 196 Z' },
    ],
    decor: ['M 170 150 C 158 176 158 208 170 230', 'M 220 146 C 232 168 234 196 224 222'],
    eyes: [{ x: 118, y: 172, r: 11 }],
    mouth: 'M 92 204 C 100 210 108 210 114 206',
  },

  guppy: {
    name: 'Guppy',
    emoji: '🌈',
    kind: 'swim',
    parts: [
      { id: 'dorsal', label: 'Top fin', base: '#2ec4b6', path: 'M 190 150 C 210 100 260 88 300 96 C 270 120 256 142 252 158 Z' },
      { id: 'tail', label: 'Tail', base: '#e8501e', path: 'M 310 192 C 360 120 430 100 480 110 C 470 160 470 224 480 274 C 430 284 360 264 310 192 Z' },
      { id: 'sword-fin', label: 'Bottom fin', base: '#2ec4b6', path: 'M 180 222 C 190 260 230 286 270 288 C 240 266 214 244 180 222 Z' },
      { id: 'body', label: 'Body', base: '#e6a4b4', path: 'M 80 196 C 110 158 220 150 290 172 C 310 180 320 188 326 196 C 300 224 200 236 130 222 C 102 216 86 208 80 196 Z' },
    ],
    decor: ['M 360 150 a 6 6 0 1 0 0.1 0 M 400 140 a 6 6 0 1 0 0.1 0 M 430 170 a 7 7 0 1 0 0.1 0 M 370 200 a 7 7 0 1 0 0.1 0 M 412 210 a 6 6 0 1 0 0.1 0 M 440 240 a 6 6 0 1 0 0.1 0 M 372 250 a 6 6 0 1 0 0.1 0'],
    eyes: [{ x: 104, y: 184, r: 9 }],
    mouth: 'M 82 202 C 89 207 96 207 102 204',
  },

  tetra: {
    name: 'Neon tetra',
    emoji: '✨',
    kind: 'swim',
    parts: [
      { id: 'dorsal', label: 'Top fin', base: '#e9e3d0', path: 'M 220 152 C 232 120 260 112 282 118 C 264 132 254 146 250 158 Z' },
      { id: 'tail', label: 'Tail', base: '#e9e3d0', path: 'M 350 192 L 420 148 C 408 178 408 206 420 236 Z' },
      { id: 'body', label: 'Body', base: '#9bd1d6', path: 'M 110 192 C 140 156 250 148 320 168 C 344 176 356 184 362 192 C 330 222 230 232 160 220 C 130 214 114 204 110 192 Z' },
      { id: 'stripe', label: 'Neon stripe', base: '#19b8d8', path: 'M 116 186 C 180 168 280 168 348 186 C 280 200 180 200 116 186 Z' },
      { id: 'red-band', label: 'Red band', base: '#e8501e', path: 'M 220 206 C 270 200 320 198 352 194 C 334 220 264 230 222 222 C 216 216 216 210 220 206 Z' },
    ],
    decor: [],
    eyes: [{ x: 130, y: 180, r: 9 }],
    mouth: 'M 112 198 C 120 203 127 203 132 200',
  },

  angelfish: {
    name: 'Angelfish',
    emoji: '👼',
    kind: 'swim',
    parts: [
      { id: 'top-fin', label: 'Top fin', base: '#8fb3cf', path: 'M 185 122 C 196 40 226 12 260 18 C 252 56 254 92 272 126 C 242 104 212 110 185 122 Z' },
      { id: 'bottom-fin', label: 'Bottom fin', base: '#8fb3cf', path: 'M 185 262 C 196 344 226 372 260 366 C 252 328 254 292 272 258 C 242 280 212 274 185 262 Z' },
      { id: 'tail', label: 'Tail', base: '#8fb3cf', path: 'M 330 192 C 362 152 392 142 426 146 C 414 176 414 208 426 238 C 392 242 362 232 330 192 Z' },
      { id: 'body', label: 'Body', base: '#e4e9ee', path: 'M 138 192 C 146 124 192 104 240 104 C 296 104 332 144 336 192 C 332 240 296 280 240 280 C 192 280 146 260 138 192 Z' },
      { id: 'stripe-1', label: 'Stripe', base: '#3a4254', path: 'M 202 110 C 192 164 192 222 202 274 C 218 266 224 226 224 192 C 224 158 216 116 202 110 Z' },
      { id: 'stripe-2', label: 'Stripe', base: '#3a4254', path: 'M 268 112 C 258 164 258 222 268 272 C 284 262 290 224 290 192 C 290 160 284 120 268 112 Z' },
    ],
    decor: ['M 196 266 C 186 310 168 342 146 360', 'M 212 274 C 206 320 192 350 174 366'],
    eyes: [{ x: 162, y: 158, r: 11 }],
    mouth: 'M 142 204 C 150 212 160 212 168 208',
  },

  discus: {
    name: 'Discus',
    emoji: '🟢',
    kind: 'swim',
    parts: [
      { id: 'top-fin', label: 'Top fin', base: '#2e7f6e', path: 'M 138 136 C 168 28 296 28 326 136 C 286 64 178 64 138 136 Z' },
      { id: 'bottom-fin', label: 'Bottom fin', base: '#2e7f6e', path: 'M 138 248 C 168 356 296 356 326 248 C 286 320 178 320 138 248 Z' },
      { id: 'tail', label: 'Tail', base: '#2e7f6e', path: 'M 330 192 C 360 158 388 150 418 154 C 406 178 406 206 418 230 C 388 234 360 226 330 192 Z' },
      { id: 'body', label: 'Body', base: '#46b29a', path: 'M 338 192 A 108 108 0 1 1 122 192 A 108 108 0 1 1 338 192 Z' },
      { id: 'face', label: 'Face', base: '#7fcdb8', path: 'M 122 192 C 122 156 138 128 166 116 C 180 152 180 232 166 268 C 138 256 122 228 122 192 Z' },
    ],
    decor: ['M 192 98 C 186 162 186 224 192 286 M 244 92 C 240 158 240 226 244 292 M 296 112 C 292 166 292 218 296 272'],
    eyes: [{ x: 148, y: 170, r: 11 }],
    mouth: 'M 126 208 C 133 214 141 214 147 210',
  },

  tigerbarb: {
    name: 'Tiger barb',
    emoji: '🐯',
    kind: 'swim',
    parts: [
      { id: 'dorsal', label: 'Top fin', base: '#d62828', path: 'M 180 148 C 192 78 230 64 268 70 C 256 96 256 120 272 142 C 240 130 208 138 180 148 Z' },
      { id: 'tail', label: 'Tail', base: '#e8743c', path: 'M 344 192 L 438 128 C 422 170 422 214 438 256 Z' },
      { id: 'belly-fin', label: 'Bottom fin', base: '#d62828', path: 'M 196 242 C 202 296 240 310 268 296 C 270 272 274 254 278 246 C 248 252 220 250 196 242 Z' },
      { id: 'body', label: 'Body', base: '#dba159', path: 'M 96 192 C 122 116 300 106 356 192 C 300 278 122 268 96 192 Z' },
      { id: 'stripe-1', label: 'Stripe', base: '#2b2b3d', path: 'M 144 152 C 132 178 132 208 144 232 C 158 226 162 210 162 192 C 162 174 156 158 144 152 Z' },
      { id: 'stripe-2', label: 'Stripe', base: '#2b2b3d', path: 'M 206 140 C 194 174 194 212 206 248 C 222 240 228 216 228 192 C 228 168 220 148 206 140 Z' },
      { id: 'stripe-3', label: 'Stripe', base: '#2b2b3d', path: 'M 272 144 C 262 176 262 210 272 240 C 288 232 292 212 292 192 C 292 172 286 152 272 144 Z' },
      { id: 'stripe-4', label: 'Stripe', base: '#2b2b3d', path: 'M 328 166 C 320 184 320 202 328 216 C 340 210 342 200 342 192 C 342 184 338 172 328 166 Z' },
    ],
    decor: [],
    eyes: [{ x: 126, y: 172, r: 10 }],
    mouth: 'M 98 204 C 106 210 114 210 120 206',
  },

  redtail: {
    name: 'Red-tail shark',
    emoji: '🔴',
    kind: 'swim',
    parts: [
      { id: 'dorsal', label: 'Top fin', base: '#252a44', path: 'M 210 142 C 230 80 290 64 330 70 C 300 100 286 128 282 150 Z' },
      { id: 'tail', label: 'Tail', base: '#e63946', path: 'M 380 188 L 470 130 C 452 172 452 212 470 252 L 380 200 Z' },
      { id: 'belly-fin', label: 'Bottom fin', base: '#252a44', path: 'M 220 240 C 230 274 258 282 276 272 C 256 262 238 252 220 240 Z' },
      { id: 'body', label: 'Body', base: '#2f3654', path: 'M 70 196 C 110 130 280 116 360 170 C 380 182 390 190 396 196 C 360 240 220 256 130 234 C 100 226 78 212 70 196 Z' },
    ],
    decor: ['M 150 156 C 140 178 140 206 150 226'],
    eyes: [{ x: 112, y: 180, r: 9 }],
    mouth: 'M 72 204 C 80 210 88 210 94 206',
  },

  cichlid: {
    name: 'Cichlid',
    emoji: '🟣',
    kind: 'swim',
    parts: [
      { id: 'dorsal', label: 'Top fin', base: '#5246a8', path: 'M 160 124 C 220 72 330 76 372 130 C 320 108 230 106 160 124 Z' },
      { id: 'tail', label: 'Tail', base: '#5246a8', path: 'M 380 192 C 408 168 432 162 456 166 C 446 186 446 206 456 226 C 432 228 408 218 380 192 Z' },
      { id: 'belly-fin', label: 'Bottom fin', base: '#5246a8', path: 'M 180 246 C 188 282 218 294 242 286 C 222 272 200 260 180 246 Z' },
      { id: 'body', label: 'Body', base: '#7c6bd0', path: 'M 80 200 C 90 140 170 108 260 116 C 330 122 380 156 392 196 C 360 244 260 262 170 250 C 116 242 84 224 80 200 Z' },
    ],
    decor: ['M 200 150 C 240 144 290 148 320 160', 'M 190 200 C 230 194 280 196 320 206'],
    eyes: [{ x: 110, y: 178, r: 9 }],
    mouth: 'M 82 210 C 90 216 98 216 104 212',
  },

  yellowfish: {
    name: 'Yellow lab',
    emoji: '💛',
    kind: 'swim',
    parts: [
      { id: 'dorsal', label: 'Top fin', base: '#2b2b3d', path: 'M 150 140 C 220 90 330 94 368 142 C 310 120 220 120 150 140 Z' },
      { id: 'tail', label: 'Tail', base: '#ffd60a', path: 'M 372 192 C 398 166 424 160 448 164 C 438 186 438 202 448 224 C 424 226 398 218 372 192 Z' },
      { id: 'belly-fin', label: 'Bottom fin', base: '#2b2b3d', path: 'M 200 238 C 212 274 246 284 268 274 C 246 262 222 250 200 238 Z' },
      { id: 'body', label: 'Body', base: '#ffd60a', path: 'M 86 196 C 110 134 260 120 340 160 C 364 174 376 186 382 196 C 350 244 230 258 150 238 C 112 228 90 214 86 196 Z' },
    ],
    decor: ['M 160 158 C 150 178 150 204 160 224'],
    eyes: [{ x: 112, y: 180, r: 9 }],
    mouth: 'M 88 206 C 96 212 104 212 110 208',
  },

  pleco: {
    name: 'Pleco',
    emoji: '🟤',
    kind: 'swim',
    parts: [
      { id: 'dorsal', label: 'Top fin', base: '#8a6a2f', path: 'M 200 150 C 230 78 300 68 340 82 C 300 110 280 140 274 158 Z' },
      { id: 'tail', label: 'Tail', base: '#8a6a2f', path: 'M 420 216 L 480 170 C 470 200 472 218 484 244 L 424 238 Z' },
      { id: 'body', label: 'Body', base: '#a8843c', path: 'M 70 230 C 90 160 180 130 280 142 C 350 150 410 180 440 214 C 430 232 400 240 360 240 L 100 240 C 84 240 74 236 70 230 Z' },
    ],
    decor: ['M 90 200 C 180 160 320 158 420 196 M 100 218 C 200 184 330 180 430 214 M 120 174 C 200 148 300 144 380 162'],
    eyes: [{ x: 130, y: 184, r: 9 }],
    mouth: 'M 74 226 C 80 234 90 236 98 232',
  },

  gourami: {
    name: 'Gourami',
    emoji: '🍃',
    kind: 'swim',
    parts: [
      { id: 'dorsal', label: 'Top fin', base: '#d9822b', path: 'M 196 142 C 228 92 296 94 330 156 C 290 146 240 138 196 142 Z' },
      { id: 'tail', label: 'Tail', base: '#d9822b', path: 'M 374 192 C 400 170 424 164 446 168 C 437 186 437 202 446 220 C 424 222 400 214 374 192 Z' },
      { id: 'belly-fin', label: 'Bottom fin', base: '#d9822b', path: 'M 192 246 C 200 282 228 292 250 284 C 252 268 254 256 258 248 C 234 252 212 250 192 246 Z' },
      { id: 'body', label: 'Body', base: '#7d9c5b', path: 'M 84 196 C 110 130 280 116 352 168 C 370 180 380 190 384 196 C 350 250 220 264 140 240 C 104 228 88 212 84 196 Z' },
      { id: 'cheek', label: 'Cheek', base: '#d9822b', path: 'M 84 196 C 90 172 112 156 138 152 C 146 178 144 212 132 230 C 106 224 90 212 84 196 Z' },
    ],
    decor: ['M 150 236 C 200 270 280 284 360 280', 'M 250 150 a 4 4 0 1 0 0.1 0 M 290 144 a 4 4 0 1 0 0.1 0 M 320 158 a 4 4 0 1 0 0.1 0 M 270 184 a 4 4 0 1 0 0.1 0 M 310 190 a 4 4 0 1 0 0.1 0'],
    eyes: [{ x: 108, y: 182, r: 9 }],
    mouth: 'M 86 204 C 94 210 102 210 108 206',
  },

  koi: {
    name: 'Koi',
    emoji: '🎏',
    kind: 'swim',
    parts: [
      { id: 'dorsal', label: 'Top fin', base: '#dfe7ee', path: 'M 200 140 C 240 96 300 98 330 150 C 292 136 244 136 200 140 Z' },
      { id: 'tail', label: 'Tail', base: '#dfe7ee', path: 'M 376 192 C 404 164 432 156 460 160 C 448 184 448 202 460 226 C 432 228 404 220 376 192 Z' },
      { id: 'body', label: 'Body', base: '#eef3f7', path: 'M 80 196 C 104 130 260 114 344 158 C 368 172 380 186 386 196 C 352 248 230 262 148 240 C 108 228 86 214 80 196 Z' },
      { id: 'patch-1', label: 'Patch', base: '#f4641e', path: 'M 142 160 C 160 142 192 138 214 146 C 208 168 182 180 156 176 C 146 172 140 166 142 160 Z' },
      { id: 'patch-2', label: 'Patch', base: '#f4641e', path: 'M 240 144 C 276 136 312 144 330 160 C 316 186 272 194 244 184 C 234 170 232 154 240 144 Z' },
      { id: 'patch-3', label: 'Patch', base: '#9fb6c6', path: 'M 300 196 C 316 192 330 196 334 206 C 326 216 308 216 298 208 Z' },
    ],
    decor: ['M 84 206 c -8 6 -10 12 -8 20 M 92 212 c -6 8 -6 14 -2 20'],
    eyes: [{ x: 108, y: 180, r: 9 }],
    mouth: 'M 82 204 C 90 210 98 210 104 206',
  },

  whale: {
    name: 'Whale',
    emoji: '🐋',
    kind: 'swim',
    parts: [
      { id: 'flukes', label: 'Tail', base: '#4a78d0', path: 'M 398 192 C 428 170 438 150 440 122 C 452 150 466 160 486 158 C 478 196 458 216 430 220 C 416 222 404 210 398 192 Z' },
      { id: 'body', label: 'Body', base: '#5b8def', path: 'M 36 190 C 50 110 200 84 300 110 C 370 128 410 160 428 186 C 420 210 370 248 280 264 C 170 280 50 258 36 190 Z' },
      { id: 'belly', label: 'Belly', base: '#bcd9f7', path: 'M 38 196 C 80 252 180 274 282 262 C 250 274 150 282 90 262 C 60 250 44 224 38 196 Z' },
      { id: 'flipper', label: 'Flipper', base: '#4a78d0', path: 'M 150 238 C 160 278 198 294 228 288 C 208 272 186 254 176 234 Z' },
    ],
    decor: ['M 148 102 c 8 -8 18 -8 26 0', 'M 64 226 C 124 260 200 270 262 264'],
    eyes: [{ x: 92, y: 196, r: 10 }],
    mouth: 'M 44 206 C 90 230 160 238 220 232',
  },

  shark: {
    name: 'Shark',
    emoji: '🦈',
    kind: 'swim',
    parts: [
      { id: 'dorsal', label: 'Top fin', base: '#647c91', path: 'M 200 134 C 210 84 240 64 270 60 C 258 90 256 116 252 140 Z' },
      { id: 'tail', label: 'Tail', base: '#647c91', path: 'M 414 188 C 440 160 452 130 452 100 C 468 130 478 156 496 162 C 488 190 470 208 446 214 C 430 218 418 206 414 188 Z' },
      { id: 'body', label: 'Body', base: '#7c93a8', path: 'M 48 196 C 88 140 230 118 330 148 C 380 160 410 180 428 196 C 402 224 320 252 220 252 C 130 250 68 228 48 196 Z' },
      { id: 'belly', label: 'Belly', base: '#e8eef4', path: 'M 56 202 C 120 232 240 246 330 234 C 280 252 160 254 90 232 C 70 222 60 212 56 202 Z' },
      { id: 'pectoral', label: 'Side fin', base: '#647c91', path: 'M 182 224 C 176 262 152 284 124 290 C 148 256 154 240 160 220 Z' },
    ],
    decor: ['M 250 162 c -6 16 -6 28 0 42 M 268 160 c -6 17 -6 30 0 45 M 286 160 c -6 17 -6 30 0 45'],
    eyes: [{ x: 108, y: 176, r: 9 }],
    mouth: 'M 60 210 C 82 222 112 226 136 222',
  },

  jellyfish: {
    name: 'Jellyfish',
    emoji: '🎐',
    kind: 'drift',
    parts: [
      { id: 'tentacle-1', label: 'Tentacle', base: '#f4a8d3', path: 'M 160 240 C 150 280 166 310 152 350 L 168 352 C 180 312 166 282 178 244 Z' },
      { id: 'tentacle-2', label: 'Tentacle', base: '#f4a8d3', path: 'M 220 248 C 212 292 228 322 214 364 L 230 366 C 242 324 228 294 238 250 Z' },
      { id: 'tentacle-3', label: 'Tentacle', base: '#f4a8d3', path: 'M 290 250 C 298 294 282 324 296 364 L 280 366 C 268 324 282 294 272 250 Z' },
      { id: 'tentacle-4', label: 'Tentacle', base: '#f4a8d3', path: 'M 348 242 C 358 282 342 312 356 350 L 340 352 C 328 312 342 282 332 246 Z' },
      { id: 'bell', label: 'Bell', base: '#f7c5e0', path: 'M 120 200 C 120 110 200 60 256 60 C 312 60 392 110 392 200 C 360 216 300 224 256 224 C 212 224 152 216 120 200 Z' },
      { id: 'skirt', label: 'Skirt', base: '#ef93c6', path: 'M 120 200 C 160 226 352 226 392 200 C 380 234 340 248 256 248 C 172 248 132 234 120 200 Z' },
    ],
    decor: ['M 200 130 a 8 8 0 1 0 0.1 0 M 256 110 a 9 9 0 1 0 0.1 0 M 310 132 a 8 8 0 1 0 0.1 0'],
    eyes: [{ x: 210, y: 176, r: 10 }, { x: 300, y: 176, r: 10 }],
    mouth: 'M 238 196 C 248 204 264 204 274 196',
  },

  octopus: {
    name: 'Octopus',
    emoji: '🐙',
    kind: 'hover',
    parts: [
      { id: 'arm-1', label: 'Arm', base: '#c45ab3', path: 'M 160 228 C 130 260 110 290 120 320 C 90 310 86 270 110 240 C 124 226 144 222 160 228 Z' },
      { id: 'arm-2', label: 'Arm', base: '#c45ab3', path: 'M 200 238 C 186 274 188 306 206 330 C 174 330 158 292 172 256 C 180 240 192 234 200 238 Z' },
      { id: 'arm-3', label: 'Arm', base: '#c45ab3', path: 'M 250 242 C 246 280 254 312 274 334 C 240 338 222 300 230 264 C 234 250 242 240 250 242 Z' },
      { id: 'arm-4', label: 'Arm', base: '#c45ab3', path: 'M 300 240 C 312 276 308 308 290 332 C 324 332 342 294 330 258 C 324 242 310 236 300 240 Z' },
      { id: 'arm-5', label: 'Arm', base: '#c45ab3', path: 'M 344 230 C 372 260 388 290 378 320 C 408 310 412 270 388 240 C 374 226 356 222 344 230 Z' },
      { id: 'head', label: 'Head', base: '#d678c4', path: 'M 140 180 C 140 90 220 50 256 50 C 292 50 372 90 372 180 C 372 210 350 228 320 234 C 290 240 222 240 192 234 C 162 228 140 210 140 180 Z' },
    ],
    decor: ['M 200 120 a 7 7 0 1 0 0.1 0 M 250 100 a 8 8 0 1 0 0.1 0 M 305 122 a 7 7 0 1 0 0.1 0'],
    eyes: [{ x: 215, y: 180, r: 14 }, { x: 297, y: 180, r: 14 }],
    mouth: 'M 240 210 C 250 218 262 218 272 210',
  },

  turtle: {
    name: 'Turtle',
    emoji: '🐢',
    kind: 'paddle',
    parts: [
      { id: 'back-flipper', label: 'Back flipper', base: '#70e000', path: 'M 296 218 C 286 252 266 268 246 272 C 282 282 314 256 322 224 Z' },
      { id: 'tail', label: 'Tail', base: '#70e000', path: 'M 346 196 L 382 184 L 352 216 Z' },
      { id: 'head', label: 'Head', base: '#70e000', path: 'M 138 186 C 112 160 70 168 62 196 C 58 224 96 240 130 226 C 138 216 140 200 138 186 Z' },
      { id: 'front-flipper', label: 'Front flipper', base: '#70e000', path: 'M 176 216 C 158 252 136 268 112 272 C 146 284 186 262 200 228 Z' },
      { id: 'belly', label: 'Belly', base: '#9ef01a', path: 'M 136 202 C 194 224 290 224 348 202 C 336 232 148 232 136 202 Z' },
      { id: 'shell', label: 'Shell', base: '#38b000', path: 'M 136 202 C 148 100 336 100 348 202 C 290 222 194 222 136 202 Z' },
    ],
    decor: ['M 200 198 L 222 142 L 276 134 L 314 172 M 222 142 L 258 198 M 276 134 L 280 198'],
    eyes: [{ x: 88, y: 192, r: 8 }],
    mouth: 'M 64 208 C 72 214 80 214 86 210',
  },

  crab: {
    name: 'Crab',
    emoji: '🦀',
    kind: 'scuttle',
    parts: [
      { id: 'leg-l1', label: 'Leg', base: '#c1121f', path: 'M 176 238 L 122 286 L 134 296 L 188 250 Z' },
      { id: 'leg-l2', label: 'Leg', base: '#c1121f', path: 'M 200 248 L 162 304 L 176 310 L 212 256 Z' },
      { id: 'leg-l3', label: 'Leg', base: '#c1121f', path: 'M 232 252 L 212 314 L 226 316 L 246 258 Z' },
      { id: 'leg-r1', label: 'Leg', base: '#c1121f', path: 'M 336 238 L 390 286 L 378 296 L 324 250 Z' },
      { id: 'leg-r2', label: 'Leg', base: '#c1121f', path: 'M 312 248 L 350 304 L 336 310 L 300 256 Z' },
      { id: 'leg-r3', label: 'Leg', base: '#c1121f', path: 'M 280 252 L 300 314 L 286 316 L 266 258 Z' },
      { id: 'claw-l', label: 'Left claw', base: '#d62828', path: 'M 150 178 C 118 168 104 142 110 112 L 132 96 C 124 116 126 128 134 136 C 142 122 156 116 170 120 C 188 128 192 152 178 168 C 170 176 160 180 150 178 Z' },
      { id: 'claw-r', label: 'Right claw', base: '#d62828', path: 'M 362 178 C 394 168 408 142 402 112 L 380 96 C 388 116 386 128 378 136 C 370 122 356 116 342 120 C 324 128 320 152 334 168 C 342 176 352 180 362 178 Z' },
      { id: 'stalk-l', label: 'Eye stalk', base: '#ff595e', path: 'M 222 156 L 216 116 L 228 114 L 232 154 Z' },
      { id: 'stalk-r', label: 'Eye stalk', base: '#ff595e', path: 'M 290 156 L 296 116 L 284 114 L 280 154 Z' },
      { id: 'body', label: 'Body', base: '#ff595e', path: 'M 156 200 C 156 148 356 148 356 200 C 356 252 156 252 156 200 Z' },
    ],
    decor: [],
    eyes: [{ x: 222, y: 106, r: 12 }, { x: 290, y: 106, r: 12 }],
    mouth: 'M 238 212 C 248 222 264 222 274 212',
  },

  snail: {
    name: 'Snail',
    emoji: '🐌',
    kind: 'crawl',
    parts: [
      { id: 'tentacle-1', label: 'Feeler', base: '#e0aaff', path: 'M 74 156 L 64 116 L 76 112 L 88 154 Z' },
      { id: 'tentacle-2', label: 'Feeler', base: '#e0aaff', path: 'M 104 154 L 102 112 L 114 112 L 118 154 Z' },
      { id: 'body', label: 'Body', base: '#e0aaff', path: 'M 80 148 C 62 148 54 168 62 184 C 52 202 48 228 58 250 C 68 270 112 280 182 280 L 408 280 C 426 280 434 266 422 256 C 380 246 240 252 170 242 C 142 236 126 214 118 192 C 112 172 104 148 80 148 Z' },
      { id: 'shell', label: 'Shell', base: '#ff9f1c', path: 'M 365 190 A 85 85 0 1 1 195 190 A 85 85 0 1 1 365 190 Z' },
    ],
    decor: ['M 345 190 a 65 65 0 0 0 -130 0 a 47 47 0 0 0 94 0 a 30 30 0 0 0 -60 0 a 15 15 0 0 0 30 0'],
    eyes: [{ x: 70, y: 108, r: 8 }, { x: 108, y: 106, r: 8 }],
    mouth: 'M 60 196 C 66 202 74 202 80 198',
  },
};

// Cache Path2D objects per template part / decor.
const _pathCache = new Map();
function getPath(d) {
  let p = _pathCache.get(d);
  if (!p) {
    p = new Path2D(d);
    _pathCache.set(d, p);
  }
  return p;
}

function silhouette(tpl) {
  const key = '__sil__' + tpl.name;
  let p = _pathCache.get(key);
  if (!p) {
    p = new Path2D();
    for (const part of tpl.parts) p.addPath(getPath(part.path));
    _pathCache.set(key, p);
  }
  return p;
}

// Render a creature into ctx at the template's native 512x384 size.
// colors: {partId: cssColor}; paintCanvas: optional brush layer clipped to silhouette.
function drawCreature(ctx, tpl, colors, paintCanvas, outlineWidth = 6) {
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // part fills
  for (const part of tpl.parts) {
    ctx.fillStyle = (colors && colors[part.id]) || part.base;
    ctx.fill(getPath(part.path));
  }

  // brush strokes, clipped so paint never escapes the creature
  if (paintCanvas) {
    ctx.save();
    ctx.clip(silhouette(tpl));
    ctx.drawImage(paintCanvas, 0, 0, VIEW_W, VIEW_H);
    ctx.restore();
  }

  // soft body shading: light from above, shadow below — makes flat fills look round
  ctx.save();
  ctx.clip(silhouette(tpl));
  const shade = ctx.createLinearGradient(0, 40, 0, VIEW_H - 40);
  shade.addColorStop(0, 'rgba(255,255,255,.30)');
  shade.addColorStop(0.45, 'rgba(255,255,255,0)');
  shade.addColorStop(0.72, 'rgba(23,55,83,0)');
  shade.addColorStop(1, 'rgba(23,55,83,.22)');
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.restore();

  // faint detail lines (scales etc.)
  if (tpl.softDecor) {
    ctx.save();
    ctx.globalAlpha = 0.22;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = outlineWidth * 0.5;
    for (const d of tpl.softDecor) ctx.stroke(getPath(d));
    ctx.restore();
  }

  // outlines
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = outlineWidth;
  for (const part of tpl.parts) ctx.stroke(getPath(part.path));

  // decor lines
  ctx.lineWidth = outlineWidth * 0.6;
  for (const d of tpl.decor || []) ctx.stroke(getPath(d));

  // eyes
  for (const e of tpl.eyes || []) {
    ctx.beginPath();
    ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.lineWidth = outlineWidth * 0.7;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(e.x - e.r * 0.25, e.y + e.r * 0.05, e.r * 0.45, 0, Math.PI * 2);
    ctx.fillStyle = '#173753';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(e.x - e.r * 0.4, e.y - e.r * 0.25, e.r * 0.18, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
  }

  // mouth
  if (tpl.mouth) {
    ctx.lineWidth = outlineWidth * 0.7;
    ctx.stroke(getPath(tpl.mouth));
  }

  ctx.restore();
}
