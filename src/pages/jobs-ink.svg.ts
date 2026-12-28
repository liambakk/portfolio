export function GET() {
  // Individual pen strokes in poster coordinates, including retraced letters.
  return new Response(
    `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="888" viewBox="0 0 600 888">
      <g transform="translate(12 6) scale(.37)" fill="none" stroke="#f32b19" stroke-linecap="round" stroke-linejoin="round">
        <g transform="translate(56 159) rotate(-12) skewX(-17)" stroke-width="8">
          <path d="M37 0C6 -4 -6 21 20 26S30 58 2 54 M40 4L79 -1 M61 3Q55 30 56 57 M72 54L94 -3L105 53 M76 35L108 30 M111 -6L127 23L149 -4 M127 23L120 61"/>
          <path d="M180 5L176 60 M212 -5L206 53 M177 29L212 24 M228 0Q216 68 239 53Q254 46 259 -4 M268 52L276 -2L300 54L309 -9"/>
          <path d="M354 3C330 -10 305 58 330 55Q345 52 354 25L335 29 M363 58L372 -3Q418 -5 371 24L404 60 M411 -6L426 20L451 -12 M426 20L419 51"/>
          <path stroke-width="3" d="M59 8L52 62 M172 59L183 0 M302 55L311 -14 M417 59L425 22"/>
        </g>
        <g transform="translate(92 274) rotate(-9) skewX(-21)" stroke-width="8.5">
          <path d="M36 -5C10 -4 -2 14 17 22C55 36 25 57 0 51 M43 1L84 -5 M62 0L55 56 M71 57L98 -6L106 53 M74 35L104 32 M111 -7L127 20L151 -9 M127 19L119 58"/>
          <path d="M174 54L184 -4L219 -9 M177 19L206 16 M240 -4C224 -8 202 58 227 53S265 -7 238 -2 M283 -2C262 -6 248 55 267 54C287 53 308 -4 281 -2"/>
          <path d="M316 -8L304 51L336 44 M356 -4L348 53 M403 -8C379 -9 350 14 383 22C415 30 388 56 363 51 M420 -3L411 53 M454 -12L445 48 M412 26L454 15"/>
          <path stroke-width="3" d="M57 51L64 -5 M100 -3L110 59 M175 58L186 -9 M410 58L421 2"/>
          <path stroke-width="5" d="M163 78Q296 54 464 63Q321 64 228 80"/>
        </g>
      </g>
    </svg>`,
    { headers: { "Content-Type": "image/svg+xml" } },
  );
}
