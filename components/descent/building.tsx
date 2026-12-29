import type { RefObject } from "react";
import { FLOOR_CONFIG, FLOOR_HEIGHT, WORLD_HEIGHT, WORLD_WIDTH, type OfficeFloor } from "./config";

const STREET_TOP = FLOOR_CONFIG[FLOOR_CONFIG.length - 1].y + 120;
const BUILDING_BOTTOM = STREET_TOP + 140;

type BuildingProps = {
  svgRef: RefObject<SVGSVGElement | null>;
  cameraRef: RefObject<SVGGElement | null>;
  parallaxRef: RefObject<SVGGElement | null>;
};

const roomColors: Record<OfficeFloor["kind"], string> = {
  studio: "#dce6df",
  manager: "#d4dfd8",
  meeting: "#dce3da",
  "open-office": "#d8e2d9",
  "break-room": "#e5e3d6",
  "server-room": "#cbd8d4",
  collaboration: "#d8e2dc",
  lobby: "#d7e2db",
};

function Workstation({ x, y, monitor = true }: { x: number; y: number; monitor?: boolean }) {
  return (
    <g className="office-workstation">
      <path d={`M${x} ${y}h142v11H${x}z`} fill="#776f61" />
      <path d={`M${x + 12} ${y + 11}v43m118-43v43`} stroke="#756f64" strokeWidth="7" />
      {monitor && (
        <g>
          <rect x={x + 39} y={y - 43} width="60" height="42" rx="3" fill="#334b51" />
          <rect className="office-monitor-screen" x={x + 43} y={y - 39} width="52" height="34" rx="1" fill="#78afb0" />
          <path d={`M${x + 68} ${y - 1}v8m-14 0h28`} stroke="#576665" strokeWidth="4" />
        </g>
      )}
    </g>
  );
}

