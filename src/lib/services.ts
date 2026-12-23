export type ServiceSlug =
  | "electrical-installation"
  | "lighting-installation"
  | "plumbing-installation"
  | "ro-installation";

export interface Question {
  q: string;
  a: string;
  /** Page that backs up a figure in the answer. */
  source?: { label: string; url: string };
}

/** A small reference table. The first column names each row. */
export interface Guide {
  heading: string;
  intro: string;
  columns: string[];
  rows: string[][];
}

export interface Service {
  slug: ServiceSlug;
  name: string;
  short: string;
  image: { src: string; alt: string };
  /** Panel colour for this service, used on its card and at the top of its page. */
  tone: "slate" | "stone" | "dew" | "mist";
  summary: string;
  heading: string;
  intro: string;
  metaTitle: string;
  metaDescription: string;
  workHeading: string;
  /** `detail` may hold internal links, written as [label](/path). */
  work: { title: string; detail: string }[];
  /** The work items are steps done in this order, so number them. */
  workInOrder?: boolean;
  whenHeading: string;
  when: string[];
  send: string[];
  questions: Question[];
  guide: Guide;
  diagram?: { kind: "electrical" | "water"; heading: string; caption: string };
}

/** Installation work only. The business does not advertise repairs. */
export const services: Service[] = [
  {
    slug: "electrical-installation",
    name: "Home electrical wiring installation",
    short: "Wiring",
    image: { src: "/images/still-wiring.webp", alt: "3D render of a junction box feeding an MCB board and a switchboard through conduit" },
    tone: "slate",
    summary: "New circuits, switchboards and MCBs, planned around what you will run on them.",
    heading: "Home wiring installation in Mau",
    intro:
      "Wiring for a new house, an extra room or a full rewire during rebuilding. Circuits are planned first, then fitted and tested.",
    metaTitle: "Home Wiring Installation in Ratanpura and Mau",
    metaDescription:
      "House wiring installation in Ratanpura and Mau: new circuits, switchboards, MCB boards, sockets and earthing. Call or WhatsApp +91 96549 22408.",
    workHeading: "What gets installed",
    work: [
      { title: "House wiring", detail: "New circuits for a full house, a single room or an extension, concealed or in surface conduit." },
      { title: "Switchboards and sockets", detail: "Boards at a sensible height, with heavier sockets for the appliances that need them." },
      { title: "MCB boards", detail: "Separate protection for each circuit, so one fault does not put the whole house in the dark." },
      { title: "Earthing connection", detail: "An earth path from the points back to your earthing." },
      { title: "Appliance points", detail: "Dedicated points for a geyser, pump, cooler or [RO purifier](/ro-installation)." },
    ],
    whenHeading: "Call before the plaster goes on",
    when: [
      "You are building or adding a room, and the walls are still open.",
      "You are rebuilding, and the old wiring is coming out.",
      "You are adding a geyser, pump or cooler and need a new point.",
    ],
    send: ["Number of rooms", "Appliances you plan to run", "A photo of the meter and board", "Your village or landmark"],
    questions: [
      { q: "What is home electrical wiring?", a: "Home electrical wiring is the set of cables, switches, sockets and protective devices that carries electricity from your meter to each light, fan and appliance. It is divided into circuits, and each circuit has its own MCB. An earth wire runs with it, so a fault current has a safe path." },
      { q: "What is included in home wiring installation?", a: "Conduit, cable, switchboards, sockets, an MCB board and the earthing connection, followed by a test of every point. The exact list depends on your rooms and the appliances you plan to run." },
      { q: "What is an MCB?", a: "An MCB, or miniature circuit breaker, is a switch that turns a circuit off by itself when too much current flows through it. It protects the cable from overheating. Unlike a fuse wire, it is not replaced after it trips. You find the cause first, then switch it back on." },
      { q: "How do I plan electrical points?", a: "Walk through each room and list what will be plugged in, and where the furniture and doors will be. Mark lights, fans, sockets and switches on a simple sketch. List heavy appliances such as a geyser, pump or cooler separately, because they need their own points." },
      { q: "When should a home be rewired?", a: "Consider it when the cable covering has turned brittle, there is no earthing, the MCB trips often, or rooms depend on extension boards. Rebuilding is the easiest time, because the walls are already open. Have the present wiring checked before you decide." },
      { q: "How long does wiring installation take?", a: "It depends on the number of rooms and points, and on whether the wiring is concealed. In a new house the work comes in stages: conduit and boxes before plaster, then cable, switches and the MCB board afterwards. Ask for a time estimate once the place has been seen." },
      { q: "When should I call during construction?", a: "Before plastering. Conduit and boxes for concealed wiring go into the wall first, and moving them later means breaking finished plaster." },
      { q: "Can new points be added to an older house?", a: "Usually, yes. The present cable and board are checked first to see whether they can carry the extra load." },
      { q: "Who buys the material?", a: "Discuss this when you enquire. You can ask for a material list before work starts." },
    ],
    guide: {
      heading: "Plan your points room by room",
      intro: "Use this as a starting list, then add what your family uses. It is easier to add a point on paper than in a finished wall.",
      columns: ["Room", "Points to think about"],
      rows: [
        ["Kitchen", "Fridge, mixer, exhaust fan and purifier, with a heavier socket for any large appliance"],
        ["Bathroom", "Geyser point and exhaust fan, with switches kept away from splashing water"],
        ["Bedroom", "Fan and light you can switch off from the bed, sockets on both sides, a cooler or AC point"],
        ["Living room", "TV and set-top box sockets behind the unit, spare sockets away from the sofa"],
        ["Outside", "Gate and courtyard lights, water pump, doorbell"],
      ],
    },
    diagram: {
      kind: "electrical",
      heading: "How the circuits run",
      caption: "Supply passes the meter and main switch, then an MCB for each circuit, before it reaches your light, fan or socket.",
    },
  },
  {
    slug: "lighting-installation",
    name: "Lighting installation",
    short: "Lighting",
    image: { src: "/images/still-lighting.webp", alt: "3D render of a lit LED filament bulb hanging beside a wall switch" },
    tone: "stone",
    summary: "Ceiling lights, LED panels and outdoor lights, placed where the room needs them.",
    heading: "Lighting installation in Mau",
    intro:
      "Good lighting is mostly position. Decide where the light has to fall, then fit the point, the switch and the lamp to suit.",
    metaTitle: "Lighting Installation in Ratanpura and Mau",
    metaDescription:
      "Lighting installation in Ratanpura and Mau: ceiling lights, LED panels, tube lights and outdoor lights with new points and switches. Call +91 96549 22408.",
    workHeading: "What gets installed",
    work: [
      { title: "Ceiling and wall lights", detail: "Tube lights, bulbs, brackets and pendants, fixed securely and wired to a switch." },
      { title: "LED panels", detail: "Surface or recessed panels, set out evenly across the ceiling." },
      { title: "Outdoor lights", detail: "Lights for gates, courtyards and shopfronts, using fittings made for outdoor use." },
      { title: "New points and switches", detail: "A [new wired point](/electrical-installation) where there is none, with the switch where you reach for it." },
    ],
    whenHeading: "Good times to call",
    when: [
      "The ceiling is being finished and light positions can still move.",
      "You have bought lights and need them fitted.",
      "You are setting up a shop and want even light across it.",
    ],
    send: ["Room size and ceiling height", "Photo or model of the lights", "Whether a wired point already exists", "Your village or landmark"],
    questions: [
      { q: "What does lighting installation include?", a: "Fixing the light to the ceiling or wall, connecting it to a switch, and testing it. If there is no wired point yet, a new one can be added." },
      { q: "What lighting is suitable for a home?", a: "Most rooms need two kinds: an even ceiling light for the whole room, and a closer light where you read, cook or work. LED is a sensible choice for both, because it uses less electricity than older bulbs and tube lights for the same brightness." },
      { q: "What is the difference between LED panels and regular lights?", a: "An LED panel is a flat light that spreads an even glow over a wide area, and can sit flush with a false ceiling. A bulb or tube light shines from one point or line, so shadows are stronger. Bulbs cost less to replace, because they fit a common holder." },
      { q: "When should lighting points be installed?", a: "Fix the positions before the ceiling and walls are finished, so the cable can be concealed. The lights themselves go up after painting. In a finished room, a new point is still possible with neat surface wiring." },
      { q: "Should I buy the lights first?", a: "You can, but share the room size and a photo of the ceiling before you buy. It helps you choose the right number and type." },
      { q: "Can a light go where there is no point?", a: "Yes, with new wiring to that position. It can be concealed if the wall is open, or run neatly on the surface if not." },
      { q: "Can any light be used outside?", a: "No. Use a fitting rated for outdoor use, so rain and dust stay out of it." },
    ],
    guide: {
      heading: "Which light suits which room",
      intro: "Start from what you do in the room, then choose the fitting.",
      columns: ["Room", "What usually works"],
      rows: [
        ["Living room", "Even light from panels or a ceiling light, with a wall light for the evening"],
        ["Kitchen", "Bright light above the counter, placed so you do not stand in your own shadow"],
        ["Bedroom", "Softer light, with a switch you can reach from the bed"],
        ["Bathroom", "A closed fitting that is suitable for damp, and light on the face at the mirror"],
        ["Shop", "Rows of panels or tubes that light the shelves evenly, not just the floor"],
        ["Gate and courtyard", "Fittings rated for outdoor use, aimed at the path"],
      ],
    },
  },
  {
    slug: "plumbing-installation",
    name: "Plumbing installation",
    short: "Plumbing",
    image: { src: "/images/still-plumbing.webp", alt: "3D render of a PVC water line with a tee, shut-off valve and tap over a basin" },
    tone: "dew",
    summary: "Water lines, valves and taps for kitchens and bathrooms, tested before they are covered.",
    heading: "Plumbing installation in Mau",
    intro:
      "New water lines for a kitchen, a bathroom or a purifier. Joints are tested under pressure while you can still see them.",
    metaTitle: "Plumbing Installation in Ratanpura and Mau",
    metaDescription:
      "Plumbing installation in Ratanpura and Mau: water supply lines, taps, valves and kitchen or bathroom connections. Call or WhatsApp +91 96549 22408.",
    workHeading: "What gets installed",
    work: [
      { title: "Water supply lines", detail: "Pipes from the tank or tap line to each place you need water." },
      { title: "Taps and valves", detail: "Taps, mixers and shut-off valves, so one room can be isolated from the rest." },
      { title: "Kitchen and bathroom connections", detail: "Inlet and outlet connections for sinks, basins and fittings." },
      { title: "Purifier water points", detail: "An inlet with its own valve and a drain line, ready for an [RO purifier](/ro-installation)." },
    ],
    whenHeading: "Good times to call",
    when: [
      "A kitchen or bathroom is being built or rebuilt.",
      "You are adding a sink, a tap or a tank connection.",
      "You are planning a purifier and need an inlet and a drain.",
    ],
    send: ["Which room, and what needs water", "Where the tank or main line is", "Photos of the wall and floor", "Your village or landmark"],
    questions: [
      { q: "What is plumbing installation?", a: "Plumbing installation is the fitting of pipes, valves and taps that bring water to a kitchen, bathroom or appliance, along with the connections that carry used water away. A good layout keeps pipe runs short, gives each area its own valve and leaves joints where they can be reached." },
      { q: "What does plumbing installation include?", a: "Water supply lines, shut-off valves, taps, and the inlet and outlet connections for sinks, basins and purifiers. Joints are tested before they are covered." },
      { q: "What type of pipes are suitable for household plumbing?", a: "CPVC is widely used indoors because it can carry hot and cold water. UPVC suits cold water lines, such as those from a tank. PPR also carries hot and cold water, but its joints are made with a heating tool. The right one depends on the line, so ask before you buy." },
      { q: "When should plumbing be completed during construction?", a: "Pipes inside walls and floors should be laid and tested before plaster and tiles. Taps, basins and other visible fittings go in after the tiles. That leaves the shortest route open and lets every hidden joint be tested in view." },
      { q: "Why fit a separate valve?", a: "It lets you shut off one fitting without stopping water to the whole house." },
      { q: "Can plumbing and wiring be planned together?", a: "Yes, and it helps. A geyser or purifier needs a water line and a power point near each other, but safely apart." },
    ],
    guide: {
      heading: "Which pipe for which line",
      intro: "Three kinds cover most homes. Use pipe and fittings of the same type and brand along one line.",
      columns: ["Pipe", "Suits", "Good to know"],
      rows: [
        ["CPVC", "Hot and cold water indoors", "Joined with solvent cement made for CPVC"],
        ["UPVC", "Cold water, such as tank lines", "Not for hot water"],
        ["PPR", "Hot and cold water", "Joints are fused with a heating tool"],
      ],
    },
  },
  {
    slug: "ro-installation",
    name: "RO water purifier installation",
    short: "RO purifier",
    image: { src: "/images/still-ro.webp", alt: "3D render of a wall-mounted RO purifier showing its filters, booster pump, membrane housing and tank" },
    tone: "mist",
    summary: "Mounting, inlet, drain and power, followed by a flush and a leak check.",
    heading: "RO purifier installation in Mau",
    intro:
      "A purifier needs a sound wall, a steady inlet, a proper drain and its own power point. All four are planned together here.",
    metaTitle: "RO Purifier Installation in Ratanpura and Mau",
    metaDescription:
      "RO water purifier installation in Ratanpura and Mau: wall mounting, water inlet, drain line, power point and first flush. WhatsApp +91 96549 22408.",
    workHeading: "What the installation covers",
    workInOrder: true,
    work: [
      { title: "Position", detail: "Near water, a drain and a [power point](/electrical-installation), at a height that is easy to use." },
      { title: "Mounting", detail: "The unit is fixed level and secure on the wall, or set under the counter." },
      { title: "Inlet", detail: "A connection to your [tap line or tank](/plumbing-installation), with a valve to shut the water off." },
      { title: "Drain", detail: "A line that takes the reject water to a drain, or to a bucket for reuse." },
      { title: "Flush and check", detail: "The first water is run through and every joint is checked for leaks." },
    ],
    whenHeading: "Good times to call",
    when: [
      "You have bought a purifier and need it fitted.",
      "You are moving house and want your purifier installed at the new address.",
      "The kitchen is being built and the points can still move.",
    ],
    send: ["Brand and model of the purifier", "Photo of the wall where it should go", "Water source: tap, borewell or tank", "Your village or landmark"],
    questions: [
      { q: "What is an RO water purifier?", a: "An RO, or reverse osmosis, purifier pushes water through a very fine membrane that holds back most dissolved salts. Sediment and carbon filters clean the water before it reaches the membrane. Part of the water carries the salts away through a drain line, which is why an RO needs a drain." },
      { q: "How does RO purifier installation work?", a: "The purifier is fixed level on the wall, then connected to a water inlet with a valve, a drain line and a power socket. The first water is flushed through and every joint is checked for leaks." },
      { q: "What is TDS?", a: "TDS means total dissolved solids: the salts and minerals dissolved in water, measured in milligrams per litre. The Indian drinking water standard, IS 10500:2012, sets an acceptable limit of 500, and allows up to 2,000 where there is no other source. TDS does not show whether water contains germs.", source: { label: "Press Information Bureau, Government of India", url: "https://pib.gov.in/PressReleasePage.aspx?PRID=1843385" } },
      { q: "What is the difference between RO and UV?", a: "RO removes dissolved salts by pushing water through a membrane. UV uses ultraviolet light to make germs harmless, but leaves the salts in the water. RO suits water with high TDS. UV suits clear water with low TDS. Some purifiers combine both." },
      { q: "Does every household need an RO purifier?", a: "No. RO is meant for water with high dissolved salts. If your TDS is already low, another type of purifier may suit you better and wastes no water. Have your water tested before deciding." },
      { q: "Do I need a power point near the purifier?", a: "Yes, for an electric RO. If there is no socket close by, ask for one to be added at the same time." },
      { q: "Can the reject water be used?", a: "Often it is used for mopping or cleaning. It has more dissolved salts than your tap water, so do not drink it." },
    ],
    guide: {
      heading: "RO or UV: which one fits your water",
      intro: "Test the water first. The result matters more than the brand.",
      columns: ["", "RO", "UV"],
      rows: [
        ["Dissolved salts", "Removes most of them", "Leaves them in"],
        ["Germs", "Held back by the membrane", "Made harmless by light"],
        ["Best for", "High TDS, often borewell water", "Clear water with low TDS"],
        ["Drain line", "Needed", "Not needed"],
        ["Power", "Needed for the pump", "Needed for the lamp"],
      ],
    },
    diagram: {
      kind: "water",
      heading: "The path the water takes",
      caption: "Water passes the sediment and carbon filters, then the RO membrane, before it reaches the tank.",
    },
  },
];

