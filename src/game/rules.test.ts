import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const htmlPath = path.resolve(process.cwd(), 'index.html');
const html = fs.readFileSync(htmlPath, 'utf8');
const match = html.match(/\/\/ === PURE_RULES_START ===([\s\S]*?)\/\/ === PURE_RULES_END ===/);
if (!match) {
  throw new Error('PURE_RULES block not found in index.html');
}

const sandbox: Record<string, unknown> = {};
vm.runInNewContext(
  `${match[1]}
  this.rules = {
    WORLD_W, WORLD_H, WORLD_W_P4, WORLD_H_P4, CAVE_W, CAVE_H, getWorldDims,
    clamp, dist, angleDiff, pointInPolygon, distToSegment,
    isPointInLanternBeam, isBridgeIlluminated, isShelteredFromWind,
    stepWindState, computeLanternDelta, canAwakenForestGuardian, checkDefeatState,
    canAlignGreatLighthouse, getSeaCurrent, isInAbyssalFog,
    resolveMageFacing, computeWalkFrame, computeRowingStroke,
    INTERACTION_RADIUS_MIN, BOAT_BOARD_RADIUS, resolveNearbyAction,
    normalizeMoveDirection,
    selectSpriteFrameIndex, computeCrossfadeBlend, selectMageSpriteFrame, selectEnemySpriteFrame,
    computeEnemyDamageFromFlare, computeEnemyAnimPose, computeObjectivesStatus,
    SPELL_CONFIG, findAutoAimTarget, findNearestEnemyAhead, steerHomingVelocity, computeSpellDamage, computeBeamStepDamage,
    computePhase2Damage, computeQueenPhase, ISLAND_GUIDE_ORDER_P2, computeIslandGuideRoute,
    computeParallaxOffset, computeEntityDepthProfile, expDamp, computeRenderQualityTier, computeSceneLightProfile,
    P4_ROOMS, P4_CORRIDORS, P4_BOOKSHELVES, isPointInPhase4Floor, pointCollidesPhase4Solid, getPhase4RoomAt,
    computeArchivistPhase, canOpenPhase4HeartGate
  };`,
  sandbox
);

const rules = sandbox.rules as {
  WORLD_W: number;
  WORLD_H: number;
  pointInPolygon: (px: number, py: number, pts: { x: number; y: number }[]) => boolean;
  distToSegment: (px: number, py: number, x1: number, y1: number, x2: number, y2: number) => number;
  isPointInLanternBeam: (px: number, py: number, ox: number, oy: number, aim: number, range: number, halfCone: number) => boolean;
  isBridgeIlluminated: (b: { x1: number; y1: number; x2: number; y2: number }, ox: number, oy: number, aim: number, energy: number) => boolean;
  isShelteredFromWind: (px: number, py: number, wx: number, wy: number, rocks: { x: number; y: number; radius: number }[]) => boolean;
  stepWindState: (w: { phase: string; timer: number; intensity: number; dirX: number; dirY: number; sheltered: boolean }, dt: number) => { phase: string; timer: number; intensity: number };
  computeLanternDelta: (p: { dt: number; inSafeZone?: boolean; recharging: boolean; inBoat: boolean; inWindGust: boolean; windSheltered: boolean; inAbyssalFog: boolean; inCave: boolean }) => number;
  canAwakenForestGuardian: (distToGuardian: number, lanternEnergy: number) => boolean;
  checkDefeatState: (lanternEnergy: number, fogIntegrity: number, hearts?: number) => string | null;
  canAlignGreatLighthouse: (symbols: string[], bossDefeated?: boolean) => boolean;
  isInAbyssalFog: (x: number, y: number, zone: string) => boolean;
  resolveMageFacing: (vx: number, vy: number, aimAngle: number, prevFacing: string) => string;
  computeWalkFrame: (walkCycle: number, isMoving: boolean) => number;
  computeRowingStroke: (oarPhase: number, isRowing: boolean) => { sweep: number; dip: number; submerged: boolean; bodyLean: number; oarAngle: number };
  INTERACTION_RADIUS_MIN: number;
  BOAT_BOARD_RADIUS: number;
  resolveNearbyAction: (
    player: { x: number; y: number; zone: string; inBoat: boolean },
    interactables: Array<{ id: string; zone: string; kind: string; x: number; y: number; radius: number; title: string; prompt: string; activated?: boolean; awakened?: boolean }>,
    islands: Array<{ name: string; dock?: { x: number; y: number; angle: number; boatAnchor: { x: number; y: number }; landPoint: { x: number; y: number } } }>,
    boat: { x: number; y: number; angle: number },
    symbolsCollected: string[],
    bossDefeated?: boolean
  ) => { type: string; prompt: string; item?: { id: string } } | null;
  normalizeMoveDirection: (code: string, key: string) => string | null;
  selectSpriteFrameIndex: (timeSec: number, fps: number, frameCount: number) => number;
  computeCrossfadeBlend: (timeSec: number, fps: number, frameCount: number) => { idxA: number; idxB: number; mix: number };
  selectMageSpriteFrame: (facing: string, isMoving: boolean, timeSec: number, opts?: Record<string, unknown>) => string;
  selectEnemySpriteFrame: (type: string, timeSec: number, phase?: number, flags?: Record<string, unknown>) => string;
  computeEnemyDamageFromFlare: (enemyType: string, isStunned: boolean, coreExposed: boolean) => { hit: boolean; damage: number; blockedReason: string | null };
  computeEnemyAnimPose: (type: string, time: number, phase: number, flags?: Record<string, unknown>) => {
    offsetX: number; bobY: number; rot: number; scaleX: number; scaleY: number; vortexAngle: number; corePulse: number; alpha: number;
  };
  computeObjectivesStatus: (state: Record<string, unknown>) => Array<{ id: string; label: string; done: boolean; progress: string }>;
  SPELL_CONFIG: {
    raio: { damage: number; cooldown: number; range: number; coneHalf: number };
    flecha: { damage: number; cooldown: number; speed: number; range: number; radius: number };
    jato: { dps: number; range: number; halfWidth: number; bossTickInterval: number };
    orbe: { damage: number; cooldown: number; speed: number; range: number; hitRadius: number; aoeRadius: number };
  };
  findAutoAimTarget: (
    player: { x: number; y: number; zone: string },
    enemies: Array<{ id: string; x: number; y: number; zone: string; hp: number; dying?: boolean; radius?: number }>,
    maxRange: number
  ) => { id: string } | null;
  findNearestEnemyAhead: (
    player: { x: number; y: number; zone: string },
    enemies: Array<{ id: string; x: number; y: number; zone: string; hp: number; dying?: boolean; radius?: number }>,
    aimAngle: number,
    maxRange: number,
    coneHalf: number,
    allowFallbackAll?: boolean
  ) => { id: string } | null;
  steerHomingVelocity: (
    pr: { x: number; y: number; vx: number; vy: number },
    target: { x: number; y: number; hp: number; dying?: boolean } | null,
    speed?: number
  ) => { vx: number; vy: number };
  computeSpellDamage: (
    enemyType: string,
    rawDamage: number,
    coreExposed: boolean
  ) => { hit: boolean; damage: number; blockedReason: string | null };
  computeBeamStepDamage: (dt: number, dps?: number) => number;
  computePhase2Damage: (
    enemyType: string,
    source: string,
    rawDamage: number,
    ctx?: Record<string, unknown>
  ) => { hit: boolean; damage: number; blockedReason: string | null };
  computeQueenPhase: (hp: number, maxHp?: number) => number;
  ISLAND_GUIDE_ORDER_P2: Array<{ id: string; shortName: string; hint: string }>;
  computeIslandGuideRoute: (
    chapter: number,
    player: { x: number; y: number },
    islands: Array<{ id: string; name: string; center: { x: number; y: number }; radius?: number; dock?: { x: number; y: number } }>,
    visitedIds?: string[],
    bossDefeated?: boolean
  ) => {
    steps: Array<{ order: number; id: string; name: string; visited: boolean; isNext: boolean; distanceMeters: number; angle: number }>;
    nextTarget: { order: number; id: string; name: string; distanceMeters: number; angle: number } | null;
    completedCount: number;
    totalCount: number;
  };
  computeParallaxOffset: (camX: number, camY: number, time: number, factor: number, driftX?: number, driftY?: number) => { x: number; y: number };
  computeEntityDepthProfile: (entityType: string, chapter: number, opts?: { onWater?: boolean; onMirrorLake?: boolean; tideLevel?: number }) => {
    enhanced: boolean;
    contactShadowY: number;
    shadowRx: number;
    shadowRy: number;
    shadowAlpha: number;
    aoRx: number;
    aoRy: number;
    aoAlpha: number;
    reflectionAlpha: number;
    reflectionScaleY: number;
    reflectionOffsetY: number;
    reflectionBottomTrim?: number;
    reflectionSheen?: number;
    waterRipple: boolean;
    seamVeilAlpha: number;
  };
  expDamp: (current: number, target: number, lambda: number, dt: number) => number;
  computeRenderQualityTier: (viewW: number, viewH: number, isTouch?: boolean) => {
    isMobile: boolean;
    maxDpr: number;
    reflectionSlices: number;
    glintStep: number;
    fgMistBanks: number;
    fgMistPlumes: number;
    fgMotes: number;
    seaHazeStepX: number;
    seaHazeStepY: number;
  };
  computeSceneLightProfile: (x: number, y: number, chapter: number, zone: string, opts?: { inSafePort?: boolean; inSilenceZone?: boolean; onMirrorLake?: boolean; onWater?: boolean }) => {
    zoneKey: string;
    keyColor: number[];
    keyAlpha: number;
    shadeColor: number[];
    shadeAlpha: number;
    rimColor: number[];
    rimAlpha: number;
    dustColor: string;
    printColor: string;
    wet: boolean;
  };
};

