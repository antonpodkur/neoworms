import { describe, expect, it } from 'vitest';
import { PHYS } from './constants';
import { attachRope } from './rope';
import { Terrain } from './terrain';
import { NO_INPUT, type Worm, type WormInput } from './worm';
import { World } from './world';

const GROUND = 500;

/** A worm standing in the middle of 1200x600 with flat ground, holding `weapon`. */
function setup(weapon: Worm['weapon']): { world: World; worm: Worm } {
  const terrain = new Terrain(1200, 600);
  for (let y = GROUND; y < 600; y++) for (let x = 0; x < 1200; x++) terrain.mask[y * 1200 + x] = 1;
  const world = new World(terrain, 5000);
  const worm = world.addWorm('A', 0, 600, GROUND - PHYS.wormRadius - 0.5);
  worm.weapon = weapon;
  run(world, 5);
  return { world, worm };
}

function run(world: World, ticks: number, input: Partial<WormInput> = {}): void {
  for (let i = 0; i < ticks; i++) world.step({ ...NO_INPUT, ...input });
}

/** A point `degrees` above the horizontal, to the right (side 1) or left (-1) of the worm. */
function pointAt(worm: Worm, degrees: number, side: 1 | -1): { x: number; y: number } {
  const a = (degrees * Math.PI) / 180;
  return { x: worm.x + side * Math.cos(a) * 200, y: worm.y - Math.sin(a) * 200 };
}

describe('Aiming with the mouse', () => {
  it('turns a standing worm to the point and aims straight at it', () => {
    const { world, worm } = setup('bazooka');
    run(world, 1, { aimAt: pointAt(worm, 30, -1) });
    expect(worm.facing).toBe(-1);
    expect(worm.aim).toBeCloseTo(Math.PI / 6);
    run(world, 1, { aimAt: pointAt(worm, -40, 1) });
    expect(worm.facing).toBe(1);
    expect(worm.aim).toBeCloseTo((-40 * Math.PI) / 180);
  });

  it('ignores the aim keys, which still climb the rope', () => {
    const { world, worm } = setup('bazooka');
    run(world, 30, { up: true, aimAt: pointAt(worm, 10, 1) });
    expect(worm.aim).toBeCloseTo((10 * Math.PI) / 180);
    worm.y = 300;
    attachRope(worm, worm.x, 100);
    run(world, 30, { up: true, aimAt: pointAt(worm, 10, 1) });
    expect(worm.y).toBeLessThan(280);
  });

  it('walks and jumps the way the keys say, even away from the point', () => {
    const { world, worm } = setup('bazooka');
    const aimAt = { x: 900, y: 400 };
    run(world, 30, { left: true, aimAt });
    expect(worm.x).toBeLessThan(600);
    expect(worm.facing).toBe(-1);
    run(world, 1, { left: true, jump: true, aimAt });
    run(world, 25, { left: true, aimAt });
    expect(worm.grounded).toBe(false);
    expect(worm.vx).toBeLessThan(0);
  });

  it('jumps toward the point when no key is held', () => {
    const { world, worm } = setup('bazooka');
    const aimAt = { x: 100, y: 400 };
    run(world, 1, { jump: true, aimAt });
    run(world, 25, { aimAt });
    expect(worm.vx).toBeLessThan(0);
  });

  it('shoots at the point as it is on the tick of the click, also while walking away', () => {
    const { world, worm } = setup('dragonBall');
    run(world, 10, { left: true, aimAt: pointAt(worm, 0, 1) });
    run(world, 1, { left: true, fire: true, aimAt: pointAt(worm, 45, 1) });
    const ball = world.projectiles[0];
    expect(ball.vx).toBeGreaterThan(0);
    expect(-ball.vy / ball.vx).toBeCloseTo(1, 1);
  });

  it('can aim across to the other side while charging, whatever keys are held', () => {
    const { world, worm } = setup('bazooka');
    run(world, 1, { fire: true, fireHeld: true, aimAt: pointAt(worm, 45, 1) });
    run(world, 10, { fireHeld: true, right: true, aimAt: pointAt(worm, 45, -1) });
    expect(worm.facing).toBe(-1);
    run(world, 1, { right: true, aimAt: pointAt(worm, 45, -1) });
    expect(world.projectiles[0].vx).toBeLessThan(0);
  });

  it('keeps a gun on the point while movement keys are held', () => {
    const { world, worm } = setup('uzi');
    run(world, 1, { fire: true, aimAt: pointAt(worm, 20, 1) });
    run(world, 5, { left: true, aimAt: pointAt(worm, 20, 1) });
    expect(worm.gun).not.toBeNull();
    expect(worm.facing).toBe(1);
  });

  it('shoots the rope in any direction: below the horizon, mid-jump and after letting go', () => {
    const { world, worm } = setup('rope');
    const shot = (degrees: number, side: 1 | -1) => {
      const a = (degrees * Math.PI) / 180;
      run(world, 1, { fire: true, aimAt: pointAt(worm, degrees, side) });
      const rope = worm.rope as Extract<Worm['rope'], { phase: 'shooting' }>;
      expect(rope.phase).toBe('shooting');
      expect(rope.dirX).toBeCloseTo(side * Math.cos(a));
      expect(rope.dirY).toBeCloseTo(-Math.sin(a));
      worm.rope = null;
    };
    shot(-20, 1);
    worm.y = 200;
    worm.grounded = false;
    shot(70, -1);
    attachRope(worm, worm.x, 50);
    run(world, 1, { fire: true, aimAt: pointAt(worm, 20, -1) }); // let go
    expect(worm.ropeChain).toBe(true);
    shot(20, -1);
  });
});
