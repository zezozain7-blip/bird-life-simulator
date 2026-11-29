// m11: object builders ported from the ChatGPT pack (user's bird-page style). Pure builders, no state. Materials are Lambert; scene3d merges them.
(function(){
var _s=12345; function R(){ _s=(_s*16807)%2147483647; return (_s-1)/2147483646; }
var TH=Object.create(THREE); TH.MeshStandardMaterial=function(o){ return new THREE.MeshLambertMaterial({color:o.color,side:o.side}); };
function sphere(g,x,y,z,rx,ry,rz,c){ var m=new THREE.Mesh(new THREE.SphereGeometry(1,12,8),new THREE.MeshLambertMaterial({color:c})); m.scale.set(rx,ry,rz); m.position.set(x,y,z); g.add(m); return m; }
function box(g,x,y,z,sx,sy,sz,c){ var m=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),new THREE.MeshLambertMaterial({color:c})); m.position.set(x,y,z); g.add(m); return m; }
function cylinder(g,yb,yt,rb,rt,c){ var m=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,yt-yb,14),new THREE.MeshLambertMaterial({color:c})); m.position.y=(yb+yt)/2; g.add(m); return m; }
var THREE_=THREE;
function createPigeonTower(styleIndex = 0) {
const group = new TH.Group();

const styles = [
{ body: 0x9b7650, brick: 0x80603f, roof: 0x765038, trim: 0xb18b60, height: 4.5, width: 1.0 },
{ body: 0xe9e2d0, brick: 0xd5cbb7, roof: 0xc5b99f, trim: 0xf5efdf, height: 4.5, width: 1.0 },
{ body: 0xa94e36, brick: 0x823c2e, roof: 0x71382d, trim: 0xc36c4d, height: 4.5, width: 1.0 },
{ body: 0xb98253, brick: 0x9b6945, roof: 0x805234, trim: 0xd09b67, height: 4.9, width: 0.86 },
{ body: 0xa47b53, brick: 0x886344, roof: 0x79553b, trim: 0xb28b60, height: 4.0, width: 1.13 }
];

const s = styles[Math.max(0, Math.min(4, Math.floor(styleIndex)))];

const tall = styleIndex === 3;
const wide = styleIndex === 4;

const baseRadius = 0.95 * s.width;
const bodyHeight = tall ? 3.85 : wide ? 2.95 : 3.45;
const levels = 9;
const levelHeight = bodyHeight / levels;

// Main tapered tower body, built from stacked rounded sections.
for (let i = 0; i < levels; i++) {
const t = i / (levels - 1);
const radius = baseRadius * (1 - t * 0.22);

sphere(
group,
0,
0.30 + i * levelHeight,
0,
radius,
levelHeight * 0.66,
radius,
i % 2 === 0 ? s.body : s.brick
);
}

// Circular foundation.
cylinder(group, 0.12, 0.15, baseRadius * 1.12, baseRadius * 1.12, s.brick);

// Decorative horizontal bands.
for (let i = 0; i < 3; i++) {
const y = 0.55 + i * (bodyHeight / 3);
const radius = baseRadius * (1 - (i / 3) * 0.16);

const band = new THREE_.Mesh(
new THREE_.TorusGeometry(radius, 0.045, 8, 40),
new THREE_.MeshStandardMaterial({
color: s.trim,
roughness: 0.9
})
);

band.position.set(0, y, 0);
band.rotation.x = Math.PI / 2;
band.castShadow = true;
group.add(band);
}

// Pigeon entrance holes arranged in circular rings.
const holeRings = wide ? 3 : 4;
const holesPerRing = wide ? 10 : 9;

for (let ring = 0; ring < holeRings; ring++) {
const y = 0.90 + ring * (bodyHeight / (holeRings + 0.2));
const verticalT = (y - 0.30) / bodyHeight;
const radius = baseRadius * (1 - verticalT * 0.22);

for (let i = 0; i < holesPerRing; i++) {
const angle = (i / holesPerRing) * Math.PI * 2;
const x = Math.sin(angle) * radius * 0.96;
const z = Math.cos(angle) * radius * 0.96;

// Dark circular inset.
sphere(
group,
x,
y,
z,
0.105 * s.width,
0.115,
0.035,
0x38291f
);

// Small raised entrance rim.
sphere(
group,
x,
y + 0.01,
z * 1.018,
0.125 * s.width,
0.135,
0.025,
s.trim
);

// Dark opening layered over the rim.
sphere(
group,
x,
y,
z * 1.045,
0.082 * s.width,
0.092,
0.018,
0x241c17
);
}
}

// Small entrance ledges below selected holes.
for (let i = 0; i < 8; i++) {
const angle = (i / 8) * Math.PI * 2;
const x = Math.sin(angle) * baseRadius * 0.96;
const z = Math.cos(angle) * baseRadius * 0.96;

box(
group,
x,
0.82,
z,
0.19,
0.045,
0.13,
s.trim
);
}

// Upper neck beneath the roof.
cylinder(
group,
bodyHeight + 0.28,
bodyHeight + 0.58,
baseRadius * 0.72,
baseRadius * 0.72,
s.brick
);

// Roof base overhang.
cylinder(
group,
bodyHeight + 0.52,
bodyHeight + 0.70,
baseRadius * 1.12,
baseRadius * 1.12,
s.roof
);

// Domed roof.
if (!tall) {
sphere(
group,
0,
bodyHeight + 0.78,
0,
baseRadius * 0.94,
wide ? 0.48 : 0.58,
baseRadius * 0.94,
s.roof
);

// Small roof crown.
sphere(
group,
0,
bodyHeight + 1.25,
0,
0.20,
0.17,
0.20,
s.trim
);
} else {
// Tall pointed clay cap.
const cap = new THREE_.Mesh(
new THREE_.ConeGeometry(baseRadius * 1.02, 1.15, 12),
new THREE_.MeshStandardMaterial({
color: s.roof,
roughness: 0.9,
metalness: 0.02
})
);

cap.position.set(0, bodyHeight + 1.22, 0);
cap.castShadow = true;
cap.receiveShadow = true;
group.add(cap);

sphere(
group,
0,
bodyHeight + 1.80,
0,
0.10,
0.13,
0.10,
s.trim
);
}

// Small decorative roof tiles.
if (styleIndex === 2 || styleIndex === 3) {
for (let i = 0; i < 12; i++) {
const angle = (i / 12) * Math.PI * 2;
sphere(
group,
Math.sin(angle) * baseRadius * 0.78,
bodyHeight + 0.95,
Math.cos(angle) * baseRadius * 0.78,
0.10,
0.07,
0.10,
s.trim
);
}
}

// Small decorative front doorway.
sphere(
group,
0,
0.48,
baseRadius * 0.99,
0.16,
0.22,
0.045,
0x33251d
);

group.name = `egyptian_pigeon_tower_${styleIndex}`;
group.userData.styleIndex = styleIndex;
group.userData.height = bodyHeight + 1.5;
group.userData.type = "pigeon_tower";

return group;
}