test('pointInPolygon detects interior and exterior points accurately', () => {
  const square = [
    { x: 0, y: 0 },
    { x: 100, y: 0 },
    { x: 100, y: 100 },
    { x: 0, y: 100 },
  ];
  assert.equal(rules.pointInPolygon(50, 50, square), true);
  assert.equal(rules.pointInPolygon(150, 50, square), false);
});

test('Amber Lantern beam anchors phantom bridges only when aimed with energy', () => {
  const bridge = { x1: 200, y1: 100, x2: 320, y2: 100 };
  assert.equal(rules.isBridgeIlluminated(bridge, 100, 100, 0, 80), true);
  assert.equal(rules.isBridgeIlluminated(bridge, 100, 100, Math.PI, 80), false);
  assert.equal(rules.isBridgeIlluminated(bridge, 100, 100, 0, 0), false);
});

test('Wind cycle progresses calm -> telegraph -> gust -> calm and rocks shelter leeward side', () => {
  let wind = { phase: 'calm', timer: 0.5, intensity: 0, dirX: -1, dirY: 0, sheltered: false };
  wind = { ...wind, ...rules.stepWindState(wind, 0.6) };
  assert.equal(wind.phase, 'telegraph');
  wind = { ...wind, ...rules.stepWindState(wind, 2.5) };
  assert.equal(wind.phase, 'gust');
  assert.ok(wind.intensity > 0);

  const rocks = [{ x: 500, y: 500, radius: 30 }];
  // Wind blows west (-1, 0), so standing to the west (x = 430) is sheltered behind the rock
  assert.equal(rules.isShelteredFromWind(430, 500, -1, 0, rocks), true);
  // Standing upwind (x = 570) is exposed
  assert.equal(rules.isShelteredFromWind(570, 500, -1, 0, rocks), false);
});

test('Lantern energy recharges faster in Porto de Magos Safe Zone and drains under exposed wind gusts', () => {
  const safeZoneRecharge = rules.computeLanternDelta({
    dt: 1, inSafeZone: true, recharging: false, inBoat: false, inWindGust: true, windSheltered: false, inAbyssalFog: true, inCave: false,
  });
  const recharge = rules.computeLanternDelta({
    dt: 1, recharging: true, inBoat: false, inWindGust: false, windSheltered: false, inAbyssalFog: false, inCave: false,
  });
  assert.ok(safeZoneRecharge > recharge);
  assert.ok(recharge > 25);

  const calmDrain = rules.computeLanternDelta({
    dt: 1, recharging: false, inBoat: false, inWindGust: false, windSheltered: false, inAbyssalFog: false, inCave: false,
  });
  const gustExposedDrain = rules.computeLanternDelta({
    dt: 1, recharging: false, inBoat: false, inWindGust: true, windSheltered: false, inAbyssalFog: false, inCave: false,
  });
  const gustShelteredDrain = rules.computeLanternDelta({
    dt: 1, recharging: false, inBoat: false, inWindGust: true, windSheltered: true, inAbyssalFog: false, inCave: false,
  });

  assert.ok(calmDrain < 0);
  assert.ok(gustExposedDrain < calmDrain * 5);
  assert.equal(gustShelteredDrain, calmDrain);
});

