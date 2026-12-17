export type ServiceKey =
  | 'cleaning'
  | 'root-canal'
  | 'braces'
  | 'whitening'
  | 'implants'
  | 'kids';

export function ServiceIllustration({ type }: { type: ServiceKey }) {
  switch (type) {
    case 'cleaning':
      return <TeethCleaningSvg />;
    case 'root-canal':
      return <RootCanalSvg />;
    case 'braces':
      return <BracesAlignersSvg />;
    case 'whitening':
      return <TeethWhiteningSvg />;
    case 'implants':
      return <DentalImplantsSvg />;
    case 'kids':
      return <KidsDentistrySvg />;
  }
}

function TeethCleaningSvg() {
  return (
    <svg
      viewBox="0 0 280 200"
      className="w-full h-full"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="cleanGlow" cx="50%" cy="48%" r="45%">
          <stop offset="0%" stopColor="#D6A66A" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#D6A66A" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="cleanToothGrad" x1="90" y1="36" x2="190" y2="170" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="60%" stopColor="#FFF8EF" />
          <stop offset="100%" stopColor="#ebd7bc" />
        </linearGradient>
      </defs>

      <circle cx="140" cy="100" r="82" fill="url(#cleanGlow)" />

      {/* Polished Molar Silhouette */}
      <path
        d="M104 48C90 48 80 60 80 77C80 96 90 112 94 134C98 156 104 170 113 170C121 170 125 152 132 140C136 134 144 134 148 140C155 152 159 170 167 170C176 170 182 156 186 134C190 112 200 96 200 77C200 60 190 48 176 48C164 48 153 56 140 56C127 56 116 48 104 48Z"
        fill="url(#cleanToothGrad)"
        stroke="#D6A66A"
        strokeOpacity="0.7"
        strokeWidth="2"
      />
      {/* Enamel Gloss Highlight */}
      <path
        d="M96 74C96 64 103 58 112 58"
        stroke="#ffffff"
        strokeWidth="4"
        strokeLinecap="round"
        opacity="0.9"
      />
      {/* Gentle Polish Arc */}
      <path
        d="M74 114C102 128 178 128 206 114"
        stroke="#A96F36"
        strokeOpacity="0.45"
        strokeWidth="1.5"
        strokeDasharray="4 6"
      />

      {/* Twinkling Sparkles */}
      <g className="anim-twinkle-1">
        <path
          d="M78 52L81.5 61.5L91 65L81.5 68.5L78 78L74.5 68.5L65 65L74.5 61.5L78 52Z"
          fill="#D6A66A"
        />
      </g>
      <g className="anim-twinkle-2">
        <path
          d="M204 44L207 52L215 55L207 58L204 66L201 58L193 55L201 52L204 44Z"
          fill="#A96F36"
        />
      </g>
      <g className="anim-twinkle-3">
        <path
          d="M196 130L198.5 137L205.5 139.5L198.5 142L196 149L193.5 142L186.5 139.5L193.5 137L196 130Z"
          fill="#D6A66A"
        />
      </g>
      <g className="anim-twinkle-4">
        <path
          d="M140 24L142 30L148 32L142 34L140 40L138 34L132 32L138 30L140 24Z"
          fill="#e7c28e"
        />
      </g>
    </svg>
  );
}

