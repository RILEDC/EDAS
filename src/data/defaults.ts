import type { Project, Task, FMEAItem } from "../types";

export const DFM_ITEMS = [
  "PCB track width and clearance verified against fabricator limits",
  "Drill diameter and annular ring verified",
  "Copper to edge clearance verified",
  "Stackup and impedance approved",
  "Solder mask slivers verified",
  "Panelization and tooling holes approved",
  "Fiducials and component orientation verified",
  "Component spacing and nozzle access verified",
  "Stencil aperture and thermal pad reviewed",
  "Reflow profile and MSL handling approved",
  "AOI and X-ray access reviewed",
  "Test points and ICT coverage approved",
  "Programming and functional test access verified",
  "Connector mechanical access and strain relief reviewed",
  "Assembly workmanship criteria agreed"
];
export const EMC_ITEMS = [
  "Reverse battery protection verified",
  "Load dump clamp voltage and pulse energy verified",
  "Jump start and cold crank verified",
  "ISO 7637-2 applicable transient tests planned",
  "ISO 10605 connector ESD protection reviewed",
  "CISPR 25 conducted emissions filter reviewed",
  "CISPR 25 radiated emissions layout reviewed",
  "ISO 11452 immunity test plan approved",
  "AIS 004 customer applicability confirmed",
  "Switching hot loop and return path reviewed",
  "CAN termination and common mode protection reviewed",
  "USB VBUS and CC protection reviewed",
  "Chassis grounding and shield termination reviewed",
  "Decoupling placement reviewed",
  "EMC test evidence reviewed"
];
export const RELEASE_TEAMS = [
  "Hardware design", "PCB layout", "PCB fabrication / supplier",
  "Manufacturing / SMT", "Quality / SQE", "Test / validation",
  "Mechanical / enclosure", "Project lead / release authority"
];
export const RELEASE_CHECKS = [
  "Schematic-to-PCB netlist comparison", "ERC / DRC report reviewed",
  "Stackup, copper weight and impedance approved",
  "Track width, spacing and copper-to-edge verified",
  "Drill sizes, plated/non-plated holes and annular rings verified",
  "All copper layers and board outline present",
  "Solder mask and paste layers verified",
  "Silkscreen polarity, reference and revision verified",
  "Fiducials, tooling and panelization approved",
  "Footprints, orientation and pin mapping verified",
  "Thermal vias and high-current paths reviewed",
  "EMC return paths and switching loops reviewed",
  "Test points and programming access verified",
  "Mechanical fit and connector clearance verified",
  "Fabricator CAM review and drill alignment approved",
  "Gerber revision matches PCB, BOM and assembly drawing",
  "Release archive and checksum recorded"
];
const taskNames = [
  "RFQ / customer requirements", "Project planning", "Block and boundary diagrams",
  "P-diagram and preliminary DFMEA", "Schematic and calculations", "EBOM and costing",
  "PCB design and Gerber", "DFM / DFA / DFT", "Firmware development", "Prototype build",
  "Automotive EMC validation", "Environmental validation", "DFMEA action closure",
  "Pre-release documents", "Final design release"
];
const ranges = [[1,2],[1,2],[2,3],[2,5],[3,6],[3,6],[6,8],[7,9],[4,9],[9,10],[10,13],[10,14],[13,15],[14,15],[16,16]];
function dateAt(days: number) {
  const d = new Date(); d.setDate(d.getDate() + days);
  return d.toISOString().slice(0,10);
}
const initialFmea: FMEAItem[] = [
  {id:"F-001",category:"EMC",item:"Q1 input MOSFET",function:"Reverse battery / power path protection",mode:"Drain-source short or open",effect:"Loss of protection or charger output",cause:"Load dump exceeds VDS or transient SOA",prevention:"Review clamp waveform and MOSFET SOA",detectionControl:"Transient and reverse battery testing",standard:"ISO 16750-2 / ISO 7637-2; OEM profile",severity:"",occurrence:"",detection:"",AP:"Pending",action:"Verify protection topology and transient stress",owner:"",taskID:"",target:"",revisedS:"",revisedO:"",revisedD:"",revisedAP:"Pending",status:"Open",evidence:""},
  {id:"F-002",category:"DFM",item:"Q1 MOSFET thermal pad",function:"Conduct current and dissipate heat",mode:"Excessive thermal resistance",effect:"Overheating or intermittent shutdown",cause:"Inadequate pad / via design or solder voids",prevention:"Review footprint, stencil and thermal vias",detectionControl:"X-ray and thermal test",standard:"IPC-A-610 / J-STD-001; approved assembly criteria",severity:"",occurrence:"",detection:"",AP:"Pending",action:"Review land pattern with SMT team",owner:"",taskID:"",target:"",revisedS:"",revisedO:"",revisedD:"",revisedAP:"Pending",status:"Open",evidence:""},
  {id:"F-003",category:"EMC",item:"Switching MOSFET",function:"Power conversion",mode:"Excessive switching noise",effect:"Conducted or radiated emission failure",cause:"Large hot loop or ringing",prevention:"Review layout and gate drive",detectionControl:"LISN and radiated emission testing",standard:"CISPR 25 / OEM limits",severity:"",occurrence:"",detection:"",AP:"Pending",action:"Measure ringing and optimize loop",owner:"",taskID:"",target:"",revisedS:"",revisedO:"",revisedD:"",revisedAP:"Pending",status:"Open",evidence:""}
];
export function createProject(name = "24 V / 35 W USB Type-C charger"): Project {
  const now = new Date().toISOString();
  const schedule: Task[] = taskNames.map((name, i) => ({
    id: crypto.randomUUID(), name, owner: "",
    start: dateAt((ranges[i][0]-1)*7), end: dateAt(ranges[i][1]*7-1),
    baseline: dateAt(ranges[i][1]*7-1), actual: "", dependency: "",
    progress: 0
  }));
  return {
    id: crypto.randomUUID(), name, revision: "A",
    description: "Automotive electronics engineering project",
    category: "Automotive electronics", status: "Active",
    createdAt: now, updatedAt: now, schedule, documents: [], bom: [],
    checks: {}, fmea: structuredClone(initialFmea),
    cost: {pcb:0,assembly:0,test:0,pack:0,overhead:0,volume:1000,yield:98,nre:0},
    gerber: [], releaseTeams: {}, releaseChecks: {}
  };
}
