export const speciesList = [
  {
    id: "rainbow", name: "Rainbow Trout", rarity: "Common", min: .45, max: 1.9, color: 0xa48977,
    paint: ["#465b48", "#91a584", "#ddd8be", "#d795a1"],
    description: "Look for the rosy stripe along its side. Rainbow trout take a lure readily in cool, open water."
  }, {
    id: "perch", name: "Yellow Perch", rarity: "Common", min: .16, max: .78, color: 0xd5ac55,
    paint: ["#626e37", "#c3a752", "#e6d9a0", "#c58c45"],
    description: "Dark bars and orange fins give this small fish away. Short casts along the shallows are a good bet."
  }, {
    id: "bass", name: "Largemouth Bass", rarity: "Uncommon", min: .9, max: 3.8, color: 0x9f9d68,
    paint: ["#484f39", "#879565", "#d5d3a0", "#788250"],
    description: "A broad mouth and dark lateral band mark this strong fighter. Try a cast between the shore and open water."
  }, {
    id: "pike", name: "Northern Pike", rarity: "Rare", min: 2.1, max: 7.5, color: 0x9aab75,
    paint: ["#3c5842", "#708750", "#ced399", "#a97952"],
    description: "An elongated hunter with a speckled flank. It puts steady pressure on your line, so reel in short bursts."
  }, {
    id: "golden", name: "Golden Trout", rarity: "Legendary", min: .65, max: 2.7, color: 0xe9ad4f,
    paint: ["#8c7141", "#d8ad50", "#f4df95", "#d7734f"],
    description: "Its golden flanks and vermilion stripe flash in the sunlight. Long casts into the deepest water give you the best odds."
  }
];

function trace(ctx, points) {
  ctx.beginPath();
  ctx.moveTo(...points[0]);
  for (const segment of points.slice(1)) {
    if (segment.length === 2) ctx.lineTo(...segment);
    else ctx.bezierCurveTo(...segment);
  }
  ctx.closePath();
}

export function drawFish(canvas, species) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const { width, height } = canvas;
  ctx.clearRect(0, 0, width, height);
  const fit = Math.min(width / 218, height / 92);
  const [back, flank, belly, fins] = species.paint;
  const pike = species.id === "pike";
  const broad = species.id === "perch" || species.id === "bass";
  const spinous = broad ? 20 : 0;
  ctx.save();
  ctx.translate((width - 214 * fit) / 2, (height - 89 * fit) / 2);
  ctx.scale(fit, fit);
  ctx.translate(0, pike ? 7 : 0);
  if (pike) ctx.scale(1, .84);
  ctx.shadowColor = "#0e1b12a0";
  ctx.shadowBlur = 7;
  ctx.shadowOffsetY = 3;

  const fillFin = points => {
    trace(ctx, points);
    const gradient = ctx.createLinearGradient(0, 6, 0, 80);
    gradient.addColorStop(0, back);
    gradient.addColorStop(.46, fins);
    gradient.addColorStop(1, back);
    ctx.fillStyle = gradient;
    ctx.fill();
    ctx.strokeStyle = "#14221b93";
    ctx.lineWidth = 1.25;
    ctx.stroke();
  };

  fillFin([[168, 44], [183, 45, 195, 28, 208, 25], [205, 34, 206, 41, 198, 47], [204, 51, 209, 59, 209, 66], [189, 62, 182, 52, 167, 53]]);
  fillFin([[pike ? 115 : 60, 32], [pike ? 130 : 67, 24 - spinous * .44], [pike ? 143 : 78, 14 - spinous * .15], [pike ? 155 : 91, broad ? 18 : 13], [pike ? 172 : 114, 34], [pike ? 153 : 84, 37]]);
  fillFin([[112, 58], [142, 56], [143, 68, 138, 75, 129, 77], [119, 69, 116, 64, 112, 58]]);
  ctx.shadowColor = "transparent";

  const shape = pike ?
    [[7, 42], [10, 37, 33, 34, 48, 33], [82, 20, 118, 26, 152, 37], [168, 42, 175, 44, 184, 43], [184, 49], [173, 51, 172, 54, 153, 56], [111, 63, 66, 68, 41, 56], [24, 55, 12, 51, 7, 48], [7, 42]] :
    [[7, 43], [12, 36, 22, 33, 42, 30], [63, broad ? 14 : 21, 94, broad ? 13 : 21, 121, 29], [144, 33, 163, 45, 181, 43], [181, 51], [164, 53, 148, 58, 129, 62], [105, 74, 61, broad ? 83 : 70, 37, 60], [25, 57, 11, 54, 7, 48], [7, 43]];
  trace(ctx, shape);
  ctx.save();
  ctx.clip();
  const body = ctx.createLinearGradient(0, 18, 0, 72);
  body.addColorStop(0, back);
  body.addColorStop(.48, flank);
  body.addColorStop(.69, belly);
  body.addColorStop(1, "#ede0b6");
  ctx.fillStyle = body;
  ctx.fillRect(0, 0, 212, 90);
  if (species.id === "perch") {
    ctx.fillStyle = "#41502fc0";
    for (let i = 0; i < 6; i++) {
      const x = 43 + i * 19;
      trace(ctx, [[x, 15], [x + 13, 18], [x + 12, 39, x + 14, 48, x + 9, 60 - i * 1.5], [x + 5, 46, x + 4, 33, x, 15]]);
      ctx.fill();
    }
  } else {
    if (species.id !== "pike") {
      ctx.strokeStyle = species.id === "bass" ? "#3d5238a8" : fins;
      ctx.globalAlpha = .78;
      ctx.lineWidth = species.id === "bass" ? 5 : 8;
      ctx.beginPath();
      ctx.moveTo(24, 47);
      ctx.bezierCurveTo(83, 52, 131, 43, 177, 46);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    for (let i = 0; i < 56; i++) {
      const x = 35 + ((i * 43.121) % 134);
      const y = 23 + ((i * 17.838) % (pike ? 34 : 23));
      ctx.fillStyle = pike ? "#e6de9799" : "#243e31b5";
      ctx.beginPath();
      ctx.ellipse(x, y, pike ? 2.6 : 1.0 + (i % 4) * .25, pike ? 1.4 : .95, -.31, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.strokeStyle = "#ecf0c952";
  ctx.lineWidth = .65;
  for (let row = 0; row < 6; row++) {
    for (let x = 47 + (row % 2) * 3; x < 167; x += 6) {
      const y = 35 + row * 4;
      ctx.beginPath();
      ctx.arc(x, y, 2.9, -1, 1);
      ctx.stroke();
    }
  }
  ctx.restore();
  trace(ctx, shape);
  ctx.strokeStyle = "#18272092";
  ctx.lineWidth = 1.15;
  ctx.stroke();
  fillFin([[47, 52], [60, 52], [67, 62, 82, 69, 81, 73], [68, 72, 53, 66, 47, 52]]);
  ctx.strokeStyle = "#3a4736a8";
  ctx.lineWidth = 1.45;
  ctx.beginPath();
  ctx.moveTo(42, 33);
  ctx.quadraticCurveTo(53, 45, 41, 57);
  ctx.moveTo(8, 47);
  ctx.quadraticCurveTo(19, 51, pike ? 36 : 22, pike ? 47 : 46);
  ctx.stroke();
  for (const [x, y, r, tint] of [[25, 39, 4.65, "#e5ca82"], [24.6, 39.2, 3.05, "#1b2821"], [23.8, 38.2, 1.12, "#fbf7d7"]]) {
    ctx.fillStyle = tint;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
