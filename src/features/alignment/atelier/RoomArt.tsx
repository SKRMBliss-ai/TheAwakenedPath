import type { Sky } from '../time';

/**
 * The atelier, drawn once. Every colour is a CSS variable, so the same drawing
 * serves as the blue-pencil sketch (all variables set to paper) and as the
 * painted room. `sh` marks light and shadow, which a sketch doesn't have.
 */
const v = (name: string) => `var(--r-${name})`;

const Leaf = ({ x, y, r, s = 1, c = 'leaf' }: { x: number; y: number; r: number; s?: number; c?: string }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <path d="M0 0C-34-22-40-74 0-112 40-74 34-22 0 0Z" fill={v(c)} />
    <path d="M0-4V-92M0-34l-17-15M0-34l17-15M0-60l-15-13M0-60l15-13" stroke={v('leaf-lt')} strokeWidth="3" fill="none" />
  </g>
);

const Bulb = ({ x, y }: { x: number; y: number }) => <g><circle className="sh ag-glow" cx={x} cy={y + 12} r="30" fill={v('glow')} /><circle cx={x} cy={y + 12} r="9" fill={v('bulb')} /></g>;

function Shell({ sky, id }: { sky: Sky; id: string }) {
  return (
    <g>
      <rect x="-10" y="-10" width="1620" height="660" fill={v('wall')} />
      {/* One painted arch behind each corner */}
      <path d="M36 640V262a158 158 0 0 1 316 0V640Z" fill={v('leaf-wall')} />
      <path d="M392 640V262a146 146 0 0 1 292 0V640Z" fill={v('sun-wall')} />
      <path d="M916 640V262a158 158 0 0 1 316 0V640Z" fill={v('coral-wall')} />
      <path d="M1262 640V262a152 152 0 0 1 304 0V640Z" fill={v('teal-wall')} />
      <g className="sh" opacity=".35" fill="none" stroke={v('wall')} strokeWidth="5" strokeLinecap="round">
        <path d="M70 300q30-120 130-140M86 330q20-90 70-120M430 290q22-100 100-124M950 300q26-116 120-142M1296 300q22-112 110-138" />
      </g>
      {/* The window looks out on the real time of day */}
      <path d="M702 640V250a98 98 0 0 1 196 0V640Z" fill={v('frame')} />
      <clipPath id={id}><path d="M716 626V250a84 84 0 0 1 168 0V626Z" /></clipPath>
      <g clipPath={`url(#${id})`}>
        <rect x="712" y="150" width="180" height="490" fill={v(`${sky}-hi`)} />
        <rect className="sh" x="712" y="330" width="180" height="180" fill={v(`${sky}-lo`)} opacity=".55" />
        <rect className="sh" x="712" y="410" width="180" height="120" fill={v(`${sky}-lo`)} />
        <circle cx={sky === 'day' ? 842 : 822} cy={sky === 'day' ? 250 : sky === 'night' ? 244 : 432} r="30" fill={v('disc')} />
        {sky === 'night' && <g className="sh" fill={v('disc')}><circle cx="752" cy="222" r="3" /><circle cx="776" cy="292" r="2.5" /><circle cx="858" cy="336" r="3" /><circle cx="744" cy="360" r="2.5" /></g>}
        {sky !== 'night' && <path d="M730 322q8-20 26-12 14-20 30 0 20-4 18 14Z" fill={v('cloud')} />}
        <path d="M690 520q60-66 120-26t110-20V660H690Z" fill={v('hill-far')} />
        <path d="M690 566q70-46 130-8t90-10V660H690Z" fill={v('hill')} />
        <path d="M742 556v-26M732 536q10-34 20 0ZM846 552v-20M838 538q8-28 16 0Z" stroke={v('leaf-dk')} strokeWidth="4" fill={v('leaf-dk')} />
      </g>
      <path d="M800 166V626M716 300H884M716 460H884" stroke={v('frame')} strokeWidth="8" fill="none" />
      <rect x="686" y="626" width="228" height="20" rx="4" fill={v('frame')} />
      {/* Floor */}
      <rect x="-10" y="640" width="1620" height="270" fill={v('floor')} />
      <g stroke={v('floor-dk')} strokeWidth="4" fill="none"><path d="M-10 690H1610M-10 762H1610M-10 850H1610M150 640l-28 50M420 640l-18 50M690 640l-8 50M960 640l8 50M1230 640l18 50M1480 640l28 50M260 690l-34 72M560 690l-18 72M850 690l4 72M1120 690l22 72M1380 690l34 72M60 762l-46 88M400 762l-30 88M710 762l-8 88M1010 762l14 88M1290 762l34 88M1550 762l46 88" /></g>
      <path className="sh" d="M722 646h156l96 254H626Z" fill={v('beam')} opacity=".4" />
      <rect x="-10" y="630" width="712" height="14" fill={v('trim')} /><rect x="898" y="630" width="712" height="14" fill={v('trim')} />
    </g>
  );
}