function createWaterTank() {
const group = new TH.Group();

const black = 0x202629;
const dark = 0x151a1c;
const lidColor = 0x30383a;

// Main upright plastic tank.
const body = new THREE_.Mesh(
new THREE_.CylinderGeometry(0.48, 0.52, 1.25, 24, 1),
new THREE_.MeshStandardMaterial({
color: black,
roughness: 0.85,
metalness: 0.05
})
);
body.position.y = 0.85;
body.castShadow = true;
body.receiveShadow = true;
group.add(body);

// Rounded shoulders.
sphere(group, 0, 1.48, 0, 0.48, 0.18, 0.48, black);

// Slightly domed lid.
sphere(group, 0, 1.64, 0, 0.43, 0.12, 0.43, lidColor);

// Lid lip.
const lidRing = new THREE_.Mesh(
new THREE_.TorusGeometry(0.43, 0.035, 8, 32),
new THREE_.MeshStandardMaterial({
color: 0x41494a,
roughness: 0.85,
metalness: 0.05
})
);
lidRing.rotation.x = Math.PI / 2;
lidRing.position.y = 1.62;
group.add(lidRing);

// Small top cap.
cylinder(group, 1.73, 1.80, 0.09, 0.09, dark);

// Horizontal molded plastic reinforcement bands.
for (const y of [0.43, 0.72, 1.02, 1.31]) {
const ring = new THREE_.Mesh(
new THREE_.TorusGeometry(0.49, 0.018, 6, 32),
new THREE_.MeshStandardMaterial({
color: 0x41494a,
roughness: 0.9
})
);
ring.rotation.x = Math.PI / 2;
ring.position.y = y;
group.add(ring);
}

// Lower outlet connection.
cylinder(group, 0.30, 0.42, 0.095, 0.095, 0x777e7c);
cylinder(group, 0.30, 0.39, 0.07, 0.07, 0x9a9e99);

// Tap body projecting forward.
box(group, 0, 0.34, 0.57, 0.16, 0.11, 0.24, 0x777f7d);
cylinder(group, 0.30, 0.43, 0.045, 0.045, 0x9b9d96);

// Tap handle.
box(group, 0, 0.51, 0.60, 0.25, 0.045, 0.055, 0xb0b3ad);
box(group, 0, 0.48, 0.60, 0.055, 0.12, 0.055, 0x777f7d);

// Tank base.
cylinder(group, 0.08, 0.18, 0.53, 0.53, 0x33393a);

group.name = "rooftop_water_tank";
group.userData.type = "water_tank";

return group;
}