test('Forest Guardian awakens peacefully only when nearby with lit lantern', () => {
  assert.equal(rules.canAwakenForestGuardian(160, 70), true);
  assert.equal(rules.canAwakenForestGuardian(275, 20), true);
  assert.equal(rules.canAwakenForestGuardian(320, 90), false);
  assert.equal(rules.canAwakenForestGuardian(120, 0), false);
});

test('Defeat and Great Lighthouse Victory conditions trigger accurately', () => {
  assert.equal(rules.checkDefeatState(0, 100), 'flame');
  assert.equal(rules.checkDefeatState(50, 0), 'fog');
  assert.equal(rules.checkDefeatState(40, 80), null);

  assert.equal(rules.canAlignGreatLighthouse(['veil', 'breeze']), false);
  assert.equal(rules.canAlignGreatLighthouse(['veil', 'breeze', 'depths']), true);
  assert.equal(rules.isInAbyssalFog(50, 500, 'archipelago'), true);
  assert.equal(rules.isInAbyssalFog(1600, 1300, 'archipelago'), false);
  assert.equal(rules.isInAbyssalFog(50, 50, 'cave'), false);
});

test('Mage animation resolves 4 walk directions, 4-frame stride cycle, and rowing oar stroke phases', () => {
  assert.equal(rules.resolveMageFacing(0, 120, 0, 'up'), 'down');
  assert.equal(rules.resolveMageFacing(0, -120, 0, 'down'), 'up');
  assert.equal(rules.resolveMageFacing(-120, 0, 0, 'down'), 'left');
  assert.equal(rules.resolveMageFacing(120, 0, 0, 'down'), 'right');
  assert.equal(rules.resolveMageFacing(0, 0, 0, 'left'), 'left');

  assert.equal(rules.computeWalkFrame(0.2, true), 0);
  assert.equal(rules.computeWalkFrame(1.4, true), 1);
  assert.equal(rules.computeWalkFrame(2.7, true), 2);
  assert.equal(rules.computeWalkFrame(3.9, true), 3);
  assert.equal(rules.computeWalkFrame(4.1, true), 0);
  assert.equal(rules.computeWalkFrame(2.9, false), 1);

  const dip = rules.computeRowingStroke(0, true);
  assert.equal(dip.submerged, true);
  const lift = rules.computeRowingStroke(Math.PI, true);
  assert.equal(lift.submerged, false);
  const pull = rules.computeRowingStroke(Math.PI * 0.5, true);
  assert.ok(pull.oarAngle > 0.5);
  assert.ok(pull.bodyLean < -3);
  const idle = rules.computeRowingStroke(1.2, false);
  assert.equal(idle.submerged, false);
  assert.equal(idle.oarAngle, 0);
});

test('Interactables use generous boat-equivalent radius and prompt priority never drops monoliths or lighthouses', () => {
  assert.ok(rules.INTERACTION_RADIUS_MIN >= rules.BOAT_BOARD_RADIUS);

  const interactables = [
    { id: 'starter_monolith', zone: 'archipelago', kind: 'monolith', x: 1600, y: 1810, radius: 145, title: 'Monólito da Memória', prompt: '[E] Inspecionar Monólito da Memória', activated: false },
    { id: 'starter_lighthouse', zone: 'archipelago', kind: 'lighthouse', x: 1715, y: 1705, radius: 145, title: 'Farol do Cais', prompt: '[E] Acender Farol do Cais', activated: false },
    { id: 'crystal_relic', zone: 'cave', kind: 'relic', x: 875, y: 335, radius: 70, title: 'Relíquia de Cristal', prompt: '[E] Registrar Relíquia de Cristal', activated: false }
  ];
  const islands = [
    { name: 'Ilha Inicial', dock: { x: 1600, y: 1612, angle: -Math.PI / 2, boatAnchor: { x: 1600, y: 1545 }, landPoint: { x: 1600, y: 1658 } } }
  ];
  const boat = { x: 1600, y: 1545, angle: -Math.PI / 2 };

  // Standing 125px away from the center monolith still triggers prompt generously
  const nearMonolith = rules.resolveNearbyAction({ x: 1600, y: 1935, zone: 'archipelago', inBoat: false }, interactables, islands, boat, []);
  assert.equal(nearMonolith?.type, 'interactable');
  assert.equal(nearMonolith?.item?.id, 'starter_monolith');
  assert.match(nearMonolith?.prompt || '', /Monólito da Memória/);

  // Standing 120px from a cave relic whose raw radius is 70 still works thanks to INTERACTION_RADIUS_MIN
  const nearRelic = rules.resolveNearbyAction({ x: 875, y: 455, zone: 'cave', inBoat: false }, interactables, islands, boat, []);
  assert.equal(nearRelic?.type, 'interactable');
  assert.equal(nearRelic?.item?.id, 'crystal_relic');

  // Standing near northern dock prioritizes boarding the boat
  const nearBoat = rules.resolveNearbyAction({ x: 1600, y: 1640, zone: 'archipelago', inBoat: false }, interactables, islands, boat, []);
  assert.equal(nearBoat?.type, 'board_boat');
  assert.match(nearBoat?.prompt || '', /Embarcar no Barco a Remo/);

  // Movement key normalization handles both e.code and e.key across WASD & Arrows
  assert.equal(rules.normalizeMoveDirection('KeyW', 'w'), 'up');
  assert.equal(rules.normalizeMoveDirection('', 'W'), 'up');
  assert.equal(rules.normalizeMoveDirection('ArrowDown', 'ArrowDown'), 'down');
  assert.equal(rules.normalizeMoveDirection('', 'a'), 'left');
  assert.equal(rules.normalizeMoveDirection('KeyD', 'd'), 'right');
  assert.equal(rules.normalizeMoveDirection('KeyE', 'e'), null);
});

test('Phase 1 combat: Clarão Dourado damage, Pulse stun bonus, Boss core gate, and 3 Light Hearts defeat', () => {
  assert.deepEqual({ ...rules.computeEnemyDamageFromFlare('vulto', false, false) }, { hit: true, damage: 1, blockedReason: null });
  assert.deepEqual({ ...rules.computeEnemyDamageFromFlare('corvo', false, false) }, { hit: true, damage: 1, blockedReason: null });
  // Sentinela takes 1 damage normally (3 Clarões) or 1.5 when stunned (Pulse + 2 Clarões = 3)
  assert.equal(rules.computeEnemyDamageFromFlare('sentinela', false, false).damage, 1);
  assert.equal(rules.computeEnemyDamageFromFlare('sentinela', true, false).damage, 1.5);
  // Boss Devorador blocks Clarão unless Astrolabe Pulse exposed its golden core
  assert.deepEqual({ ...rules.computeEnemyDamageFromFlare('devorador', false, false) }, { hit: false, damage: 0, blockedReason: 'core_hidden' });
  assert.deepEqual({ ...rules.computeEnemyDamageFromFlare('devorador', false, true) }, { hit: true, damage: 1, blockedReason: null });

  // Defeat triggers when Light Hearts reach 0
  assert.equal(rules.checkDefeatState(80, 90, 0), 'hearts');
  assert.equal(rules.checkDefeatState(80, 90, 3), null);

  // Great Lighthouse requires 3 symbols AND Boss Devorador defeated
  assert.equal(rules.canAlignGreatLighthouse(['veil', 'breeze', 'depths'], false), false);
  assert.equal(rules.canAlignGreatLighthouse(['veil', 'breeze', 'depths'], true), true);
});