function OfficeFurniture({ floor }: { floor: OfficeFloor }) {
  const y = floor.y;
  switch (floor.kind) {
    case "studio":
      return (
        <g transform="translate(155 0)">
          <path d={`M250 ${y - 59}h475v14H250zM270 ${y - 45}v54m435-54v54`} fill="#766f64" stroke="#766f64" strokeWidth="7" />
          <rect x="270" y={y - 112} width="90" height="51" rx="4" fill="#33474a" />
          <rect className="office-monitor-screen" x="276" y={y - 106} width="78" height="39" rx="2" fill="#72a8aa" />
          <path d={`M315 ${y - 61}v9m-17 0h34`} stroke="#68716b" strokeWidth="5" />
          <rect x="650" y={y - 100} width="67" height="39" rx="3" fill="#354a4e" />
          <rect className="office-monitor-screen" x="655" y={y - 95} width="57" height="29" rx="2" fill="#8bb4ac" />
          <path d={`M683 ${y - 61}v9m-13 0h26`} stroke="#68716b" strokeWidth="5" />
          <path d={`M520 ${y - 58}h76v6h-76z`} fill="#c6c8bc" />
          <path d={`M613 ${y - 73}h58v14h-58zM622 ${y - 59}v43m40-43v43`} fill="#8c9487" />
          <path d={`M216 ${y - 35}h23v25h-23z`} fill="#87987f" />
          <path d={`M227 ${y - 35}q-30-31-39-5 17 10 39 5m1-3q18-37 34-18-11 20-34 18`} fill="#77927d" />
        </g>
      );
    case "manager":
      return (
        <g>
          <path d={`M543 ${y - 185}v173m177-173v173M543 ${y - 185}h177`} fill="none" stroke="#8ba09a" strokeWidth="5" />
          <path d={`M565 ${y - 72}h218v13H565zM579 ${y - 59}v47m190-47v47`} stroke="#776f61" strokeWidth="7" />
          <rect x="615" y={y - 118} width="75" height="43" rx="3" fill="#33474a" />
          <rect className="office-monitor-screen" x="620" y={y - 113} width="65" height="33" fill="#86adaa" />
          <path d={`M205 ${y - 52}h222v15H205zM222 ${y - 37}v25m188-25v25`} stroke="#918675" strokeWidth="7" />
          <path d={`M470 ${y - 40}q0-42 33-42t33 42v26h-66z`} fill="#73887e" />
          <path d={`M479 ${y - 12}v-26m48 26v-26`} stroke="#5d7169" strokeWidth="5" />
          <rect x="760" y={y - 157} width="73" height="51" fill="#b9cbbf" />
          <path d={`M797 ${y - 157}v51m-37-25h73`} stroke="#8aa096" strokeWidth="4" />
        </g>
      );
    case "meeting":
      return (
        <g>
          <path d={`M230 ${y - 99}h540v22H230zM264 ${y - 77}v48m472-48v48`} fill="#7d8175" />
          {[290, 375, 460, 545, 630, 715].map((x) => (
            <g key={x}>
              <path d={`M${x} ${y - 125}h47v16h-47zM${x + 9} ${y - 109}v10`} fill="#657770" />
              <path d={`M${x + 6} ${y - 29}v18m35-18v18`} stroke="#68756f" strokeWidth="5" />
            </g>
          ))}
          <rect x="430" y={y - 176} width="135" height="39" rx="3" fill="#40575a" />
          <rect className="office-monitor-screen" x="437" y={y - 170} width="121" height="27" fill="#90b6b2" />
          <g className="office-fan" transform={`translate(500 ${y - 190})`}>
            <circle r="5" fill="#61756d" />
            <path d="M0-5q-5-33 2-36 11 2 4 35M5 0q33-5 36 2-2 11-35 4M0 5q5 33-2 36-11-2-4-35M-5 0q-33 5-36-2 2-11 35-4" fill="#778a81" opacity=".8" />
          </g>
        </g>
      );
    case "open-office":
      return (
        <g>
          <Workstation x={215} y={y - 48} />
          <Workstation x={430} y={y - 48} />
          <Workstation x={645} y={y - 48} />
          <path d={`M330 ${y - 146}h340v13H330zM346 ${y - 133}v43m308-43v43`} stroke="#82796b" strokeWidth="7" />
          <rect x="463" y={y - 187} width="76" height="41" rx="3" fill="#354b4e" />
          <rect className="office-monitor-screen" x="469" y={y - 181} width="64" height="29" fill="#85b3ac" />
          <path d={`M500 ${y - 146}v9m-13 0h26`} stroke="#68716b" strokeWidth="5" />
        </g>
      );
    case "break-room":
      return (
        <g>
          <path d={`M213 ${y - 76}q0-25 23-25h142q24 0 24 25v40H213z`} fill="#8d9e8d" />
          <path d={`M225 ${y - 93}v-24m160 24v-24`} stroke="#6b7b70" strokeWidth="7" />
          <path d={`M475 ${y - 66}h190v13H475zM492 ${y - 53}v43m156-43v43`} stroke="#7f796a" strokeWidth="7" />
          <rect x="510" y={y - 107} width="56" height="41" rx="3" fill="#e1e4dc" />
          <path d={`M519 ${y - 97}h38v20h-38z`} fill="#8ea19a" />
          <rect x="700" y={y - 155} width="93" height="83" rx="4" fill="#bac9c0" />
          <path d={`M714 ${y - 155}v83m66-83v83m-66-43h66`} stroke="#94a69e" strokeWidth="5" />
          <path d={`M286 ${y - 121}h35v-34h-35z`} fill="#80917e" />
          <path d={`M303 ${y - 155}q-25-37-43-15 13 19 43 15m0-4q18-40 37-21-9 24-37 21`} fill="#78917c" />
        </g>
      );
    case "server-room":
      return (
        <g>
          {[215, 365, 515, 665].map((x) => (
            <g key={x}>
              <rect x={x} y={y - 181} width="112" height="168" rx="5" fill="#45585c" />
              <rect x={x + 9} y={y - 170} width="94" height="45" fill="#293d41" />
              <rect x={x + 9} y={y - 116} width="94" height="45" fill="#293d41" />
              <rect x={x + 9} y={y - 62} width="94" height="40" fill="#293d41" />
              {[0, 1, 2, 3].map((light) => (
                <circle
                  className="server-light"
                  cx={x + 20 + light * 18}
                  cy={y - 153}
                  r="3"
                  key={light}
                />
              ))}
              {[0, 1, 2].map((light) => (
                <circle className="server-light" cx={x + 25 + light * 27} cy={y - 98} r="3" key={light} />
              ))}
            </g>
          ))}
        </g>
      );
    case "collaboration":
      return (
        <g>
          <path d={`M212 ${y - 80}q0-22 22-22h154q22 0 22 22v31H212z`} fill="#87988b" />
          <path d={`M226 ${y - 49}v36m150-36v36`} stroke="#687b70" strokeWidth="7" />
          <Workstation x={505} y={y - 49} />
          <Workstation x={690} y={y - 49} />
          <rect x="423" y={y - 180} width="145" height="64" rx="3" fill="#d2dfd8" />
          <path d={`M438 ${y - 165}h113m-113 17h78`} stroke="#91aaa0" strokeWidth="6" />
          <path d={`M805 ${y - 31}h28v-92h-28z`} fill="#8b9b84" />
          <path d={`M819 ${y - 123}q-34-40-47-14 20 19 47 14m0-6q24-40 42-16-13 23-42 16`} fill="#7d967e" />
        </g>
      );
    case "lobby":
      return (
        <g>
          <rect x="362" y={y - 180} width="276" height="151" fill="#a9c2c0" opacity=".72" />
          <rect x="377" y={y - 166} width="120" height="137" fill="#d9e6df" opacity=".77" />
          <rect x="503" y={y - 166} width="120" height="137" fill="#c6d9d3" opacity=".77" />
          <path d={`M500 ${y - 166}v137m-123-76h246`} stroke="#718a85" strokeWidth="6" />
          <path d={`M245 ${y - 67}h200v17H245zM263 ${y - 50}v39m164-39v39`} stroke="#697c75" strokeWidth="7" />
          <path d={`M290 ${y - 67}h112v-14H290z`} fill="#8b9b90" />
          <path d={`M706 ${y - 33}h21v-113h-21z`} fill="#768e7a" />
          <path d={`M716 ${y - 145}q-36-42-49-16 21 21 49 16m0-4q27-42 44-16-15 25-44 16`} fill="#80977e" />
          <path d={`M738 ${y - 34}h25v-92h-25z`} fill="#768e7a" />
          <path d={`M750 ${y - 126}q-30-38-44-13 16 19 44 13m0-5q23-37 39-14-13 22-39 14`} fill="#81997d" />
        </g>
      );
  }
}

