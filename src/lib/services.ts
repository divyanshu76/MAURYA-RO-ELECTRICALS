export type ServiceSlug =
  | "electrical-installation"
  | "lighting-installation"
  | "plumbing-installation"
  | "ro-installation";

export interface Question {
  q: string;
  a: string;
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
    metaTitle: "Home Wiring Installation in Mau",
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
      { q: "What is included in home wiring installation?", a: "Conduit, cable, switchboards, sockets, an MCB board and the earthing connection, followed by a test of every point. The exact list depends on your rooms and the appliances you plan to run." },
      { q: "When should I call during construction?", a: "Before plastering. Conduit and boxes for concealed wiring go into the wall first, and moving them later means breaking finished plaster." },
      { q: "Can new points be added to an older house?", a: "Usually, yes. The present cable and board are checked first to see whether they can carry the extra load." },
      { q: "Who buys the material?", a: "Discuss this when you enquire. You can ask for a material list before work starts." },
    ],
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
    metaTitle: "Lighting Installation in Mau",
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
      { q: "Should I buy the lights first?", a: "You can, but share the room size and a photo of the ceiling before you buy. It helps you choose the right number and type." },
      { q: "Can a light go where there is no point?", a: "Yes, with new wiring to that position. It can be concealed if the wall is open, or run neatly on the surface if not." },
      { q: "Can any light be used outside?", a: "No. Use a fitting rated for outdoor use, so rain and dust stay out of it." },
    ],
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
    metaTitle: "Plumbing Installation in Mau",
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
      { q: "What does plumbing installation include?", a: "Water supply lines, shut-off valves, taps, and the inlet and outlet connections for sinks, basins and purifiers. Joints are tested before they are covered." },
      { q: "When should pipes go in?", a: "Before tiles and plaster. That leaves the shortest route open and lets every joint be tested in view." },
      { q: "Why fit a separate valve?", a: "It lets you shut off one fitting without stopping water to the whole house." },
      { q: "Can plumbing and wiring be planned together?", a: "Yes, and it helps. A geyser or purifier needs a water line and a power point near each other, but safely apart." },
    ],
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
    metaTitle: "RO Purifier Installation in Mau",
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
      { q: "How does RO purifier installation work?", a: "The purifier is fixed level on the wall, then connected to a water inlet with a valve, a drain line and a power socket. The first water is flushed through and every joint is checked for leaks." },
      { q: "Do I need a power point near the purifier?", a: "Yes, for an electric RO. If there is no socket close by, ask for one to be added at the same time." },
      { q: "Can the reject water be used?", a: "Often it is used for mopping or cleaning. It has more dissolved salts than your tap water, so do not drink it." },
      { q: "Does every home need an RO?", a: "No. RO is meant for water with high dissolved salts. Have your water tested (TDS) before deciding." },
    ],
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
];

export const serviceNames = services.map((s) => s.name);
export const getService = (slug: string) => services.find((s) => s.slug === slug);