function createBarrel() {
const group = new TH.Group();

const metal = 0x697477;
const darkMetal = 0x424c50;
const rust = 0x875b43;

// Main metal barrel body.
const body = new THREE_.Mesh(
new THREE_.CylinderGeometry(0.31, 0.31, 0.90, 20, 1),
new THREE_.MeshStandardMaterial({
color: metal,
roughness: 0.8,
metalness: 0.35
})
);
body.position.y = 0.48;
body.castShadow = true;
body.receiveShadow = true;
group.add(body);

// Rounded top and bottom edges.
cylinder(group, 0.90, 0.96, 0.31, 0.31, darkMetal);
cylinder(group, 0.015, 0.07, 0.31, 0.31, darkMetal);

// Two prominent metal rim rings.
for (const y of [0.23, 0.75]) {
const ring = new THREE_.Mesh(
new THREE_.TorusGeometry(0.315, 0.035, 8, 32),
new THREE_.MeshStandardMaterial({
color: darkMetal,
roughness: 0.7,
metalness: 0.5
})
);
ring.rotation.x = Math.PI / 2;
ring.position.y = y;
ring.castShadow = true;
group.add(ring);
}

// Top lid.
cylinder(group, 0.92, 0.955, 0.28, 0.28, 0x778286);

// Small filling cap.
cylinder(group, 0.96, 1.02, 0.075, 0.075, darkMetal);

// Cap grip.
box(group, 0, 1.025, 0, 0.13, 0.025, 0.035, metal);

// Subtle vertical metal ribs.
for (let i = 0; i < 8; i++) {
const angle = (i / 8) * Math.PI * 2;

const rib = box(
group,
Math.sin(angle) * 0.307,
0.48,
Math.cos(angle) * 0.307,
0.018,
0.70,
0.018,
0x899294
);

rib.rotation.y = angle;
}

// Small rust patches.
sphere(group, 0.20, 0.34, 0.22, 0.055, 0.035, 0.018, rust);
sphere(group, -0.18, 0.64, 0.23, 0.04, 0.06, 0.015, rust);

group.name = "old_metal_barrel";
group.userData.type = "barrel";

return group;
}


