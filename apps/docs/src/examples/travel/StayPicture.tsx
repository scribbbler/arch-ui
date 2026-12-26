import React from 'react';
import './Pictures.css';

/** 1 is white, 2 is the lightest tint of the accent color, 8 the darkest. */
export const tone = (step: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8) => ({ className: `travel-${step}` });
const line = { className: 'travel-line' };
const lightLine = { className: 'travel-line travel-line--light' };

export const Tree = ({ x, y, size = 1 }: { x: number; y: number; size?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${size})`}>
    <rect x="-3" y="-24" width="6" height="26" {...tone(8)} />
    <circle cx="0" cy="-44" r="24" {...tone(6)} />
    <circle cx="7" cy="-50" r="13" {...tone(5)} />
  </g>
);

export const Pine = ({ x, y, size = 1 }: { x: number; y: number; size?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${size})`}>
    <rect x="-3" y="-12" width="6" height="14" {...tone(8)} />
    <path d="M0-92 22-46H12L28-10h-56l16-36h-10z" {...tone(7)} />
  </g>
);

export const Reeds = ({ x, y, size = 1 }: { x: number; y: number; size?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${size})`}>
    <path d="M0 0C0-20-4-34-10-48M8 0c0-26 2-40 6-58M16 0c0-18 6-30 12-40M-8 0c0-14-6-22-12-30" {...line} />
    <rect x="-13" y="-62" width="6" height="16" rx="3" {...tone(8)} />
    <rect x="11" y="-72" width="6" height="16" rx="3" {...tone(8)} />
    <rect x="25" y="-53" width="6" height="15" rx="3" {...tone(8)} />
  </g>
);

const Ripples = ({ y }: { y: number }) => <path d={`M30 ${y}h46M150 ${y + 14}h70M290 ${y + 4}h52M84 ${y + 30}h38M240 ${y + 34}h60`} {...lightLine} />;

/** A window with a cross in it. */
const Pane = ({ x, y, width, height, step = 2 }: { x: number; y: number; width: number; height: number; step?: 1 | 2 | 3 | 8 }) => (
  <g>
    <rect x={x} y={y} width={width} height={height} {...tone(step)} />
    <path d={`M${x + width / 2} ${y}v${height}M${x} ${y + height / 2}h${width}`} {...line} />
  </g>
);

const outside: Record<string, React.ReactNode> = {
  'signal-box': (
    <>
      <rect width="400" height="300" {...tone(2)} />
      <circle cx="318" cy="70" r="26" {...tone(1)} />
      <path d="M0 196c60-34 120-30 190-10s140 6 210-16v130H0z" {...tone(3)} />
      <path d="M0 226c90-18 260-18 400 0v74H0z" {...tone(4)} />
      {/* The signal */}
      <rect x="66" y="70" width="6" height="170" {...tone(8)} />
      <path d="M70 78h54l-8 9 8 9H70z" {...tone(5)} />
      <circle cx="69" cy="88" r="9" {...tone(1)} />
      <path d="M60 240h18M62 130h14M62 160h14M62 190h14" {...line} />
      {/* The house */}
      <rect x="170" y="160" width="140" height="86" {...tone(6)} />
      <path d="M170 178h140M170 196h140M170 214h140M170 232h140" {...line} opacity=".25" />
      <Pane x={188} y={186} width={26} height={34} />
      <rect x="158" y="94" width="164" height="68" {...tone(1)} />
      <path d="M182 100v52M206 100v52M230 100v52M254 100v52M278 100v52M302 100v52M162 126h156" {...line} />
      <rect x="158" y="150" width="164" height="12" {...tone(7)} />
      <path d="M144 96 176 58h128l32 38z" {...tone(8)} />
      <rect x="270" y="38" width="14" height="28" {...tone(7)} />
      {/* The stairs */}
      <path d="M322 154h20l44 92M342 154v-30M342 124l44 90" {...line} />
      <path d="M322 154h22v6h-22zM350 172h8v5h-8zM359 192h8v5h-8zM368 212h8v5h-8zM377 232h8v5h-8z" {...tone(8)} />
      {/* The track */}
      <path d="M0 246h400v54H0z" {...tone(7)} />
      <path d="M0 262h400M0 282h400" {...lightLine} />
      <path d="M20 256v32M60 256v32M100 256v32M140 256v32M180 256v32M220 256v32M260 256v32M300 256v32M340 256v32M380 256v32" {...line} />
    </>
  ),
  'orchard-cabin': (
    <>
      <rect width="400" height="300" {...tone(3)} />
      <circle cx="86" cy="74" r="30" {...tone(1)} />
      <path d="M0 200 90 130l80 60 90-80 140 90v100H0z" {...tone(4)} />
      <path d="M0 226c120-40 280-40 400-6v80H0z" {...tone(2)} />
      <Tree x={44} y={236} size={1.3} />
      <Tree x={352} y={232} size={1.5} />
      <Tree x={300} y={222} size={0.9} />
      {/* The cabin */}
      <path d="M200 66 304 246H96z" {...tone(8)} />
      <path d="M200 98 286 246H114z" {...tone(6)} />
      <path d="M200 98 226 143H174z" {...tone(1)} />
      <path d="M200 98v45M187 120h26" {...line} />
      <path d="M150 184h100M138 204h124M126 224h148M162 164h76" {...line} opacity=".25" />
      <rect x="180" y="184" width="40" height="62" {...tone(8)} />
      <circle cx="212" cy="216" r="2.5" {...tone(1)} />
      <Pane x={142} y={204} width={26} height={24} />
      <Pane x={232} y={204} width={26} height={24} />
      <rect x="104" y="246" width="192" height="8" {...tone(7)} />
      <path d="M176 254h48l30 46h-104z" {...tone(1)} />
      <path d="M66 266q8-18 16 0M320 276q8-18 16 0M30 284q8-18 16 0" {...line} />
      <circle cx="30" cy="178" r="4" {...tone(1)} />
      <circle cx="58" cy="168" r="4" {...tone(1)} />
      <circle cx="342" cy="156" r="4" {...tone(1)} />
      <circle cx="368" cy="172" r="4" {...tone(1)} />
    </>
  ),
  'mill-loft': (
    <>
      <rect width="400" height="300" {...tone(2)} />
      <path d="M0 180c70-40 130-20 200-10s130-30 200-20v150H0z" {...tone(3)} />
      <Pine x={52} y={226} size={1.1} />
      <Pine x={92} y={230} size={0.8} />
      <Tree x={364} y={226} size={1.2} />
      {/* The mill */}
      <rect x="140" y="92" width="132" height="146" {...tone(1)} />
      <path d="M126 96 206 34l80 62z" {...tone(7)} />
      <circle cx="206" cy="74" r="10" {...tone(2)} />
      <rect x="140" y="188" width="132" height="50" {...tone(4)} />
      <path d="M150 200h20M190 212h24M156 224h26M232 204h22M224 226h20" {...line} opacity=".35" />
      <Pane x={156} y={112} width={26} height={30} />
      <Pane x={194} y={112} width={26} height={30} />
      <Pane x={232} y={112} width={26} height={30} />
      <Pane x={156} y={152} width={26} height={26} />
      <rect x="194" y="198" width="26" height="40" {...tone(8)} />
      {/* The wheel */}
      <circle cx="280" cy="204" r="50" {...tone(8)} />
      <circle cx="280" cy="204" r="38" {...tone(3)} />
      <path d="M280 154v100M230 204h100M245 169l70 70M315 169l-70 70" {...line} />
      <circle cx="280" cy="204" r="8" {...tone(8)} />
      {/* The river */}
      <path d="M0 236h400v64H0z" {...tone(5)} />
      <Ripples y={252} />
      <path d="M0 236h140v8H0z" {...tone(7)} />
    </>
  ),
  'old-carriage': (
    <>
      <rect width="400" height="300" {...tone(8)} />
      <circle cx="320" cy="62" r="24" {...tone(2)} />
      <circle cx="330" cy="54" r="21" {...tone(8)} />
      {[
        [40, 40],
        [90, 76],
        [150, 34],
        [210, 62],
        [262, 30],
        [366, 112],
        [24, 112],
        [178, 96],
      ].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r="2" {...tone(2)} />
      ))}
      <path d="M0 190c80-40 160-20 220-14s120-26 180-16v140H0z" {...tone(7)} />
      <Pine x={34} y={224} size={1.2} />
      <Pine x={372} y={222} size={1.4} />
      {/* The carriage */}
      <rect x="58" y="126" width="290" height="92" rx="6" {...tone(5)} />
      <path d="M50 130q0-22 26-22h254q26 0 26 22z" {...tone(3)} />
      <rect x="58" y="188" width="290" height="8" {...tone(3)} />
      {[92, 134, 176, 218, 260].map((x) => (
        <Pane key={x} x={x} y={142} width={30} height={34} step={1} />
      ))}
      <rect x="306" y="140" width="28" height="78" {...tone(6)} />
      <rect x="311" y="146" width="18" height="26" {...tone(1)} />
      <rect x="58" y="218" width="290" height="8" {...tone(8)} />
      {[98, 136, 270, 308].map((x) => (
        <g key={x}>
          <circle cx={x} cy="232" r="15" {...tone(8)} />
          <circle cx={x} cy="232" r="6" {...tone(4)} />
        </g>
      ))}
      <path d="M0 244h400v56H0z" {...tone(6)} />
      <path d="M0 246h400" {...lightLine} />
      <path d="M40 272q6-16 12 0M150 282q6-16 12 0M250 268q6-16 12 0M350 280q6-16 12 0" {...lightLine} />
    </>
  ),
  boathouse: (
    <>
      <rect width="400" height="300" {...tone(2)} />
      <circle cx="90" cy="82" r="28" {...tone(1)} />
      <path d="M0 168c80-50 150-34 210-10s120-20 190-34v96H0z" {...tone(3)} />
      <path d="M0 186c60-10 100-14 160-6s160 2 240-10v40H0z" {...tone(4)} />
      {/* The house */}
      <rect x="150" y="116" width="150" height="102" {...tone(6)} />
      <path d="M170 116v102M190 116v102M210 116v102M230 116v102M250 116v102M270 116v102" {...line} opacity=".25" />
      <path d="M134 120 225 48l91 72z" {...tone(8)} />
      <path d="M160 116 225 65l65 51z" {...tone(6)} />
      <circle cx="225" cy="96" r="12" {...tone(1)} />
      <path d="M225 84v24M213 96h24" {...line} />
      <rect x="182" y="138" width="86" height="80" {...tone(1)} />
      <path d="M182 138h43v80h-43zM225 138h43v80h-43z" {...line} />
      <rect x="190" y="146" width="28" height="36" {...tone(3)} />
      <rect x="232" y="146" width="28" height="36" {...tone(3)} />
      <rect x="276" y="56" width="12" height="34" {...tone(7)} />
      {/* The lake */}
      <path d="M0 210h400v90H0z" {...tone(5)} />
      <path d="M172 218h106l34 26H146z" {...tone(8)} />
      <path d="M154 244h150v10H154z" {...tone(7)} />
      <Ripples y={258} />
      {/* The rowing boat */}
      <path d="M48 238h84q-6 22-22 22H70q-16 0-22-22z" {...tone(1)} />
      <path d="M44 236h92M76 236l-34-16M104 236l38-12" {...line} />
      <Reeds x={356} y={300} size={1.25} />
      <Reeds x={20} y={304} size={1} />
    </>
  ),
  glasshouse: (
    <>
      <rect width="400" height="300" {...tone(7)} />
      <circle cx="70" cy="60" r="18" {...tone(2)} />
      <path d="M0 196c100-50 300-50 400 0v104H0z" {...tone(8)} />
      <Tree x={36} y={240} size={1.5} />
      <Tree x={370} y={238} size={1.4} />
      {/* The glass */}
      <path d="M92 146q108-116 216 0v92H92z" {...tone(2)} />
      <path d="M130 238v-66q0-14 14-14h112q14 0 14 14v66z" {...tone(1)} />
      <rect x="138" y="206" width="70" height="20" rx="4" {...tone(5)} />
      <rect x="140" y="196" width="26" height="14" rx="5" {...tone(1)} />
      <rect x="138" y="224" width="70" height="6" {...tone(8)} />
      <path d="M244 238q-20-30-6-52 14 22 6 52zM246 238q0-26 22-38 0 26-22 38z" {...tone(6)} />
      <path d="M236 238h18l-3-14h-12z" {...tone(8)} />
      <path d="M92 146q108-116 216 0v92H92zM92 146h216M128 116v122M164 97v141M200 90v148M236 97v141M272 116v122" {...line} />
      <path d="M200 90V72M194 72h12" {...line} />
      <path d="M60 238h280v62H60z" {...tone(6)} />
      <path d="M60 256h280M60 274h280M90 238v18M150 238v18M210 238v18M270 238v18M120 256v18M180 256v18M240 256v18M300 256v18" {...line} opacity=".35" />
      <path d="M176 300 186 238h28l10 62z" {...tone(2)} />
    </>
  ),
  'reed-barge': (
    <>
      <rect width="400" height="300" {...tone(3)} />
      <circle cx="290" cy="96" r="34" {...tone(1)} />
      <path d="M0 150c70-24 130-20 200-8s140-10 200-18v70H0z" {...tone(4)} />
      <path d="M0 176h400v124H0z" {...tone(2)} />
      <path d="M262 184h56M250 196h80M268 208h44" {...lightLine} />
      {/* The barge */}
      <path d="M66 196h262l-20 40q-3 6-10 6H102q-8 0-12-6z" {...tone(8)} />
      <path d="M74 212h246" {...lightLine} />
      <rect x="118" y="140" width="160" height="56" {...tone(5)} />
      <path d="M108 142q90-30 180 0z" {...tone(7)} />
      <rect x="250" y="108" width="8" height="26" {...tone(8)} />
      <path d="M254 100q-10-10 0-20t0-20" {...lightLine} />
      {[134, 170, 206].map((x) => (
        <g key={x}>
          <circle cx={x + 10} cy="166" r="12" {...tone(1)} />
          <path d={`M${x + 10} 154v24M${x - 2} 166h24`} {...line} />
        </g>
      ))}
      <rect x="240" y="150" width="24" height="46" {...tone(8)} />
      <path d="M0 232h66v8H0zM14 240v30M46 240v30" {...tone(7)} />
      <path d="M14 240v30M46 240v30" {...line} />
      <Reeds x={352} y={290} size={1.5} />
      <Reeds x={300} y={304} size={1.1} />
      <Reeds x={36} y={304} size={1.2} />
      <Reeds x={90} y={312} size={0.9} />
      <path d="M186 268q10-12 22-4 4-10 12-8 6 2 4 8l6 2-7 2q-4 12-18 12-14 0-19-12z" {...tone(7)} />
    </>
  ),
  'lamp-cottage': (
    <>
      <rect width="400" height="300" {...tone(8)} />
      {[
        [30, 60],
        [76, 28],
        [128, 84],
        [196, 30],
        [330, 40],
        [372, 88],
      ].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r="2" {...tone(2)} />
      ))}
      {/* The light */}
      <path d="M262 74 0 34v72z" {...tone(6)} />
      <path d="M262 74 400 52v40z" {...tone(6)} />
      <path d="M0 196h400v104H0z" {...tone(7)} />
      <path d="M20 214h50M96 230h60M30 252h70" {...lightLine} opacity=".5" />
      <path d="M120 300c10-50 60-92 130-92 80 0 120 10 150 16v76z" {...tone(5)} />
      <path d="M120 300c10-50 60-92 130-92-50 24-74 60-80 92z" {...tone(6)} />
      {/* The tower */}
      <path d="M244 92h36l12 122h-60z" {...tone(1)} />
      <path d="M241 120h42l3 26h-48zM236 170h53l3 26h-59z" {...tone(5)} />
      <rect x="236" y="86" width="52" height="8" {...tone(3)} />
      <rect x="248" y="62" width="28" height="24" {...tone(1)} />
      <path d="M262 62v24" {...line} />
      <path d="M242 62h40l-20-20z" {...tone(4)} />
      <rect x="256" y="194" width="14" height="22" {...tone(8)} />
      {/* The cottage */}
      <rect x="296" y="172" width="84" height="48" {...tone(1)} />
      <path d="M286 174 306 144h66l18 30z" {...tone(3)} />
      <rect x="352" y="130" width="12" height="22" {...tone(1)} />
      <rect x="308" y="184" width="18" height="18" {...tone(4)} />
      <rect x="334" y="184" width="14" height="36" {...tone(6)} />
      <rect x="356" y="184" width="16" height="18" {...tone(4)} />
    </>
  ),
  'quay-flat': (
    <>
      <rect width="400" height="300" {...tone(2)} />
      <circle cx="336" cy="58" r="24" {...tone(1)} />
      <path d="M0 150c50-20 90-14 130-4h270v70H0z" {...tone(3)} />
      {/* The row of houses */}
      <rect x="22" y="112" width="76" height="116" {...tone(4)} />
      <path d="M22 112 60 76l38 36z" {...tone(6)} />
      <rect x="98" y="96" width="70" height="132" {...tone(1)} />
      <path d="M98 96h70V80H86z" {...tone(7)} />
      <rect x="168" y="62" width="58" height="166" {...tone(5)} />
      <path d="M168 62V46h12V34h34v12h12v16z" {...tone(8)} />
      <rect x="226" y="104" width="80" height="124" {...tone(1)} />
      <path d="M218 106 266 66l48 40z" {...tone(7)} />
      <rect x="306" y="120" width="72" height="108" {...tone(4)} />
      <path d="M300 122h84l-10-22h-64z" {...tone(6)} />
      <Pane x={34} y={126} width={20} height={26} />
      <Pane x={66} y={126} width={20} height={26} />
      <Pane x={34} y={166} width={20} height={26} />
      <Pane x={110} y={110} width={18} height={26} />
      <Pane x={138} y={110} width={18} height={26} />
      <Pane x={110} y={150} width={18} height={26} />
      <Pane x={138} y={150} width={18} height={26} />
      <Pane x={180} y={76} width={34} height={28} step={1} />
      <Pane x={180} y={116} width={34} height={28} step={1} />
      <Pane x={180} y={156} width={34} height={22} step={1} />
      <Pane x={240} y={120} width={20} height={26} />
      <Pane x={272} y={120} width={20} height={26} />
      <Pane x={240} y={160} width={20} height={26} />
      <Pane x={318} y={136} width={20} height={24} />
      <Pane x={348} y={136} width={20} height={24} />
      <path d="M68 190h18v38H68zM126 190h18v38h-18zM188 188h18v40h-18zM270 192h18v36h-18zM332 190h18v38h-18z" {...tone(8)} />
      {/* The harbor */}
      <rect y="226" width="400" height="16" {...tone(7)} />
      <rect y="242" width="400" height="58" {...tone(6)} />
      <Ripples y={256} />
      <path d="M96 250h118l-14 28h-88z" {...tone(1)} />
      <path d="M150 250v-64M150 192l40 50M150 196l-34 46" {...line} />
      <path d="M154 196v46h34z" {...tone(2)} />
      <rect x="284" y="222" width="8" height="24" {...tone(8)} />
      <rect x="40" y="222" width="8" height="24" {...tone(8)} />
    </>
  ),
};

/** What you see through the window of a room. */
const View = ({ stop }: { stop: string }) => (
  <>
    <rect x="150" y="44" width="150" height="116" {...tone(3)} />
    <circle cx="262" cy="74" r="14" {...tone(1)} />
    <path d="M150 126c40-24 90-22 150-6v40H150z" {...tone(4)} />
    {stop === 'tarrow' || stop === 'low-brennick' ? (
      <path d="M150 142c50-14 110-10 150 0v18H150z" {...tone(6)} />
    ) : (
      <>
        <path d="M150 136h150v24H150z" {...tone(5)} />
        <path d="M206 136l12-26 4 26zM200 138h28l-5 8h-18z" {...tone(1)} />
      </>
    )}
    <path d="M150 44h150v116H150zM225 44v116M150 102h150" {...line} />
    <rect x="142" y="158" width="166" height="8" {...tone(8)} />
  </>
);

const rooms: Record<string, (stop: string) => React.ReactNode> = {
  bedroom: (stop) => (
    <>
      <rect width="400" height="300" {...tone(2)} />
      <rect y="232" width="400" height="68" {...tone(4)} />
      <View stop={stop} />
      <path d="M128 36h28v136h-28zM294 36h28v136h-28z" {...tone(1)} />
      <path d="M116 36h218" {...line} />
      <rect x="60" y="152" width="18" height="110" rx="4" {...tone(8)} />
      <path d="M78 206h220q16 0 16 16v30H78z" {...tone(5)} />
      <path d="M78 206h64v46H78z" {...tone(1)} />
      <rect x="82" y="184" width="52" height="24" rx="10" {...tone(1)} />
      <path d="M142 206h20v46h-20z" {...tone(6)} />
      <rect x="70" y="250" width="246" height="10" {...tone(8)} />
      <path d="M82 260v14M306 260v14" {...line} />
      <rect x="336" y="212" width="40" height="52" {...tone(7)} />
      <path d="M356 212v-20M340 192l8-22h16l8 22z" {...tone(1)} />
      <path d="M356 212v-20" {...line} />
    </>
  ),
  kitchen: (stop) => (
    <>
      <rect width="400" height="300" {...tone(1)} />
      <rect y="236" width="400" height="64" {...tone(3)} />
      <View stop={stop} />
      <rect y="176" width="400" height="10" {...tone(8)} />
      <rect y="186" width="400" height="66" {...tone(5)} />
      <path d="M80 186v66M160 186v66M240 186v66M320 186v66" {...line} />
      <path d="M62 200v10M98 200v10M222 200v10M258 200v10" {...lightLine} />
      <rect x="20" y="58" width="96" height="8" {...tone(8)} />
      <path d="M30 58V40h16v18zM54 58V34h12v24zM74 58V44h22v14z" {...tone(5)} />
      <path d="M330 176v-24q0-6 6-6h30q6 0 6 6v24z" {...tone(7)} />
      <path d="M372 156h12v12h-12M351 146v-8" {...line} />
      <path d="M36 176q0-22 20-22t20 22z" {...tone(4)} />
      <circle cx="46" cy="158" r="8" {...tone(6)} />
      <circle cx="62" cy="156" r="8" {...tone(3)} />
      <path d="M350 0v70M330 90q0-22 20-22t20 22z" {...line} />
      <path d="M326 92q2-24 24-24t24 24z" {...tone(6)} />
    </>
  ),
  'living-room': (stop) => (
    <>
      <rect width="400" height="300" {...tone(3)} />
      <rect y="228" width="400" height="72" {...tone(7)} />
      <View stop={stop} />
      <ellipse cx="190" cy="266" rx="140" ry="20" {...tone(4)} />
      <path d="M44 0h20v124H44z" {...tone(8)} />
      <rect x="22" y="124" width="64" height="106" rx="6" {...tone(8)} />
      <rect x="32" y="146" width="44" height="42" rx="3" {...tone(1)} />
      <path d="M54 184q-18-12-4-26 0 8 6 6-2-8 4-12 0 8 6 14 6 12-12 18z" {...tone(5)} />
      <path d="M30 230v10M78 230v10" {...line} />
      <rect x="150" y="186" width="170" height="44" rx="12" {...tone(5)} />
      <rect x="136" y="206" width="26" height="46" rx="10" {...tone(6)} />
      <rect x="308" y="206" width="26" height="46" rx="10" {...tone(6)} />
      <rect x="160" y="222" width="150" height="30" rx="4" {...tone(6)} />
      <rect x="176" y="196" width="34" height="30" rx="5" {...tone(1)} />
      <path d="M150 252v10M320 252v10" {...line} />
      <path d="M362 262V150M346 262h32" {...line} />
      <path d="M340 152h44l-10-32h-24z" {...tone(1)} />
    </>
  ),
};

export type Room = 'outside' | 'bedroom' | 'kitchen' | 'living-room';

/** The pictures of a stay, in the order people see them. */
export const ROOMS: { room: Room; name: string }[] = [
  { room: 'outside', name: 'Outside' },
  { room: 'living-room', name: 'Living room' },
  { room: 'bedroom', name: 'Bedroom' },
  { room: 'kitchen', name: 'Kitchen' },
];

export interface StayPictureProps {
  stay: { id: string; stop: string };
  room?: Room;
  /** What the picture shows. Leave it out where the words next to it say it already. */
  label?: string;
}

/** A drawing of a stay. It fills the box around it, and is cut like a photo. */
export function StayPicture({ stay, room = 'outside', label }: StayPictureProps) {
  return (
    <svg
      className="travel-picture"
      viewBox="0 0 400 300"
      preserveAspectRatio="xMidYMid slice"
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      {room === 'outside' ? outside[stay.id] : rooms[room](stay.stop)}
    </svg>
  );
}
