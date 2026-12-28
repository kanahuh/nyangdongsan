// PRD §5-2 D-4 and §5-6. Numbers identify scenes in the 28-action boards,
// not atlas cells. The local photo server copies app/ without docs/ or output/.
const identity = `CHARACTER CONTINUITY. Keep the same cat at the same scale throughout. Use its approved view for each direction once available. Preserve head shape, ear height, eye and muzzle placement, torso length and volume, limb segments, paw size, tail length, coat, markings and native detail. Change joint angles, gaze, perspective and occlusion. Never stretch parts, paste a head onto another body, or shrink the cat to fit an object. Left and right describe screen direction (head position when curled). Socks, spots, pads and stripes stay on the cat's anatomical side. Never mirror the whole cat or borrow the unseen side from the other one.`;

const blink = `BLINK. 뜬 눈 위에 감은 눈을 덧씌우지 않는다. Never overlay a closed eye, line or fur patch on an intact open eye or crossfade the two drawings. Open → closing → fully closed → opening → original gaze. Fix both corners. Lower the curved upper lid and raise the lower lid slightly. Show the unchanged round iris and pupil only through the remaining opening. Hide each catchlight as its position is covered. Replace the hidden area with continuous eyelid fur and markings. When shut, leave just one fine tapered curve per eye, gently dipping at rest or lifting with a smile. No open rim, pupil, shine, double line or halo. Reveal the same eye in reverse, with no lingering line. 눈만 감거나 뜰 때 코는 건드리지 않는다. Keep the nose bridge, tip, nostrils and surrounding fur unchanged from the open-eyed view through every phase. Confine the eyelid change to each eye and exclude the nose from both masks, including their soft edges. Keep nearby markings, whiskers and body still. Match both eyes in time, preserve the narrower far eye at 45°, and move only the visible eye in profile. A normal blink is brief. Petting and the post-treat greeting use a slow blink. Suspend idle blinks during these and whenever eyes are already closed. Sleeping eyes stay shut until waking.`;

const props = `CONTACT. Approved gifts are separate layers. Keep their type and shape throughout. Plan the exact contact and front/back order of paws, mouth and object. Leave the object itself out of the isolated cat artwork.`;

const ears = `EARS. Anchor the base. One tip occasionally turns toward a sound and relaxes back, inner fur and outer edge together. Keep the brow and forehead markings still. Stagger the other ear, leave hidden ears hidden and vary timing independently of steps, breathing, blinks and tail.`;

const daily = `ADDITIONAL DAILY MOVEMENT. A sniff or a glance toward a butterfly preserves the same facial marks. For the planned litter mound visit, cover the sand with the front paws without raising dust, spring out, dash briefly across the grass and stop. Keep face proportions and tail length through compression and extension.`;

const pads = `PAWS. A fully visible sole has four small oval toe pads, the inner two a little higher and longer, plus one separate large pad with three rounded lower lobes. Preserve individual colors, turn them with the paw and show only the visible parts.`;

const stand = `STANDING. Prepare front, left and right 45°, left and right 90° and rear views. Plant all four paws, straighten the hind legs and keep the back continuous between shoulders and hips. For a new cat use head height 100, neutral upright seated and standing height 300, foreleg 161 and hind leg 178 along the joints. Keep those lengths through flexion. Let low poses be shorter.`;

const profile = `90° PROFILE. Round the forehead above the brow, descend nearly vertically past the eye, then follow a shallow dip to a short rounded nose. Curve the small full muzzle under and slightly behind the nose, with a short raised smile only on the visible side. Tuck the chin behind the nose tip and round it smoothly into the neck. Reverse only this contour for the opposite view. Preserve that side's marks.`;

const sit = `SITTING. Use the front and both 45° and 90° seated views. Lower the hips onto folded hind legs. Both front paws rest directly on the ground. Hide the tail root behind the hips. Wrap the tail snugly around the outside of one thigh and curl its tip inward beside that hind paw. Never cross in front of or under the forepaws. Keep its side through blinks and grooming. A resting cat may look up at a bird by changing gaze.`;

const loaf = `LOAF. Lower the chest, fold elbows and wrists inward, tuck both forepaws under the chest and fold hind legs beside the belly. Keep any visible toe tips, curve the back low, wrap the tail along the flank and hold the chin above the chest even with eyes closed.`;