function createPlanterBox() {
const group = new TH.Group();

const wood = 0x94643f;
const lightWood = 0xb17d50;
const darkWood = 0x68472f;
const soil = 0x493326;

// Wooden bottom.
box(group, 0, 0.12, 0, 0.85, 0.09, 0.43, darkWood);

// Four wooden walls.
box(group, 0, 0.31, -0.205, 0.85, 0.38, 0.055, wood);
box(group, 0, 0.31, 0.205, 0.85, 0.38, 0.055, wood);
box(group, -0.40, 0.31, 0, 0.055, 0.38, 0.36, lightWood);
box(group, 0.40, 0.31, 0, 0.055, 0.38, 0.36, lightWood);

// Top wooden edge trim.
box(group, 0, 0.515, -0.21, 0.90, 0.045, 0.065, lightWood);
box(group, 0, 0.515, 0.21, 0.90, 0.045, 0.065, lightWood);
box(group, -0.42, 0.515, 0, 0.06, 0.045, 0.40, lightWood);
box(group, 0.42, 0.515, 0, 0.06, 0.045, 0.40, lightWood);

// Soil surface.
box(group, 0, 0.48, 0, 0.76, 0.035, 0.33, soil);

// Small soil clumps.
for (let i = 0; i < 12; i++) {
sphere(
group,
(R() - 0.5) * 0.68,
0.505,
(R() - 0.5) * 0.26,
0.025,
0.012,
0.025,
i % 2 === 0 ? 0x59402d : 0x38291f
);
}

// Several small plants.
const plantPositions = [
[-0.27, -0.07],
[-0.08, 0.07],
[0.12, -0.06],
[0.29, 0.08],
[0.00, 0.00]
];

for (let i = 0; i < plantPositions.length; i++) {
const [x, z] = plantPositions[i];

const height = 0.17 + R() * 0.09;

// Plant stem.
box(group, x, 0.505 + height * 0.40, z, 0.025, height * 0.8, 0.025, 0x547b39);

// Rounded leaves.
sphere(group, x - 0.055, 0.55 + height * 0.65, z, 0.075, 0.045, 0.045, 0x548b43);
sphere(group, x + 0.055, 0.57 + height * 0.65, z, 0.075, 0.045, 0.045, 0x70a64d);
sphere(group, x, 0.55 + height, z, 0.065, 0.09, 0.065, 0x3e7839);

// Additional side leaves.
sphere(group, x - 0.07, 0.57, z + 0.035, 0.06, 0.035, 0.045, 0x78a84e);
sphere(group, x + 0.07, 0.59, z - 0.035, 0.06, 0.035, 0.045, 0x477d3a);
}

// Decorative wooden corner details.
for (const x of [-0.40, 0.40]) {
for (const z of [-0.21, 0.21]) {
sphere(group, x, 0.32, z, 0.035, 0.035, 0.035, darkWood);
}
}

group.name = "rooftop_wooden_planter";
group.userData.type = "planter_box";

return group;
}

function createPalm() {
const group = new TH.Group();

const trunkColor = 0x987044;
const trunkDark = 0x795535;
const leafColors = [0x47783c, 0x568b42, 0x668f45, 0x376b37];

// Slightly curved segmented trunk.
const trunkSegments = 9;

for (let i = 0; i < trunkSegments; i++) {
const t = i / trunkSegments;
const y = 0.18 + t * 3.05;
const x = Math.sin(t * 1.7) * 0.10;
const segment = box(
group,
x,
y,
0,
0.20 - t * 0.055,
0.39,
0.20 - t * 0.055,
i % 2 === 0 ? trunkColor : trunkDark
);

segment.rotation.z = Math.sin(t * 1.7) * 0.035;

sphere(
group,
x,
y + 0.17,
0,
0.11 - t * 0.025,
0.045,
0.11 - t * 0.025,
trunkDark
);
}

// Crown center.
const crownX = Math.sin(1.7) * 0.10;
sphere(group, crownX, 3.30, 0, 0.25, 0.20, 0.25, 0x795a32);

// Long arcing palm fronds.
const frondCount = 11;

for (let i = 0; i < frondCount; i++) {
const angle = (i / frondCount) * Math.PI * 2;
const length = 1.15 + R() * 0.25;
const leafColor = leafColors[i % leafColors.length];

// Main frond divided into segments to create an arch.
for (let j = 0; j < 5; j++) {
const t = (j + 0.5) / 5;
const distance = t * length;
const y = 3.30 + 0.18 - t * t * 0.65;
const x = crownX + Math.cos(angle) * distance;
const z = Math.sin(angle) * distance;

const frond = box(
group,
x,
y,
z,
0.055,
0.035,
length / 5 + 0.025,
leafColor
);

frond.rotation.y = -angle;
frond.rotation.x = Math.sin(angle) * 0.12;
frond.rotation.z = -Math.cos(angle) * 0.12;
}

// Individual leaflets on both sides of the frond.
for (let j = 1; j <= 5; j++) {
const t = j / 6;
const distance = t * length;
const centerY = 3.45 - t * t * 0.65;

for (const side of [-1, 1]) {
const leafDistance = distance;
const x = crownX + Math.cos(angle) * leafDistance;
const z = Math.sin(angle) * leafDistance;

const leaflet = box(
group,
x + Math.cos(angle + Math.PI / 2) * side * 0.13,
centerY - 0.04,
z + Math.sin(angle + Math.PI / 2) * side * 0.13,
0.045,
0.025,
0.24 * (1 - t * 0.3),
leafColor
);

leaflet.rotation.y = -angle + side * 0.45;
leaflet.rotation.z = side * -0.35;
}
}
}

// Date clusters.
for (let i = 0; i < 7; i++) {
const angle = (i / 7) * Math.PI * 2;
sphere(
group,
crownX + Math.cos(angle) * 0.17,
3.13,
Math.sin(angle) * 0.17,
0.065,
0.09,
0.065,
0x9b6333
);
}

group.name = "date_palm";
group.userData.type = "palm";

return group;
}


