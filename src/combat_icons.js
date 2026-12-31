const paths={
 heal:'<path d="M32 9v46M9 32h46"/><circle cx="32" cy="32" r="25"/>',
 beam:'<path d="M6 14V50M6 32h51M19 24h37M19 40h37"/><path d="M56 18v28"/>',
 blade:'<path d="M19 49L49 7l6-2-1 7-30 41M12 43l18 12M12 55l9 5"/>',
 dodge:'<path d="M10 42h33M32 31l12 11-12 11M9 19l18 2M5 29h15"/><circle cx="42" cy="14" r="7"/>',
 lightning:'<path d="M35 3L12 36h19l-5 25 28-38H35z"/>',
 punch:'<path d="M11 30V17a4 4 0 0 1 8 0v9-13a4 4 0 0 1 8 0v13-11a4 4 0 0 1 8 0v12-6a4 4 0 0 1 8 0v17c0 10-6 15-16 15S9 47 9 38l-2-7a4 4 0 0 1 7-3l4 6"/><path d="M15 49h22l-2 9H17z"/>',
 kick:'<path d="M18 7l17 3-3 25 16 6c8 3 8 9 4 12H15c-5 0-7-4-5-9l7-18z"/><path d="M13 45h40M19 15l15 3M18 23l14 3"/>',
 shield:'<path d="M32 6l20 8v17c0 14-8 22-20 29C20 53 12 45 12 31V14z"/><path d="M23 32l7 7 13-15"/>',
 burst:'<path d="M32 3l5 18 14-11-6 17 17 5-17 5 6 17-14-11-5 18-5-18-14 11 6-17-17-5 17-5-6-17 14 11z"/>',
 claw:'<path d="M16 57Q13 30 27 6M29 58Q28 29 42 4M42 58Q42 31 56 10"/><path d="M10 51l38 9"/>',
 launch:'<path d="M9 52l16-17 9 4 19-27M40 12h13v13"/><path d="M14 35l-7 7 8 8"/>',
 spin:'<path d="M51 20A21 21 0 0 0 10 29m-2-9 2 10 11-4M13 44a21 21 0 0 0 41-10m2 9-2-10-11 5"/><path d="M23 42l18-21M32 47l11-9"/>',
 counter:'<path d="M8 23h36l-9-9M44 23l-9 9M56 42H20l9 9M20 42l9-9"/>',
 vanish:'<path d="M3 32s11-18 29-18 29 18 29 18-11 18-29 18S3 32 3 32Z"/><circle cx="32" cy="32" r="8"/><path d="M7 57L57 7"/>',
 wave:'<path d="M8 32h12M24 20q18 12 0 24M34 11q31 21 0 42M47 5q26 27 0 54"/>',
 trap:'<path d="M13 13h38v38H13zM4 4l9 9M60 4l-9 9M4 60l9-9M60 60l-9-9"/><circle cx="32" cy="32" r="10"/>',
 fire:'<path d="M34 4c5 16-4 22-5 28 9-4 15-10 16-20 13 12 17 24 10 37-10 19-41 14-46-6C5 28 17 20 21 11c-1 12 2 17 5 19C35 19 37 12 34 4Z"/><path d="M31 55c-10-8-2-15 5-22 5 12 8 14-5 22z"/>',
 projectile:'<circle cx="44" cy="27" r="13"/><path d="M3 17l25 2M5 30l22-1M13 43l18-6"/>',
 flight:'<path d="M32 4L46 29l-14-6-14 6zM18 33l-7 18 21-8 21 8-7-18M27 48l5 12 5-12"/>',
 web:'<path d="M32 5v54M5 32h54M13 13l38 38M13 51l38-38M32 14l13 5 5 13-5 13-13 5-13-5-5-13 5-13zM32 23l9 9-9 9-9-9z"/>',
 net:'<path d="M7 7h50v50H7zM7 7l50 50M57 7L7 57M7 32h50M32 7v50"/>',
 swing:'<path d="M32 5l-8 21M24 26q-8 10-4 17l11 16 14-5-9-18 12-12"/><circle cx="25" cy="24" r="5"/><path d="M2 52Q31 65 62 38"/>',
 mech:'<path d="M32 21v25M32 21L16 10 5 19M32 21l16-11 11 9M32 39L16 49 5 40M32 39l16 10 11-9"/><circle cx="32" cy="30" r="8"/>',
 combo:'<path d="M10 10h18v18H10zM36 36h18v18H36zM25 37l13-13M36 24h8v8"/>',
 combo2:'<path d="M5 10h15v15H5zM25 25h15v15H25zM45 40h15v15H45zM19 24l8 8M39 39l8 8"/>',
};
export function icon(name,variant=""){
 const mark=variant==="high"?'<path d="M48 8h10M53 3v10" stroke="#ffd28a" stroke-width="4"/>':variant==="low"?'<path d="M48 55h10" stroke="#7bd9ff" stroke-width="4"/>':"";
 return '<svg viewBox="0 0 64 64" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="4.0" stroke-linecap="round" stroke-linejoin="round">'+(paths[name]||paths.burst)+mark+'</svg>';
}
export const CONTROL_DESCS={LP:["punch","low","Light punch","I"],HP:["punch","high","Heavy punch","O"],HK:["kick","high","High kick","Q"],LK:["kick","low","Low kick","E"]};