test('Enemy animation poses animate distinctly over time and fade smoothly on death', () => {
  const v0 = rules.computeEnemyAnimPose('vulto', 0.1, 0);
  const v1 = rules.computeEnemyAnimPose('vulto', 0.7, 0);
  assert.notEqual(v0.bobY, v1.bobY);

  const cIdle = rules.computeEnemyAnimPose('corvo', 0.2, 0, { attacking: false });
  const cDive = rules.computeEnemyAnimPose('corvo', 0.2, 0, { attacking: true });
  assert.notEqual(cIdle.rot, cDive.rot);

  const sMove = rules.computeEnemyAnimPose('sentinela', 0.4, 0, { moving: true, walkPhase: 1.4 });
  assert.ok(Math.abs(sMove.rot) > 0.05);

  const boss = rules.computeEnemyAnimPose('devorador', 1.0, 0, { coreExposed: true });
  assert.ok(boss.vortexAngle > 1.0);
  assert.ok(boss.corePulse >= 0 && boss.corePulse <= 1);

  const dyingMid = rules.computeEnemyAnimPose('vulto', 1.0, 0, { dyingProgress: 0.5 });
  assert.ok(dyingMid.alpha < 0.55 && dyingMid.alpha > 0.45);
  assert.ok(dyingMid.scaleX < 0.8);

  // Unified sprite frame selector cycles cleanly when multiple frames are registered
  assert.equal(rules.selectSpriteFrameIndex(0.0, 6, 1), 0);
  assert.equal(rules.selectSpriteFrameIndex(0.0, 6, 4), 0);
  assert.equal(rules.selectSpriteFrameIndex(0.2, 6, 4), 1);
  assert.equal(rules.selectSpriteFrameIndex(0.55, 6, 4), 3);
  assert.equal(rules.selectSpriteFrameIndex(0.7, 6, 4), 0);
});

test('HUD Objectives checklist tracks all 7 formal expedition goals', () => {
  const initial = rules.computeObjectivesStatus({
    interactables: [
      { id: 'starter_lighthouse', activated: false },
      { id: 'forest_guardian', awakened: false },
    ],
    journal: Array.from({ length: 15 }, () => ({ discovered: false })),
    symbolsCollected: [],
    mappedIslands: [],
    bossDefeated: false,
    victoryTriggered: false,
  });
  assert.equal(initial.length, 7);
  assert.equal(initial.filter((o) => o.done).length, 0);

  const complete = rules.computeObjectivesStatus({
    interactables: [
      { id: 'starter_lighthouse', activated: true },
      { id: 'forest_guardian', awakened: true },
    ],
    journal: Array.from({ length: 15 }, () => ({ discovered: true })),
    symbolsCollected: ['veil', 'breeze', 'depths'],
    mappedIslands: ['ruins', 'winds', 'submerged'],
    bossDefeated: true,
    victoryTriggered: true,
  });
  assert.equal(complete.length, 7);
  assert.equal(complete.filter((o) => o.done).length, 7);
});

test('Phase 2 sprite-frame selectors cycle all 6 mage frames, all 12 enemy frames by state, and scenery crossfades', () => {
  // Mage front/side walking cycles mage_walk_01..04
  const frontSeen = new Set<string>();
  for (let c = 0; c < 4; c += 0.9) {
    frontSeen.add(rules.selectMageSpriteFrame('down', true, c, { walkCycle: c }));
  }
  assert.deepEqual([...frontSeen].sort(), ['mage_walk_01', 'mage_walk_02', 'mage_walk_03', 'mage_walk_04']);

  // Mage north/up walking cycles mage_walk_05..06
  const backSeen = new Set<string>();
  for (let c = 0; c < 4; c += 0.9) {
    backSeen.add(rules.selectMageSpriteFrame('up', true, c, { walkCycle: c }));
  }
  assert.deepEqual([...backSeen].sort(), ['mage_walk_05', 'mage_walk_06']);

  // Mage idle breathing alternates 01..02; rowing cycles frames
  assert.equal(rules.selectMageSpriteFrame('down', false, 0.0), 'mage_walk_01');
  assert.equal(rules.selectMageSpriteFrame('down', false, 0.6), 'mage_walk_02');
  assert.match(rules.selectMageSpriteFrame('right', true, 0.5, { inBoat: true, isRowing: true, oarPhase: 1.5 }), /^mage_walk_0[1-4]$/);

  // Vulto cycles 01..03 and favors 03 when dying
  const vultoSeen = new Set<string>();
  for (let t = 0; t < 2; t += 0.2) vultoSeen.add(rules.selectEnemySpriteFrame('vulto', t, 0));
  assert.deepEqual([...vultoSeen].sort(), ['vulto_01', 'vulto_02', 'vulto_03']);
  assert.equal(rules.selectEnemySpriteFrame('vulto', 0.2, 0, { dying: true }), 'vulto_03');

  // Corvo flaps across 01, 02, 03
  const corvoSeen = new Set<string>();
  for (let t = 0; t < 1.2; t += 0.1) corvoSeen.add(rules.selectEnemySpriteFrame('corvo', t, 0));
  assert.deepEqual([...corvoSeen].sort(), ['corvo_01', 'corvo_02', 'corvo_03']);

  // Sentinela walks with 01/02 and switches to 03 (cyan sparks) when attacking
  assert.equal(rules.selectEnemySpriteFrame('sentinela', 0.1, 0, { moving: true, walkPhase: 0.2 }), 'sentinela_01');
  assert.equal(rules.selectEnemySpriteFrame('sentinela', 0.1, 0, { moving: true, walkPhase: 1.5 }), 'sentinela_02');
  assert.equal(rules.selectEnemySpriteFrame('sentinela', 0.1, 0, { attacking: true }), 'sentinela_03');

  // Boss Devorador shows 01 calm, 02 when core exposed, 03 when sweeping tentacles
  assert.equal(rules.selectEnemySpriteFrame('devorador', 0.0, 0, { coreExposed: false, sweeping: false }), 'devorador_01');
  assert.equal(rules.selectEnemySpriteFrame('devorador', 0.0, 0, { coreExposed: true, sweeping: false }), 'devorador_02');
  assert.equal(rules.selectEnemySpriteFrame('devorador', 0.0, 0, { coreExposed: false, sweeping: true }), 'devorador_03');

  // Smooth crossfade blend for scenery layers
  const xf0 = rules.computeCrossfadeBlend(0.0, 1.0, 3);
  assert.equal(xf0.idxA, 0);
  assert.equal(xf0.idxB, 1);
  assert.equal(xf0.mix, 0);
  const xfMid = rules.computeCrossfadeBlend(1.5, 1.0, 3);
  assert.equal(xfMid.idxA, 1);
  assert.equal(xfMid.idxB, 2);
  assert.equal(xfMid.mix, 0.5);
});