function createTree() {
const group = new TH.Group();

const trunkColor = 0x795036;
const leafColors = [0x477c3c, 0x568d43, 0x679b4d];

// Short, chunky trunk.
cylinder(group, 0.05, 1.05, 0.15, 0.11, trunkColor);

// Slightly irregular trunk base.
sphere(group, 0, 0.25, 0, 0.19, 0.22, 0.19, 0x86603e);

// Main leafy canopy.
sphere(group, 0, 1.35, 0, 0.66, 0.68, 0.63, leafColors[0]);

// Two large overlapping foliage clusters.
sphere(group, -0.38, 1.48, 0.05, 0.48, 0.49, 0.48, leafColors[1]);
sphere(group, 0.38, 1.49, -0.04, 0.48, 0.50, 0.46, leafColors[2]);

// Additional rounded foliage at the crown.
sphere(group, 0, 1.87, -0.02, 0.39, 0.38, 0.40, 0x548b40);

// Small branches.
for (const side of [-1, 1]) {
const branch = box(
group,
side * 0.22,
1.02,
0,
0.09,
0.09,
0.38,
trunkColor
);
branch.rotation.z = side * -0.55;
}

group.name = "leafy_tree";
group.userData.type = "tree";

return group;
}


function createCypress() {
const group = new TH.Group();

const trunkColor = 0x705039;
const greens = [
0x254f36,
0x2b5b3a,
0x326642,
0x285439,
0x376b43
];

// Short visible trunk.
cylinder(group, 0.04, 0.55, 0.105, 0.08, trunkColor);

// Tall narrow conical foliage made from stacked spheres.
const layers = 10;

for (let i = 0; i < layers; i++) {
const t = i / (layers - 1);
const radius = 0.47 * (1 - t * 0.91);

sphere(
group,
0,
0.65 + i * 0.27,
0,
radius,
0.34,
radius,
greens[i % greens.length]
);
}

// Rounded pointed crown.
sphere(group, 0, 3.35, 0, 0.055, 0.18, 0.055, 0x285439);

// Small foliage protrusions for natural variation.
for (let i = 0; i < 8; i++) {
const t = i / 8;
const y = 0.95 + t * 1.9;
const radius = 0.43 * (1 - t * 0.75);

for (const side of [-1, 1]) {
sphere(
group,
side * radius * 0.65,
y,
(i % 2 === 0 ? 0.08 : -0.08),
radius * 0.38,
0.22,
radius * 0.38,
greens[(i + 2) % greens.length]
);
}
}

group.name = "cypress_tree";
group.userData.type = "cypress";

return group;
}


function createBush() {
const group = new TH.Group();

const greens = [
0x477d3c,
0x568b43,
0x67994b
];

// Three overlapping rounded foliage clusters.
sphere(group, 0, 0.31, 0, 0.40, 0.34, 0.38, greens[0]);
sphere(group, -0.22, 0.34, 0.02, 0.29, 0.29, 0.30, greens[1]);
sphere(group, 0.22, 0.34, -0.02, 0.29, 0.29, 0.30, greens[2]);

// Top foliage cluster.
sphere(group, 0, 0.56, 0, 0.27, 0.25, 0.27, greens[1]);

// Small leaf-like details.
for (let i = 0; i < 6; i++) {
const angle = (i / 6) * Math.PI * 2;

sphere(
group,
Math.cos(angle) * 0.28,
0.38 + (i % 2) * 0.10,
Math.sin(angle) * 0.28,
0.10,
0.09,
0.10,
greens[i % greens.length]
);
}

group.name = "rooftop_bush";
group.userData.type = "bush";

return group;
}

