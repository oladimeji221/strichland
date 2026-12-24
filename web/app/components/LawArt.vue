<script setup>
// Faint engraved law illustrations that sit behind a section, half off its edge (an echo of the
// etched artwork on the firm's previous site, drawn fresh for this one).
//   <LawArt name="column" class="la--left" />   names: column, portico, scales, gavel, books, quill
defineProps({ name: { type: String, required: true } })
const flutes = Array.from({ length: 9 }, (_, i) => i)
const cols = [52, 112, 172, 232, 292, 352]
const barbs = Array.from({ length: 30 }, (_, i) => i)
const hatch = Array.from({ length: 22 }, (_, i) => i)
</script>

<template>
  <svg class="la" :class="`la--${name}`" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">
    <!-- Ionic column -->
    <g v-if="name === 'column'" stroke-width="1.4">
      <svg viewBox="0 0 300 520" x="0" y="0" width="100%" height="100%">
        <rect x="38" y="18" width="224" height="16" rx="2" />
        <path d="M46 34h208M52 34c10 22 46 30 98 30s88-8 98-30" />
        <path d="M74 60m-26 0a26 26 0 1 1 52 0a26 26 0 1 1-52 0M74 60m-17 0a17 17 0 1 1 34 0a17 17 0 1 1-34 0M74 60m-8 0a8 8 0 1 1 16 0a8 8 0 1 1-16 0" />
        <path d="M226 60m-26 0a26 26 0 1 1 52 0a26 26 0 1 1-52 0M226 60m-17 0a17 17 0 1 1 34 0a17 17 0 1 1-34 0M226 60m-8 0a8 8 0 1 1 16 0a8 8 0 1 1-16 0" />
        <path d="M100 66c14 8 86 8 100 0M88 86h124M88 94h124" />
        <path d="M90 94 84 438M210 94l6 344" />
        <path v-for="i in flutes" :key="i" :d="`M${102 + i * 12} 100 ${98 + i * 13} 432`" stroke-width="1" />
        <path v-for="i in hatch" :key="'h' + i" :d="`M${196 + (i % 2) * 4} ${110 + i * 15}l12 -6`" stroke-width=".8" />
        <rect x="76" y="438" width="148" height="14" rx="7" />
        <rect x="66" y="452" width="168" height="14" rx="7" />
        <rect x="50" y="466" width="200" height="32" rx="2" />
        <path d="M60 476h180M60 488h180" stroke-width=".7" />
      </svg>
    </g>

    <!-- courthouse portico -->
    <g v-else-if="name === 'portico'" stroke-width="1.4">
      <svg viewBox="0 0 420 330" width="100%" height="100%">
        <path d="M14 98 210 18l196 80Z" />
        <path d="M44 90 210 30l166 60Z" stroke-width="1" />
        <text x="210" y="80" text-anchor="middle" font-family="serif" font-style="italic" font-size="30" fill="currentColor" stroke="none">§</text>
        <rect x="20" y="98" width="380" height="26" />
        <path d="M20 110h380" stroke-width=".8" />
        <path v-for="i in 38" :key="i" :d="`M${22 + i * 10} 118v6`" stroke-width=".8" />
        <g v-for="x in cols" :key="x">
          <rect :x="x - 18" y="124" width="36" height="8" />
          <path :d="`M${x - 13} 132v138M${x + 13} 132v138M${x - 5} 136v130M${x + 5} 136v130`" />
          <path :d="`M${x - 9} 140v126`" stroke-width=".7" />
          <rect :x="x - 17" y="270" width="34" height="7" />
        </g>
        <rect x="14" y="277" width="392" height="12" />
        <rect x="6" y="289" width="408" height="12" />
        <rect x="0" y="301" width="420" height="14" />
        <path v-for="i in hatch" :key="'h' + i" :d="`M${8 + i * 19} 315l10 10`" stroke-width=".7" />
      </svg>
    </g>

    <!-- standing scales -->
    <g v-else-if="name === 'scales'" stroke-width="1.4">
      <svg viewBox="0 0 360 500" width="100%" height="100%">
        <path d="M180 38l10 16-10 16-10-16Z" />
        <circle cx="180" cy="104" r="10" />
        <path d="M44 116c40-14 96-20 136-20s96 6 136 20M44 122c40-12 96-18 136-18s96 6 136 18" />
        <circle cx="44" cy="119" r="4" /><circle cx="316" cy="119" r="4" />
        <path d="M174 114v312M186 114v312" />
        <path d="M168 150h24M168 156h24M166 404h28M164 412h32" />
        <path v-for="i in 18" :key="i" :d="`M186 ${130 + i * 15}l6 -5`" stroke-width=".7" />
        <path d="M44 124 6 290M44 124l38 166M44 124v166M316 124l-38 166M316 124l38 166M316 124v166" stroke-dasharray="3 3" stroke-width="1" />
        <path d="M0 290h88M4 290c10 34 70 34 80 0M272 290h88M276 290c10 34 70 34 80 0" />
        <path v-for="i in 7" :key="'p' + i" :d="`M${14 + i * 9} ${296 + (i % 3)}v${14 - Math.abs(3 - i) * 3}M${286 + i * 9} ${296 + (i % 3)}v${14 - Math.abs(3 - i) * 3}`" stroke-width=".7" />
        <path d="M150 426h60l18 18H132Z" />
        <ellipse cx="180" cy="462" rx="104" ry="16" />
        <path d="M76 462v14c0 9 46 16 104 16s104-7 104-16v-14" />
        <path v-for="i in 12" :key="'b' + i" :d="`M${200 + i * 7} ${474 - (i > 8 ? (i - 8) * 2 : 0)}l4 12`" stroke-width=".7" />
      </svg>
    </g>

    <!-- gavel and sound block -->
    <g v-else-if="name === 'gavel'" stroke-width="1.4">
      <svg viewBox="0 0 400 300" width="100%" height="100%">
        <g transform="rotate(-24 170 110)">
          <rect x="70" y="60" width="180" height="64" rx="10" />
          <rect x="54" y="52" width="22" height="80" rx="6" />
          <rect x="244" y="52" width="22" height="80" rx="6" />
          <path d="M100 60v64M220 60v64M110 60v64M210 60v64" stroke-width="1" />
          <path v-for="i in 12" :key="i" :d="`M${120 + i * 7} 112l6 10`" stroke-width=".7" />
          <rect x="151" y="124" width="18" height="190" rx="8" />
          <path d="M156 140v160" stroke-width=".7" />
          <ellipse cx="160" cy="318" rx="14" ry="6" />
        </g>
        <ellipse cx="280" cy="238" rx="96" ry="20" />
        <path d="M184 238v26c0 11 43 20 96 20s96-9 96-20v-26" />
        <ellipse cx="280" cy="238" rx="74" ry="14" stroke-width=".8" />
        <path v-for="i in 16" :key="'b' + i" :d="`M${290 + i * 5} ${258 + (i > 12 ? 2 : 0)}l3 ${20 - Math.abs(8 - i)}`" stroke-width=".7" />
      </svg>
    </g>

    <!-- stack of law books -->
    <g v-else-if="name === 'books'" stroke-width="1.4">
      <svg viewBox="0 0 380 320" width="100%" height="100%">
        <rect x="18" y="262" width="330" height="44" rx="5" />
        <path d="M300 262v44M308 266h34M308 274h34M308 282h34M308 290h34M308 298h34" stroke-width=".8" />
        <path d="M40 272h60M40 296h60M120 276h120" stroke-width="1" />
        <rect x="44" y="220" width="290" height="42" rx="5" />
        <path d="M292 220v42M298 228h30M298 236h30M298 244h30M298 252h30" stroke-width=".8" />
        <path d="M64 230h50M64 252h50M140 236h90" stroke-width="1" />
        <rect x="30" y="180" width="300" height="40" rx="5" />
        <path d="M282 180v40M288 188h36M288 196h36M288 204h36M288 212h36" stroke-width=".8" />
        <path d="M52 190h56M52 210h56M124 196h120" stroke-width="1" />
        <g transform="rotate(-8 200 150)">
          <rect x="70" y="132" width="250" height="40" rx="5" />
          <path d="M272 132v40M278 140h36M278 148h36M278 156h36M278 164h36" stroke-width=".8" />
          <text x="150" y="158" font-family="serif" font-size="15" letter-spacing="3" fill="currentColor" stroke="none">LEX · JUS</text>
        </g>
        <path v-for="i in hatch" :key="i" :d="`M${24 + i * 15} 306l8 8`" stroke-width=".7" />
      </svg>
    </g>

    <!-- quill in an inkwell -->
    <g v-else-if="name === 'quill'" stroke-width="1.4">
      <svg viewBox="0 0 260 500" width="100%" height="100%">
        <path d="M108 418C130 300 168 150 222 20" />
        <path d="M222 20c-60 40-96 120-110 230M222 20c10 70-20 170-80 260" />
        <path v-for="i in barbs" :key="i" :d="`M${218 - i * 3.2} ${30 + i * 8.4}l${-10 - (i % 4)} ${10 + (i % 3) * 2}`" stroke-width=".8" />
        <path v-for="i in barbs" :key="'r' + i" :d="`M${220 - i * 2.6} ${32 + i * 8.6}l${12 + (i % 3)} ${6 + (i % 4)}`" stroke-width=".8" />
        <path d="M108 418l-6 30" stroke-width="1.8" />
        <path d="M62 430h110l8 12v40c0 8-30 14-63 14s-63-6-63-14v-40Z" />
        <ellipse cx="117" cy="430" rx="55" ry="10" />
        <ellipse cx="117" cy="430" rx="30" ry="5" stroke-width=".8" />
        <path v-for="i in 12" :key="'s' + i" :d="`M${130 + i * 4} 448v${36 - Math.abs(6 - i) * 2}`" stroke-width=".7" />
      </svg>
    </g>
  </svg>
</template>

<style scoped>
.la { position: absolute; z-index: -1; pointer-events: none; color: var(--ink); opacity: 0.075; overflow: visible; }
.la--column, .la--quill { width: clamp(160px, 18vw, 280px); aspect-ratio: 300 / 520; }
.la--scales { width: clamp(200px, 22vw, 340px); aspect-ratio: 360 / 500; }
.la--portico { width: clamp(280px, 30vw, 460px); aspect-ratio: 420 / 330; }
.la--gavel { width: clamp(240px, 26vw, 400px); aspect-ratio: 400 / 300; }
.la--books { width: clamp(240px, 24vw, 380px); aspect-ratio: 380 / 320; }
@media (max-width: 700px) { .la { opacity: 0.05; } }
@media print { .la { display: none; } }
</style>

<style>
/* unscoped: scoped :global(x) y would compile to just x */
.dark > .la, .dark-2 > .la { color: #e2ece7; opacity: 0.05; }
.la-l { left: 0; transform: translateX(-32%); }
.la-r { right: 0; transform: translateX(32%); }
.la-t { top: 6%; }
.la-m { top: 50%; translate: 0 -50%; }
.la-b { bottom: 0; translate: 0 18%; }
</style>