test('Phase 3 / v7 attack powers: short cooldowns, boss golden core 3-hit gate, 360° auto-aim, and homing projectiles', () => {
  // Exact v7 spec values for all 4 powers
  assert.equal(rules.SPELL_CONFIG.raio.damage, 2);
  assert.equal(rules.SPELL_CONFIG.raio.cooldown, 1.5);
  assert.equal(rules.SPELL_CONFIG.flecha.damage, 1);
  assert.equal(rules.SPELL_CONFIG.flecha.cooldown, 0.4);
  assert.equal(rules.SPELL_CONFIG.jato.dps, 2.0);
  assert.equal(rules.SPELL_CONFIG.orbe.damage, 2);
  assert.equal(rules.SPELL_CONFIG.orbe.cooldown, 2.0);
  assert.ok(rules.SPELL_CONFIG.orbe.speed < rules.SPELL_CONFIG.flecha.speed);
  assert.ok(rules.SPELL_CONFIG.orbe.aoeRadius >= 90);

  // Regular enemies receive full spell damage compatible with HP (Vulto 1, Corvo 2, Sentinela 3)
  assert.deepEqual({ ...rules.computeSpellDamage('vulto', 1, false) }, { hit: true, damage: 1, blockedReason: null });
  assert.deepEqual({ ...rules.computeSpellDamage('corvo', 2, false) }, { hit: true, damage: 2, blockedReason: null });
  assert.deepEqual({ ...rules.computeSpellDamage('sentinela', 2, false) }, { hit: true, damage: 2, blockedReason: null });

  // Boss Devorador blocks all spells unless golden core is exposed, and takes 1 hit per exposed strike (3 hits total)
  assert.deepEqual({ ...rules.computeSpellDamage('devorador', 2, false) }, { hit: false, damage: 0, blockedReason: 'core_hidden' });
  assert.deepEqual({ ...rules.computeSpellDamage('devorador', 2, true) }, { hit: true, damage: 1, blockedReason: null });
  assert.deepEqual({ ...rules.computeSpellDamage('devorador', 1, true) }, { hit: true, damage: 1, blockedReason: null });

  // Universal 360° auto-aim: picks nearest living enemy in ANY direction (no cone restriction, ignores dying & other zone)
  const player = { x: 1000, y: 1000, zone: 'archipelago' };
  const enemies = [
    { id: 'behind_nearest', x: 880, y: 1000, zone: 'archipelago', hp: 2, radius: 24 },
    { id: 'ahead_far', x: 1280, y: 1010, zone: 'archipelago', hp: 2, radius: 24 },
    { id: 'ahead_mid', x: 1140, y: 1020, zone: 'archipelago', hp: 1, radius: 24 },
    { id: 'other_zone', x: 1020, y: 1000, zone: 'cave', hp: 1, radius: 24 },
    { id: 'dying_one', x: 1030, y: 1000, zone: 'archipelago', hp: 0, dying: true, radius: 24 }
  ];

  // Even when aiming east (0) or north (-PI/2), always locks onto nearest living enemy (behind_nearest at dist 120)
  assert.equal(rules.findAutoAimTarget(player, enemies, 480)?.id, 'behind_nearest');
  assert.equal(rules.findNearestEnemyAhead(player, enemies, 0, 480, 1.0, false)?.id, 'behind_nearest');
  assert.equal(rules.findNearestEnemyAhead(player, enemies, -Math.PI / 2, 480, 1.0, false)?.id, 'behind_nearest');

  // Homing projectile steers directly toward moving target regardless of initial velocity
  const steered = rules.steerHomingVelocity({ x: 100, y: 100, vx: 0, vy: -640 }, { x: 200, y: 100, hp: 1 }, 640);
  assert.ok(Math.abs(steered.vx - 640) < 1e-6);
  assert.ok(Math.abs(steered.vy) < 1e-6);

  // Continuous wand beam (Feitiço Contínuo) deals exact 2.0/s in game time across variable dt steps
  let accum1s = 0;
  for (let i = 0; i < 60; i++) accum1s += rules.computeBeamStepDamage(1 / 60);
  assert.ok(Math.abs(accum1s - 2.0) < 1e-9, `Expected exact 2.0 damage in 1.0s game time, got ${accum1s}`);

  let accum15s = 0;
  for (let i = 0; i < 30; i++) accum15s += rules.computeBeamStepDamage(0.05);
  assert.ok(Math.abs(accum15s - 3.0) < 1e-9, `Expected exact 3.0 damage in 1.5s game time, got ${accum15s}`);
});

test('Phase 2 enemies cycle all 3 frames in exact 01->02->03 order and embed all 12 sprites as base64 in index.html', () => {
  const specs: Array<{ type: string; prefix: string; fps: number }> = [
    { type: 'sereia', prefix: 'p2_sereia', fps: 3.4 },
    { type: 'caranguejo', prefix: 'p2_caranguejo', fps: 3.6 },
    { type: 'espelho_vivo', prefix: 'p2_espelho_vivo', fps: 3.6 },
    { type: 'rainha_mare', prefix: 'p2_rainha_mare', fps: 3.2 },
  ];

  for (const { type, prefix, fps } of specs) {
    const step = 1 / fps;
    assert.equal(rules.selectEnemySpriteFrame(type, step * 0.1, 0), `${prefix}_01`);
    assert.equal(rules.selectEnemySpriteFrame(type, step * 1.1, 0), `${prefix}_02`);
    assert.equal(rules.selectEnemySpriteFrame(type, step * 2.1, 0), `${prefix}_03`);
    assert.equal(rules.selectEnemySpriteFrame(type, step * 3.1, 0), `${prefix}_01`);

    for (const num of ['01', '02', '03']) {
      const key = `${prefix}_${num}`;
      const rx = new RegExp(`\\b${key}\\s*:\\s*'(?:\\/assets\\/embedded\\/${key}\\.(?:webp|png|jpg|jpeg)|data:image\\/(?:webp|png|jpeg);base64,[A-Za-z0-9+/=]{1000,})'`);
      assert.ok(rx.test(html), `Expected sprite URL for ${key} in index.html`);
      const m = html.match(new RegExp(`\\b${key}\\s*:\\s*'\\/assets\\/embedded\\/([^']+)'`));
      if (m) {
        const fp = path.resolve(process.cwd(), 'public/assets/embedded', m[1]);
        assert.ok(fs.existsSync(fp) && fs.statSync(fp).size > 1000, `Expected extracted asset file ${fp}`);
      }
    }
  }

  assert.equal(html.includes('/assets/aistudio/'), false);
  assert.ok(/j_p2_queen:\s*ART_URLS\.p2_rainha_mare_01/.test(html));
});

