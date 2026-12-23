
const label = { fontFamily: "var(--font-ui)", fontSize: 14 } as const;

const ink = "var(--color-ink)";
const wire = "#a8664b";

function ElectricalDiagram() {
  const points = [215, 285, 355];
  return (
    <svg viewBox="0 0 400 320" className="h-auto w-full" role="img" aria-label="Circuit diagram: supply runs from the meter through the main switch to three breakers feeding a light, a fan and a socket, with an earth connection.">
      <g fill="none" stroke={ink} strokeWidth="2">
        <circle cx="38" cy="82" r="26" />
        <path d="M24 88a16 16 0 0 1 28 0M38 88l8-13" />
        <path d="M64 82h32M144 82h40" stroke={wire} strokeWidth="4" />
        <rect x="96" y="54" width="48" height="56" rx="3" />
        <path d="M108 82h8l14-13M130 82h4" />
        <rect x="184" y="44" width="202" height="76" rx="4" />
        {points.map((x) => (
          <g key={x}>
            <rect x={x - 17} y="56" width="34" height="52" rx="6" />
            <rect x={x - 6} y="65" width="12" height="16" rx="3" fill={ink} stroke="none" />
            <path d={`M${x} 120v104`} stroke={wire} strokeWidth="4" pathLength={1} data-draw="bottom 75%" />
          </g>
        ))}
        <circle cx="215" cy="246" r="21" />
        <path d="M200 231l30 30M230 231l-30 30" />
        <circle cx="285" cy="246" r="5" />
        <path d="M285 241c-14-22 8-24 0 0M290 248c25-1 16 20 0 0M281 250c-9 24-24 8 0 0" />
        <rect x="334" y="225" width="42" height="42" rx="4" />
        <circle cx="355" cy="238" r="3.5" /><circle cx="346" cy="254" r="3" /><circle cx="364" cy="254" r="3" />
        <path d="M120 110v128M100 238h40M107 246h26M114 254h12" stroke="var(--color-slate)" strokeWidth="3" />
      </g>
      <g fill={ink} textAnchor="middle" style={label}>
        <text x="38" y="134">Meter</text>
        <text x="120" y="42">Main</text>
        <text x="285" y="32">MCB board</text>
        <text x="120" y="278">Earth</text>
        <text x="215" y="292">Light</text>
        <text x="285" y="292">Fan</text>
        <text x="355" y="292">Socket</text>
      </g>
    </svg>
  );
}

function WaterDiagram() {
  const stages = [
    { x: 62, name: "Sediment" },
    { x: 148, name: "Carbon" },
    { x: 234, name: "Membrane" },
  ];
  return (
    <svg viewBox="0 0 400 320" className="h-auto w-full" role="img" aria-label="Purifier diagram: water passes a sediment filter, a carbon filter and an RO membrane, then collects in the tank. Reject water leaves the membrane for the drain.">
      <g fill="none" stroke="var(--color-slate)" strokeWidth="5" strokeLinejoin="round">
        <path d="M0 68h62v16M62 196v18h43V68h43v16M148 196v18h43V68h43v16" />
        <path d="M258 91h22V80h54v22" />
        <path d="M234 196v76h-60" strokeDasharray="8 6" strokeWidth="3" />
        <path d="M334 206v22" />
      </g>
      <g fill="none" stroke={ink} strokeWidth="2">
        {stages.map(({ x, name }, i) => {
          return (
            <g key={name}>
              <rect x={x - 24} y="84" width="48" height="14" rx="2" fill={ink} />
              <path
                d={`M${x - 20} 98h40v88a10 10 0 0 1-10 10h-20a10 10 0 0 1-10-10z`}
                              />
              {i === 2 ? (
                <path d={`M${x - 11} 108v78M${x} 108v78M${x + 11} 108v78`} />
              ) : (
                <path d={`M${x - 11} 116h22M${x - 11} 130h22M${x - 11} 144h22M${x - 11} 158h22M${x - 11} 172h22`} />
              )}
            </g>
          );
        })}
        <rect x="294" y="102" width="80" height="104" rx="6" />
        <path d="M294 134q20-9 40 0t40 0v66a6 6 0 0 1-6 6h-68a6 6 0 0 1-6-6z" fill="var(--color-slate)" fillOpacity=".55" />
        <path d="M318 246h32l-4 34h-24z" />
        <path d="M320.5 260h27l-2 20h-23z" fill="var(--color-slate)" fillOpacity=".55" stroke="none" />
      </g>
      <g fill={ink} textAnchor="middle" style={label}>
        <text x="24" y="54">Inlet</text>
        <text x="62" y="240">Sediment</text>
        <text x="146" y="240">Carbon</text>
        <text x="234" y="54">Membrane</text>
        <text x="142" y="277">Drain</text>
        <text x="334" y="68">Tank</text>
        <text x="334" y="304">Glass</text>
      </g>
    </svg>
  );
}

export function InstallationDiagram({ kind }: { kind: "electrical" | "water" }) {
  return kind === "electrical" ? <ElectricalDiagram /> : <WaterDiagram />;
}
