/* ==========================================================================
   EXPOSED. Christmas Edition 2026 — Detective Santa (Duolingo-Style Flat SVG)
   8 consistent expressions:
     happy, suspicious, shocked, angry, laughing, disappointed, dossier, verdict
   ========================================================================== */

export const SANTA_EXPRESSIONS = [
  'happy',
  'suspicious',
  'shocked',
  'angry',
  'laughing',
  'disappointed',
  'dossier',
  'verdict',
];

function getFaceParts(mood) {
  switch (mood) {
    case 'suspicious':
      return {
        brows: `
          <rect x="64" y="88" width="24" height="6.5" rx="3.2" fill="#FFFDF8" transform="rotate(9 76 91)"/>
          <rect x="112" y="84" width="24" height="6.5" rx="3.2" fill="#FFFDF8" transform="rotate(-14 124 87)"/>
        `,
        eyes: `
          <g class="santa-eye">
            <ellipse cx="77" cy="102" rx="7.5" ry="5.5" fill="#36251E"/>
            <circle cx="80" cy="100.5" r="2.2" fill="#FFFDF8"/>
          </g>
          <g class="santa-eye">
            <ellipse cx="123" cy="102" rx="7.5" ry="5.5" fill="#36251E"/>
            <circle cx="126" cy="100.5" r="2.2" fill="#FFFDF8"/>
          </g>
          <circle cx="123" cy="102" r="14" fill="rgba(232,184,75,0.18)" stroke="#E8B84B" stroke-width="3.5"/>
          <line x1="136" y1="108" x2="147" y2="122" stroke="#E8B84B" stroke-width="3" stroke-linecap="round"/>
        `,
        mouth: `<path d="M90 130 Q102 126 113 131" fill="none" stroke="#681320" stroke-width="4" stroke-linecap="round"/>`,
        prop: '',
      };

    case 'shocked':
      return {
        brows: `
          <rect x="64" y="80" width="23" height="6.5" rx="3.2" fill="#FFFDF8" transform="rotate(-14 75 83)"/>
          <rect x="113" y="80" width="23" height="6.5" rx="3.2" fill="#FFFDF8" transform="rotate(14 125 83)"/>
        `,
        eyes: `
          <circle cx="77" cy="101" r="10" fill="#FFFDF8" stroke="#36251E" stroke-width="3"/>
          <circle cx="77" cy="101" r="4.5" fill="#36251E"/>
          <circle cx="123" cy="101" r="10" fill="#FFFDF8" stroke="#36251E" stroke-width="3"/>
          <circle cx="123" cy="101" r="4.5" fill="#36251E"/>
        `,
        mouth: `<ellipse cx="100" cy="133" rx="10" ry="11" fill="#681320"/>`,
        prop: `
          <g class="santa-prop">
            <path d="M162 48 L172 34" stroke="#E8B84B" stroke-width="4.5" stroke-linecap="round"/>
            <path d="M170 62 L184 56" stroke="#E8B84B" stroke-width="4.5" stroke-linecap="round"/>
            <path d="M38 48 L28 34" stroke="#E8B84B" stroke-width="4.5" stroke-linecap="round"/>
          </g>
        `,
      };

    case 'angry':
      return {
        brows: `
          <rect x="64" y="86" width="25" height="7" rx="3.5" fill="#FFFDF8" transform="rotate(18 76 89)"/>
          <rect x="111" y="86" width="25" height="7" rx="3.5" fill="#FFFDF8" transform="rotate(-18 123 89)"/>
        `,
        eyes: `
          <circle cx="77" cy="102" r="7" fill="#36251E"/>
          <circle cx="79" cy="100" r="2" fill="#FFFDF8"/>
          <circle cx="123" cy="102" r="7" fill="#36251E"/>
          <circle cx="125" cy="100" r="2" fill="#FFFDF8"/>
        `,
        mouth: `<path d="M86 135 Q100 124 114 135" fill="none" stroke="#681320" stroke-width="4.5" stroke-linecap="round"/>`,
        prop: `
          <g class="santa-prop">
            <path d="M158 58 L166 46 L172 56 L180 44" fill="none" stroke="#D63B45" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
          </g>
        `,
      };

    case 'laughing':
      return {
        brows: `
          <rect x="64" y="83" width="23" height="6.5" rx="3.2" fill="#FFFDF8" transform="rotate(-10 75 86)"/>
          <rect x="113" y="83" width="23" height="6.5" rx="3.2" fill="#FFFDF8" transform="rotate(10 125 86)"/>
        `,
        eyes: `
          <path d="M67 103 Q77 92 87 103" fill="none" stroke="#36251E" stroke-width="4.8" stroke-linecap="round"/>
          <path d="M113 103 Q123 92 133 103" fill="none" stroke="#36251E" stroke-width="4.8" stroke-linecap="round"/>
        `,
        mouth: `
          <path d="M84 125 Q100 144 116 125 Z" fill="#681320"/>
          <path d="M91 133 Q100 138 109 133" fill="#D63B45"/>
        `,
        prop: `
          <g class="santa-prop">
            <circle cx="34" cy="96" r="5" fill="#7CD4FD"/>
            <circle cx="166" cy="96" r="5" fill="#7CD4FD"/>
          </g>
        `,
      };

    case 'disappointed':
      return {
        brows: `
          <rect x="64" y="88" width="23" height="6" rx="3" fill="#FFFDF8" transform="rotate(-12 75 91)"/>
          <rect x="113" y="88" width="23" height="6" rx="3" fill="#FFFDF8" transform="rotate(12 125 91)"/>
        `,
        eyes: `
          <path d="M68 102 Q77 108 86 102" fill="none" stroke="#36251E" stroke-width="4.2" stroke-linecap="round"/>
          <path d="M114 102 Q123 108 132 102" fill="none" stroke="#36251E" stroke-width="4.2" stroke-linecap="round"/>
        `,
        mouth: `<path d="M90 134 Q100 127 110 134" fill="none" stroke="#681320" stroke-width="4" stroke-linecap="round"/>`,
        prop: '',
      };

    case 'dossier':
      return {
        brows: `
          <rect x="65" y="87" width="23" height="6.5" rx="3.2" fill="#FFFDF8" transform="rotate(5 76 90)"/>
          <rect x="112" y="85" width="23" height="6.5" rx="3.2" fill="#FFFDF8" transform="rotate(-8 123 88)"/>
        `,
        eyes: `
          <g class="santa-eye">
            <circle cx="77" cy="101" r="7" fill="#36251E"/>
            <circle cx="79.5" cy="99" r="2.2" fill="#FFFDF8"/>
          </g>
          <g class="santa-eye">
            <circle cx="123" cy="101" r="7" fill="#36251E"/>
            <circle cx="125.5" cy="99" r="2.2" fill="#FFFDF8"/>
          </g>
        `,
        mouth: `<path d="M90 129 Q100 135 110 129" fill="none" stroke="#681320" stroke-width="4" stroke-linecap="round"/>`,
        prop: `
          <g class="santa-prop">
            <rect x="128" y="132" width="54" height="44" rx="7" fill="#E8B84B" stroke="#36251E" stroke-width="3.5" transform="rotate(-7 155 154)"/>
            <rect x="136" y="142" width="38" height="10" rx="3" fill="#D63B45" transform="rotate(-7 155 147)"/>
            <rect x="139" y="157" width="28" height="4" rx="2" fill="#36251E" opacity="0.45" transform="rotate(-7 153 159)"/>
            <rect x="139" y="164" width="20" height="4" rx="2" fill="#36251E" opacity="0.45" transform="rotate(-7 149 166)"/>
          </g>
        `,
      };

    case 'verdict':
      return {
        brows: `
          <rect x="64" y="85" width="24" height="6.5" rx="3.2" fill="#FFFDF8" transform="rotate(-6 76 88)"/>
          <rect x="112" y="85" width="24" height="6.5" rx="3.2" fill="#FFFDF8" transform="rotate(6 124 88)"/>
        `,
        eyes: `
          <g class="santa-eye">
            <circle cx="77" cy="101" r="7.5" fill="#36251E"/>
            <circle cx="79.5" cy="98.5" r="2.5" fill="#FFFDF8"/>
          </g>
          <g class="santa-eye">
            <circle cx="123" cy="101" r="7.5" fill="#36251E"/>
            <circle cx="125.5" cy="98.5" r="2.5" fill="#FFFDF8"/>
          </g>
        `,
        mouth: `<path d="M87 127 Q100 139 113 127" fill="none" stroke="#681320" stroke-width="4.5" stroke-linecap="round"/>`,
        prop: `
          <g class="santa-prop">
            <rect x="148" y="114" width="32" height="18" rx="6" fill="#8B1E2D" stroke="#36251E" stroke-width="3.5" transform="rotate(24 164 123)"/>
            <rect x="143" y="128" width="9" height="40" rx="4.5" fill="#E8B84B" stroke="#36251E" stroke-width="3.5" transform="rotate(24 147 148)"/>
          </g>
        `,
      };

    case 'happy':
    default:
      return {
        brows: `
          <rect x="65" y="85" width="22" height="6.5" rx="3.2" fill="#FFFDF8" transform="rotate(-7 76 88)"/>
          <rect x="113" y="85" width="22" height="6.5" rx="3.2" fill="#FFFDF8" transform="rotate(7 124 88)"/>
        `,
        eyes: `
          <g class="santa-eye">
            <circle cx="77" cy="101" r="7.5" fill="#36251E"/>
            <circle cx="79.5" cy="98.5" r="2.5" fill="#FFFDF8"/>
          </g>
          <g class="santa-eye">
            <circle cx="123" cy="101" r="7.5" fill="#36251E"/>
            <circle cx="125.5" cy="98.5" r="2.5" fill="#FFFDF8"/>
          </g>
        `,
        mouth: `<path d="M86 126 Q100 140 114 126" fill="none" stroke="#681320" stroke-width="4.5" stroke-linecap="round"/>`,
        prop: '',
      };
  }
}