function Floor({ floor }: { floor: OfficeFloor }) {
  const top = floor.y - FLOOR_HEIGHT;
  return (
    <g className={`office-floor office-floor-${floor.kind}`} data-floor={floor.number}>
      <rect x="122" y={top + 9} width="756" height={FLOOR_HEIGHT - 20} fill={roomColors[floor.kind]} />
      <rect x="136" y={top + 21} width="150" height="146" className="office-window" />
      <rect x="714" y={top + 21} width="150" height="146" className="office-window office-window-lit" />
      <path d={`M147 ${top + 31}h19l82 119h-18zM728 ${top + 31}h18l83 119h-18z`} className="office-window-reflection" />
      <path d={`M286 ${top + 21}v146M714 ${top + 21}v146`} stroke="#7e9992" strokeWidth="4" opacity=".65" />
      <g className="office-furniture" data-floor-baseline={floor.y}>
        <OfficeFurniture floor={floor} />
      </g>
      <text x="146" y={top + 190} className="office-floor-label">{floor.label}</text>
      <path d={`M110 ${floor.y - 20}h780v25H110z`} fill="url(#office-slab)" />
      <path d={`M110 ${floor.y + 5}h780v8H110z`} fill="#eef0e9" opacity=".7" />
      <g className="office-crack" data-floor-crack={floor.number} transform={`translate(500 ${floor.y - 18})`}>
        <path d="m0 0-12 8 8 3-17 9m21-20 12 9-8 3 16 8m-20-20 1 11-9 9" />
      </g>
      <g className="office-impact-dust" data-floor-impact={floor.number} transform={`translate(500 ${floor.y - 20})`}>
        <path d="M-78 3q18-18 37-5 19-25 42-4 23-16 43 4 21-4 34 8" />
        <circle cx="-56" cy="-13" r="4" />
        <circle cx="50" cy="-17" r="3" />
      </g>
    </g>
  );
}

function Skyline() {
  return (
    <g className="office-skyline">
      {[0, 1, 2, 3].map((layer) => {
        const y = 250 + layer * Math.max(230, (WORLD_HEIGHT - 650) / 3);
        return (
          <g key={layer} transform={`translate(0 ${y})`} opacity={0.28 + layer * 0.06}>
            <path d="M0 210h60v-106h43v55h45V48h52v162h38V87h52v123h42V20h57v190h48v-92h54v92h46v-64h59v64h42V66h51v144h52V31h48v179h73v40H0z" fill="#829995" />
            <path d="M42 129h8m58 3h8m90-61h8m42 78h8m93-99h8m68 68h8m85 32h8m47-73h8m46 86h8m42-98h8" stroke="#d7e3dd" strokeWidth="5" opacity=".7" />
          </g>
        );
      })}
    </g>
  );
}

