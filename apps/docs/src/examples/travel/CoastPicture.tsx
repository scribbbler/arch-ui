import React from 'react';
import { Pine, Reeds, tone, Tree } from './StayPicture';
import './Pictures.css';

const line = { className: 'travel-line' };
const lightLine = { className: 'travel-line travel-line--light' };

/** The Estuary Line on its bridge, between the village and the light. Decoration only. */
export function CoastPicture() {
  return (
    <svg className="travel-picture" viewBox="0 -170 1600 730" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <rect y="-170" width="1600" height="730" {...tone(2)} />
      <circle cx="1270" cy="120" r="56" {...tone(1)} />
      <path d="M0 330c180-90 330-60 520-30s300-70 480-60 380 60 600-20v340H0z" {...tone(3)} />
      <path d="M0 372c200-50 380-20 560-14s360-40 560-30 320 20 480-10v242H0z" {...tone(4)} />
      {/* The village */}
      <g transform="translate(880 268)">
        <path d="M0 40h44v50H0zM96 30h40v60H96z" {...tone(1)} />
        <path d="M-6 42 22 14l28 28zM90 32l26-26 26 26z" {...tone(7)} />
        <path d="M52 90V22h34v68z" {...tone(5)} />
        <path d="M46 24 69-46l23 70z" {...tone(8)} />
        <path d="M144 56h54v34h-54z" {...tone(1)} />
        <path d="M138 58l14-22h38l14 22z" {...tone(6)} />
        <path d="M14 56h14v14H14zM110 48h12v14h-12zM156 66h10v12h-10zM176 66h10v12h-10z" {...tone(4)} />
        <path d="M64 44h10v16H64z" {...tone(2)} />
      </g>
      <Tree x={840} y={362} size={0.9} />
      <Tree x={1112} y={360} size={1.1} />
      <Pine x={320} y={368} size={0.9} />
      <Pine x={286} y={372} size={0.7} />
      {/* The water */}
      <path d="M0 440c300-20 600-20 900-14s460-10 700 0v134H0z" {...tone(5)} />
      <path d="M120 480h120M360 510h160M660 474h130M900 520h180M1180 486h90M540 540h90" {...lightLine} />
      {/* The bridge */}
      <path d="M0 352h1400v28H0z" {...tone(8)} />
      {[40, 190, 340, 490, 640, 790, 940, 1090, 1240].map((x) => (
        <path key={x} d={`M${x} 380h26v90H${x}z`} {...tone(8)} />
      ))}
      {/* The arches */}
      {[66, 216, 366, 516, 666, 816, 966, 1116].map((x) => (
        <path key={x} d={`M${x - 2} 380h128v52h-2q0-46-62-46t-62 46h-2z`} {...tone(8)} />
      ))}
      {/* The train */}
      <g transform="translate(440 296)">
        <path d="M0 8h112v42H0zM118 8h112v42H118z" {...tone(5)} />
        <path d="M236 8h84q34 4 42 42H236z" {...tone(5)} />
        <path d="M0 34h230v6H0zM236 34h120l2 6H236z" {...tone(1)} />
        <path
          d="M10 14h18v14H10zM36 14h18v14H36zM62 14h18v14H62zM88 14h16v14H88zM128 14h18v14h-18zM154 14h18v14h-18zM180 14h18v14h-18zM206 14h16v14h-16zM246 14h18v14h-18zM272 14h18v14h-18zM298 14h22q10 2 16 14h-38z"
          {...tone(1)}
        />
        <path d="M-4 2h118v7H-4zM116 2h118v7H116zM234 2h84q6 1 10 7h-94z" {...tone(7)} />
        {[18, 92, 136, 210, 256, 332].map((x) => (
          <circle key={x} cx={x} cy="52" r="7" {...tone(8)} />
        ))}
      </g>
      {/* The light */}
      <path d="M1170 560c20-90 50-180 110-204 90-24 220-12 320-2v206z" {...tone(6)} />
      <path d="M1170 560c20-90 50-180 110-204 20-6 50-8 74-9-60 46-86 120-92 213z" {...tone(7)} />
      <g transform="translate(1392 150)">
        <path d="M14 60h44l16 160H-2z" {...tone(1)} />
        <path d="M10 98h52l4 34H6zM3 164h66l3 32H0z" {...tone(5)} />
        <path d="M4 52h64v9H4z" {...tone(8)} />
        <path d="M18 22h36v30H18z" {...tone(1)} />
        <path d="M36 22v30" {...line} />
        <path d="M10 22h52L36-4z" {...tone(8)} />
        <path d="M28 196h16v26H28z" {...tone(8)} />
        <path d="M84 170h92v54H84z" {...tone(1)} />
        <path d="M72 172l24-34h70l22 34z" {...tone(8)} />
        <path d="M98 184h18v18H98zM146 184h18v18h-18z" {...tone(4)} />
        <path d="M124 184h15v40h-15z" {...tone(5)} />
      </g>
      <Reeds x={90} y={566} size={1.6} />
      <Reeds x={30} y={570} size={1.2} />
      <Reeds x={470} y={572} size={1.1} />
      <path d="M1130 90q14-14 24 0 10-14 24 0M1080 130q10-10 18 0 8-10 18 0" {...line} />
    </svg>
  );
}

/** A stop on a line: the mark of the business. It fits any name. */
export function BusinessMark() {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true">
      <circle cx="14" cy="14" r="14" {...tone(5)} />
      <path d="M0 12.5h28v3H0z" {...tone(1)} />
      <circle cx="14" cy="14" r="7" {...tone(1)} />
      <circle cx="14" cy="14" r="3.5" {...tone(5)} />
    </svg>
  );
}