function Body() {
  return (
    <g>
      {/* Sunburst mirror */}
      <g transform="translate(214 262)">
        {Array.from({ length: 16 }, (_, i) => <path key={i} transform={`rotate(${i * 22.5})`} d={i % 2 ? 'M-6-60 0-84 6-60Z' : 'M-8-60 0-102 8-60Z'} fill={v('sun')} />)}
        <circle r="62" fill={v('sun')} /><circle r="49" fill={v('mirror')} />
        <path className="sh" d="M-26 18 14-30M-10 28 28-16" stroke={v('white')} strokeWidth="8" strokeLinecap="round" opacity=".8" />
      </g>
      {/* Fig tree */}
      <path d="M98 640C104 560 88 500 98 392M96 520q22-20 34-52M94 470q-18-16-24-42" stroke={v('bark')} strokeWidth="9" fill="none" strokeLinecap="round" />
      <g className="ag-sway">
        <Leaf x={98} y={404} r={-4} s={1.05} c="leaf-dk" /><Leaf x={96} y={424} r={-54} s={.95} /><Leaf x={98} y={422} r={50} s={.98} c="leaf-md" />
        <Leaf x={74} y={440} r={-88} s={.72} c="leaf-md" /><Leaf x={128} y={474} r={36} s={.86} /><Leaf x={128} y={478} r={86} s={.72} c="leaf-dk" /><Leaf x={94} y={500} r={-62} s={.8} c="leaf-dk" />
      </g>
      <path d="M52 630h92l-13 96H65Z" fill={v('coral')} /><rect x="45" y="616" width="106" height="24" rx="7" fill={v('coral-lt')} />
      <path className="sh" d="M116 642h26l-11 84h-20Z" fill={v('plum')} opacity=".22" /><path d="M58 672q14-14 26 0t26 0 26 0" stroke={v('white')} strokeWidth="5" fill="none" />
      {/* Exercise ball */}
      <ellipse className="sh" cx="286" cy="716" rx="80" ry="13" fill={v('plum')} opacity=".28" />
      <circle cx="284" cy="640" r="76" fill={v('teal')} /><path className="sh" d="M284 716a76 76 0 0 0 70-106q-14 74-112 94 18 12 42 12Z" fill={v('teal-dk')} opacity=".55" />
      <path d="M212 616q72 32 144 0M210 654q74 32 148 0" stroke={v('teal-lt')} strokeWidth="5" fill="none" /><ellipse className="sh" cx="256" cy="598" rx="18" ry="11" transform="rotate(-34 256 598)" fill={v('white')} opacity=".65" />
      {/* Mat */}
      <path d="M96 800 356 766l46 62L112 868Z" fill={v('pink')} /><path d="M128 812 352 782M134 846 380 812" stroke={v('coral')} strokeWidth="6" fill="none" />
      <path d="M84 794q-20 6-14 42t26 34q16-2 18-36t-30-40Z" fill={v('coral')} /><path d="M90 808q-10 4-6 26t14 20q8-2 6-20" stroke={v('pink')} strokeWidth="5" fill="none" />
      {/* Kettlebell */}
      <path d="M176 728q-6-46 24-46t24 46" stroke={v('plum')} strokeWidth="13" fill="none" /><circle cx="200" cy="752" r="37" fill={v('plum')} /><circle cx="200" cy="752" r="15" fill={v('sun')} /><path className="sh" d="M172 738q8-16 22-18" stroke={v('white')} strokeWidth="5" fill="none" strokeLinecap="round" opacity=".6" />
    </g>
  );
}