const sleep = `CURLED SLEEP. Sleep alone. Draw knees in and round the back into a broad arc. Nestle the head close to the hips, cheek and chin resting on stacked forepaws or the tail wrapping forward around them. Nod the head down and tilt it: forehead and crown fill the upper face, closed eyes sit below the middle of the head, the nose low, the muzzle foreshortened, only a short soft chin under the mouth. Keep cheek width; nose to chin is about one sixth of it. The lower cheek is gently pressed on the paw with no gap. Paint head and body together. Never tilt an upright frontal face and place it on the body. Eyes gently shut, nose and mouth visible. Only the flank rises slowly with breathing. Keep the same size on grass, cushion, scratcher or inside the hideaway.`;

const walk = `WALK. Start from the matching standing view. Alternate diagonal pairs of forepaw and opposite hind paw in an eight-frame loop. Planted paws stay put through weight transfer and the loop seam. Shift the shoulders and pelvis naturally. Keep head and face steady. Heel marks and sock edges follow the same leg. The tail root shifts slightly with the hips, the middle sways sideways and the tip follows a little later, keeping the previous curve through reversals and settling last. Preserve length, stripes and depth order.`;

const route = `MOVEMENT AROUND OBJECTS. Never let the body or paws pass through solid objects, including on approach, turning, departure or when hidden from view. A free scratcher or cloud cushion may be crossed on or above its upper surface, with front then hind paws clearing the edge and returning to grass. Go around a hideaway. Enter and leave through its opening only when using it. Avoid occupied or reserved places, cups and toys except for intended interaction. If blocked, pause and find another path.`;

const groom = `GROOMING. From the matching sit, keep the hips, hind paws, supporting paw and wrapped tail planted. Bend the other elbow and wrist, close the eyes, lick that paw briefly and retract the tongue. Lift the same paw past the cheek and eye to just below the same-side ear, then sweep down to the mouth. Repeat or put it back and reopen the eyes. Keep shoulder patches, forearm stripes, dots and socks on their joints. Compress inner elbow fur and follow the outer curve continuously through the wrist. No cut edges, gaps, white seams or extra paw. Reveal precisely the original cheek, chest markings and whiskers as the paw passes.`;

const water = `DRINKING. Match that cup's rim and water level. Keep paws outside, lower the shoulders and neck and bring the chin above the rim. Nose and whiskers stay dry. Only the tongue tip touching water causes ripples. Retract the tongue, lift the head and step clear of the same cup. Grooming can follow a drink or treat.`;

const house = `HIDEAWAY. Mirror the house alone. The body enters before the tail. Its front wall hides the body and tail, leaving a glimpse of the sleeping face and rounded back through the opening. Enlarge the house if needed. Never scale down the cat.`;