test('Phase 2 depth profiles provide contact shadow, ambient occlusion, water reflections, and parallax depth without altering Phase 1', () => {
  // Phase 1 stays untouched (enhanced === false)
  const p1Sereia = rules.computeEntityDepthProfile('vulto', 1, { onWater: true });
  assert.equal(p1Sereia.enhanced, false);
  assert.equal(p1Sereia.reflectionAlpha, 0);

  // All 4 Phase 2 enemies + mage get clearly visible contact shadow, AO, and mirrored reflections in Phase 2
  const sereia = rules.computeEntityDepthProfile('sereia', 2, { onWater: true });
  assert.equal(sereia.enhanced, true);
  assert.ok(sereia.shadowAlpha >= 0.75 && sereia.aoAlpha >= 0.85);
  assert.ok(sereia.reflectionAlpha >= 0.45 && (sereia.reflectionBottomTrim ?? 0) > 0.85 && sereia.waterRipple === true);

  const caranguejoLow = rules.computeEntityDepthProfile('caranguejo', 2, { onWater: false, tideLevel: 0 });
  const caranguejoHigh = rules.computeEntityDepthProfile('caranguejo', 2, { onWater: true, tideLevel: 1 });
  assert.ok(caranguejoHigh.reflectionAlpha > caranguejoLow.reflectionAlpha);
  assert.ok(caranguejoLow.shadowAlpha >= 0.75 && caranguejoLow.aoAlpha >= 0.85);

  const espelho = rules.computeEntityDepthProfile('espelho_vivo', 2, { onMirrorLake: true });
  assert.ok(espelho.shadowAlpha >= 0.75 && espelho.aoAlpha >= 0.85);
  assert.ok(espelho.reflectionAlpha >= 0.50 && espelho.waterRipple === true);

  const rainha = rules.computeEntityDepthProfile('rainha_mare', 2, { onWater: true, tideLevel: 0.5 });
  assert.ok(rainha.shadowAlpha >= 0.75 && rainha.aoAlpha >= 0.85 && rainha.reflectionAlpha >= 0.45 && rainha.seamVeilAlpha > 0);

  const mageLand = rules.computeEntityDepthProfile('mage', 2, { onWater: false, onMirrorLake: false, tideLevel: 0 });
  const mageMirror = rules.computeEntityDepthProfile('mage', 2, { onWater: false, onMirrorLake: true, tideLevel: 0 });
  assert.ok(mageLand.enhanced && mageLand.shadowAlpha >= 0.70 && mageLand.aoAlpha >= 0.80 && mageLand.reflectionAlpha === 0);
  assert.ok(mageMirror.reflectionAlpha >= 0.40);

  // Parallax math: background (factor < 1) moves opposite to foreground (factor > 1) relative to camera
  const bg = rules.computeParallaxOffset(1000, 500, 2, 0.75, 10, 0);
  const fg = rules.computeParallaxOffset(1000, 500, 2, 1.25, 40, 0);
  assert.equal(bg.x, 1000 * 0.25 + 20);
  assert.equal(fg.x, 1000 * -0.25 + 80);
});

test('Round 3: whole-game Mage grounding, scene lighting, exponential damping, and mobile quality tiers', () => {
  // Mage is grounded with contact shadow & tight AO in Phase 1, Cave, AND Phase 2
  const mageP1 = rules.computeEntityDepthProfile('mage', 1, {});
  const mageP2 = rules.computeEntityDepthProfile('mage', 2, { onWater: true });
  assert.equal(mageP1.enhanced, true);
  assert.ok(mageP1.shadowAlpha >= 0.70 && mageP1.aoAlpha >= 0.85);
  assert.equal(mageP2.enhanced, true);
  assert.ok(mageP2.shadowAlpha >= 0.78 && mageP2.aoAlpha >= 0.90 && mageP2.reflectionAlpha >= 0.40);

  // Scene lighting adapts smoothly by chapter/zone/surface
  const p1Port = rules.computeSceneLightProfile(1600, 1895, 1, 'archipelago', { inSafePort: true });
  const caveLight = rules.computeSceneLightProfile(500, 500, 1, 'cave', {});
  const p2Mirror = rules.computeSceneLightProfile(2400, 1400, 2, 'archipelago', { onMirrorLake: true });
  const p2Silence = rules.computeSceneLightProfile(680, 1280, 2, 'archipelago', { inSilenceZone: true });
  assert.equal(p1Port.zoneKey, 'p1_port');
  assert.equal(caveLight.wet, true);
  assert.equal(p2Mirror.wet, true);
  assert.equal(p2Silence.zoneKey, 'p2_silence');

  // Exponential damping is frame-rate independent (two 0.05s steps equal one 0.1s step)
  const oneStep = rules.expDamp(0, 100, 6, 0.1);
  const halfStep = rules.expDamp(0, 100, 6, 0.05);
  const twoSteps = rules.expDamp(halfStep, 100, 6, 0.05);
  assert.ok(Math.abs(oneStep - twoSteps) < 1e-9);

  // Adaptive quality profile optimizes portrait mobile without reducing desktop richness
  const mobile = rules.computeRenderQualityTier(390, 844, true);
  const desktop = rules.computeRenderQualityTier(1440, 900, false);
  assert.equal(mobile.isMobile, true);
  assert.equal(desktop.isMobile, false);
  assert.ok(mobile.maxDpr <= 1.5 && desktop.maxDpr === 2);
  assert.equal(mobile.fgMistBanks, 2);
  assert.equal(mobile.fgMistPlumes, 1);
  assert.equal(mobile.fgMotes, 14);
  assert.equal(desktop.fgMistBanks, 3);
  assert.equal(desktop.fgMistPlumes, 1);
  assert.ok(mobile.reflectionSlices < desktop.reflectionSlices);
});