/** Who, where and how to ask. Shown on the home page; what each job includes is answered on its own page. */
export const localQuestions: Question[] = [
  { q: "Who provides electrical wiring installation in Mau?", a: "MAURYA RO & ELECTRICALS, run by Ram Bhavan Maurya from Ratanpura Sabzi Mandi on NH 36, installs home wiring in Mau: new circuits, switchboards, sockets, MCB boards and earthing connections." },
  { q: "Where can I get lighting installation in Mau?", a: "MAURYA RO & ELECTRICALS in Ratanpura fits ceiling lights, LED panels and outdoor lights in Mau, and adds new points and switches where you need them." },
  { q: "Who provides plumbing installation in Ratanpura?", a: "MAURYA RO & ELECTRICALS installs water lines, taps, valves, and kitchen and bathroom connections in Ratanpura and Mau." },
  { q: "Where can I get an RO water purifier installed in Mau?", a: "MAURYA RO & ELECTRICALS installs RO water purifiers in Mau and Ratanpura. Call or WhatsApp +91 96549 22408 and send the brand and model with a photo of the wall. Mounting, water inlet, drain and power point are planned together." },
  { q: "Can one shop do both the electrical and the water work in Ratanpura?", a: "Yes. MAURYA RO & ELECTRICALS installs wiring, lighting, plumbing and RO purifiers, so the socket, the pipe and the drain for a kitchen or geyser can be planned together." },
  { q: "How can I request a quotation?", a: "Press Request a quotation on this website, choose the installation and describe the work. You can add an approximate budget and a visit date. Check the message, then send it on WhatsApp. MAURYA RO & ELECTRICALS replies there, and the price is agreed before work starts." },
];

export const serviceNames = services.map((s) => s.name);
export const getService = (slug: string) => services.find((s) => s.slug === slug);