const scenes = {
  1: ['Walk away from the viewer, back visible. Alternate hind heels as the cat recedes.', stand, walk, route, pads],
  2: ['Sit facing straight forward.', sit],
  3: ['Sit facing screen left at 45°.', sit],
  4: ['Sit facing screen right at 45°.', sit],
  5: ['Loaf facing left.', loaf],
  6: ['Loaf facing right.', loaf],
  7: ['Curl up asleep with head on the left.', sleep],
  8: ['Curl up asleep with head on the right.', sleep],
  9: ['Walk straight toward the viewer.', stand, walk, route, pads],
  10: ['Walk diagonally toward the viewer and screen left at 45°.', stand, walk, route, pads],
  11: ['Walk diagonally toward the viewer and screen right at 45°.', stand, walk, route, pads],
  12: ['Walk left in true 90° profile.', stand, profile, walk, route, pads],
  13: ['Walk right in true 90° profile.', stand, profile, walk, route, pads],
  14: ['Toy mouse hunt from any direction, including diagonals. Crouch, fix gaze and forepaws, dilate pupils, wiggle only the rump. Push off with folded hind legs and reach forward. Iris reappears at lift-off. Land facing the target, chin flowing into neck. Brace on one forepaw and pin the stationary mouse with the other. Release it to roll and track it again.', props, route, pads],
  15: ['Groom facing front.', sit, groom],
  16: ['Groom facing left at 45°.', sit, groom],
  17: ['Groom facing right at 45°.', sit, groom],
  18: ['Churu. Stay in place in the approved loaf pose with both forepaws tucked beneath the chest from the first lick through the final frame. Support both left-facing and right-facing loaf views. Keep the current side as the treat appears, throughout the licks and as the treat disappears. Use each side’s own approved full-body loaf. Never mirror the cat or turn it toward a fixed side. Align the sachet opening and tongue to the mouth anchor for that side. Reuse the entire approved loaf artwork unchanged, including the face, chest, legs, paws and tail. Only the tongue moves during licking. Keep both paws clear of the sachet. Keep the sachet fixed on a separate layer with the opening just in front of the mouth. Extend a short pink tongue to lick only the exposed treat, then draw it back in. Pause between groups of licks. Retract the tongue after the last lick, look toward the guardian, blink slowly and purr. Keep the chest and visible toe tips still. No reaching, grasping, supporting or setting down the packet.', loaf, props],
  19: ['Drink from the cat-shaped footed cup.', props, water, route],
  20: ['Drink from the dog mug.', props, water, route],
  21: ['Bat the peanut-shaped catnip toy softly, follow it with the eyes, tap harder the second time, chase and catch it between both front paws.', props, walk, route],
  22: ['Scratch the long oval board from left or right 45°. Anchor hind paws on the board, hips high, chest halfway down toward a stretch. Pull one forepaw toward the chest as the other lifts and reaches. Alternate just before each pull ends. Start long and slow, then short and quick, e.g. two long pulls and four short ones. Keep claws hidden and paws inside the rim. Ears slightly forward, gaze ahead of the paws, tail up. Pause with both paws together and lift the head, then repeat or stand.', props, stand],
  23: ['Carry the same peanut-shaped catnip toy. Bite one rounded end with the upper lip covering the bite. The embroidered face hangs down at the far end. Lift chin and tail, take two or three high steps, then drop it between the forepaws.', props, walk, route],
  24: ['Hug the same peanut-shaped catnip toy to the chest with both front paws, roll onto the back and kick rapidly with alternating hind feet. Close the eyes and nuzzle the toy at the end.', props, pads],
  25: ['Hideaway opening on the left, sleeping head on the right.', props, house, sleep, route],
  26: ['Hideaway opening on the right, sleeping head on the left.', props, house, sleep, route],
  27: ['Petting, five variants. Front sit: lift mouth corners and blink slowly without moving the paws or tail. Left and right loaf: keep gaze direction and chin height, close the eyes and smile, then restore the expression. Left and right curled sleep: only raise and release the mouth corners. Keep the chin supported and eyes shut. Do not wake the cat.', sit, loaf, sleep],
  28: ['Stretch separately for left and right 45° on clear ground after leaving the cushion. Keep the waking side. Use five full-body poses per side at the same head scale. Anchor hind paws, pin the nearer hind paw and keep hips high. A stand, B reach both front paws diagonally ahead, C lower the chest, D close eyes and sink deeper, E rest with the chest low and the head sunk between the forelegs, the near foreleg covering the lower cheek, chin slightly lifted (pitched back, never tilted sideways) and tail tip relaxed. In E both closed eyes smile as upward arches (middle highest, like the letter n), never sagging sleeping eyes, with the mouth corners up. Show soft rounded eyelid volume: a lash line thicker in the middle and tapering at both ends, faint shading and short fur above and below, never a single thin line or a patch around the eye. Keep the shoulders slim and smooth: never raised, bulging or thicker than in the stand. Play A-B-C-D-E-D-C-B for 700, 135, 100, 135, 980, 125, 100, 125 ms respectively (2.4 s). Push up chest first, retract front paws, open eyes and return to the same stand. Keep one continuous contour from shoulder through elbow and wrist to paw at full reach. Keep the tail root embedded in and moving with the pelvis through the rise. Preserve stripes and socks on the same joints. Never slide separate paw or tail cutouts. When walking on, extend one hind leg behind on the first step.', stand],
};

// Include each shared rule once, even when several directions use it.
export function motionGuide(scene) {
  if (scene !== undefined && (!Number.isInteger(scene) || !Object.hasOwn(scenes, scene))) {
    throw new RangeError('Unknown motion scene');
  }
  const ids = scene === undefined ? Object.keys(scenes) : [scene];
  const rules = new Set([identity, ears, blink]);
  if (scene === undefined) rules.add(daily);
  const lines = ids.map(id => {
    const [description, ...details] = scenes[id];
    for (const detail of details) rules.add(detail);
    return String(id).padStart(2, '0') + '. ' + description;
  });
  return [...rules, lines.join('\n')].join('\n\n');
}
