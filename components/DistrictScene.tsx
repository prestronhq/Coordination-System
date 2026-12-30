/**
 * The district as one picture: the white hill from the crest, with something for
 * each sector on the land below it (power line, road, borehole, clinic, school, plots).
 */
export function DistrictScene({ className }: { className?: string }) {
  const poles = [
    [70, 262, 0.7],
    [330, 246, 0.85],
    [640, 236, 1],
    [1000, 238, 0.9],
    [1330, 250, 0.75],
  ];
  const trees = [
    [36, 330, 0.8],
    [372, 312, 0.7],
    [560, 306, 0.7],
    [905, 330, 1],
    [1395, 322, 0.9],
  ];
  return (
    <svg
      viewBox="0 0 1440 420"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden
      className={className}
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id="hill" x1="0" x2="1" y1="0" y2="0.6">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#dbe6fb" />
        </linearGradient>
        <linearGradient id="land" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#3f9a55" />
          <stop offset="1" stopColor="#23743f" />
        </linearGradient>
      </defs>

      {/* Far hills, then the hill from the crest */}
      <path d="M0 250 C120 200 230 215 340 232 C470 180 560 200 690 236 C1000 170 1230 190 1440 226 V420 H0Z" fill="#4d78dd" />
      <path d="M560 290 C690 236 760 170 832 108 C858 86 884 92 904 112 C930 98 962 84 990 104 C1070 164 1160 246 1330 290Z" fill="url(#hill)" />
      <path d="M990 104 C1070 164 1160 246 1330 290 H1010 C1040 236 1010 200 1022 168 C1026 146 1000 126 990 104Z" fill="#b9ccf3" />
      <path d="M904 112 C896 150 920 176 902 212 C890 240 900 262 886 290 H760 C806 240 850 180 904 112Z" fill="#cfdcf8" opacity=".7" />

      {/* Land */}
      <path d="M0 268 C240 236 430 262 700 258 C980 252 1210 232 1440 262 V420 H0Z" fill="#6cb872" />
      <path d="M0 316 C260 282 470 306 760 300 C1040 294 1240 288 1440 308 V420 H0Z" fill="url(#land)" />

      {/* Power line */}
      <g stroke="#14265c" fill="none">
        {poles.slice(1).map(([x, y, s], i) => {
          const [px, py, ps] = poles[i];
          const a = py - 76 * ps, b = y - 76 * s;
          return (
            <path
              key={x}
              strokeWidth="1.6"
              d={`M${px - 16 * ps} ${a} Q${(px + x) / 2} ${(a + b) / 2 + 26} ${x - 16 * s} ${b} M${px + 16 * ps} ${a} Q${(px + x) / 2 + 16} ${(a + b) / 2 + 26} ${x + 16 * s} ${b}`}
            />
          );
        })}
        {poles.map(([x, y, s]) => (
          <path key={x} strokeWidth={5 * s} d={`M${x} ${y + 24} V${y - 88 * s} M${x - 20 * s} ${y - 74 * s} H${x + 20 * s}`} />
        ))}
      </g>

      {/* Road */}
      <path d="M690 420 C720 372 860 372 846 338 C836 316 752 322 760 300 H772 C776 316 880 312 896 338 C914 372 850 388 852 420Z" fill="#454e60" />
      <path d="M770 420 C782 382 878 372 871 340 C864 320 768 318 766 302" fill="none" stroke="#ffcb3d" strokeWidth="3" strokeDasharray="14 11" />

      {/* Surveyed plots */}
      <g stroke="#dff0d8" strokeWidth="2">
        <path d="M420 336 L548 326 L590 372 L430 386Z" fill="#c58d4e" />
        <path d="M484 331 L510 379" />
        <path d="M425 361 L569 349" />
      </g>
      <g stroke="#a86d35" strokeWidth="2.5">
        <path d="M432 345 L482 341 M433 352 L484 348 M498 340 L550 335 M502 347 L556 342 M437 369 L496 364 M438 377 L500 371" />
      </g>
      {[[420, 336], [548, 326], [590, 372], [430, 386]].map(([x, y]) => (
        <path key={x} d={`M${x} ${y} v-15 h9 l-3 4 3 4 h-9`} fill="#ffcb3d" stroke="#5c3a1a" strokeWidth="1.5" />
      ))}

      {/* School with the national flag */}
      <g>
        <ellipse cx="1190" cy="354" rx="118" ry="8" fill="#185c30" />
        <path d="M1090 304 H1280 V352 H1090Z" fill="#fff6e3" />
        <path d="M1236 304 H1280 V352 H1236Z" fill="#ead9b8" />
        <path d="M1078 306 L1102 272 H1268 L1292 306Z" fill="#b8402a" />
        <path d="M1236 306 L1224 272 H1268 L1292 306Z" fill="#96301e" />
        <path d="M1104 318 h22 v16 h-22z M1138 318 h22 v16 h-22z M1206 318 h22 v16 h-22z M1246 318 h22 v16 h-22z" fill="#2b57cf" />
        <path d="M1172 316 h22 v36 h-22z" fill="#7a3f22" />
        <path d="M1064 354 V238" stroke="#eef2fb" strokeWidth="3.5" />
        {["#111", "#ffd23d", "#d2202e", "#111", "#ffd23d", "#d2202e"].map((c, i) => (
          <path key={i} d={`M1062 ${240 + i * 5} h-42 v5 h42z`} fill={c} />
        ))}
        <circle cx="1041" cy="255" r="5.5" fill="#fff" />
      </g>

      {/* Health centre */}
      <g>
        <ellipse cx="208" cy="372" rx="84" ry="7" fill="#185c30" />
        <path d="M136 316 H280 V370 H136Z" fill="#fff" />
        <path d="M244 316 H280 V370 H244Z" fill="#d5dff3" />
        <path d="M128 304 H288 V318 H128Z" fill="#c02a4a" />
        <path d="M196 340 h24 v30 h-24z" fill="#2b57cf" />
        <path d="M150 334 h26 v18 h-26z M252 334 h18 v18 h-18z" fill="#9dbcf5" />
        <path d="M190 268 h36 v36 h-36z" fill="#fff" />
        <path d="M204 273 h8 v9 h9 v8 h-9 v9 h-8 v-9 h-9 v-8 h9z" fill="#c02a4a" />
      </g>

      {/* Borehole hand pump */}
      <g>
        <ellipse cx="978" cy="396" rx="62" ry="11" fill="#cfd6e2" />
        <ellipse cx="978" cy="393" rx="52" ry="8" fill="#e8edf6" />
        <path d="M970 392 V336 h16 V392Z" fill="#0b76a8" />
        <path d="M962 324 h32 v16 h-32z" fill="#095f88" />
        <path d="M990 330 L1036 312" stroke="#14265c" strokeWidth="5" strokeLinecap="round" />
        <path d="M970 354 h-20 v8" fill="none" stroke="#095f88" strokeWidth="6" />
        <path d="M948 364 v16" stroke="#a8dcf5" strokeWidth="4" />
        <path d="M937 378 h22 v15 h-22z M943 378 q5 -9 10 0" fill="#ffcb3d" stroke="#b98700" strokeWidth="1.5" />
      </g>

      {/* Trees */}
      {trees.map(([x, y, s]) => (
        <g key={x} transform={`translate(${x} ${y}) scale(${s})`}>
          <ellipse cx="4" cy="1" rx="34" ry="5" fill="#185c30" />
          <path d="M-3 0 C-1 -22 -8 -34 -20 -46 M3 0 C2 -24 8 -34 22 -48 M0 0 V-46" fill="none" stroke="#4e3420" strokeWidth="5" />
          <path d="M-46 -46 C-42 -68 -14 -66 -4 -74 C14 -82 44 -68 48 -48 C30 -40 -28 -38 -46 -46Z" fill="#1c6838" />
          <path d="M-46 -46 C-42 -68 -14 -66 -4 -74 C4 -78 14 -76 22 -73 C6 -62 -20 -62 -46 -46Z" fill="#3f9a55" />
        </g>
      ))}
    </svg>
  );
}