function createRug() {
const group = new TH.Group();

const baseColor = 0x9b4935;
const cream = 0xe8c99a;
const gold = 0xc99a50;
const dark = 0x542f2b;
const teal = 0x47766c;

// Flat rug base.
box(group, 0, 0.025, 0, 1.15, 0.045, 0.78, baseColor);

// Outer decorative borders.
for (const z of [-0.34, 0.34]) {
box(group, 0, 0.052, z, 1.08, 0.012, 0.035, gold);
box(group, 0, 0.054, z * 0.88, 1.08, 0.012, 0.018, cream);
}

for (const x of [-0.53, 0.53]) {
box(group, x, 0.052, 0, 0.035, 0.012, 0.65, gold);
box(group, x * 0.91, 0.054, 0, 0.018, 0.012, 0.65, cream);
}

// Horizontal patterned stripes.
for (let i = 0; i < 5; i++) {
box(
group,
0,
0.054,
-0.22 + i * 0.11,
0.91,
0.012,
0.018,
i % 2 === 0 ? cream : gold
);
}

// Central geometric diamond pattern.
const diamondPositions = [-0.32, -0.16, 0, 0.16, 0.32];

for (let i = 0; i < diamondPositions.length; i++) {
const x = diamondPositions[i];

const diamond1 = box(
group,
x,
0.063,
0,
0.10,
0.012,
0.10,
i % 2 === 0 ? gold : cream
);
diamond1.rotation.y = Math.PI / 4;

const diamond2 = box(
group,
x,
0.073,
0,
0.045,
0.012,
0.045,
teal
);
diamond2.rotation.y = Math.PI / 4;
}

// Small side motifs.
for (const x of [-0.43, 0.43]) {
for (const z of [-0.20, 0.20]) {
const motif = box(
group,
x,
0.065,
z,
0.075,
0.012,
0.075,
cream
);
motif.rotation.y = Math.PI / 4;
}
}

// Short decorative fringe at both ends.
for (const side of [-1, 1]) {
for (let i = 0; i < 9; i++) {
box(
group,
side * 0.59,
0.025,
-0.31 + i * 0.078,
0.07,
0.025,
0.025,
cream
);
}
}

group.name = "egyptian_rooftop_rug";
group.userData.type = "rug";

return group;
}


function createParasol() {
const group = new TH.Group();

const poleColor = 0x795235;
const colors = [0xc84c37, 0xf0d9a4];

// Tilted central pole.
const pole = box(
group,
0,
1.05,
0,
0.065,
2.05,
0.065,
poleColor
);
pole.rotation.z = -0.10;

// Pole base.
sphere(group, 0.10, 0.08, 0, 0.20, 0.09, 0.20, 0x77716a);

// Canopy center hub.
sphere(group, 0.10, 2.08, 0, 0.13, 0.10, 0.13, poleColor);

// Eight alternating canopy panels.
const panelCount = 8;
const radius = 0.95;
const canopyY = 2.00;

for (let i = 0; i < panelCount; i++) {
const angle = (i / panelCount) * Math.PI * 2;
const middleAngle = angle + Math.PI / panelCount;

const panel = new THREE_.Mesh(
new THREE_.ConeGeometry(radius, 0.38, 4, 1, true, angle, Math.PI / 4),
new THREE_.MeshStandardMaterial({
color: colors[i % 2],
roughness: 0.85,
metalness: 0.02,
side: THREE_.DoubleSide
})
);

panel.position.set(0.10, canopyY, 0);
panel.rotation.y = -middleAngle;
panel.scale.set(1, 1, 1);
panel.castShadow = true;
panel.receiveShadow = true;
group.add(panel);
}

// Decorative scalloped canopy edge.
for (let i = 0; i < panelCount; i++) {
const angle = (i / panelCount) * Math.PI * 2;

sphere(
group,
0.10 + Math.cos(angle) * radius,
1.81,
Math.sin(angle) * radius,
0.12,
0.045,
0.12,
colors[i % 2]
);
}

// Small top finial.
sphere(group, 0.10, 2.27, 0, 0.07, 0.13, 0.07, 0xd0a35c);

// Radial support ribs.
for (let i = 0; i < panelCount; i++) {
const angle = (i / panelCount) * Math.PI * 2;

const rib = box(
group,
0.10 + Math.cos(angle) * radius * 0.48,
1.91,
Math.sin(angle) * radius * 0.48,
0.025,
0.025,
radius,
poleColor
);

rib.rotation.y = -angle;
}

group.name = "rooftop_parasol";
group.userData.type = "parasol";

return group;
}