function RootCanalSvg() {
  return (
    <svg
      viewBox="0 0 280 200"
      className="w-full h-full"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="rcGlow" cx="50%" cy="52%" r="44%">
          <stop offset="0%" stopColor="#D6A66A" stopOpacity="0.26" />
          <stop offset="100%" stopColor="#D6A66A" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="rcOuter" x1="140" y1="36" x2="140" y2="174" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#e8d4b7" stopOpacity="0.82" />
        </linearGradient>
      </defs>

      <circle cx="140" cy="104" r="80" fill="url(#rcGlow)" />

      {/* Outer Translucent Tooth Cutaway */}
      <path
        d="M104 42C88 42 78 56 78 75C78 96 90 112 95 136C99 156 105 174 114 174C123 174 126 150 133 136C136 130 144 130 147 136C154 150 157 174 166 174C175 174 181 156 185 136C190 112 202 96 202 75C202 56 192 42 176 42C163 42 152 50 140 50C128 50 117 42 104 42Z"
        fill="url(#rcOuter)"
        fillOpacity="0.45"
        stroke="#A96F36"
        strokeOpacity="0.65"
        strokeWidth="2"
      />

      {/* Inner Dentin Chamber Outline */}
      <path
        d="M111 60C102 60 96 68 96 79C96 92 104 104 108 122C111 137 113 156 116 164C119 154 123 134 129 124C135 115 145 115 151 124C157 134 161 154 164 164C167 156 169 137 172 122C176 104 184 92 184 79C184 68 178 60 169 60C159 60 150 66 140 66C130 66 121 60 111 60Z"
        fill="#382114"
        fillOpacity="0.22"
        stroke="#A96F36"
        strokeOpacity="0.35"
        strokeWidth="1.2"
      />

      {/* Pulsing Pulp Chamber Core */}
      <path
        className="anim-nerve-core"
        d="M118 78C118 72 125 71 140 74C155 71 162 72 162 78C162 88 153 96 140 96C127 96 118 88 118 78Z"
        fill="#D6A66A"
        fillOpacity="0.55"
        stroke="#A96F36"
        strokeWidth="1.5"
      />

      {/* Pulsing Left & Right Nerve Lines */}
      <path
        className="anim-nerve-line"
        d="M132 90C125 104 118 128 115 162"
        stroke="#A96F36"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        className="anim-nerve-line-delayed"
        d="M148 90C155 104 162 128 165 162"
        stroke="#A96F36"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        className="anim-nerve-line"
        d="M140 82L123 76M140 82L157 76"
        stroke="#D6A66A"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function BracesAlignersSvg() {
  return (
    <svg
      viewBox="0 0 280 200"
      className="w-full h-full"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="braceTooth" x1="0" y1="45" x2="0" y2="155" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#ede0ce" />
        </linearGradient>
      </defs>

      {/* Subtle Aligner Arch Halo */}
      <rect
        x="38"
        y="52"
        width="204"
        height="96"
        rx="24"
        stroke="#D6A66A"
        strokeOpacity="0.45"
        strokeWidth="1.5"
        strokeDasharray="6 5"
      />

      {/* Three Front Teeth */}
      <rect x="58" y="62" width="46" height="76" rx="14" fill="url(#braceTooth)" stroke="#D6A66A" strokeWidth="1.5" />
      <rect x="114" y="56" width="52" height="86" rx="15" fill="url(#braceTooth)" stroke="#D6A66A" strokeWidth="1.5" />
      <rect x="176" y="62" width="46" height="76" rx="14" fill="url(#braceTooth)" stroke="#D6A66A" strokeWidth="1.5" />

      {/* Moving Archwire */}
      <g className="anim-wire-wave">
        <path
          d="M36 99C88 103 192 103 244 99"
          stroke="#A96F36"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
      </g>

      {/* Fixed Left & Right Ceramic Brackets */}
      <g>
        <rect x="73" y="90" width="16" height="18" rx="4" fill="#382114" stroke="#D6A66A" strokeWidth="1.5" />
        <line x1="77" y1="99" x2="85" y2="99" stroke="#D6A66A" strokeWidth="1.5" />
      </g>
      <g>
        <rect x="191" y="90" width="16" height="18" rx="4" fill="#382114" stroke="#D6A66A" strokeWidth="1.5" />
        <line x1="195" y1="99" x2="203" y2="99" stroke="#D6A66A" strokeWidth="1.5" />
      </g>

      {/* Center Sliding Bracket Highlight */}
      <g className="anim-bracket-slide">
        <rect x="130" y="88" width="20" height="22" rx="5" fill="#D6A66A" stroke="#FFF8EF" strokeWidth="1.6" />
        <circle cx="140" cy="99" r="3.5" fill="#382114" />
        <path d="M123 99L116 99M157 99L164 99" stroke="#A96F36" strokeWidth="1.8" strokeLinecap="round" />
      </g>
    </svg>
  );
}

function TeethWhiteningSvg() {
  return (
    <svg
      viewBox="0 0 280 200"
      className="w-full h-full"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="whiteHalo" cx="50%" cy="50%" r="48%">
          <stop offset="0%" stopColor="#D6A66A" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#D6A66A" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="whiteToothBody" x1="95" y1="38" x2="185" y2="168" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="55%" stopColor="#FFF8EF" />
          <stop offset="100%" stopColor="#eedcc3" />
        </linearGradient>
        <linearGradient id="shineBeam" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0" />
          <stop offset="50%" stopColor="#ffffff" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#D6A66A" stopOpacity="0.15" />
        </linearGradient>
        <clipPath id="toothShineClip">
          <path d="M104 44C89 44 79 57 79 76C79 96 90 113 95 135C99 156 105 170 114 170C122 170 126 151 133 139C137 133 143 133 147 139C154 151 158 170 166 170C175 170 181 156 185 135C190 113 201 96 201 76C201 57 191 44 176 44C164 44 153 52 140 52C127 52 116 44 104 44Z" />
        </clipPath>
      </defs>

      <circle cx="140" cy="100" r="82" fill="url(#whiteHalo)" />

      {/* Tooth Base */}
      <path
        d="M104 44C89 44 79 57 79 76C79 96 90 113 95 135C99 156 105 170 114 170C122 170 126 151 133 139C137 133 143 133 147 139C154 151 158 170 166 170C175 170 181 156 185 135C190 113 201 96 201 76C201 57 191 44 176 44C164 44 153 52 140 52C127 52 116 44 104 44Z"
        fill="url(#whiteToothBody)"
        stroke="#D6A66A"
        strokeOpacity="0.65"
        strokeWidth="2"
      />

      {/* Animated Diagonal Shine Sweep Clipped to Tooth */}
      <g clipPath="url(#toothShineClip)">
        <rect
          className="anim-shine-sweep"
          x="50"
          y="25"
          width="48"
          height="160"
          fill="url(#shineBeam)"
        />
      </g>

      {/* Subtle Rays Around Crown */}
      <line x1="140" y1="22" x2="140" y2="33" stroke="#D6A66A" strokeWidth="2" strokeLinecap="round" opacity="0.85" />
      <line x1="92" y1="30" x2="98" y2="39" stroke="#A96F36" strokeWidth="2" strokeLinecap="round" opacity="0.65" />
      <line x1="188" y1="30" x2="182" y2="39" stroke="#A96F36" strokeWidth="2" strokeLinecap="round" opacity="0.65" />
    </svg>
  );
}

function DentalImplantsSvg() {
  return (
    <svg
      viewBox="0 0 280 200"
      className="w-full h-full"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="titaniumGrad" x1="120" y1="95" x2="160" y2="175" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#A96F36" />
          <stop offset="50%" stopColor="#e8c89b" />
          <stop offset="100%" stopColor="#855222" />
        </linearGradient>
        <linearGradient id="implantCrown" x1="108" y1="30" x2="172" y2="88" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#ecd8be" />
        </linearGradient>
      </defs>

      {/* Bone / Gumline Guide */}
      <path
        d="M72 126C106 119 174 119 208 126"
        stroke="#A96F36"
        strokeOpacity="0.45"
        strokeWidth="2"
        strokeDasharray="5 5"
      />

      {/* Precision Alignment Pulse Ring */}
      <ellipse
        className="anim-ring-expand"
        cx="140"
        cy="126"
        rx="34"
        ry="9"
        stroke="#D6A66A"
        strokeWidth="1.6"
      />

      {/* Gently Bobbing Implant Assembly */}
      <g className="anim-implant-bob">
        {/* Ceramic Crown */}
        <path
          d="M114 34C103 34 97 44 97 57C97 71 106 84 115 88H165C174 84 183 71 183 57C183 44 177 34 166 34C157 34 149 40 140 40C131 40 123 34 114 34Z"
          fill="url(#implantCrown)"
          stroke="#D6A66A"
          strokeOpacity="0.7"
          strokeWidth="1.8"
        />

        {/* Gold Abutment Collar */}
        <path
          d="M121 88H159L154 104H126L121 88Z"
          fill="#D6A66A"
          fillOpacity="0.95"
          stroke="#FFF8EF"
          strokeWidth="1.2"
        />

        {/* Threaded Screw Post */}
        <path
          d="M126 104H154L149 166C148.5 171 145 174 140 174C135 174 131.5 171 131 166L126 104Z"
          fill="url(#titaniumGrad)"
          stroke="#382114"
          strokeOpacity="0.55"
          strokeWidth="1.4"
        />

        {/* Screw Threads */}
        <path d="M124 114L156 118" stroke="#382114" strokeOpacity="0.55" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M125 125L155 129" stroke="#382114" strokeOpacity="0.55" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M127 136L153 140" stroke="#382114" strokeOpacity="0.55" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M128 147L152 151" stroke="#382114" strokeOpacity="0.55" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M130 158L150 161" stroke="#382114" strokeOpacity="0.55" strokeWidth="2.2" strokeLinecap="round" />
      </g>
    </svg>
  );
}

function KidsDentistrySvg() {
  return (
    <svg
      viewBox="0 0 280 200"
      className="w-full h-full"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="kidsGlow" cx="50%" cy="50%" r="46%">
          <stop offset="0%" stopColor="#D6A66A" stopOpacity="0.25" />
          <stop offset="100%" stopColor="#D6A66A" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="kidsToothGrad" x1="95" y1="40" x2="185" y2="170" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#f0dfc7" />
        </linearGradient>
      </defs>

      <circle cx="140" cy="102" r="80" fill="url(#kidsGlow)" />

      {/* Gently Floating Smiling Tooth */}
      <g className="anim-happy-float">
        <path
          d="M104 46C88 46 78 59 78 78C78 98 90 114 95 135C99 156 105 170 114 170C122 170 126 151 133 139C137 133 143 133 147 139C154 151 158 170 166 170C175 170 181 156 185 135C190 114 202 98 202 78C202 59 192 46 176 46C164 46 153 54 140 54C127 54 116 46 104 46Z"
          fill="url(#kidsToothGrad)"
          stroke="#D6A66A"
          strokeOpacity="0.7"
          strokeWidth="2"
        />

        {/* Rosy Cheeks */}
        <ellipse cx="108" cy="103" rx="8" ry="4.5" fill="#d97757" fillOpacity="0.32" />
        <ellipse cx="172" cy="103" rx="8" ry="4.5" fill="#d97757" fillOpacity="0.32" />

        {/* Blinking Eyes */}
        <g className="anim-blink">
          <circle cx="118" cy="90" r="5" fill="#382114" />
          <circle cx="119.5" cy="88.5" r="1.7" fill="#ffffff" />
          <circle cx="162" cy="90" r="5" fill="#382114" />
          <circle cx="163.5" cy="88.5" r="1.7" fill="#ffffff" />
        </g>

        {/* Friendly Smile */}
        <path
          d="M126 105C130 113 150 113 154 105"
          stroke="#382114"
          strokeWidth="3.2"
          strokeLinecap="round"
        />

        {/* Tiny Sparkle Dots */}
        <circle cx="88" cy="54" r="3" fill="#D6A66A" opacity="0.85" />
        <circle cx="195" cy="58" r="2.5" fill="#A96F36" opacity="0.75" />
      </g>
    </svg>
  );
}