function Home() {
  return (
    <g>
      {/* Picture */}
      <g transform="rotate(-3 470 270)"><rect x="428" y="212" width="92" height="112" rx="4" fill={v('white')} /><rect x="439" y="223" width="70" height="90" fill={v('pink')} /><circle cx="482" cy="256" r="15" fill={v('sun')} /><path d="M439 292q22-30 38-10t32-8v39h-70Z" fill={v('teal')} /></g>
      {/* Rug */}
      <ellipse cx="546" cy="776" rx="186" ry="66" fill={v('plum')} /><ellipse cx="546" cy="776" rx="158" ry="52" fill={v('coral')} /><ellipse cx="546" cy="776" rx="126" ry="38" fill={v('cream')} /><ellipse cx="546" cy="776" rx="96" ry="26" fill={v('teal')} />
      {/* Arc lamp */}
      <path d="M664 704V356q0-116-92-116-66 0-72 58" stroke={v('brass')} strokeWidth="8" fill="none" strokeLinecap="round" /><ellipse cx="664" cy="708" rx="36" ry="9" fill={v('brass')} />
      <path className="sh ag-glow" d="M452 348h96l60 270H392Z" fill={v('glow')} opacity=".5" />
      <path d="M446 352q4-58 54-58t54 58Z" fill={v('coral')} /><path className="sh" d="M524 302q26 14 30 50h-26q2-32-4-50Z" fill={v('plum')} opacity=".25" /><ellipse cx="500" cy="352" rx="54" ry="8" fill={v('bulb')} />
      {/* Armchair */}
      <ellipse className="sh" cx="530" cy="738" rx="140" ry="16" fill={v('plum')} opacity=".3" />
      <path d="M432 700l-12 40M628 700l12 40" stroke={v('bark')} strokeWidth="13" strokeLinecap="round" />
      <path d="M428 620q-14-186 102-186t102 186Z" fill={v('sun')} /><path className="sh" d="M584 450q58 40 48 170h-38q14-112-10-170Z" fill={v('sun-dk')} opacity=".7" />
      <path d="M476 482q8 60 0 100M530 474v112M584 482q-8 60 0 100" stroke={v('sun-dk')} strokeWidth="5" fill="none" />
      <rect x="440" y="594" width="180" height="70" rx="24" fill={v('sun-lt')} />
      <path d="M392 604q0-34 32-34t34 36v104h-46q-20 0-20-22ZM668 604q0-34-32-34t-34 36v104h46q20 0 20-22Z" fill={v('sun')} /><rect x="440" y="656" width="180" height="56" rx="10" fill={v('sun-dk')} />
      {/* Throw and cushion */}
      <path d="M598 566q40-14 74 12l6 118-22-8-16 12-18-10-20 8Z" fill={v('teal')} /><path d="M602 598l72 6M604 628l72 6M606 658l72 6" stroke={v('cream')} strokeWidth="7" fill="none" />
      <rect x="462" y="528" width="78" height="76" rx="14" transform="rotate(-12 500 566)" fill={v('plum-lt')} /><path d="M474 560l54-12M480 584l54-12" stroke={v('pink')} strokeWidth="6" fill="none" />
      {/* Books and a cup */}
      <rect x="378" y="730" width="92" height="18" rx="3" fill={v('teal')} /><rect x="386" y="712" width="80" height="18" rx="3" fill={v('cream')} /><rect x="380" y="694" width="76" height="18" rx="3" fill={v('coral')} />
      <path d="M400 694v-26h34v26q0 0-17 0ZM434 674q14 0 0 14" fill={v('white')} stroke={v('white')} strokeWidth="4" />
      {/* Cat */}
      <g><path className="ag-tail" d="M636 794q44 6 32-32" stroke={v('plum')} strokeWidth="15" fill="none" strokeLinecap="round" />
        <path className="ag-breath" d="M520 800q-2-58 64-58t64 40q0 26-32 26h-76q-20 0-20-8Z" fill={v('plum')} />
        <path d="M506 764l4-26 18 13q10-3 20 0l18-13 4 26q4 40-32 40t-32-40Z" fill={v('plum')} />
        <path d="M521 776q6 6 12 0M543 776q6 6 12 0M534 786l4 4 4-4" stroke={v('pink')} strokeWidth="3.5" fill="none" strokeLinecap="round" /></g>
    </g>
  );
}