export function getSantaSvg(expression = 'happy', label = 'Detective Santa') {
  const mood = SANTA_EXPRESSIONS.includes(expression) ? expression : 'happy';
  const parts = getFaceParts(mood);

  return `
<svg class="santa-svg santa-svg--${mood}" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${label}">
  <!-- Warm Backing Medallion -->
  <circle cx="100" cy="106" r="84" fill="#FFF4DC" stroke="#E8B84B" stroke-width="6"/>
  <circle cx="100" cy="106" r="76" fill="#1C523F" opacity="0.14"/>

  <!-- Coat Shoulders -->
  <path d="M36 176 C44 146 68 136 100 136 C132 136 156 146 164 176 C146 186 124 190 100 190 C76 190 54 186 36 176 Z" fill="#D63B45" stroke="#36251E" stroke-width="4"/>
  <!-- Coat Gold Trim -->
  <rect x="93" y="146" width="14" height="40" rx="5" fill="#FFFDF8"/>
  <circle cx="100" cy="164" r="4" fill="#E8B84B"/>

  <!-- Ears -->
  <circle cx="48" cy="104" r="13" fill="#F8C6A2" stroke="#36251E" stroke-width="3.5"/>
  <circle cx="152" cy="104" r="13" fill="#F8C6A2" stroke="#36251E" stroke-width="3.5"/>

  <!-- Face Base -->
  <rect x="52" y="64" width="96" height="86" rx="44" fill="#FFD4B4" stroke="#36251E" stroke-width="4"/>

  <!-- Rosy Cheeks -->
  <ellipse cx="69" cy="113" rx="9" ry="5.5" fill="#F28B82" opacity="0.65"/>
  <ellipse cx="131" cy="113" rx="9" ry="5.5" fill="#F28B82" opacity="0.65"/>

  <!-- Full Fluffy Beard -->
  <path d="M48 112 C48 154 70 176 100 176 C130 176 152 154 152 112 C142 120 128 122 118 119 C112 117 106 116 100 116 C94 116 88 117 82 119 C72 122 58 120 48 112 Z" fill="#FFFDF8" stroke="#36251E" stroke-width="4" stroke-linejoin="round"/>

  <!-- Mustache -->
  <path d="M100 114 C86 112 72 118 68 127 C78 130 92 127 100 121 C108 127 122 130 132 127 C128 118 114 112 100 114 Z" fill="#FFFDF8" stroke="#36251E" stroke-width="3.5" stroke-linejoin="round"/>

  <!-- Nose -->
  <ellipse cx="100" cy="111" rx="9" ry="7" fill="#E97B74" stroke="#36251E" stroke-width="3"/>
  <ellipse cx="97" cy="109" rx="2.8" ry="1.8" fill="#FFD4B4" opacity="0.8"/>

  <!-- Dynamic Expression Parts -->
  ${parts.brows}
  ${parts.eyes}
  ${parts.mouth}

  <!-- Santa Hat -->
  <path d="M48 72 C52 34 86 16 124 24 C146 28 162 42 168 58 L148 72 Z" fill="#D63B45" stroke="#36251E" stroke-width="4" stroke-linejoin="round"/>
  <!-- Hat Band -->
  <rect x="44" y="61" width="112" height="22" rx="11" fill="#FFFDF8" stroke="#36251E" stroke-width="4"/>
  <!-- Gold Detective Badge on Hat -->
  <circle cx="100" cy="51" r="9" fill="#E8B84B" stroke="#36251E" stroke-width="3"/>
  <circle cx="100" cy="51" r="3" fill="#8B1E2D"/>
  <!-- Pom-pom -->
  <circle class="santa-pom" cx="169" cy="61" r="13" fill="#FFFDF8" stroke="#36251E" stroke-width="4"/>

  <!-- Dynamic Props -->
  ${parts.prop}
</svg>`.trim();
}

export function svgToImage(svgMarkup) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const blob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = (err) => {
      URL.revokeObjectURL(url);
      reject(err);
    };
    img.src = url;
  });
}