test('Scenery Animation Round: lighter mist, animated Phase 2 sea currents, and Phase 2 flora & embedded canopy sprites', () => {
  // Part 1: Ultra-faint mist alphas & unchanged drift speeds/parallax
  assert.ok(html.includes('ctx.globalAlpha = 0.08 + (w % 3) * 0.01;'));
  assert.ok(html.includes('ctx.globalAlpha = 0.05 + (m % 2) * 0.01;'));
  assert.ok(html.includes('computeParallaxOffset(st.camX, st.camY, st.time, 1.40, 66, -6)'));
  assert.ok(html.includes('computeParallaxOffset(st.camX, st.camY, st.time, 1.58, 98, -10)'));
  assert.ok(html.includes("horG.addColorStop(0, 'rgba(154, 214, 248, 0.15)')"));
  assert.ok(html.includes("hMist.addColorStop(0.45, 'rgba(196, 232, 250, 0.08)')"));

  // Part 2: Animated Phase 2 waves (0.40), clearly visible sea currents (0.28 + foam filament 0.44), reef & caustics
  assert.ok(html.includes('const baseAlpha = isP2 ? 0.40 : 0.28;'));
  assert.ok(html.includes("cGrad.addColorStop(0.5, 'rgba(116, 228, 252, 0.28)')"));
  assert.ok(html.includes("ctx.strokeStyle = 'rgba(184, 242, 255, 0.30)'"));
  assert.ok(html.includes("shelfG.addColorStop(0, 'rgba(46, 162, 198, 0.36)')"));
  assert.ok(html.includes("shelfG.addColorStop(0.52, 'rgba(104, 214, 238, 0.24)')"));

  // Part 3: P2_FLORA + 3 embedded transparent PNG canopy sprites (no mushrooms in Phase 2)
  assert.ok(html.includes('const P2_FLORA = ['));
  assert.ok(html.includes('const P2_CANOPIES = ['));
  for (const key of ['p2_copa_arvore_01', 'p2_palmeira_01', 'p2_arbusto_florido_01']) {
    const rx = new RegExp(`\\b${key}\\s*:\\s*'(?:\\/assets\\/embedded\\/${key}\\.png|data:image\\/png;base64,[A-Za-z0-9+/=]{1000,})'`);
    assert.ok(rx.test(html), `Expected PNG sprite for ${key} in index.html`);
    const m = html.match(new RegExp(`\\b${key}\\s*:\\s*'\\/assets\\/embedded\\/([^']+)'`));
    if (m) {
      const fp = path.resolve(process.cwd(), 'public/assets/embedded', m[1]);
      assert.ok(fs.existsSync(fp) && fs.statSync(fp).size > 1000, `Expected extracted PNG file ${fp}`);
    }
  }

  // Banner layout rules from previous fix remain intact
  assert.ok(html.includes('@media (max-width: 860px) and (orientation: portrait)'));
  assert.ok(html.includes('@media (max-width: 860px) and (orientation: landscape)'));
});

test('Mobile fixes: animated water enabled on mobile, every Phase 2 enemy (including Rainha Phase 3) takes damage & dies, and numbered island guide auto-advances', () => {
  // 1. Mobile quality tier explicitly keeps water animation active with compact wave/glint steps
  const mobile = rules.computeRenderQualityTier(390, 844, true) as Record<string, unknown>;
  assert.equal(mobile.waterAnimEnabled, true);
  assert.ok(Number(mobile.waveStepX) <= 170 && Number(mobile.glintStep) <= 140);

  // 2. Every Phase 2 enemy type takes damage from normal spells AND Clarão (no invulnerable lockouts!)
  // Espelho Vivo: normal attacks & Clarão deal damage; Espelho power deals bonus 2 damage
  assert.equal(rules.computePhase2Damage('espelho_vivo', 'spell', 1).hit, true);
  assert.ok(rules.computePhase2Damage('espelho_vivo', 'spell', 1).damage >= 1);
  assert.equal(rules.computePhase2Damage('espelho_vivo', 'flare', 1).hit, true);
  assert.equal(rules.computePhase2Damage('espelho_vivo', 'espelho', 1).damage, 2);
  assert.equal(rules.computeSpellDamage('espelho_vivo', 2, false).hit, true);
  assert.equal(rules.computeEnemyDamageFromFlare('espelho_vivo', false, false).hit, true);

  // Caranguejo de Coral: takes damage even at HIGH TIDE (armored = 1 dmg) and full damage at low tide
  const crabHigh = rules.computePhase2Damage('caranguejo', 'spell', 2, { isLowTide: false, flipped: false });
  const crabLow = rules.computePhase2Damage('caranguejo', 'spell', 2, { isLowTide: true, flipped: false });
  assert.equal(crabHigh.hit, true);
  assert.equal(crabHigh.damage, 1);
  assert.equal(crabLow.hit, true);
  assert.equal(crabLow.damage, 2);

  // Rainha da Maré: killable across ALL 3 phases (even Phase 3 without Sextante!), and Sextante+Flare deals 2x bonus
  assert.equal(rules.computePhase2Damage('rainha_mare', 'spell', 2, { hp: 6, queenPhase: 1 }).damage, 1);
  assert.equal(rules.computePhase2Damage('rainha_mare', 'flare', 1, { hp: 4, queenPhase: 2 }).damage, 1);
  assert.equal(rules.computePhase2Damage('rainha_mare', 'spell', 2, { hp: 2, queenPhase: 3, sextanteActive: false }).damage, 1);
  assert.equal(rules.computePhase2Damage('rainha_mare', 'flare', 1, { hp: 2, queenPhase: 3, sextanteActive: false }).damage, 1);
  assert.equal(rules.computePhase2Damage('rainha_mare', 'flare', 1, { hp: 2, queenPhase: 3, sextanteActive: true }).damage, 2);

  // 3. Numbered island guide route (1 -> 2 -> 3 -> 4 -> 5) auto-advances as islands are visited
  const p2Islands = [
    { id: 'port_p2', name: 'Porto', center: { x: 1600, y: 1980 } },
    { id: 'mirror_isle', name: 'Ilha do Espelho', center: { x: 760, y: 1280 } },
    { id: 'tide_isle', name: 'Ilha das Marés', center: { x: 2460, y: 1260 } },
    { id: 'sentinel_reef', name: 'Santuário da Sentinela', center: { x: 2380, y: 1960 } },
    { id: 'silence_isle', name: 'Ilha do Silêncio', center: { x: 820, y: 560 } },
    { id: 'submerged_lighthouse', name: 'Farol Submerso', center: { x: 1620, y: 520 } }
  ];
  const r0 = rules.computeIslandGuideRoute(2, { x: 1600, y: 1900 }, p2Islands, ['port_p2'], false);
  assert.equal(r0.totalCount, 5);
  assert.equal(r0.nextTarget?.order, 1);
  assert.equal(r0.nextTarget?.id, 'mirror_isle');

  const r1 = rules.computeIslandGuideRoute(2, { x: 760, y: 1280 }, p2Islands, ['port_p2', 'mirror_isle'], false);
  assert.equal(r1.nextTarget?.order, 2);
  assert.equal(r1.nextTarget?.id, 'tide_isle');

  const r4 = rules.computeIslandGuideRoute(2, { x: 820, y: 560 }, p2Islands, ['port_p2', 'mirror_isle', 'tide_isle', 'sentinel_reef', 'silence_isle'], false);
  assert.equal(r4.nextTarget?.order, 5);
  assert.equal(r4.nextTarget?.id, 'submerged_lighthouse');

  const rDone = rules.computeIslandGuideRoute(2, { x: 1620, y: 520 }, p2Islands, ['port_p2', 'mirror_isle', 'tide_isle', 'sentinel_reef', 'silence_isle', 'submerged_lighthouse'], true);
  assert.equal(rDone.nextTarget, null);
  assert.equal(rDone.completedCount, 5);
});

