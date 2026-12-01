export const createLakeScene = (() => {

  const TAU = Math.PI * 2;
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
  const lerp = (a, b, t) => a + (b - a) * t;
  const mix = (a, b, t) => a.map((n, i) => lerp(n, b[i], t));
  const add = (a, b) => a.map((n, i) => n + b[i]);
  const sub = (a, b) => a.map((n, i) => n - b[i]);
  const scale = (a, n) => a.map(v => v * n);
  const dot = (a, b) => a.reduce((n, v, i) => n + v * b[i], 0);
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const unit = v => scale(v, 1 / (Math.hypot(...v) || 1));
  const color = hex => [16, 8, 0].map(bit => ((hex >> bit) & 255) / 255);
  const light = unit([0.69, 0.86, -0.45]);
  const baitBucket = { position: [-.55, .235, -.66], radius: .4, height: .55, paint: 0xae985b, trim: 0xd2b975, label: 0x625332, name: "BAIT" };
  const fishBucket = { position: [.53, .235, -.45], radius: .46, height: .6, paint: 0x588b87, trim: 0x92b7aa, label: 0x315752, name: "FISH" };
  const hookPosition = [.28, 1.37, -1.45];

  function ease(from, to, value) {
    const t = clamp((value - from) / (to - from), 0, 1);
    return t * t * (3 - 2 * t);
  }

  function random(seed) {
    return () => {
      seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  }

  function triangle(out, a, b, c, tint, variation = 1, upward = false) {
    let n = unit(cross(sub(b, a), sub(c, a)));
    if (upward && n[1] < 0) n = scale(n, -1);
    const brightness = (0.71 + Math.max(0, dot(n, light)) * 0.31) * variation;
    const rgb = tint.map(v => clamp(v * brightness, 0, 1));
    out.push(...a, ...rgb, ...b, ...rgb, ...c, ...rgb);
  }

  function quad(out, a, b, c, d, tint, variation = 1, upward = false) {
    triangle(out, a, b, c, tint, variation, upward);
    triangle(out, a, c, d, tint, variation, upward);
  }

  function tube(out, start, end, radiusA, radiusB, shades, count = 7, twist = 0, rib = null) {
    const axis = unit(sub(end, start));
    const right = unit(cross(axis, Math.abs(axis[1]) > 0.9 ? [0, 0, 1] : [0, 1, 0]));
    const up = cross(axis, right);
    const ring = (p, r, i) => {
      const angle = twist + i * TAU / count;
      const point = add(scale(right, Math.cos(angle)), scale(up, Math.sin(angle)));
      return add(p, scale(point, r * (rib?.[i % count] ?? 1)));
    };
    for (let i = 0; i < count; i++) {
      const a = ring(start, radiusA, i);
      const b = ring(start, radiusA, i + 1);
      const c = ring(end, radiusB, i + 1);
      const d = ring(end, radiusB, i);
      quad(out, a, b, c, d, shades[i % shades.length]);
    }
  }

  function mountain(out, rng, x, z, width, depth, height, tint, snowAt = 1) {
    const count = 24;
    const peak = [x + (rng() - .5) * width * .24, height, z - depth * .08];
    const rings = [];
    const ridges = Array.from({ length: count }, (_, i) => .84 + rng() * .3 + Math.cos(i * 2.1) * .08);
    for (let level = 0; level < 5; level++) {
      const portion = [1, .79, .54, .32, .14][level];
      const base = [-3, .10, .30, .53, .76][level];
      rings.push(Array.from({ length: count }, (_, i) => {
        const angle = TAU * (i + level * .16) / count;
        const f = portion * ridges[i] * (.84 + rng() * .29);
        return [
          lerp(peak[0], x, portion) + Math.cos(angle) * width * f,
          level === 0 ? -3 : height * (base + (rng() - .5) * .22 + Math.cos(i * 1.68) * .056),
          lerp(peak[2], z, portion) + Math.sin(angle) * depth * f
        ];
      }));
    }
    const snow = color(0xe5e8d9);
    const limestone = mix(tint, color(0x929e96), .53);
    const face = (a, b, c) => {
      const slope = Math.abs(unit(cross(sub(b, a), sub(c, a)))[1]);
      const altitude = (a[1] + b[1] + c[1]) / (height * 3);
      const snowLine = snowAt + (rng() - .5) * .24 + (1 - slope) * .085;
      const material = altitude > snowLine ? mix(limestone, snow, .75 + rng() * .25) : mix(tint, limestone, clamp(altitude * .77 + rng() * .14, 0, 1));
      triangle(out, a, b, c, material, .91 + rng() * .19, true);
    };
    for (let i = 0; i < count; i++) {
      const j = (i + 1) % count;
      for (let level = 0; level < 4; level++) {
        face(rings[level][i], rings[level][j], rings[level + 1][i]);
        face(rings[level][j], rings[level + 1][j], rings[level + 1][i]);
      }
      face(rings[4][i], rings[4][j], peak);
    }
  }

  function pine(out, rng, x, y, z, height, width, tint) {
    const bark = color(0x4d4b31);
    const trunk = [x, y, z];
    const lean = [(rng() - .5) * height * .045, 0, (rng() - .5) * height * .05];
    const at = f => add(add(trunk, [0, height * f, 0]), scale(lean, f));
    tube(out, trunk, at(.61), height * .039, height * .017, [bark], 5);
    const twist = rng() * TAU;
    for (let tier = 0; tier < 4; tier++) {
      const f = .19 + tier * .165;
      const radius = width * (1 - tier * .18);
      const p = at(f);
      const top = at(Math.min(1, f + .37));
      const r = .92 + rng() * .15;
      const base = Array.from({ length: 7 }, (_, i) => {
        const a = twist + tier * .52 + i * TAU / 7;
        const b = radius * (.78 + rng() * .38);
        return add(p, [Math.cos(a) * b, (rng() - .5) * height * .075, Math.sin(a) * b]);
      });
      for (let i = 0; i < base.length; i++) {
        const a = base[i], b = base[(i + 1) % base.length];
        const dip = mix(at(f + .082), mix(a, b, .52), .66);
        triangle(out, b, a, dip, tint, r * .88);
        triangle(out, a, top, dip, tint, r * (1.01 + tier * .031), true);
        triangle(out, dip, top, b, tint, r * (.94 + rng() * .13), true);
      }
    }
  }

  function rock(out, rng, p, w, h, d, tint) {
    const ring = [];
    const top = [];
    const spin = rng() * TAU;
    for (let i = 0; i < 7; i++) {
      const angle = spin + i * TAU / 7;
      const jog = .77 + rng() * .36;
      ring.push(add(p, [Math.cos(angle) * w * jog, (rng() - .62) * h * .4, Math.sin(angle) * d * jog]));
      top.push(add(p, [Math.cos(angle + .14) * w * jog * .62, (.55 + rng() * .35) * h, Math.sin(angle + .14) * d * jog * .62]));
    }
    const tip = add(p, [(rng() - .5) * w * .26, h, (rng() - .5) * d * .38]);
    for (let i = 0; i < ring.length; i++) {
      const j = (i + 1) % ring.length;
      quad(out, ring[i], top[i], top[j], ring[j], tint, .84 + rng() * .24, true);
      triangle(out, top[i], tip, top[j], tint, .87 + rng() * .22, true);
    }
  }

  function shoreX(z, side) {
    const front = side < 0 ? 19 : 23;
    return side * (front + Math.max(0, -z - 42) * .39 + Math.sin(z * .092 + side * 2) * 4.2 + Math.sin(z * .22) * 1.25);
  }

  function castPath(angle, requested) {
    const heading = [Math.sin(angle), -Math.cos(angle)];
    const at = distance => [heading[0] * distance, 0, 4.6 + heading[1] * distance];
    let distance = requested;
    for (let step = 7; step <= requested; step += .5) {
      const [x, , z] = at(step);
      if (x <= shoreX(z, -1) + 2 || x >= shoreX(z, 1) - 2) {
        distance = Math.max(7, step - .5);
        break;
      }
    }
    return { position: at(distance), origin: [...hookPosition], angle, distance };
  }

  function bankHeight(distance, z) {
    if (distance === 0) return -.18;
    const rise = 1 - Math.exp(-distance * .035);
    return rise * (9 + Math.cos(z * .055) * 4.6 + Math.sin(z * .127 + distance * .06) * 2.1) + distance * .048;
  }

  function landscape() {
    const out = [];
    const rng = random(83);
    const ranges = [
      [-202, -306, 87, 52, 85, 0x67908a, .67], [-123, -323, 97, 59, 91, 0x6b9190, .72],
      [-44, -311, 72, 57, 77, 0x718f9a, .57], [16, -320, 94, 66, 87, 0x6b8995, .61],
      [105, -324, 96, 58, 82, 0x789295, .66], [181, -291, 84, 61, 70, 0x79948f, .63],
      [-106, -173, 65, 43, 49, 0x526d61, .91], [-65, -190, 52, 45, 50, 0x576f68, .8],
      [-41, -222, 63, 45, 70, 0x677e78, .57], [3, -249, 71, 56, 62, 0x6f8889, .64],
      [81, -186, 48, 43, 42, 0x547460, .94], [133, -193, 65, 60, 63, 0x5c7767, .79],
      [-84, -116, 50, 39, 37, 0x465f4c, 1], [82, -105, 45, 35, 33, 0x4c654e, 1],
      [-6, -182, 43, 26, 13, 0x4d6e5c, 1], [39, -193, 50, 31, 19, 0x4d6c5c, 1]
    ];
    for (const [x, z, w, d, h, tint, snow] of ranges) mountain(out, rng, x, z, w, d, h, color(tint), snow);

    const foliage = [0x253f33, 0x2e513e, 0x355745, 0x3b5e44, 0x456244, 0x294a3b, 0x3c634c, 0x50684b].map(color);
    const moss = color(0x60734b);
    const sand = color(0xa69871);
    const stone = [0x696f65, 0x7e8473, 0x878679, 0x8c8c79, 0x5a655d].map(color);
    const distances = [0, .85, 2.5, 6, 11, 18, 28, 43, 67];
    for (const side of [-1, 1]) {
      const zValues = Array.from({ length: 68 }, (_, i) => 31 - 3.35 * i);
      const point = (distance, z) => [shoreX(z, side) + side * distance, bankHeight(distance, z), z];
      for (let i = 1; i < zValues.length; i++) {
        const z = zValues[i], z0 = zValues[i - 1];
        for (let j = 1; j < distances.length; j++) {
          const a = distances[j - 1], b = distances[j];
          const tint = mix(j === 1 ? sand : moss, j === 1 ? stone[2] : foliage[3], rng() * .72);
          quad(out, point(a, z0), point(a, z), point(b, z), point(b, z0), tint, .85 + rng() * .24, true);
        }
      }
      for (let i = 0; i < 430; i++) {
        const z = 13 - rng() * 181;
        const distance = 2.2 + Math.pow(rng(), 1.42) * 48;
        const p = point(distance, z);
        const h = (2.4 + Math.pow(rng(), .76) * 9.3) * (.8 + Math.cos(z * .048) * .18 + side * .045);
        pine(out, rng, ...p, h, h * (.16 + rng() * .1), foliage[Math.floor(rng() * foliage.length)]);
      }
      for (let i = 0; i < 135; i++) {
        const z = 12 - rng() * 134;
        const d = (rng() - .19) * 6;
        const p = point(d, z);
        const size = .29 + Math.pow(rng(), 2.4) * 2.55;
        rock(out, rng, p, size, size * (.38 + rng() * .53), size * (.51 + rng() * .86), stone[Math.floor(rng() * stone.length)]);
      }
      for (let i = 0; i < 115; i++) {
        const z = 14 - rng() * 107;
        const p = point(1.4 + rng() * 13, z);
        const h = .22 + rng() * .57;
        const shrub = mix(moss, foliage[4], rng());
        for (let k = 0; k < 4; k++) {
          const angle = rng() * TAU;
          const blade = [Math.sin(angle), 0, Math.cos(angle)];
          triangle(out, p, add(p, scale(blade, .16)), add(add(p, [0, h * (.65 + rng() * .34), 0]), scale(blade, .47)), shrub, .97 + rng() * .29);
        }
      }
    }
    for (let i = 0; i < 180; i++) {
      const x = -84 + rng() * 165;
      const z = -170 - rng() * 22;
      const h = 2 + rng() * 4.7;
      pine(out, rng, x, Math.max(0, (-z - 170) * .13 - 1), z, h, h * .25, foliage[i % foliage.length]);
    }
    return out;
  }

  function boat() {
    const out = [];
    const ribs = [[6.8, 1.21], [5.4, 1.48], [3.8, 1.56], [1.8, 1.5], [0, 1.24], [-1.6, .79], [-2.75, .32], [-3.3, .04]];
    const plank = [0xa76d43, 0x986440, 0xb17b4c, 0x94613d, 0x9e6a42, 0xaa774f, 0x8c5f40].map(color);
    const trim = color(0xa36f47);
    const sideWood = color(0x855a3c);
    const edge = (rib, side, band) => {
      const [z, x] = rib;
      const rise = Math.max(0, -z - .7) * .089 + Math.max(0, z - 5) * .07;
      return [side * (x + band * .035), .10 + band * .155 + rise, z];
    };
    for (let i = 1; i < ribs.length; i++) {
      for (const side of [-1, 1]) {
        for (let j = 0; j < 4; j++) {
          quad(out, edge(ribs[i - 1], side, j), edge(ribs[i], side, j), edge(ribs[i], side, j + .97), edge(ribs[i - 1], side, j + .97), sideWood, .87 + j * .058, true);
        }
        tube(out, edge(ribs[i - 1], side, 4.1), edge(ribs[i], side, 4.1), .072, .072, [trim, plank[2], trim, sideWood], 7);
      }
      const deck = ([z, x], t) => [x * t, .225 + Math.max(0, -z - .7) * .089, z];
      for (let p = 0; p < 7; p++) {
        const a = p * 2 / 7 - 1, b = (p + .974) * 2 / 7 - 1;
        quad(out, deck(ribs[i - 1], a), deck(ribs[i], a), deck(ribs[i], b), deck(ribs[i - 1], b), plank[p], 1, true);
      }
    }
    const seat = (x, z, height) => [x, height, z];
    for (const [z, width] of [[1.16, 1.37], [4.55, 1.43]]) {
      const bottom = .49, top = .59, back = z + .29, front = z - .29;
      const a = seat(-width, back, top), b = seat(-width, front, top);
      const c = seat(width, front, top), d = seat(width, back, top);
      quad(out, a, b, c, d, plank[2], 1, true);
      quad(out, d, c, seat(width, front, bottom), seat(width, back, bottom), sideWood);
      quad(out, a, d, seat(width, back, bottom), seat(-width, back, bottom), plank[0]);
    }
    return out;
  }

  function bucket(out, model) {
    const { position, radius, height, paint, trim, label, name } = model;
    const metal = color(0x828d80);
    const shell = color(paint);
    const rim = color(trim);
    const point = (r, y, angle) => add(position, [r * Math.cos(angle), y, r * Math.sin(angle)]);
    const wallRadius = y => radius * (.78 + .22 * y / height);
    const segments = 28;
    const band = (y1, r1, y2, r2, tint, inside = false) => {
      for (let i = 0; i < segments; i++) {
        const a = i * TAU / segments;
        const b = (i + 1) * TAU / segments;
        const points = [point(r1, y1, a), point(r2, y2, a), point(r2, y2, b), point(r1, y1, b)];
        if (inside) points.reverse();
        quad(out, ...points, tint, .96 + Math.cos(a * 3) * .04);
      }
    };
    band(0, radius * .77, height, radius, shell);
    band(.02, radius * .79, .055, wallRadius(.055) + .008, mix(shell, metal, .26));
    band(height - .14, wallRadius(height - .14) + .006, height - .115, wallRadius(height - .115) + .01, mix(shell, rim, .39));
    band(height - .037, wallRadius(height - .037), height, radius + .02, rim);
    band(height, radius + .02, height + .013, radius - .02, rim);
    band(.05, radius * .745, height + .013, radius - .02, mix(shell, color(0x202f27), .53), true);
    for (let i = 0; i < segments; i++) {
      triangle(out, add(position, [0, .0505, 0]), point(radius * .749, .0505, (i + 1) * TAU / segments),
        point(radius * .749, .0505, i * TAU / segments), mix(shell, color(0x202f27), .61), 1, true);
    }
    const fill = name === "BAIT" ? height * .73 : height * .53;
    const fillTint = color(name === "BAIT" ? 0x544437 : 0x4b6b61);
    for (let i = 0; i < segments; i++) {
      const angle = i * TAU / segments;
      const r = wallRadius(fill) - .015;
      triangle(out, add(position, [0, fill, 0]), point(r, fill, angle + TAU / segments), point(r, fill, angle),
        fillTint, .92 + Math.sin(i * 7) * .09, true);
    }

    const platePoint = (x, y, inset) => {
      const r = wallRadius(y) + inset;
      return add(position, [x, y, Math.sqrt(r * r - x * x)]);
    };
    const plateY = height * .48;
    for (let i = 0; i < 14; i++) {
      const a = lerp(-.237, .237, i / 14), b = lerp(-.237, .237, (i + 1) / 14);
      quad(out, platePoint(a, plateY - .084, .01), platePoint(b, plateY - .084, .01),
        platePoint(b, plateY + .084, .01), platePoint(a, plateY + .084, .01), color(label));
    }
    const glyphs = {
      A: [[[0, 0], [.5, 1], [1, 0]], [[.22, .42], [.78, .42]]],
      B: [[[0, 0], [0, 1], [.66, 1], [1, .81], [.66, .53], [0, .53]], [[.66, .53], [1, .27], [.68, 0], [0, 0]]],
      F: [[[0, 0], [0, 1], [1, 1]], [[0, .51], [.78, .51]]],
      H: [[[0, 0], [0, 1]], [[1, 0], [1, 1]], [[0, .51], [1, .51]]],
      I: [[[.5, 0], [.5, 1]], [[.12, 1], [.88, 1]], [[.12, 0], [.88, 0]]],
      S: [[[1, .91], [.68, 1], [.19, .94], [0, .73], [.21, .54], [.78, .45], [1, .25], [.79, .05], [.35, 0], [0, .13]]],
      T: [[[0, 1], [1, 1]], [[.5, 1], [.5, 0]]]
    };
    const ink = [color(0xf7eac4)];
    [...name].forEach((letter, i) => {
      const at = ([x, y]) => platePoint(-.192 + i * .102 + x * .077, plateY - .056 + y * .112, .016);
      for (const stroke of glyphs[letter]) {
        for (let j = 1; j < stroke.length; j++) tube(out, at(stroke[j - 1]), at(stroke[j]), .0066, .0066, ink, 4);
      }
    });

    const handleAt = a => add(position, [Math.cos(a) * (radius + .042), height * .75 - Math.sin(a) * .15, -Math.sin(a) * (radius + .061)]);
    for (let i = 0; i < 15; i++) tube(out, handleAt(Math.PI * i / 15), handleAt(Math.PI * (i + 1) / 15), .015, .015, [metal], 5);
    for (const side of [-1, 1]) {
      const hinge = add(position, [side * (radius - .01), height * .75, 0]);
      tube(out, hinge, add(hinge, [side * .066, 0, 0]), .033, .029, [metal], 8);
    }
  }

  function ellipsoid(out, center, radii, tintAt, segments = 9, rows = 7, basis = null) {
    const p = (row, col) => {
      const v = Math.PI * row / rows, a = TAU * col / segments;
      const offset = [Math.cos(a) * Math.sin(v) * radii[0], Math.cos(v) * radii[1], Math.sin(a) * Math.sin(v) * radii[2]];
      return basis ? basis.reduce((point, axis, i) => add(point, scale(axis, offset[i])), center) : add(center, offset);
    };
    for (let j = 0; j < rows; j++) {
      const tint = tintAt(j / rows);
      for (let i = 0; i < segments; i++) {
        quad(out, p(j, i), p(j + 1, i), p(j + 1, i + 1), p(j, i + 1), tint);
      }
    }
  }

  function fish(out, center, tint, length, time, yaw = -.3, movement = 1) {
    const transform = ([x, y, z]) => {
      const twist = yaw + Math.sin(time * 5) * .6 * movement;
      return add(center, scale([
        x * Math.cos(twist) + z * Math.sin(twist),
        y + x * Math.sin(time * 4) * .48 * movement,
        z * Math.cos(twist) - x * Math.sin(twist)
      ], length));
    };
    const levels = [[-.52, .025, .022], [-.43, .087, .068], [-.22, .139, .092], [0, .15, .103], [.21, .098, .067], [.42, .026, .022]];
    const p = ([x, yr, zr], angle) => transform([x, Math.sin(angle) * yr, Math.cos(angle) * zr]);
    const belly = color(0xd4ddbd), back = scale(tint, .57);
    for (let j = 1; j < levels.length; j++) {
      for (let i = 0; i < 10; i++) {
        const a = TAU * i / 10, b = TAU * (i + 1) / 10;
        const t = Math.sin((a + b) * .5);
        quad(out, p(levels[j - 1], a), p(levels[j - 1], b), p(levels[j], b), p(levels[j], a), mix(tint, t < 0 ? belly : back, Math.abs(t) * .74));
      }
    }
    const fin = scale(tint, .7);
    const tail = transform([.38, 0, 0]);
    const fork = transform([.59, 0, Math.sin(time * 16) * .076]);
    triangle(out, tail, transform([.73, .16, Math.sin(time * 16) * .13]), fork, fin, 1, true);
    triangle(out, tail, fork, transform([.73, -.15, Math.sin(time * 16) * .13]), fin);
    triangle(out, transform([-.16, .13, 0]), transform([.015, .253, .012]), transform([.24, .1, 0]), fin, 1, true);
    triangle(out, transform([-.24, -.031, .085]), transform([.05, -.135, .158]), transform([-.03, -.073, .103]), fin);
    const eye = [length * .023, length * .023, length * .02];
    for (const side of [-1, 1]) {
      const eyePoint = transform([-.4, .028, side * .061]);
      ellipsoid(out, eyePoint, eye, () => color(0xc7aa5e), 6, 4);
      ellipsoid(out, transform([-.406, .028, side * .074]), scale(eye, .63), () => color(0x121c1a), 6, 4);
    }
  }

  function baitPose(progress, bob) {
    const home = [-1.87, .47, 4.47];
    const wormBed = add(baitBucket.position, [0, baitBucket.height * .73 + .045 + bob, -.09]);
    const hovering = add(wormBed, [0, .31, 0]);
    const lifted = [-.26, 1.44 + bob, -.98];
    const hook = add(hookPosition, [0, bob, 0]);
    let grip;
    if (progress < .30) grip = mix(home, hovering, ease(0, .30, progress));
    else if (progress < .42) grip = mix(hovering, wormBed, ease(.30, .42, progress));
    else if (progress < .57) grip = mix(wormBed, lifted, ease(.42, .57, progress));
    else if (progress < .72) grip = mix(lifted, hook, ease(.57, .72, progress));
    else grip = mix(hook, home, ease(.82, 1, progress));
    return { grip, wormBed, carrying: progress >= .42 && progress < .74, attached: progress >= .74 };
  }

  function stowPose(start, progress, size, bob) {
    const origin = add(start, [.28, -.06, .06]);
    const lifted = [origin[0] * .68 + .10, 1.35 + bob, origin[2] - .7];
    const above = add(fishBucket.position, [0, 1.05 + bob, -.11]);
    const bottom = add(fishBucket.position, [0, .412 + bob, -.11]);
    let position;
    if (progress < .36) position = mix(origin, lifted, ease(0, .36, progress));
    else if (progress < .65) position = mix(lifted, above, ease(.36, .65, progress));
    else position = mix(above, bottom, ease(.65, .88, progress));
    const guide = add(position, [.22, .12, .026]);
    const hand = mix(guide, [1.90, .44, 4.48], ease(.88, 1, progress));
    return { position, hand, size: lerp(size, Math.min(.57, size * .59), ease(.46, .88, progress)) };
  }

  function focusOnBoat(state) {
    return state.phase === "baiting" || state.phase === "stowing" || (state.phase === "caught" && state.elapsed < .65);
  }

  function worm(out, center, size, time, hanging = false) {
    const shades = [color(0xb74b30), color(0xe77955), color(0xcc654e)];
    const at = t => {
      const bend = t * TAU * .72 + time;
      const x = size * (.51 * t - .25 + Math.sin(bend) * .21);
      const y = size * Math.cos(bend) * .23;
      return add(center, hanging ? [y, -size * t, x * .39] : [x, y * .23, y]);
    };
    for (let i = 0; i < 10; i++) {
      const a = i / 10, b = (i + 1) / 10;
      const thickness = t => size * (.033 + Math.sin(t * Math.PI) * .053);
      tube(out, at(a), at(b), thickness(a), thickness(b), shades, 6);
    }
  }

  function reachingHand(out, grip, side, pinch) {
    const forward = unit([-side * .28, -.30 - pinch * .17, -.92]);
    const right = unit(cross(forward, [0, 1, 0]));
    const up = cross(right, forward);
    const at = (x, y, z) => add(grip, add(add(scale(right, x), scale(up, y)), scale(forward, z)));
    const skin = [color(0xc5926a), color(0xd9a077), color(0xe2b28a), color(0xb47b5f)];
    const sleeve = [color(0x546248), color(0x42533d), color(0x596951), color(0x68765a)];
    const wrist = at(0, .02, -.27);
    const shoulder = [side * 1.72, .18, 4.68];
    const elbow = add(mix(shoulder, wrist, .55), [side * .29, -.12, 0]);
    const cuff = at(0, .012, -.36);
    tube(out, shoulder, elbow, .215, .147, sleeve, 9);
    tube(out, elbow, cuff, .147, .096, sleeve, 9);
    tube(out, cuff, at(0, .02, -.306), .103, .095, [color(0x788267), sleeve[1]], 9);
    tube(out, at(0, .02, -.311), wrist, .063, .058, skin, 8);
    ellipsoid(out, at(0, .02, -.17), [.099, .048, .121], () => skin[1], 10, 6, [right, up, forward]);
    for (let i = 0; i < 4; i++) {
      const x = (i - 1.5) * .047;
      const curl = pinch * (i === 0 ? .017 : .084);
      const root = at(x, .018, -.103);
      const knuckle = at(x * .92, .002 - curl * .32, -.035 - i * .008);
      const end = at(x * .79, -.022 - curl, .029 - i * .016 - curl * .47);
      tube(out, root, knuckle, .027 - i * .002, .022 - i * .0018, skin, 6);
      tube(out, knuckle, end, .022 - i * .0018, .012, skin, 6);
    }
    const thumb = at(-.118, -.023, -.10);
    tube(out, at(-.06, .005, -.202), thumb, .034, .028, skin, 7);
    tube(out, thumb, at(lerp(-.112, -.035, pinch), -.042, lerp(-.055, .013, pinch)), .028, .016, skin, 7);
  }

  function drawHook(out, center) {
    const wire = [color(0xd9d7b2), color(0x6c7060)];
    const segments = [[-.077, .115], [-.077, -.045], [-.047, -.101], [.016, -.108], [.066, -.061], [.067, .018], [.044, -.012]];
    const at = ([x, y]) => add(center, [x, y, 0]);
    for (let i = 1; i < segments.length; i++) tube(out, at(segments[i - 1]), at(segments[i]), .010, .009, wire, 6);
  }

  function foreground(time, state) {
    const out = [];
    const phase = state.phase;
    const tension = state.tension || 0;
    const power = state.power || 0;
    const sway = Math.sin(time * 1.5) * .043;
    const cast = phase === "casting" ? Math.sin(Math.PI * state.flight) : 0;
    const lean = phase === "charging" ? power : 0;
    const pull = phase === "reeling" ? tension : 0;
    const p = state.animation || 0;
    const lowering = phase === "baiting" ? ease(0, .33, p) : phase === "casting" ? 1 - ease(0, .38, state.flight) : 0;
    const base = [1.67, -.01 + sway, 4.72];
    const rodAt = n => {
      const raised = [
        base[0] + (-1.11 + sway) * n - cast * .77 * n,
        base[1] + n * (5.4 + lean * 1.28 - cast * 1.5) - n * n * (1.68 + pull * 1.65),
        base[2] + n * (-10.7 + lean * 4.7 - cast * 1.8)
      ];
      const dipped = [
        lerp(base[0], .30, n),
        base[1] + n * 2.87 - n * n * 1.06,
        lerp(base[2], -1.67, n)
      ];
      return mix(raised, dipped, lowering);
    };
    const wood = [color(0xbd9d70), color(0x8c6a44), color(0xcfaa76)];
    const graphite = [color(0x34372e), color(0x484735), color(0x71624a), color(0x242924)];
    const brass = [color(0xb59262), color(0xddbb7c)];
    for (let i = 0; i < 27; i++) {
      const u = i / 27, v = (i + 1) / 27;
      const grip = i < 5;
      const radius = n => grip ? .089 - n * .11 : .049 * (1 - n) + .008;
      tube(out, rodAt(u), rodAt(v), radius(u), radius(v), grip ? wood : graphite, 7);
    }
    const spool = add(rodAt(.20), [.071, -.106, .019]);
    tube(out, add(spool, [-.14, 0, 0]), add(spool, [.12, 0, 0]), .105, .105, graphite, 10);
    tube(out, add(spool, [.089, 0, 0]), add(spool, [.15, 0, 0]), .119, .119, brass, 10);
    const rings = [.37, .53, .68, .81, .92, .988];
    for (const n of rings) {
      const at = rodAt(n), r = .072 * (1 - n) + .018;
      const ring = a => add(at, [Math.cos(a) * r, Math.sin(a) * r - r * 1.1, 0]);
      for (let i = 0; i < 9; i++) tube(out, ring(i * TAU / 9), ring((i + 1) * TAU / 9), .008, .008, brass, 4);
    }
    const tip = rodAt(1);
    const position = state.float;
    const points = [];
    const addLine = (end, slack) => {
      for (let i = 0; i <= 28; i++) {
        const fraction = i / 28;
        const point = mix(tip, end, fraction);
        point[1] -= Math.sin(fraction * Math.PI) * slack;
        points.push(...point, .76, .79, .67);
      }
    };

    const baiting = phase === "baiting";
    const bait = baitPose(baiting ? p : 0, sway);
    for (let i = 0; i < 4; i++) {
      const angle = i * 1.67;
      worm(out, add(bait.wormBed, [.15 * Math.cos(angle), -.02, .11 * Math.sin(angle) + .04]), .22, time * .72 + i);
    }
    if (!bait.carrying && !bait.attached) worm(out, bait.wormBed, .30, time * .94);
    for (const [i, catchItem] of (state.bucketFish || []).entries()) {
      const x = i % 2 ? -.105 : .05;
      const z = -.116 + Math.floor(i / 2) * .17 + i % 2 * .093;
      const resting = add(fishBucket.position, [x, .409 + sway - i * .013, z]);
      fish(out, resting, color(catchItem.color), Math.min(.57, catchItem.size * .59), 0, .22 + i * .79, 0);
    }

    if (baiting) {
      const hook = mix(add(tip, [0, -.35, 0]), add(hookPosition, [0, sway, 0]), lowering);
      addLine(add(hook, [-.077, .112, 0]), .034);
      drawHook(out, hook);
      if (p < .999) reachingHand(out, bait.grip, -1, ease(.34, .42, p) * (1 - ease(.78, .86, p)));
      if (bait.carrying) worm(out, add(bait.grip, [-.035, -.038, 0]), .23, time * 4, true);
      if (bait.attached) worm(out, add(hook, [.024, -.06, .013]), .23, time * 4, true);
    } else if (phase === "stowing" && position) {
      const stow = stowPose(position, p, state.fishSize, sway);
      fish(out, stow.position, color(state.fishColor), stow.size, time, -.18, 1 - ease(.64, .93, p));
      if (p < .61) addLine(add(stow.position, [-stow.size * .46, .034, .012]), .12);
      if (p > .37 && p < .999) {
        const start = [1.90, .44, 4.48];
        reachingHand(out, mix(start, stow.hand, ease(.37, .60, p)), 1, .61);
      }
    } else if (position) {
      const bob = add(position, [0, .043 + Math.sin(time * 5.2) * .054 - (phase === "bite" ? Math.pow(Math.sin(time * 8), 2) * .2 : 0), 0]);
      const radius = state.flight < 1 ? .12 : .15;
      ellipsoid(out, bob, [radius, radius * 1.35, radius], t => color(t < .45 ? 0xf56f3f : 0xf0edce));
      tube(out, add(bob, [0, .11, 0]), add(bob, [0, .27, 0]), .028, .022, [color(0xff7043)], 6);
      addLine(bob, .18 + .64 * (1 - tension));
      if (phase === "casting" && state.flight < .48) {
        const hook = add(bob, [0, -.21, 0]);
        drawHook(out, hook);
        worm(out, add(hook, [.024, -.07, .013]), .23, time * 4, true);
      }
      if (phase === "reeling") {
        const jump = Math.max(0, Math.sin(time * 3.7)) ** 8 * 1.16;
        const fishColor = color(state.fishColor || 0xb6a56a);
        fish(out, add(position, [.28, jump - .36, .06]), fishColor, state.fishSize || .98, time);
      }
    }
    return { out, points };
  }

  const screenVS = `
    attribute vec2 aPosition;
    varying vec2 vPosition;
    void main() {
      vPosition = aPosition;
      gl_Position = vec4(aPosition, 0.99999, 1.0);
    }
  `;
  const skyFS = `
    precision highp float;
    uniform vec3 uRight, uUp, uForward;
    uniform vec2 uFrustum;
    uniform float uTime;
    varying vec2 vPosition;
    float hash(vec2 p) { return fract(sin(dot(p, vec2(129.7, 312.1))) * 43758.5453); }
    float noise(vec2 p) {
      vec2 i = floor(p), f = fract(p);
      f = f * f * (3.0 - 2.0 * f);
      return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.0), f.x), f.y);
    }
    float fbm(vec2 p) {
      return noise(p) * .53 + noise(p * 2.05 + 7.0) * .25 + noise(p * 4.11 + 12.0) * .14 + noise(p * 8.3 - 8.0) * .08;
    }
    void main() {
      vec3 direction = normalize(uForward + uRight * vPosition.x * uFrustum.x + uUp * vPosition.y * uFrustum.y);
      vec3 sun = normalize(vec3(.51, .34, -.86));
      float elevation = max(0.0, direction.y);
      float glow = pow(max(dot(direction, sun), 0.0), 13.0);
      vec3 sky = mix(vec3(.82, .866, .825), vec3(.355, .629, .695), pow(clamp(elevation * 1.69, 0.0, 1.0), .57));
      sky = mix(sky, vec3(.98, .896, .683), glow * .49);
      vec2 p = direction.xz / max(.11, direction.y + .2) * 2.05 + vec2(5.35 + uTime * .009, 9.7);
      float cloud = fbm(p);
      float body = smoothstep(.48, .635, cloud) * smoothstep(-.035, .118, elevation);
      float edge = clamp((cloud - fbm(p + vec2(.28, -.18))) * 2.9 + .50, 0.0, 1.0);
      vec3 cloudColor = mix(vec3(.65, .734, .734), vec3(.998, .965, .851), edge);
      cloudColor = mix(cloudColor, vec3(1.0, .953, .817), glow * .45);
      sky = mix(sky, cloudColor, body * .91);
      sky += vec3(.15, .118, .066) * pow(max(0.0, dot(direction, sun)), 112.0);
      gl_FragColor = vec4(sky, 1.0);
    }
  `;
  const sceneryVS = `
    attribute vec3 aPosition, aColor;
    varying vec3 vPosition, vColor;
    uniform mat4 uProjection;
    uniform vec3 uOffset;
    void main() {
      vPosition = aPosition + uOffset;
      vColor = aColor;
      gl_Position = uProjection * vec4(vPosition, 1.0);
    }
  `;
  const sceneryFS = `
    precision highp float;
    varying vec3 vPosition, vColor;
    uniform vec3 uEye;
    uniform float uClip, uWood;
    void main() {
      if (vPosition.y < -.025 && uClip > .5) discard;
      float d = length(vPosition - uEye);
      float haze = 1.0 - exp(-d * .00195 - pow(max(0.0, d - 90.0) * .0026, 1.48));
      vec3 mist = mix(vec3(.647, .739, .713), vec3(.556, .672, .673), clamp(vPosition.y * .012, 0.0, .6));
      float grain = sin(vPosition.x * 182.0 + sin(vPosition.z * 29.0 + vPosition.x * 4.0) * .45);
      float streak = sin(vPosition.x * 63.0 + sin(vPosition.z * 7.0 + vPosition.x * 8.0) * 2.7);
      vec3 shade = vColor * (1.0 + (grain * .036 + streak * .075) * uWood);
      gl_FragColor = vec4(mix(shade, mist, haze), 1.0);
    }
  `;
  const waterVS = `
    attribute vec3 aPosition;
    uniform mat4 uProjection, uMirrorProjection;
    varying vec3 vPosition;
    varying vec4 vMirror;
    void main() {
      vPosition = aPosition;
      vMirror = uMirrorProjection * vec4(aPosition, 1.0);
      gl_Position = uProjection * vec4(aPosition, 1.0);
    }
  `;
  const waterFS = `
    precision highp float;
    uniform sampler2D uMirror;
    uniform float uTime, uStrength;
    uniform vec3 uEye;
    uniform vec2 uRipple;
    varying vec3 vPosition;
    varying vec4 vMirror;
    void main() {
      vec2 p = vPosition.xz;
      float t = uTime;
      vec3 view = normalize(uEye - vPosition);
      float distanceToEye = length(uEye - vPosition);
      vec2 waves = vec2(
        sin(p.x * .91 + p.y * 1.53 + t * 1.18) * .49 + sin(p.x * 1.82 - p.y * 2.56 + t * 1.5) * .31 + sin(p.x * 3.43 + p.y * 4.77 - t * 2.33) * .13,
        sin(p.x * .42 - p.y * 1.79 + t * 1.26) * .52 + sin(p.x * 2.03 + p.y * 3.25 - t * 1.87) * .27 + sin(p.x * 2.79 - p.y * 5.9 + t * 2.9) * .14
      );
      float smoothDistance = 1.0 / (1.0 + distanceToEye * .019);
      vec2 uv = vMirror.xy / vMirror.w * .5 + .5;
      vec2 rippleDelta = p - uRipple;
      float r = length(rippleDelta);
      float rings = sin(r * 17.0 - t * 7.2) * exp(-r * .65) * smoothstep(.04, .32, r) * uStrength;
      uv += vec2(waves.x * .004, waves.y * .013) * smoothDistance + rippleDelta / max(.08, r) * rings * .007;
      vec3 reflection = texture2D(uMirror, clamp(uv, vec2(.001), vec2(.999))).rgb;
      float fresnel = pow(1.0 - clamp(view.y, 0.0, 1.0), 5.0);
      vec3 shallow = mix(vec3(.105, .278, .249), vec3(.224, .429, .383), .48 + .24 * sin(p.x * .105 + sin(p.y * .15)));
      vec3 water = mix(shallow, reflection * vec3(.70, .84, .77), .48 + fresnel * .49);
      water = mix(water, reflection * vec3(.9, .95, .86), fresnel * .43);
      float detail = sin(p.x * 6.1 + p.y * 13.1 - t * 2.8) * sin(p.x * 4.3 - p.y * 10.7 + t * 2.1);
      water += (waves.y * .039 + waves.x * .024 + detail * .018) * smoothDistance;
      float glitter = pow(max(0.0, waves.y * .79 + waves.x * .38 + detail * .3), 4.0);
      float corridor = exp(-pow((p.x + p.y * .46 - 2.0) * .092, 2.0));
      water += vec3(.44, .37, .21) * glitter * corridor * .59 * smoothDistance;
      water += vec3(.15, .22, .17) * rings * .74;
      gl_FragColor = vec4(water, 1.0);
    }
  `;

  function combine(a, b) {
    const result = new Float32Array(16);
    for (let col = 0; col < 4; col++) {
      for (let row = 0; row < 4; row++) {
        result[col * 4 + row] =
          a[row] * b[col * 4] + a[row + 4] * b[col * 4 + 1] +
          a[row + 8] * b[col * 4 + 2] + a[row + 12] * b[col * 4 + 3];
      }
    }
    return result;
  }

  function camera(eye, forward, upVector, horizontal, vertical) {
    const right = unit(cross(forward, upVector));
    const up = cross(right, forward);
    const view = [
      right[0], up[0], -forward[0], 0,
      right[1], up[1], -forward[1], 0,
      right[2], up[2], -forward[2], 0,
      -dot(right, eye), -dot(up, eye), dot(forward, eye), 1
    ];
    const near = .075, far = 620;
    const projection = [
      1 / horizontal, 0, 0, 0,
      0, 1 / vertical, 0, 0,
      0, 0, (far + near) / (near - far), -1,
      0, 0, 2 * far * near / (near - far), 0
    ];
    return { eye, forward, right, up, frustum: [horizontal, vertical], projection: combine(projection, view) };
  }

  function createRenderer(canvas) {
    const gl = canvas.getContext("webgl", { alpha: false, antialias: true, powerPreference: "high-performance" });
    if (!gl) throw new Error("WebGL is unavailable.");

    function shader(type, source) {
      const res = gl.createShader(type);
      gl.shaderSource(res, source);
      gl.compileShader(res);
      if (!gl.getShaderParameter(res, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(res));
      return res;
    }
    function program(vs, fs, uniforms, attributes) {
      const p = gl.createProgram();
      const vertex = shader(gl.VERTEX_SHADER, vs), fragment = shader(gl.FRAGMENT_SHADER, fs);
      gl.attachShader(p, vertex);
      gl.attachShader(p, fragment);
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
      gl.deleteShader(vertex);
      gl.deleteShader(fragment);
      return {
        p,
        u: Object.fromEntries(uniforms.map(name => [name, gl.getUniformLocation(p, "u" + name)])),
        a: Object.fromEntries(attributes.map(name => [name, gl.getAttribLocation(p, "a" + name)]))
      };
    }
    function buffer(values, kind = gl.STATIC_DRAW) {
      const res = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, res);
      if (values) gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(values), kind);
      return res;
    }

    const sky = program(screenVS, skyFS, ["Right", "Up", "Forward", "Frustum", "Time"], ["Position"]);
    const surface = program(waterVS, waterFS, ["Projection", "MirrorProjection", "Mirror", "Time", "Eye", "Ripple", "Strength"], ["Position"]);
    const solids = program(sceneryVS, sceneryFS, ["Projection", "Offset", "Eye", "Clip", "Wood"], ["Position", "Color"]);
    const worldData = landscape(), boatData = boat();
    const gearData = [];
    bucket(gearData, baitBucket);
    bucket(gearData, fishBucket);
    const landscapeBuffer = buffer(worldData), boatBuffer = buffer(boatData), dynamicBuffer = buffer();
    const gearBuffer = buffer(gearData);
    const skyBuffer = buffer([-1, -1, 1, -1, -1, 1, 1, 1]);
    const waterBuffer = buffer([-445, 0, 144, 445, 0, 144, -445, 0, -445, 445, 0, -445]);
    const texture = gl.createTexture(), target = gl.createFramebuffer(), depth = gl.createRenderbuffer();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.bindFramebuffer(gl.FRAMEBUFFER, target);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
    gl.bindRenderbuffer(gl.RENDERBUFFER, depth);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, depth);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);

    let width = 0, height = 0, reflectionWidth = 0, reflectionHeight = 0;
    let yaw = 0, pitch = -.102, targetYaw = 0, targetPitch = -.102;
    let enabledA = [];
    const zero = [0, 0, 0];
    const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const mirrorPoint = ([x, y, z]) => [x, -y, z];

    function resize() {
      const ratio = Math.min(devicePixelRatio || 1, 1.5, 1440 / Math.max(canvas.clientWidth, 1));
      const w = Math.max(2, Math.round(canvas.clientWidth * ratio)), h = Math.max(2, Math.round(canvas.clientHeight * ratio));
      if (w === width && h === height) return;
      canvas.width = width = w;
      canvas.height = height = h;
      const reflectionScale = Math.min(.68, 680 / w);
      reflectionWidth = Math.max(2, Math.round(w * reflectionScale));
      reflectionHeight = Math.max(2, Math.round(h * reflectionScale));
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, reflectionWidth, reflectionHeight, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.bindRenderbuffer(gl.RENDERBUFFER, depth);
      gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, reflectionWidth, reflectionHeight);
    }

    function attributes(p, storage, layout) {
      gl.useProgram(p.p);
      for (const a of enabledA) gl.disableVertexAttribArray(a);
      enabledA = [];
      gl.bindBuffer(gl.ARRAY_BUFFER, storage);
      for (const [key, size, stride, offset] of layout) {
        gl.enableVertexAttribArray(p.a[key]);
        gl.vertexAttribPointer(p.a[key], size, gl.FLOAT, false, stride, offset);
        enabledA.push(p.a[key]);
      }
    }

    function drawSky(cam, time) {
      gl.disable(gl.DEPTH_TEST);
      attributes(sky, skyBuffer, [["Position", 2, 0, 0]]);
      gl.uniform3fv(sky.u.Right, cam.right);
      gl.uniform3fv(sky.u.Up, cam.up);
      gl.uniform3fv(sky.u.Forward, cam.forward);
      gl.uniform2fv(sky.u.Frustum, cam.frustum);
      gl.uniform1f(sky.u.Time, time);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.enable(gl.DEPTH_TEST);
    }

    const solidLayout = [["Position", 3, 24, 0], ["Color", 3, 24, 12]];
    function drawSolids(cam, storage, count, options = {}) {
      if (!count) return;
      attributes(solids, storage, solidLayout);
      gl.uniformMatrix4fv(solids.u.Projection, false, cam.projection);
      gl.uniform3fv(solids.u.Eye, cam.eye);
      gl.uniform3fv(solids.u.Offset, options.offset || zero);
      gl.uniform1f(solids.u.Clip, options.clip || 0);
      gl.uniform1f(solids.u.Wood, options.wood || 0);
      gl.drawArrays(options.mode || gl.TRIANGLES, options.start || 0, count);
    }

    function draw(time, state) {
      if (gl.isContextLost()) return;
      if (reduceMotion) time *= .45;
      resize();
      const boatInView = focusOnBoat(state);
      yaw = lerp(yaw, boatInView ? 0 : targetYaw, .23);
      pitch = lerp(pitch, boatInView ? -.19 : targetPitch, .23);
      const boatMotion = Math.sin(time * 1.5) * .043;
      const origin = [0, 2.62 + boatMotion, 5.82];
      const forward = [Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch)];
      const aspect = width / height;
      const vertical = Math.max(.433, .625 / aspect);
      const cam = camera(origin, forward, [0, 1, 0], vertical * aspect, vertical);
      const reflection = camera(mirrorPoint(origin), mirrorPoint(forward), [0, -1, 0], vertical * aspect, vertical);

      gl.bindFramebuffer(gl.FRAMEBUFFER, target);
      gl.viewport(0, 0, reflectionWidth, reflectionHeight);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      drawSky(reflection, time);
      drawSolids(reflection, landscapeBuffer, worldData.length / 6, { clip: 1 });

      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, width, height);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      drawSky(cam, time);
      drawSolids(cam, landscapeBuffer, worldData.length / 6);
      attributes(surface, waterBuffer, [["Position", 3, 0, 0]]);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.uniform1i(surface.u.Mirror, 0);
      gl.uniformMatrix4fv(surface.u.Projection, false, cam.projection);
      gl.uniformMatrix4fv(surface.u.MirrorProjection, false, reflection.projection);
      gl.uniform3fv(surface.u.Eye, cam.eye);
      gl.uniform1f(surface.u.Time, time);
      gl.uniform2f(surface.u.Ripple, state.float?.[0] || 0, state.float?.[2] || 0);
      const ripple = { bite: 1.8, reeling: 1.2, waiting: .55, caught: .67 }[state.phase] || 0;
      gl.uniform1f(surface.u.Strength, ripple);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      drawSolids(cam, boatBuffer, boatData.length / 6, { wood: 1, offset: [0, boatMotion, 0] });
      drawSolids(cam, gearBuffer, gearData.length / 6, { offset: [0, boatMotion, 0] });
      const { out, points } = foreground(time, state);
      const movement = Math.sin(time * .44) * 19;
      for (let i = 0; i < 4; i++) {
        const at = [-29 + i * 4.1 + movement, 28 + Math.sin(i * 2.2) * 2.7, -127 - i * 4];
        const flap = Math.sin(time * 8 + i * 2.1) * .57;
        const to = [at[0], at[1] - .31, at[2] + .42];
        const wing = color(0x344a40);
        triangle(out, at, to, add(at, [-.89, flap, .25]), wing);
        triangle(out, at, add(at, [.84, flap, .21]), to, wing);
      }
      gl.bindBuffer(gl.ARRAY_BUFFER, dynamicBuffer);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(out.concat(points)), gl.DYNAMIC_DRAW);
      drawSolids(cam, dynamicBuffer, out.length / 6);
      drawSolids(cam, dynamicBuffer, points.length / 6, { mode: gl.LINE_STRIP, start: out.length / 6 });
    }

    return {
      is3D: true,
      draw,
      dispose() {
        for (const buffer of [landscapeBuffer, boatBuffer, gearBuffer, dynamicBuffer, skyBuffer, waterBuffer]) gl.deleteBuffer(buffer);
        for (const program of [sky, surface, solids]) gl.deleteProgram(program.p);
        gl.deleteTexture(texture);
        gl.deleteFramebuffer(target);
        gl.deleteRenderbuffer(depth);
      },
      drag(dx, dy) {
        targetYaw = clamp(targetYaw - dx * .0034, -.68, .68);
        targetPitch = clamp(targetPitch + dy * .0030, -.32, .16);
      },
      reset() { targetYaw = 0; targetPitch = -.102; },
      cast(distance) { return castPath(targetYaw, distance); }
    };
  }

  function fallback(canvas) {
    const ctx = canvas.getContext("2d");
    let yaw = 0, tilt = 0, viewYaw = 0, viewTilt = 0;
    const rng = random(57);
    const trees = Array.from({ length: 94 }, () => [rng(), rng(), rng()]);
    const ridges = Array.from({ length: 38 }, () => rng());
    function polygon(points, fill) {
      ctx.beginPath();
      ctx.moveTo(...points[0]);
      for (const p of points.slice(1)) ctx.lineTo(...p);
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
    }
    const cssColor = value => "#" + value.toString(16).padStart(6, "0");
    function oval(x, y, rx, ry, tint, angle = 0) {
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, angle, 0, TAU);
      ctx.fillStyle = tint;
      ctx.fill();
    }
    function curvedWorm(x, y, size, hanging) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      if (hanging) ctx.bezierCurveTo(x - size * .65, y + size * .3, x + size * .59, y + size * .7, x + size * .08, y + size);
      else ctx.bezierCurveTo(x + size * .28, y - size * .85, x + size * .62, y + size * .65, x + size, y);
      ctx.strokeStyle = "#d87455";
      ctx.lineWidth = Math.max(1.4, size * .19);
      ctx.stroke();
    }
    function smallFish(x, y, size, tint, slant = 0) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(slant);
      oval(0, 0, size * .57, size * .22, tint);
      polygon([[size * .49, 0], [size * .82, -size * .26], [size * .74, 0], [size * .82, size * .26]], tint);
      oval(-size * .37, -size * .049, size * .04, size * .045, "#253122");
      ctx.restore();
    }
    function paintBucket(project, model, state) {
      const [x, bottom] = project(model.position);
      const top = project(add(model.position, [0, model.height, 0]))[1];
      const r = project(add(model.position, [model.radius, 0, 0]))[0] - x;
      const lip = r * .30;
      const base = r * .78;
      ctx.beginPath();
      ctx.moveTo(x - r, top);
      ctx.lineTo(x - base, bottom);
      ctx.quadraticCurveTo(x, bottom + lip * 1.51, x + base, bottom);
      ctx.lineTo(x + r, top);
      ctx.closePath();
      const curtain = ctx.createLinearGradient(x - r, top, x + r, bottom);
      curtain.addColorStop(0, cssColor(model.label));
      curtain.addColorStop(1, cssColor(model.paint));
      ctx.fillStyle = curtain;
      ctx.fill();
      const nameY = top + (bottom - top) * .56;
      ctx.fillStyle = cssColor(model.label);
      ctx.fillRect(x - r * .61, nameY - r * .19, r * 1.22, r * .38);
      ctx.fillStyle = "#f7eac4";
      ctx.font = "bold " + Math.max(7, r * .29) + "px system-ui";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(model.name, x, nameY, r * 1.1);
      oval(x, top, r + 1, lip + 1, cssColor(model.trim));
      oval(x, top, r - 2, lip - 1.3, model === baitBucket ? "#514536" : "#39584e");
      ctx.save();
      ctx.clip();
      if (model === baitBucket) {
        const pickup = state.phase === "baiting" && state.animation >= .42;
        for (let i = pickup ? 1 : 0; i < 5; i++) curvedWorm(x + (i - 2.6) * r * .24, top + Math.sin(i * 2) * lip * .48, r * .34, false);
      } else {
        for (const [i, item] of (state.bucketFish || []).entries()) {
          smallFish(x + (i % 2 ? -1 : 1) * r * .18, top + (i - 1.2) * lip * .30, r * .70, cssColor(item.color), -.13 + i * .16);
        }
      }
      ctx.restore();
    }
    function paintHand(project, current, side) {
      const [hx, hy] = project(current);
      const [ax, ay] = project([side * 1.72, .18, 4.68]);
      const size = Math.max(5, (project(add(current, [.17, 0, 0]))[0] - hx) * 1.32);
      const elbow = [lerp(ax, hx, .56) + side * size * .6, lerp(ay, hy, .56) + size * .72];
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(...elbow);
      ctx.lineTo(hx + size * side * .63, hy + size * .42);
      ctx.strokeStyle = "#566449";
      ctx.lineWidth = size * 1.54;
      ctx.lineJoin = "round";
      ctx.stroke();
      oval(hx + side * size * .36, hy + size * .15, size * .74, size * .37, "#d7a17a", side * .32);
      oval(hx, hy, size * .43, size * .22, "#e2b28a", side * .25);
    }
    return {
      is3D: false,
      cast: distance => castPath(yaw, distance),
      reset() { yaw = 0; tilt = 0; },
      drag(dx, dy) { yaw = clamp(yaw - dx * .0034, -.68, .68); tilt = clamp(tilt + dy * .001, -.15, .15); },
      draw(time, state) {
        const w = canvas.clientWidth, h = canvas.clientHeight;
        if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
        const boatInView = focusOnBoat(state);
        viewYaw = lerp(viewYaw, boatInView ? 0 : yaw, .23);
        viewTilt = lerp(viewTilt, boatInView ? -.083 : tilt, .23);
        const horizon = h * (.43 + viewTilt), offset = viewYaw * w * .32;
        const sky = ctx.createLinearGradient(0, 0, 0, horizon);
        sky.addColorStop(0, "#669ea9");
        sky.addColorStop(1, "#d5dbba");
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, w, horizon + 1);
        for (let k = 0; k < 3; k++) {
          const ridge = [[-w, horizon]];
          for (let j = 0; j < 25; j++) {
            const x = (j / 17 - .3) * w - offset * (1 + k * .2);
            const summit = Math.sin(j * .55 + k * 2.2) ** 2;
            ridge.push([x, horizon - h * (ridges[(j + k * 7) % ridges.length] * .13 + summit * (.25 - k * .056))]);
          }
          ridge.push([2 * w, horizon]);
          polygon(ridge, ["#74938f", "#658378", "#507464"][k]);
        }
        const water = ctx.createLinearGradient(0, horizon, 0, h);
        water.addColorStop(0, "#809e8a");
        water.addColorStop(1, "#2d5c50");
        ctx.fillStyle = water;
        ctx.fillRect(0, horizon, w, h - horizon);
        for (let side = 0; side < 2; side++) {
          const shore = (x, y) => [(side ? w - x : x) - offset, horizon + y];
          polygon([shore(-w * .5, h * .14), shore(w * .36, 0), shore(w * .2, -h * .045), shore(-w * .5, -h * .115)], "#496953");
          for (const [a, b, c] of trees) {
            const [x, base] = shore((a - .22) * w * .48, ((1 - a) * .044 + b * .018) * h);
            const height = (.035 + c * .102) * h * (1.04 - a * .73);
            for (let j = 0; j < 3; j++) {
              const y = base - j * height * .23;
              polygon([[x, y - height * .55], [x - height * (.22 - j * .04), y], [x + height * (.19 - j * .04), y]], ["#315140", "#3c5e47", "#43674c"][j]);
            }
          }
        }
        ctx.lineWidth = 1;
        for (let j = 0; j < 84; j++) {
          const x = ((j * 53.73 + Math.sin(time * .45 + j) * 11) % (w + 50)) - 22;
          const fraction = j / 84, y = horizon + fraction ** 1.55 * (h - horizon);
          ctx.strokeStyle = j % 3 ? "#d7e5b740" : "#223e3582";
          ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 5 + fraction * 48, y); ctx.stroke();
        }
        const project = ([x, y, z]) => {
          const focal = h * 1.13 / Math.max(.7, 5.82 - z);
          return [w * .53 + focal * x - offset, horizon + focal * (2.62 - y)];
        };
        const port = [[-1.53, .72, 2.8], [-1.22, .74, -.15], [-.78, .82, -1.6], [-.03, .98, -3.3]];
        const starboard = [...port].reverse().map(([x, y, z]) => [-x, y, z]);
        const outline = port.concat(starboard);
        polygon(outline.map(project), "#85583b");
        polygon(outline.map(([x, y, z]) => project([x * .89, y - .105, z])), "#af794d");
        ctx.strokeStyle = "#79503280";
        ctx.lineWidth = 1.3;
        for (const side of [-1, 1]) {
          for (const fraction of [.27, .61]) {
            const [x, y] = project([.037 * side, .815, -3.13]);
            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.lineTo(...project([fraction * side, .45, -.58]));
            ctx.lineTo(...project([fraction * side * 1.28, .45, 2.8]));
            ctx.stroke();
          }
        }
        paintBucket(project, baitBucket, state);
        paintBucket(project, fishBucket, state);
        const p = state.animation || 0;
        const baiting = state.phase === "baiting";
        const lowering = baiting ? ease(0, .33, p) : state.phase === "casting" ? 1 - ease(0, .38, state.flight) : 0;
        const tip = mix([w * .56 - offset, h * (.34 + state.tension * .18 - state.power * .05)], project([.30, 1.80, -1.67]), lowering);
        ctx.beginPath();
        ctx.moveTo(w * .94 - offset, h * 1.08);
        ctx.quadraticCurveTo(w * .72 - offset, h * .46, ...tip);
        ctx.strokeStyle = "#3b372b";
        ctx.lineWidth = 4;
        ctx.stroke();
        if (baiting) {
          const hook = mix(add(tip, [0, h * .028]), project(hookPosition), lowering);
          const bait = baitPose(p, 0);
          ctx.strokeStyle = "#e7e3ca";
          ctx.lineWidth = 1.1;
          ctx.beginPath(); ctx.moveTo(...tip); ctx.lineTo(hook[0] - 3, hook[1]);
          ctx.quadraticCurveTo(hook[0] - 3, hook[1] + 10, hook[0] + 3, hook[1] + 6); ctx.stroke();
          if (p < .999) paintHand(project, bait.grip, -1);
          if (bait.carrying || bait.attached) {
            const [x, y] = bait.attached ? hook : project(bait.grip);
            curvedWorm(x, y + 2, Math.max(9, h * .027), true);
          }
        } else if (state.phase === "stowing" && state.float) {
          const stow = stowPose(state.float, p, state.fishSize, 0);
          const [x, y] = project(stow.position);
          if (p < .84) smallFish(x, y, stow.size * h * .099, cssColor(state.fishColor), Math.sin(time * 5) * .26);
          if (p > .37 && p < .999) paintHand(project, mix([1.90, .44, 4.48], stow.hand, ease(.37, .60, p)), 1);
        } else if (state.float) {
          const near = clamp((state.float[2] + 50) / 48, 0, 1);
          const x = w / 2 + (state.float[0] / Math.max(10, Math.abs(state.float[2]))) * w * .67 - offset * 2;
          const y = horizon + h * (.037 + near * .22) - state.float[1] * 14 + Math.sin(time * 6) * 2;
          ctx.strokeStyle = "#bccaad";
          ctx.lineWidth = .7;
          ctx.beginPath(); ctx.moveTo(...tip); ctx.quadraticCurveTo((x + tip[0]) / 2, y + 3, x, y); ctx.stroke();
          ctx.fillStyle = "#f27543";
          ctx.beginPath(); ctx.ellipse(x, y, 3.3, 4.5, 0, 0, TAU); ctx.fill();
        }
      }
    };
  }

  return (canvas, fallbackCanvas) => {
    try {
      return createRenderer(canvas);
    } catch (error) {
      console.warn("Stillwater is using a simplified lake view.", error.message);
      return fallback(fallbackCanvas);
    }
  };
})();
