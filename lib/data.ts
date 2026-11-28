import type { PhotoKey, RepairGuide } from './types';

/** "2h ago" / "45m ago" / "just now" style time-ago label. */
export function timeAgo(createdAt: number, now: number = Date.now()): string {
  const diff = Math.max(0, now - createdAt);
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

/** Compact count, e.g. 1.2k for 1,240. */
export function formatCount(n: number): string {
  if (n >= 1000) return `${(n / 1000).toFixed(1).replace(/\.0$/, '')}k`;
  return String(n);
}

const DISCLAIMER =
  'Safety first: this guide is general help, not a substitute for a professional. If anything feels unsafe, stop and call a pro.';

/**
 * Seeded DEMO repair guides — 6 common fixes, clearly labelled DEMO.
 * Clearable from Settings. Each one is a complete guide: likely cause,
 * difficulty, time, tools, parts, numbered steps, safety warnings up
 * front, and a call-a-pro threshold.
 */
export function seedGuides(now: Date = new Date()): RepairGuide[] {
  const t = now.getTime();
  const hour = 3600000;
  const mk = (
    id: string,
    title: string,
    description: string,
    category: RepairGuide['category'],
    cause: string,
    difficulty: RepairGuide['difficulty'],
    time: string,
    tools: string[],
    parts: string[],
    steps: string[],
    safety: string[],
    callAPro: boolean,
    proReason: string | null,
    photoKey: PhotoKey | null,
    createdAt: number,
  ): RepairGuide => ({
    id,
    title,
    description,
    category,
    cause,
    difficulty,
    time,
    tools,
    parts,
    steps,
    safety,
    callAPro,
    proReason,
    photoKey,
    photoUri: null,
    isDemo: true,
    demoGenerated: false,
    createdAt,
  });
  return [
    mk(
      'demo-g1',
      'Leaky faucet',
      'The kitchen tap drips all night, one drop every few seconds.',
      'plumbing',
      'A worn washer or cartridge inside the tap no longer seals, so water keeps seeping through.',
      'Easy',
      '20 min',
      ['Adjustable wrench', 'Screwdriver', 'Cloth'],
      ['Replacement washer or cartridge', 'Plumber tape'],
      [
        'Turn off the water at the shut-off valve under the sink.',
        'Open the tap to drain the water left in the pipe.',
        'Remove the tap handle screw and lift the handle off.',
        'Unscrew the cartridge or valve and lift out the old washer.',
        'Take the old washer to the shop so the replacement matches exactly.',
        'Fit the new washer, wrap plumber tape on the threads, and reassemble.',
        'Turn the water back on slowly and check for drips for a full minute.',
      ],
      [
        'Shut off the water before you open anything — a live pipe sprays fast.',
        'Never touch a gas line or the electrical panel; call a pro for those.',
      ],
      false,
      null,
      'demo-faucet',
      t - 2 * hour,
    ),
    mk(
      'demo-g2',
      'Wobbly chair',
      'One leg of the wooden dining chair moves on its own and the chair rocks.',
      'furniture',
      'A joint has dried out and the glue or screws holding it have loosened, so one leg moves on its own.',
      'Easy',
      '30 min',
      ['Wood glue', 'Clamp or strap', 'Screwdriver', 'Sandpaper'],
      ['Wood glue', 'Replacement screws'],
      [
        'Turn the chair upside down on a soft surface so the joints are easy to reach.',
        'Wiggle each leg and mark the loose joints with a pencil.',
        'Pull the loose joint apart gently and scrape out old dried glue.',
        'Spread fresh wood glue inside the joint and push it back together.',
        'Clamp the joint tight and wipe away glue that squeezes out.',
        'Leave it clamped for at least 4 hours before you sit on it.',
        'Tighten every screw once the glue has set.',
      ],
      [
        'Work on a stable surface and keep fingers clear of the clamp.',
        'Let the glue cure fully — sitting on it early breaks the joint again.',
      ],
      false,
      null,
      'demo-chair',
      t - 5 * hour,
    ),
    mk(
      'demo-g3',
      'Cracked phone screen',
      'The phone fell face down and the screen is cracked across one corner.',
      'electronics',
      'The glass took a hard knock and cracked. The phone may still work, but the cracks spread and let dust and water in.',
      'Medium',
      '45 min',
      ['Small Phillips screwdriver', 'Suction cup', 'Plastic pry tool', 'Tweezers'],
      ['Replacement screen assembly', 'Adhesive strips'],
      [
        'Back up the phone and switch it off completely.',
        'Remove the SIM tray and the screws beside the charging port.',
        'Warm the screen edges with a hair dryer on low for a minute.',
        'Lift the screen gently with the suction cup and pry tool — go slow.',
        'Unplug the screen cables one at a time, noting where each goes.',
        'Connect the new screen, test it before you glue anything down.',
        'Seal the edges with the adhesive strips and press firmly all round.',
      ],
      [
        'Switch the phone off and unplug it before you open it.',
        'A swollen or hot battery is a stop sign — take it to a repair shop.',
        'Never touch a gas line or the electrical panel; call a pro for those.',
      ],
      false,
      null,
      'demo-phone',
      t - 8 * hour,
    ),
    mk(
      'demo-g4',
      'Bike chain slipping',
      'The chain skips over the gears when pedalling hard uphill.',
      'bike',
      'The chain is dry, stretched or dirty, so it skips over the gears instead of gripping them.',
      'Easy',
      '25 min',
      ['Chain lube', 'Rag', 'Allen keys', 'Old toothbrush'],
      ['Chain lube', 'Replacement chain if stretched'],
      [
        'Flip the bike upside down or put it on a stand so the wheels spin freely.',
        'Scrub the chain with the toothbrush and a rag until the grit is gone.',
        'Spin the pedals and drip one drop of lube on each chain link.',
        'Keep spinning for a minute so the lube works into the links.',
        'Wipe the outside of the chain clean — lube belongs inside the links.',
        'Shift through every gear and listen for skipping.',
        'If it still skips after cleaning and lubing, the chain is stretched and needs replacing.',
      ],
      [
        'Keep fingers away from the chain while the wheels are spinning.',
        'Test the brakes before you ride again.',
      ],
      false,
      null,
      'demo-bike',
      t - 12 * hour,
    ),
    mk(
      'demo-g5',
      'Running toilet',
      'The toilet keeps running water into the bowl long after flushing.',
      'plumbing',
      'The flapper valve at the bottom of the tank is worn or the fill valve is set too high, so water keeps flowing.',
      'Easy',
      '15 min',
      ['Screwdriver', 'Cloth'],
      ['Replacement flapper valve'],
      [
        'Lift the tank lid and watch a flush cycle to see what sticks.',
        'Check the flapper: if it does not seal flat, it needs replacing.',
        'Turn off the water at the valve behind the toilet.',
        'Unhook the old flapper from the pegs and fit the new one the same way.',
        'Check the fill valve: the water level should sit about an inch below the overflow tube.',
        'Turn the water back on and flush twice to check the seal.',
      ],
      [
        'Shut off the water before you touch the tank parts.',
        'Never touch a gas line or the electrical panel; call a pro for those.',
      ],
      false,
      null,
      null,
      t - 20 * hour,
    ),
    mk(
      'demo-g6',
      'Flickering lamp',
      'The desk lamp flickers and sometimes goes out when touched.',
      'electronics',
      'The bulb is loose, the socket contacts are dirty, or the cord is damaged where it bends.',
      'Medium',
      '20 min',
      ['Screwdriver', 'Cloth'],
      ['Replacement bulb', 'Replacement cord if damaged'],
      [
        'Switch the lamp off and unplug it before you touch anything.',
        'Tighten the bulb firmly and test — a loose bulb is the most common cause.',
        'Unplug again and clean the socket contacts gently with a dry cloth.',
        'Check the cord along its whole length for cuts or bare wire.',
        'If the cord is damaged, stop here — replace the cord or call a pro.',
        'Plug in and switch on; if it still flickers, the socket needs replacing.',
      ],
      [
        'Unplug the lamp before you open the socket — never work on it live.',
        'A damaged cord or a hot, smoky smell means stop and call a pro.',
        'Never touch a gas line or the electrical panel; call a pro for those.',
      ],
      true,
      'If the cord is damaged or the flicker comes from the wall wiring, this is electrician work.',
      null,
      t - 26 * hour,
    ),
  ];
}

export { DISCLAIMER };

/** Demo repair photos offered as picks on the Diagnose screen. */
export const DEMO_PHOTO_CHOICES: { key: PhotoKey; label: string }[] = [
  { key: 'demo-faucet', label: 'Leaky faucet' },
  { key: 'demo-chair', label: 'Wobbly chair' },
  { key: 'demo-phone', label: 'Cracked phone' },
  { key: 'demo-bike', label: 'Bike chain' },
];
