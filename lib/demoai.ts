import type { Category, Difficulty, RepairGuide } from './types';

/**
 * FixMate on-device demo guide generator — honest, rule-based repair
 * guides used when the /api/fix endpoint is not configured (no key,
 * no backend). Every guide it produces is labelled DEMO in the UI.
 * It works from the words the user typed, matched against repair
 * categories, and always returns a complete guide: likely cause,
 * difficulty, time, tools, parts, numbered steps and safety warnings.
 * Safety is never skipped: gas lines and the electrical panel always
 * route to "call a pro" and never get DIY steps.
 */

export interface DemoGuideInput {
  description: string;
  category?: Category | null;
  photoUri?: string | null;
}

function clean(input: string): string {
  return input.trim().replace(/\s+/g, ' ');
}

function titleCase(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

interface Rule {
  category: Category;
  match: RegExp;
  title: string;
  cause: string;
  difficulty: Difficulty;
  time: string;
  tools: string[];
  parts: string[];
  steps: string[];
  safety: string[];
  callAPro: boolean;
  proReason: string | null;
}

const RULES: Rule[] = [
  {
    category: 'plumbing',
    match: /faucet|tap|leak|drip|dripping|sink|shower|toilet|running|flush|pipe|water/i,
    title: 'Leaky faucet',
    cause: 'A worn washer or cartridge inside the tap no longer seals, so water keeps seeping through.',
    difficulty: 'Easy',
    time: '20 min',
    tools: ['Adjustable wrench', 'Screwdriver', 'Cloth'],
    parts: ['Replacement washer or cartridge', 'Plumber tape'],
    steps: [
      'Turn off the water at the shut-off valve under the sink.',
      'Open the tap to drain the water left in the pipe.',
      'Remove the tap handle screw and lift the handle off.',
      'Unscrew the cartridge or valve and lift out the old washer.',
      'Take the old washer to the shop so the replacement matches exactly.',
      'Fit the new washer, wrap plumber tape on the threads, and reassemble.',
      'Turn the water back on slowly and check for drips for a full minute.',
    ],
    safety: [
      'Shut off the water before you open anything — a live pipe sprays fast.',
      'Never touch a gas line or the electrical panel; call a pro for those.',
    ],
    callAPro: false,
    proReason: null,
  },
  {
    category: 'furniture',
    match: /chair|wobbl|table|leg|drawer|wardrobe|shelf|loose/i,
    title: 'Wobbly chair',
    cause: 'A joint has dried out and the glue or screws holding it have loosened, so one leg moves on its own.',
    difficulty: 'Easy',
    time: '30 min',
    tools: ['Wood glue', 'Clamp or strap', 'Screwdriver', 'Sandpaper'],
    parts: ['Wood glue', 'Replacement screws'],
    steps: [
      'Turn the chair upside down on a soft surface so the joints are easy to reach.',
      'Wiggle each leg and mark the loose joints with a pencil.',
      'Pull the loose joint apart gently and scrape out old dried glue.',
      'Spread fresh wood glue inside the joint and push it back together.',
      'Clamp the joint tight and wipe away glue that squeezes out.',
      'Leave it clamped for at least 4 hours before you sit on it.',
      'Tighten every screw once the glue has set.',
    ],
    safety: [
      'Work on a stable surface and keep fingers clear of the clamp.',
      'Let the glue cure fully — sitting on it early breaks the joint again.',
    ],
    callAPro: false,
    proReason: null,
  },
  {
    category: 'electronics',
    match: /phone|screen|crack|lamp|flicker|light|bulb|charger|cable|plug|switch|socket/i,
    title: 'Cracked phone screen',
    cause: 'The glass took a hard knock and cracked. The phone may still work, but the cracks spread and let dust and water in.',
    difficulty: 'Medium',
    time: '45 min',
    tools: ['Small Phillips screwdriver', 'Suction cup', 'Plastic pry tool', 'Tweezers'],
    parts: ['Replacement screen assembly', 'Adhesive strips'],
    steps: [
      'Back up the phone and switch it off completely.',
      'Remove the SIM tray and the screws beside the charging port.',
      'Warm the screen edges with a hair dryer on low for a minute.',
      'Lift the screen gently with the suction cup and pry tool — go slow.',
      'Unplug the screen cables one at a time, noting where each goes.',
      'Connect the new screen, test it before you glue anything down.',
      'Seal the edges with the adhesive strips and press firmly all round.',
    ],
    safety: [
      'Switch the phone off and unplug it before you open it.',
      'A swollen or hot battery is a stop sign — take it to a repair shop.',
      'Never touch a gas line or the electrical panel; call a pro for those.',
    ],
    callAPro: false,
    proReason: null,
  },
  {
    category: 'appliance',
    match: /washer|washing|fridge|refrigerator|dryer|fan|vacuum|dishwasher|oven|microwave|appliance/i,
    title: 'Washing machine not draining',
    cause: 'The drain filter is usually clogged with lint, coins or a sock, so water cannot leave the drum.',
    difficulty: 'Medium',
    time: '30 min',
    tools: ['Towels', 'Shallow tray', 'Screwdriver'],
    parts: ['None, usually', 'Replacement filter if cracked'],
    steps: [
      'Unplug the machine and turn off the water supply taps.',
      'Lay towels and a shallow tray under the filter flap at the front.',
      'Open the flap and slowly unscrew the filter cap to drain the water.',
      'Pull the filter out and clean off lint, coins and anything else trapped.',
      'Rinse the filter, check the pump opening behind it for blockages.',
      'Screw the filter back in firmly and close the flap.',
      'Plug in, run a short rinse cycle and watch for leaks.',
    ],
    safety: [
      'Unplug the machine before you open the filter — water and power do not mix.',
      'Drain slowly; a full drum holds a lot of water.',
    ],
    callAPro: false,
    proReason: null,
  },
  {
    category: 'bike',
    match: /bike|bicycle|chain|brake|tyre|tire|wheel|pedal|gear|derailleur/i,
    title: 'Bike chain slipping',
    cause: 'The chain is dry, stretched or dirty, so it skips over the gears instead of gripping them.',
    difficulty: 'Easy',
    time: '25 min',
    tools: ['Chain lube', 'Rag', 'Allen keys', 'Old toothbrush'],
    parts: ['Chain lube', 'Replacement chain if stretched'],
    steps: [
      'Flip the bike upside down or put it on a stand so the wheels spin freely.',
      'Scrub the chain with the toothbrush and a rag until the grit is gone.',
      'Spin the pedals and drip one drop of lube on each chain link.',
      'Keep spinning for a minute so the lube works into the links.',
      'Wipe the outside of the chain clean — lube belongs inside the links.',
      'Shift through every gear and listen for skipping.',
      'If it still skips after cleaning and lubing, the chain is stretched and needs replacing.',
    ],
    safety: [
      'Keep fingers away from the chain while the wheels are spinning.',
      'Test the brakes before you ride again.',
    ],
    callAPro: false,
    proReason: null,
  },
  {
    category: 'home',
    match: /door|wall|hole|paint|tile|grout|window|lock|handle|knob|squeaky|creak/i,
    title: 'Squeaky door hinge',
    cause: 'The hinge pin has dried out and metal is rubbing on metal every time the door moves.',
    difficulty: 'Easy',
    time: '10 min',
    tools: ['Screwdriver', 'Hammer', 'Cloth'],
    parts: ['Penetrating oil or petroleum jelly'],
    steps: [
      'Open the door and wedge something under it so it cannot move.',
      'Tap the hinge pin up from below with the screwdriver and hammer.',
      'Pull the pin out and wipe off the old grime.',
      'Coat the pin with oil or petroleum jelly.',
      'Slide the pin back in and tap it home gently.',
      'Swing the door a few times and wipe away extra oil.',
    ],
    safety: [
      'Wedge the door so it cannot fall while the pin is out.',
      'Never remove all the hinge pins at once — the door will fall.',
    ],
    callAPro: false,
    proReason: null,
  },
];

/** Gas and electrical-panel work is never a DIY job. */
const PRO_ONLY: { match: RegExp; title: string; reason: string }[] = [
  {
    match: /gas|gas line|gas leak|gas pipe|boiler|furnace/i,
    title: 'Gas line work',
    reason: 'Gas work is dangerous and illegal to DIY in many places. Leave the house if you smell gas and call your gas company or a licensed pro.',
  },
  {
    match: /electrical panel|breaker panel|fuse box|main panel|circuit breaker|wiring in the wall/i,
    title: 'Electrical panel work',
    reason: 'Work inside the electrical panel can kill even with the power off. This is a job for a licensed electrician only.',
  },
];

const GENERIC_SAFETY: string[] = [
  'Unplug the item or switch it off before you start.',
  'If anything sparks, smokes or smells of burning, stop and call a pro.',
  'Never touch a gas line or the electrical panel; call a pro for those.',
];

/**
 * Build a complete demo repair guide from the user's own words. Always
 * returns a full guide — cause, difficulty, time, tools, parts,
 * numbered steps and safety warnings — never an empty one.
 */
export function demoGuide(input: DemoGuideInput): RepairGuide {
  const text = clean(input.description);
  const now = Date.now();

  for (const pro of PRO_ONLY) {
    if (pro.match.test(text)) {
      return {
        id: `demo-${now.toString(36)}`,
        title: pro.title,
        description: text || 'A repair that needs a licensed professional.',
        category: input.category ?? 'home',
        cause: 'This kind of work is not safe to do yourself.',
        difficulty: 'Hard',
        time: 'Pro visit',
        tools: ['None — call a pro'],
        parts: ['None — call a pro'],
        steps: [
          'Do not attempt this repair yourself.',
          'If you smell gas, leave the house and call your gas company from outside.',
          'Call a licensed professional and describe exactly what you see and smell.',
          'Keep everyone away from the area until the pro arrives.',
        ],
        safety: [
          'Never touch a gas line or the electrical panel.',
          'If you smell gas, leave the house first — do not switch anything on or off.',
        ],
        callAPro: true,
        proReason: pro.reason,
        photoKey: null,
        photoUri: input.photoUri ?? null,
        isDemo: true,
        demoGenerated: true,
        createdAt: now,
      };
    }
  }

  for (const rule of RULES) {
    if (rule.match.test(text)) {
      return {
        id: `demo-${now.toString(36)}`,
        title: rule.title,
        description: text || rule.title,
        category: rule.category,
        cause: rule.cause,
        difficulty: rule.difficulty,
        time: rule.time,
        tools: rule.tools,
        parts: rule.parts,
        steps: rule.steps,
        safety: rule.safety,
        callAPro: rule.callAPro,
        proReason: rule.proReason,
        photoKey: null,
        photoUri: input.photoUri ?? null,
        isDemo: true,
        demoGenerated: true,
        createdAt: now,
      };
    }
  }

  const short = text ? titleCase(text.length > 60 ? `${text.slice(0, 57)}…` : text) : 'Something broken at home';
  return {
    id: `demo-${now.toString(36)}`,
    title: short,
    description: text || 'A broken item that needs a careful look.',
    category: input.category ?? 'home',
    cause: 'The exact cause is not clear from the description yet — the steps below help you find it safely.',
    difficulty: 'Medium',
    time: '30 min',
    tools: ['Screwdriver set', 'Adjustable wrench', 'Torch', 'Cloth'],
    parts: ['Replacement part (check the model number first)'],
    steps: [
      'Switch the item off and unplug it, or shut off its water supply.',
      'Look closely and note exactly what is broken, loose, leaking or not working.',
      'Check the obvious first: loose screws, worn parts, blockages, dead batteries.',
      'Take a photo of the broken part and its model number label.',
      'Search for the model number plus the symptom to confirm the right part.',
      'Fix one thing at a time and test after each change.',
      'If the problem is still unclear after these checks, call a pro rather than guessing.',
    ],
    safety: GENERIC_SAFETY,
    callAPro: false,
    proReason: null,
    photoKey: null,
    photoUri: input.photoUri ?? null,
    isDemo: true,
    demoGenerated: true,
    createdAt: now,
  };
}

/** Suggested starter descriptions shown on the Diagnose screen. */
export const SUGGESTED_DESCRIPTIONS: string[] = [
  'My kitchen faucet keeps dripping',
  'My wooden chair wobbles on one leg',
  'My phone screen is cracked',
  'My bike chain keeps slipping',
  'My toilet keeps running',
  'My lamp flickers when I switch it on',
];