function createStairHouse() {
const group = new TH.Group();

const wallColor = 0xd6c4a4;
const trimColor = 0xb59a76;
const dark = 0x49362c;
const doorColor = 0x765039;

// Main stairwell room.
box(group, 0, 1.05, 0, 1.65, 2.10, 1.45, wallColor);

// Flat rooftop roof slab.
box(group, 0, 2.13, 0, 1.82, 0.13, 1.62, trimColor);

// Roof edge trim.
box(group, 0, 2.22, -0.78, 1.85, 0.07, 0.08, wallColor);
box(group, 0, 2.22, 0.78, 1.85, 0.07, 0.08, wallColor);
box(group, -0.88, 2.22, 0, 0.08, 0.07, 1.55, wallColor);
box(group, 0.88, 2.22, 0, 0.08, 0.07, 1.55, wallColor);

// Front doorway dark recess.
box(group, 0, 0.79, 0.735, 0.48, 1.48, 0.025, dark);

// Door panel.
box(group, 0, 0.76, 0.765, 0.40, 1.40, 0.035, doorColor);

// Door frame.
box(group, -0.26, 0.80, 0.79, 0.065, 1.55, 0.07, trimColor);
box(group, 0.26, 0.80, 0.79, 0.065, 1.55, 0.07, trimColor);
box(group, 0, 1.59, 0.79, 0.58, 0.075, 0.07, trimColor);

// Door handle.
sphere(group, 0.14, 0.77, 0.81, 0.035, 0.035, 0.025, 0xd1aa65);

// Small side window.
box(group, 0.84, 1.42, -0.12, 0.035, 0.43, 0.48, dark);
box(group, 0.87, 1.42, -0.12, 0.025, 0.35, 0.40, 0x8bb5c3);

// Window frame.
box(group, 0.89, 1.42, -0.12, 0.05, 0.49, 0.055, trimColor);
box(group, 0.89, 1.42, 0.12, 0.05, 0.49, 0.055, trimColor);
box(group, 0.89, 1.42, -0.12, 0.05, 0.055, 0.48, trimColor);
box(group, 0.89, 1.42, -0.12, 0.05, 0.055, 0.48, trimColor);

// Window crossbars.
box(group, 0.92, 1.42, -0.12, 0.025, 0.35, 0.025, 0xffffff);
box(group, 0.92, 1.42, -0.12, 0.025, 0.025, 0.35, 0xffffff);

// Staircase along the front side.
const stepCount = 7;
const stepWidth = 0.66;
const stepDepth = 0.24;
const stepHeight = 0.22;

for (let i = 0; i < stepCount; i++) {
const height = (i + 1) * stepHeight;

box(
group,
0,
height / 2,
0.90 + i * stepDepth,
stepWidth,
height,
stepDepth,
i % 2 === 0 ? trimColor : wallColor
);

// Front edge of each step.
box(
group,
0,
height,
0.90 + i * stepDepth + stepDepth * 0.48,
stepWidth + 0.035,
0.045,
0.045,
0xc7ae8a
);
}

// Stair side walls.
box(group, -0.38, 0.60, 1.60, 0.08, 1.20, 1.75, wallColor);
box(group, 0.38, 0.60, 1.60, 0.08, 1.20, 1.75, wallColor);

// Small decorative ventilation opening.
box(group, -0.30, 1.88, 0.74, 0.20, 0.12, 0.025, dark);

group.name = "egyptian_rooftop_stair_house";
group.userData.type = "stair_house";

return group;
}

window.BLS_GPT={tower:createPigeonTower,tank:createWaterTank,barrel:createBarrel,planter:createPlanterBox,palm:createPalm,tree:createTree,cypress:createCypress,bush:createBush,rug:createRug,parasol:createParasol,stairhouse:createStairHouse};
})();