export function Building({ svgRef, cameraRef, parallaxRef }: BuildingProps) {
  return (
    <svg
      ref={svgRef}
      className="building-world-svg"
      viewBox={`0 0 ${WORLD_WIDTH} ${WORLD_HEIGHT}`}
      preserveAspectRatio="none"
      style={{ height: `${WORLD_HEIGHT / FLOOR_HEIGHT * 100}svh` }}
      role="img"
      aria-label={`Cutaway view of an office building with ${FLOOR_CONFIG.length} floors`}
    >
      <defs>
        <linearGradient id="office-sky" x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#dce8e7" />
          <stop offset=".55" stopColor="#bdcfcb" />
          <stop offset="1" stopColor="#a4b8b2" />
        </linearGradient>
        <linearGradient id="office-glass" x1="0" y1="0" x2="1" y2=".2">
          <stop stopColor="#85aeb2" stopOpacity=".22" />
          <stop offset=".22" stopColor="#f4fbf1" stopOpacity=".34" />
          <stop offset=".56" stopColor="#8caeb2" stopOpacity=".17" />
          <stop offset=".82" stopColor="#f5f5e9" stopOpacity=".31" />
          <stop offset="1" stopColor="#78999f" stopOpacity=".34" />
        </linearGradient>
        <linearGradient id="office-slab" x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#edf0e9" />
          <stop offset=".24" stopColor="#a7b3ad" />
          <stop offset=".62" stopColor="#70817c" />
          <stop offset="1" stopColor="#465b5c" />
        </linearGradient>
      </defs>
      <g ref={parallaxRef} className="office-parallax">
        <rect width={WORLD_WIDTH} height={WORLD_HEIGHT} fill="url(#office-sky)" />
        <Skyline />
      </g>
      <g ref={cameraRef} className="office-camera">
        <path d={`M95 211h810v${BUILDING_BOTTOM - 211}H95z`} fill="#728883" opacity=".4" />
        <path d={`M112 218h776v${BUILDING_BOTTOM - 218}H112z`} fill="#c8d6cf" />
        {FLOOR_CONFIG.map((floor) => <Floor floor={floor} key={floor.number} />)}

        <g className="office-rooftop">
          <path d="M90 208h820v34H90z" fill="url(#office-slab)" />
          <path d="M108 172h21v36h-21m763-36h-21v36h21" fill="#9baaa3" />
          <rect x="680" y="146" width="115" height="54" rx="4" fill="#687c7a" />
          <path d="M692 156h91v34h-91z" fill="#9caea7" />
          <path d="M706 164h62m-62 10h62m-62 10h62" stroke="#718985" strokeWidth="4" />
          <path d="M355 208v-72m0 14-17-20m17 6 19-25m-19 42 20-18" fill="none" stroke="#526d70" strokeWidth="6" strokeLinecap="round" />
          <path d="M337 208h36" stroke="#71857d" strokeWidth="7" />
        </g>

        <g className="office-facade">
          <path d={`M112 240h776v${STREET_TOP - 240}H112z`} fill="url(#office-glass)" />
          <path d={`M112 240h776v${STREET_TOP - 240}H112z`} fill="none" stroke="#536d70" strokeWidth="18" opacity=".6" />
          {[145, 280, 415, 550, 685, 820, 875].map((x) => (
            <path key={x} d={`M${x} 240v${STREET_TOP - 240}`} stroke="#667f80" strokeWidth={x === 145 || x === 875 ? 14 : 8} opacity=".53" />
          ))}
          {FLOOR_CONFIG.map(({ y }) => (
            <path key={y} d={`M110 ${y - 20}h780`} stroke="#40585d" strokeWidth="4" opacity=".5" />
          ))}
          <path d={`M125 242h21v${STREET_TOP - 242}h-21zM854 242h22v${STREET_TOP - 242}h-22z`} fill="#e9eee5" opacity=".3" />
          <path d={`M179 243h23l${Math.round((STREET_TOP - 243) * 0.36)} ${STREET_TOP - 243}h-24zM735 244h14l${Math.round((STREET_TOP - 244) * 0.36)} ${STREET_TOP - 244}h-14z`} fill="#fff" opacity=".09" />
        </g>

        <g className="office-street">
          <path d={`M48 ${STREET_TOP}h904v140H48z`} fill="#7b918c" />
          <path d={`M48 ${STREET_TOP}h904v140H48z`} fill="url(#office-street-grain)" opacity=".55" />
          <path d={`M0 ${STREET_TOP - 3}h1000v10H0z`} fill="#e5e8dd" />
          <path d={`M61 ${STREET_TOP + 52}h138m82 0h138m82 0h138m82 0h138m82 0h75`} stroke="#e4e6dc" strokeWidth="7" opacity=".52" />
          <path d={`M80 ${STREET_TOP - 32}h840v28H80z`} fill="#9baea5" />
        </g>
      </g>
      <defs>
        <pattern id="office-street-grain" width="100" height="34" patternUnits="userSpaceOnUse">
          <path d="M0 33h100M25 0v34M75 0v34" stroke="#e5e9df" strokeOpacity=".13" />
        </pattern>
      </defs>
    </svg>
  );
}