const Cup = ({ x }: { x: number }) => (
  <g><path className="sh ag-steam" d={`M${x - 6} 536q-10-14 0-26t0-26M${x + 8} 536q-10-14 0-26t0-26`} stroke={v('white')} strokeWidth="5" fill="none" strokeLinecap="round" />
    <path d={`M${x - 22} 548h44q0 34-22 34t-22-34Z`} fill={v('white')} /><path d={`M${x + 21} 553q16 0 4 18`} stroke={v('white')} strokeWidth="5" fill="none" /><ellipse cx={x} cy="584" rx="30" ry="5" fill={v('sun')} /></g>
);
const Chair = ({ flip }: { flip?: boolean }) => (
  <g transform={flip ? 'translate(2148 0) scale(-1 1)' : undefined}>
    <path d="M946 684l-8 92M1008 684l6 92M952 730h58" stroke={v('teal-dk')} strokeWidth="11" strokeLinecap="round" fill="none" />
    <path d="M936 480q-26 2-20 40l18 150h22l-6-150q0-40-14-40Z" fill={v('teal')} /><path d="M940 490q22-10 26 18l6 82-26 6Z" fill={v('teal-lt')} />
    <rect x="928" y="662" width="92" height="24" rx="11" fill={v('coral')} />
  </g>
);

function Together() {
  return (
    <g>
      <path d="M912 168q60 84 164 72t164-76" stroke={v('plum')} strokeWidth="4" fill="none" />
      {[[936, 196], [976, 224], [1024, 239], [1076, 240], [1126, 232], [1172, 212], [1214, 182]].map(([x, y]) => <Bulb key={x} x={x} y={y} />)}
      <g transform="rotate(4 1074 356)"><rect x="1026" y="308" width="96" height="88" rx="4" fill={v('white')} /><rect x="1036" y="318" width="76" height="58" fill={v('teal')} /><path d="M1074 362q-28-18-14-30 10-6 14 6 4-12 14-6 14 12-14 30Z" fill={v('pink')} /></g>
      <Chair /><Chair flip />
      <ellipse className="sh" cx="1074" cy="792" rx="112" ry="14" fill={v('plum')} opacity=".3" />
      <path d="M1064 610h20l6 150h-32Z" fill={v('bark')} /><path d="M1010 790q6-38 64-38t64 38Z" fill={v('bark')} />
      <path d="M974 596h200l12 72q-20 20-36 2-18 20-36 2-18 20-38 0-18 20-38 0-18 18-38-2-18 16-36-4Z" fill={v('white')} /><path d="M982 640q92 20 184 0" stroke={v('coral')} strokeWidth="7" fill="none" /><ellipse cx="1074" cy="594" rx="104" ry="17" fill={v('cream')} />
      <Cup x={1010} /><Cup x={1138} />
      {/* Wild flowers */}
      <path d="M1074 530v-60M1074 530q-10-36-36-52M1074 530q10-36 34-56M1074 530q-4-50-16-88M1074 530q6-46 20-84" stroke={v('leaf-dk')} strokeWidth="5" fill="none" />
      <Leaf x={1066} y={520} r={-58} s={.36} /><Leaf x={1082} y={520} r={60} s={.36} c="leaf-md" />
      {([[1038, 474, 'sun'], [1108, 470, 'pink'], [1056, 440, 'coral'], [1096, 442, 'sun'], [1076, 464, 'white']] as const).map(([x, y, c]) => (
        <g key={x} transform={`translate(${x} ${y})`}>{[0, 72, 144, 216, 288].map((a) => <ellipse key={a} transform={`rotate(${a})`} cy="-11" rx="7.5" ry="11" fill={v(c)} />)}<circle r="6" fill={v('plum')} /></g>
      ))}
      <path d="M1052 520h44q-6 14 6 34 8 30-28 32-36-2-28-32 12-20 6-34Z" fill={v('plum-lt')} /><path d="M1054 552q20 10 40 0" stroke={v('pink')} strokeWidth="5" fill="none" />
    </g>
  );
}