test('Phase 4 (O Arquivo Infinito): larger map, 5 named rooms, exact visual-only collisions, 3-phase boss, and objectives', () => {
  const p4 = rules as unknown as {
    WORLD_W_P4: number;
    WORLD_H_P4: number;
    getWorldDims: (chapter: number, zone?: string) => { w: number; h: number };
    P4_ROOMS: Array<{ id: string; name: string; x: number; y: number; w: number; h: number }>;
    isPointInPhase4Floor: (x: number, y: number, margin?: number) => boolean;
    pointCollidesPhase4Solid: (x: number, y: number, doors?: Array<{ x: number; y: number; w: number; h: number; open: boolean }>, pad?: number) => boolean;
    getPhase4RoomAt: (x: number, y: number) => { id: string; name: string } | null;
    computeArchivistPhase: (hp: number, maxHp?: number) => number;
    canOpenPhase4HeartGate: (keys: string[]) => boolean;
    computeObjectivesStatus: (s: Record<string, unknown>) => Array<{ id: string; done: boolean; progress: string }>;
    computeIslandGuideRoute: (ch: number, pl: { x: number; y: number }, isls: unknown[], visited: string[], bossDefeated: boolean) => { totalCount: number; completedCount: number; nextTarget: { id: string; order: number } | null };
  };

  // Larger map than Phase 3 (4400x3200 > 3200x2600)
  assert.equal(p4.WORLD_W_P4, 4400);
  assert.equal(p4.WORLD_H_P4, 3200);
  assert.ok(p4.getWorldDims(4).w > p4.getWorldDims(3).w);
  assert.ok(p4.getWorldDims(4).h > p4.getWorldDims(3).h);

  // 5 unique named rooms
  const uniqueNames = Array.from(new Set(p4.P4_ROOMS.map((r) => r.name)));
  assert.deepEqual(uniqueNames, [
    'Saguão dos Índices',
    'Galeria dos Espelhos',
    'Cripta dos Manuscritos',
    'Torre do Relógio Partido',
    'Coração do Arquivo'
  ]);

  // Floor & Room lookup
  assert.equal(p4.getPhase4RoomAt(2200, 2740)?.name, 'Saguão dos Índices');
  assert.equal(p4.getPhase4RoomAt(695, 1860)?.name, 'Galeria dos Espelhos');
  assert.equal(p4.getPhase4RoomAt(3520, 1780)?.name, 'Cripta dos Manuscritos');
  assert.equal(p4.getPhase4RoomAt(2200, 500)?.name, 'Torre do Relógio Partido');
  assert.equal(p4.getPhase4RoomAt(2200, 1450)?.name, 'Coração do Arquivo');
  assert.equal(p4.isPointInPhase4Floor(2200, 2740), true);
  assert.equal(p4.isPointInPhase4Floor(100, 100), false);

  // Exact visual-only collisions: bookshelf blocks, sealed door blocks when closed & passes when open
  assert.equal(p4.pointCollidesPhase4Solid(1820, 2260, []), true); // bs_saguao_nw
  assert.equal(p4.pointCollidesPhase4Solid(2200, 2740, []), false); // spawn clear
  const closedDoor = [{ x: 610, y: 1498, w: 180, h: 42, open: false }];
  const openDoor = [{ x: 610, y: 1498, w: 180, h: 42, open: true }];
  assert.equal(p4.pointCollidesPhase4Solid(700, 1515, closedDoor), true);
  assert.equal(p4.pointCollidesPhase4Solid(700, 1515, openDoor), false);

  // Boss 3 phases & Prism Gate unlock at 4/4 keys
  assert.equal(p4.computeArchivistPhase(9, 9), 1);
  assert.equal(p4.computeArchivistPhase(6, 9), 2);
  assert.equal(p4.computeArchivistPhase(3, 9), 3);
  assert.equal(p4.canOpenPhase4HeartGate(['a', 'b', 'c']), false);
  assert.equal(p4.canOpenPhase4HeartGate(['a', 'b', 'c', 'd']), true);

  // Objectives & Guide route for Chapter 4
  const objs = p4.computeObjectivesStatus({
    chapter: 4,
    p4VisitedRooms: ['saguao_indices', 'galeria_espelhos', 'cripta_manuscritos', 'torre_relogio', 'coracao_arquivo'],
    p4KeysCollected: ['k1', 'k2', 'k3', 'k4'],
    p4GlyphsCollected: ['g1', 'g2', 'g3', 'g4', 'g5', 'g6'],
    p4Doors: [{ open: true }, { open: true }, { open: true }, { open: true, isHeartGate: true }],
    bossDefeated: true,
    victoryTriggered: true
  });
  assert.equal(objs.length, 6);
  assert.ok(objs.every((o) => o.done));

  const guideStart = p4.computeIslandGuideRoute(4, { x: 2200, y: 2740 }, [], ['saguao_indices'], false);
  assert.equal(guideStart.totalCount, 4);
  assert.equal(guideStart.nextTarget?.id, 'galeria_espelhos');
  const guideEnd = p4.computeIslandGuideRoute(4, { x: 2200, y: 1450 }, [], ['saguao_indices', 'galeria_espelhos', 'cripta_manuscritos', 'torre_relogio', 'coracao_arquivo'], true);
  assert.equal(guideEnd.nextTarget, null);
});