function Work() {
  return (
    <g>
      {/* Shelf */}
      <rect x="1284" y="330" width="116" height="13" rx="3" fill={v('bark')} />
      {([[1292, 58, 'coral'], [1308, 72, 'cream'], [1324, 64, 'sun'], [1340, 74, 'plum']] as const).map(([x, h, c]) => <rect key={x} x={x} y={330 - h} width="15" height={h} rx="2" fill={v(c)} />)}
      <path d="M1366 330q-6-26 0-34h20q6 8 0 34Z" fill={v('white')} /><Leaf x={1376} y={298} r={-22} s={.42} c="leaf" /><Leaf x={1376} y={298} r={26} s={.42} c="leaf-lt" />
      {/* Pinned notes */}
      <rect x="1296" y="382" width="42" height="42" transform="rotate(-6 1317 403)" fill={v('sun-lt')} /><rect x="1350" y="386" width="42" height="42" transform="rotate(5 1371 407)" fill={v('pink')} /><rect x="1310" y="436" width="42" height="42" transform="rotate(3 1331 457)" fill={v('white')} />
      {/* Bench */}
      <path d="M1282 584l-12 206M1560 584l12 206M1300 700h244" stroke={v('bark')} strokeWidth="16" strokeLinecap="round" fill="none" />
      <rect x="1256" y="560" width="324" height="30" rx="7" fill={v('wood')} /><path className="sh" d="M1270 582h296" stroke={v('bark')} strokeWidth="5" opacity=".5" />
      <rect x="1290" y="590" width="104" height="48" rx="4" fill={v('wood')} /><circle cx="1342" cy="614" r="7" fill={v('brass')} />
      {/* Canvas */}
      <path d="M1486 280l-54 280M1486 280l58 280" stroke={v('wood')} strokeWidth="11" strokeLinecap="round" fill="none" />
      <rect x="1418" y="320" width="144" height="206" rx="3" fill={v('white')} />
      <g><path d="M1430 410q40-66 78-24t44-22v-32h-122Z" fill={v('sun')} /><path d="M1430 430q44-62 80-14t42-14v64q-30 34-62 2t-60 14Z" fill={v('coral')} /><path d="M1430 500q32-42 62-8t60-18v40h-122Z" fill={v('teal')} /><circle cx="1524" cy="358" r="15" fill={v('pink')} /></g>
      <rect x="1410" y="522" width="160" height="13" rx="4" fill={v('wood')} />
      {/* Jars */}
      <path d="M1306 516l-10-58M1318 516l2-70M1328 516l14-54" stroke={v('bark')} strokeWidth="6" strokeLinecap="round" /><path d="M1290 462q0-24 6-28 8 6 6 28ZM1314 448q0-26 6-30 8 6 6 30ZM1336 466q4-24 12-26 4 8 0 28Z" fill={v('coral')} />
      <path d="M1294 512h48l-4 48h-40Z" fill={v('teal-lt')} /><path d="M1296 534h44" stroke={v('white')} strokeWidth="6" />
      <rect x="1354" y="530" width="26" height="30" rx="4" fill={v('sun')} /><rect x="1384" y="536" width="24" height="24" rx="4" fill={v('plum-lt')} />
      {/* Stool, paper rolls, a spill */}
      <path d="M1396 752l-20 96M1464 752l20 96M1430 756v84M1386 806h88" stroke={v('plum')} strokeWidth="10" strokeLinecap="round" fill="none" /><ellipse cx="1430" cy="746" rx="56" ry="15" fill={v('coral')} />
      <path d="M1502 726h66l-7 66h-52Z" fill={v('plum-lt')} /><path d="M1514 726l-12-84h20l10 84ZM1540 726l4-104h20l-6 104Z" fill={v('cream')} />
      <path className="sh" d="M1270 838q18-22 44-10t40 4q16 16-14 22t-44 2q-32 0-26-18Z" fill={v('teal')} /><circle className="sh" cx="1370" cy="858" r="7" fill={v('teal')} /><circle className="sh" cx="1258" cy="820" r="5" fill={v('coral')} />
    </g>
  );
}

export function RoomArt({ sky, id }: { sky: Sky; id: string }) {
  return <><Shell sky={sky} id={id} /><Body /><Home /><Together /><Work /></>;
}
