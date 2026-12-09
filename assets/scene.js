/* ============================================================
   scene.js — the isometric office renderer
   Pure SVG string building. No dependencies.
   ============================================================ */
(function () {
  'use strict';

  var A = Math.cos(Math.PI / 6); // 0.866
  var B = 0.5;

  /* world (x,y,z) -> svg (X,Y) */
  function iso(x, y, z) {
    return [(x - y) * A, (x + y) * B - (z || 0)];
  }
  function P(x, y, z) {
    var p = iso(x, y, z);
    return p[0].toFixed(1) + ',' + p[1].toFixed(1);
  }

  var DESK = { W: 118, D: 68, H: 50, T: 7 };
  var TOPZ = DESK.H + DESK.T; // 57

  var C = {
    deskTop: '#f8f5ec', deskL: '#e6e0cf', deskR: '#c9c2ae',
    legL: '#d9d2bf', legR: '#b6af9d',
    monTop: '#33475a', monL: '#1d2c3a', monR: '#263644', monBack: '#1a2733',
    keyTop: '#f1eee3', keyL: '#dbd6c6', keyR: '#c0baa9',
    potA: '#c4715a', potB: '#a75a45', leaf: '#3f9a72', leafL: '#5cbf8f'
  };

  /* ---------- primitives ---------- */

  function box(x, y, z, w, d, h, c) {
    var t = [P(x, y, z + h), P(x + w, y, z + h), P(x + w, y + d, z + h), P(x, y + d, z + h)].join(' ');
    var fy = [P(x, y + d, z + h), P(x + w, y + d, z + h), P(x + w, y + d, z), P(x, y + d, z)].join(' ');
    var fx = [P(x + w, y, z + h), P(x + w, y + d, z + h), P(x + w, y + d, z), P(x + w, y, z)].join(' ');
    return (
      '<polygon points="' + fy + '" fill="' + c.left + '"/>' +
      '<polygon points="' + fx + '" fill="' + c.right + '"/>' +
      '<polygon points="' + t + '" fill="' + c.top + '"/>'
    );
  }

  function seeded(seed) {
    var s = seed;
    return function () {
      s = (s * 16807) % 2147483647;
      return s / 2147483647;
    };
  }

  /* ---------- room ---------- */

  var WALL_Y = 190;

  function skyline() {
    var rnd = seeded(90210);
    var out = '';
    var x = -2200;
    var base = WALL_Y - 4;
    while (x < 2200) {
      var w = 34 + rnd() * 64;
      var h = 52 + rnd() * 140;
      out += '<rect x="' + x.toFixed(0) + '" y="' + (base - h).toFixed(0) + '" width="' + w.toFixed(0) +
        '" height="' + h.toFixed(0) + '" rx="2" fill="#0a2b3a"/>';
      out += '<rect x="' + x.toFixed(0) + '" y="' + (base - h).toFixed(0) + '" width="' + w.toFixed(0) +
        '" height="2" fill="#17505f" opacity=".9"/>';
      var cols = Math.max(1, Math.floor((w - 8) / 11));
      var rows = Math.max(1, Math.floor((h - 10) / 13));
      for (var r = 0; r < rows; r++) {
        for (var c = 0; c < cols; c++) {
          if (rnd() < 0.55) continue;
          var lit = rnd() < 0.42;
          out += '<rect x="' + (x + 5 + c * 11).toFixed(0) + '" y="' + (base - h + 8 + r * 13).toFixed(0) +
            '" width="4.5" height="5.5" fill="' + (lit ? '#45e0cc' : '#1d5568') + '" opacity="' + (lit ? 0.55 : 0.6) + '"/>';
        }
      }
      x += w + 5 + rnd() * 14;
    }
    return out;
  }

  function floorGrid() {
    var out = '';
    var step = 62;
    for (var g = -1500; g <= 2000; g += step) {
      var i = Math.round(g / step);
      var op = i % 4 === 0 ? 0.17 : 0.085;
      var a = iso(g, -1100), b = iso(g, 1600);
      out += '<line x1="' + a[0].toFixed(1) + '" y1="' + a[1].toFixed(1) + '" x2="' + b[0].toFixed(1) +
        '" y2="' + b[1].toFixed(1) + '" stroke="#7fe9dd" stroke-opacity="' + op + '" stroke-width="1"/>';
      var c1 = iso(-1100, g), d1 = iso(1600, g);
      out += '<line x1="' + c1[0].toFixed(1) + '" y1="' + c1[1].toFixed(1) + '" x2="' + d1[0].toFixed(1) +
        '" y2="' + d1[1].toFixed(1) + '" stroke="#7fe9dd" stroke-opacity="' + op + '" stroke-width="1"/>';
    }
    return out;
  }

  function room(lay) {
    var s = '';
    s += '<defs>' +
      '<linearGradient id="wallG" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="#071c26"/><stop offset="0.6" stop-color="#0b2a38"/><stop offset="1" stop-color="#0f3847"/>' +
      '</linearGradient>' +
      '<linearGradient id="floorG" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="#14485a"/><stop offset="0.3" stop-color="#103c4b"/><stop offset="1" stop-color="#08222d"/>' +
      '</linearGradient>' +
      '<radialGradient id="poolG" cx="0.5" cy="0.5" r="0.5">' +
      '<stop offset="0" stop-color="#4be0cf" stop-opacity="0.16"/><stop offset="1" stop-color="#4be0cf" stop-opacity="0"/>' +
      '</radialGradient>' +
      '<radialGradient id="ringG" cx="0.5" cy="0.5" r="0.5">' +
      '<stop offset="0.45" stop-color="#4be0cf" stop-opacity="0"/><stop offset="1" stop-color="#4be0cf" stop-opacity="0.12"/>' +
      '</radialGradient>' +
      '<radialGradient id="glowG" cx="0.5" cy="0.5" r="0.5">' +
      '<stop offset="0" stop-color="#5ef0dc" stop-opacity="0.5"/><stop offset="1" stop-color="#5ef0dc" stop-opacity="0"/>' +
      '</radialGradient>' +
      '<linearGradient id="matG" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0" stop-color="#5ef0dc" stop-opacity="0.06"/><stop offset="1" stop-color="#5ef0dc" stop-opacity="0.012"/>' +
      '</linearGradient>' +
      '<linearGradient id="matAiG" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0" stop-color="#8ec5ff" stop-opacity="0.065"/><stop offset="1" stop-color="#8ec5ff" stop-opacity="0.012"/>' +
      '</linearGradient>' +
      '<linearGradient id="matLeadG" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0" stop-color="#f0c070" stop-opacity="0.10"/><stop offset="1" stop-color="#f0c070" stop-opacity="0.02"/>' +
      '</linearGradient>' +
      '<linearGradient id="matAsG" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0" stop-color="#f0c070" stop-opacity="0.06"/><stop offset="1" stop-color="#f0c070" stop-opacity="0.012"/>' +
      '</linearGradient>' +
      '<linearGradient id="matOfG" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0" stop-color="#c9a8ff" stop-opacity="0.08"/><stop offset="1" stop-color="#c9a8ff" stop-opacity="0.015"/>' +
      '</linearGradient>' +
      '<filter id="soft" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="9"/></filter>' +
      '<clipPath id="floorClip"><rect x="-3000" y="' + WALL_Y + '" width="6000" height="4000"/></clipPath>' +
      '</defs>';

    if (!(lay && lay.narrow)) {
      s += '<rect x="-3000" y="-1600" width="6000" height="' + (WALL_Y + 1600) + '" fill="url(#wallG)"/>';
      s += skyline();
      s += '<rect x="-3000" y="' + (WALL_Y - 2) + '" width="6000" height="2" fill="#1d5a6b" opacity=".75"/>';
      s += '<ellipse cx="0" cy="' + WALL_Y + '" rx="1000" ry="110" fill="#2fbfb4" opacity=".06"/>';
    }

    s += '<rect x="-3000" y="' + WALL_Y + '" width="6000" height="4000" fill="url(#floorG)"/>';
    s += '<g clip-path="url(#floorClip)">' + floorGrid() + '</g>';
    s += '<ellipse cx="0" cy="380" rx="900" ry="360" fill="url(#poolG)"/>';
    return s;
  }

  /* ---------- props ---------- */

  function plant(x, y, scale) {
    var p = iso(x, y, 0);
    var k = scale || 1;
    var s = '<g transform="translate(' + p[0].toFixed(1) + ',' + p[1].toFixed(1) + ') scale(' + k + ')">';
    s += '<ellipse cx="0" cy="2" rx="26" ry="10" fill="#04141c" opacity=".45"/>';
    s += '<path d="M-15,0 L15,0 L11,-26 L-11,-26 Z" fill="' + C.potB + '"/>';
    s += '<path d="M-15,0 L0,0 L0,-26 L-11,-26 Z" fill="' + C.potA + '"/>';
    s += '<ellipse cx="0" cy="-26" rx="11" ry="4" fill="#7a3f30"/>';
    var leaves = [[-14, -46, 12], [12, -50, 13], [0, -62, 15], [-20, -66, 11], [18, -70, 11], [2, -80, 12]];
    for (var i = 0; i < leaves.length; i++) {
      var l = leaves[i];
      s += '<ellipse cx="' + l[0] + '" cy="' + l[1] + '" rx="' + l[2] + '" ry="' + (l[2] * 0.82) + '" fill="' +
        (i % 2 ? C.leafL : C.leaf) + '" opacity=".95"/>';
    }
    return s + '</g>';
  }

  function sideboard(x, y) {
    var s = box(x, y, 0, 96, 40, 46, { top: '#2a4152', left: '#1b2d3a', right: '#223642' });
    s += box(x + 8, y + 6, 46, 80, 26, 3, { top: '#37525f', left: '#243845', right: '#2b414d' });
    var c = iso(x + 26, y + 18, 49);
    s += '<ellipse cx="' + c[0].toFixed(1) + '" cy="' + c[1].toFixed(1) + '" rx="9" ry="4" fill="#c9e9e4" opacity=".9"/>';
    return s;
  }

  /* ---------- desk ---------- */

  function deskBody(emp, pos, idx) {
    var x = pos.x, y = pos.y;
    var W = DESK.W, D = DESK.D, H = DESK.H, T = DESK.T;
    var s = '';
    var senior = !!emp.lead;

    // senior rug under the whole desk
    if (senior) {
      s += '<polygon points="' + [P(x - 18, y - 18, 0.5), P(x + W + 52, y - 18, 0.5),
        P(x + W + 52, y + D + 34, 0.5), P(x - 18, y + D + 34, 0.5)].join(' ') +
        '" fill="rgba(240,192,112,.055)" stroke="rgba(240,192,112,.28)" stroke-width="1.1"/>';
    }

    var c0 = iso(x + W / 2, y + D / 2, 0);
    s += '<ellipse cx="' + c0[0].toFixed(1) + '" cy="' + (c0[1] + 4).toFixed(1) +
      '" rx="100" ry="52" fill="#02121a" opacity=".4" filter="url(#soft)"/>';

    // drawer unit beside the desk
    s += box(x + W + 7, y + 12, 0, 22, 44, 32, { top: '#ece6d6', left: '#d0c9b7', right: '#b5ae9c' });
    s += box(x + W + 10, y + 16, 17, 16, 36, 2, { top: '#dad3c1', left: '#bdb6a5', right: '#a69f8f' });

    // legs
    var leg = { top: C.legL, left: C.legL, right: C.legR };
    s += box(x + 7, y + 7, 0, 7, 7, H, leg);
    s += box(x + W - 14, y + 7, 0, 7, 7, H, leg);
    s += box(x + 7, y + D - 14, 0, 7, 7, H, leg);
    s += box(x + W - 14, y + D - 14, 0, 7, 7, H, leg);

    // desk top + front apron
    s += box(x, y, H, W, D, T, { top: C.deskTop, left: C.deskL, right: C.deskR });
    s += box(x + 8, y + D - 11, H - 13, W - 16, 8, 13, { top: C.deskL, left: C.deskL, right: C.deskR });

    // papers (senior desks get a nameplate instead)
    if (senior) {
      s += box(x + 92, y + 8, TOPZ, 24, 14, 2, { top: '#ffffff', left: '#e6e2d7', right: '#d2cec2' });
      s += box(x + 4, y + 52, TOPZ, 40, 7, 3, { top: '#e6c07a', left: '#c39f5c', right: '#a8894d' });
    } else {
      s += box(x + 90, y + 8, TOPZ, 22, 15, 2, { top: '#ffffff', left: '#e6e2d7', right: '#d2cec2' });
      s += box(x + 92, y + 11, TOPZ + 2, 18, 12, 2, { top: '#f6f4ec', left: '#dcd8cc', right: '#c8c3b6' });
    }

    // keyboard + mouse, right in front of the person
    s += box(x + 50, y + 32, TOPZ, 46, 15, 3, { top: C.keyTop, left: C.keyL, right: C.keyR });
    s += box(x + 100, y + 34, TOPZ, 9, 11, 3, { top: '#e8e4d8', left: '#cfc9ba', right: '#b9b3a3' });

    // mug
    s += box(x + 8, y + 8, TOPZ, 10, 10, 10, { top: '#f2f1ea', left: '#dad7cb', right: '#c4c1b4' });
    var mc = iso(x + 13, y + 13, TOPZ + 10);
    s += '<ellipse cx="' + mc[0].toFixed(1) + '" cy="' + mc[1].toFixed(1) + '" rx="3.6" ry="1.9" fill="#7a4a2e"/>';

    // monitor at the near-left corner, seen from the back
    var mh = senior ? 36 : 30;
    s += box(x + 6, y + 30, TOPZ, 26, 11, 3, { top: '#3d5264', left: '#26343f', right: '#2e3e4a' });
    s += box(x + 16, y + 32, TOPZ + 3, 8, 8, 12, { top: C.monTop, left: C.monL, right: C.monR });
    s += box(x + 2, y + 28, TOPZ + 15, senior ? 52 : 46, 7, mh, { top: C.monTop, left: C.monL, right: C.monR });
    s += '<polygon points="' + [P(x + 7, y + 35, TOPZ + 15 + mh - 6), P(x + 41, y + 35, TOPZ + 15 + mh - 6),
      P(x + 41, y + 35, TOPZ + 22), P(x + 7, y + 35, TOPZ + 22)].join(' ') +
      '" fill="#22323f" opacity=".8"/>';
    s += '<polygon points="' + [P(x + 2, y + 35, TOPZ + 15 + mh), P(x + 48, y + 35, TOPZ + 15 + mh),
      P(x + 48, y + 35, TOPZ + 12 + mh), P(x + 2, y + 35, TOPZ + 12 + mh)].join(' ') +
      '" fill="#5d7d92" opacity=".5"/>';
    if (emp.st === 'working') {
      var glowAt = iso(x + 26, y + 33, TOPZ + 15 + mh);
      s += '<ellipse class="screen-glow" cx="' + glowAt[0].toFixed(1) + '" cy="' + glowAt[1].toFixed(1) +
        '" rx="58" ry="38" fill="url(#glowG)"/>';
    }


    // little plant on some desks
    if (idx % 3 === 2) {
      s += box(x + 100, y + 52, TOPZ, 13, 13, 10, { top: '#d98a6d', left: '#b96b52', right: '#a45a44' });
      var pc = iso(x + 106, y + 58, TOPZ + 10);
      s += '<g transform="translate(' + pc[0].toFixed(1) + ',' + pc[1].toFixed(1) + ')">' +
        '<ellipse cx="0" cy="-6" rx="9" ry="7" fill="' + C.leaf + '"/>' +
        '<ellipse cx="-5" cy="-9" rx="6" ry="5" fill="' + C.leafL + '"/>' +
        '<ellipse cx="5" cy="-10" rx="5.5" ry="4.5" fill="' + C.leaf + '"/></g>';
    }
    return s;
  }

  /* ---------- person ---------- */

  function hairSVG(style, color) {
    var s = '';
    if (style === 'long') {
      s += '<path d="M-17,-2 q-5,17 -3,27 l9,0 q-2,-12 0,-25 z" fill="' + color + '"/>' +
        '<path d="M17,-2 q5,17 3,27 l-9,0 q2,-12 0,-25 z" fill="' + color + '"/>';
    }
    if (style === 'bun') s += '<circle cx="-3" cy="-19" r="7.5" fill="' + color + '"/>';
    if (style === 'curly') {
      var pts = [[-16, -8], [-11, -14], [-3, -18], [7, -16], [15, -10], [17, -3], [-18, -2]];
      for (var i = 0; i < pts.length; i++) {
        s += '<circle cx="' + pts[i][0] + '" cy="' + pts[i][1] + '" r="6.6" fill="' + color + '"/>';
      }
      return s;
    }
    s += '<path d="M-17.8,-3.4 A17.8,17.8 0 0 1 17.8,-3.4 C12.6,-11.2 6.6,-13.6 0,-13.6 C-6.6,-13.6 -12.6,-11.2 -17.8,-3.4 Z" fill="' + color + '"/>';
    return s;
  }

  function personSVG(emp, pal, seatX, seatY) {
    var p = iso(seatX, seatY, 0);
    var sx = p[0], sy = p[1];
    var skin = pal.skin, skinD = pal.skinDark, shirt = pal.shirt, shirtD = pal.shirtDark, shirtL = pal.shirtLight;
    var s = '<g class="person" transform="translate(' + sx.toFixed(1) + ',' + sy.toFixed(1) + ')"><g class="bob">';

    // chair back
    s += '<rect x="-27" y="-64" width="54" height="52" rx="14" fill="#16262f" opacity=".92"/>';
    s += '<rect x="-27" y="-64" width="54" height="9" rx="4.5" fill="#20343f" opacity=".92"/>';

    // torso (the desk covers everything below its far edge)
    s += '<path d="M-21,-8 C-21,-56 -13,-74 0,-74 C13,-74 21,-56 21,-8 Z" fill="' + shirt + '"/>';
    s += '<path d="M-21,-8 C-21,-56 -13,-74 0,-74 L0,-8 Z" fill="' + shirtL + '" opacity=".45"/>';
    s += '<path d="M0,-74 C13,-74 21,-56 21,-8 L8,-8 C8,-50 5,-66 0,-74 Z" fill="' + shirtD + '" opacity=".55"/>';
    // upper arms
    s += '<path d="M-19,-60 q-7,12 -6,20" stroke="' + shirtD + '" stroke-width="10" stroke-linecap="round" fill="none"/>';
    s += '<path d="M19,-60 q7,12 6,20" stroke="' + shirt + '" stroke-width="10" stroke-linecap="round" fill="none"/>';
    if (emp.lead) {
      s += '<path d="M-11,-77 L0,-56 L11,-77 L5,-79 L0,-72 L-5,-79 Z" fill="#101c26" opacity=".55"/>';
      s += '<path d="M0,-71 L3.4,-63 L0,-46 L-3.4,-63 Z" fill="#e2c179"/>';
    }
    // collar + neck
    s += '<path d="M-7,-77 q7,6 14,0 l0,5 q-7,5 -14,0 z" fill="' + skinD + '" opacity=".85"/>';
    s += '<rect x="-6" y="-90" width="12" height="16" rx="4" fill="' + skinD + '"/>';

    // head
    s += '<g transform="translate(0,-112) scale(1.12)">';
    if (emp.ai) {
      s += '<path d="M-19,-2 A19,19 0 0 1 19,-2" stroke="#7fe3ff" stroke-width="3.2" fill="none" opacity=".9"/>';
      s += '<rect x="-22" y="-4" width="7" height="13" rx="3.5" fill="#7fe3ff" opacity=".95"/>';
      s += '<rect x="15" y="-4" width="7" height="13" rx="3.5" fill="#7fe3ff" opacity=".95"/>';
      s += '<path d="M19,4 q8,4 7,11" stroke="#7fe3ff" stroke-width="2.4" fill="none" opacity=".75"/>';
      s += '<circle cx="26" cy="16" r="2.8" fill="#7fe3ff" opacity=".9"/>';
    }
    s += hairSVG(pal.hairStyle, pal.hair);
    s += '<circle cx="0" cy="0" r="18" fill="' + skin + '"/>';
    s += '<path d="M0,18 A18,18 0 0 0 17.6,4.4 L17.6,0 L0,0 Z" fill="' + skinD + '" opacity=".26"/>';
    if (pal.hairStyle !== 'curly') s += hairSVG(pal.hairStyle, pal.hair);
    s += '<circle cx="-6.2" cy="1.5" r="2" fill="#20303a"/>';
    s += '<circle cx="6.2" cy="1.5" r="2" fill="#20303a"/>';
    s += '<path d="M-4.6,7.6 q4.6,3.6 9.2,0" stroke="#8a4f3c" stroke-width="1.7" fill="none" stroke-linecap="round"/>';
    if (pal.glasses) {
      s += '<g stroke="#25333c" stroke-width="1.5" fill="none" opacity=".85">' +
        '<circle cx="-6.2" cy="1.5" r="5"/><circle cx="6.2" cy="1.5" r="5"/>' +
        '<path d="M-1.2,1.5 h2.4"/><path d="M-11.2,0.6 l-4.6,-1.2"/><path d="M11.2,0.6 l4.6,-1.2"/></g>';
    }
    s += '</g></g></g>';
    return s;
  }

  function personArms(emp, pal, seatX, seatY) {
    var p = iso(seatX, seatY, 0);
    var s = '<g transform="translate(' + p[0].toFixed(1) + ',' + p[1].toFixed(1) + ')">';
    s += '<path d="M-25,-46 q-3,18 -2,30" stroke="' + pal.shirtDark + '" stroke-width="10" stroke-linecap="round" fill="none"/>';
    s += '<path d="M25,-46 q3,18 2,30" stroke="' + pal.shirt + '" stroke-width="10" stroke-linecap="round" fill="none"/>';
    s += '<ellipse cx="-27" cy="-13" rx="6" ry="5" fill="' + pal.skin + '"/>';
    s += '<ellipse cx="27" cy="-13" rx="6" ry="5" fill="' + pal.skin + '"/>';
    return s + '</g>';
  }

  /* ---------- layout ---------- */

  var SX_WIDE = 112, SY_WIDE = 124;
  var SX_NARROW = 104, SY_NARROW = 132;

  function cell(row, col, cols, SX, SY) {
    var off = 0;
    return {
      x: (col + off) * SX + row * SY,
      y: (cols - 1 - col - off) * SX + row * SY
    };
  }

  function zoneRect(list, pos, aisle) {
    var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    list.forEach(function (e) {
      var p = pos[e.id];
      x0 = Math.min(x0, p.x); y0 = Math.min(y0, p.y);
      x1 = Math.max(x1, p.x + DESK.W + 38); y1 = Math.max(y1, p.y + DESK.D + 48);
    });
    return { x0: x0 - aisle, y0: y0 - 56, x1: x1 + 44, y1: y1 + 40 };
  }

  var GROUPS = [
    { team: 'lead', label: 'كبار المبرمجين' },
    { team: 'ai', label: 'وكلاء الكودنج' },
    { team: 'assist', label: 'مساعدين' },
    { team: 'staff', label: 'فريقك' }
  ];

  function layout(employees, narrow) {
    var SX = narrow ? SX_NARROW : SX_WIDE;
    var SY = narrow ? SY_NARROW : SY_WIDE;
    var aisle = narrow ? 104 : 156;

    // how many desks fit in one row of each zone
    var perRowMax = 1;
    GROUPS.forEach(function (g) {
      var n = employees.filter(function (e) { return (e.team || 'staff') === g.team; }).length;
      if (n) perRowMax = Math.max(perRowMax, Math.min(narrow ? 2 : 8, n));
    });

    var pos = {};
    var zones = [];
    var row = 0;

    GROUPS.forEach(function (g) {
      var list = employees.filter(function (e) { return (e.team || 'staff') === g.team; });
      if (!list.length) return;
      var perRow = Math.min(narrow ? 2 : 8, list.length);
      list.forEach(function (e, i) {
        var r = Math.floor(i / perRow);
        var c = i % perRow;
        pos[e.id] = cell(row + r, c, perRowMax, SX, SY);
      });
      var rows = Math.ceil(list.length / perRow);
      zones.push({ team: g.team, label: g.label, rect: zoneRect(list, pos, aisle) });
      row += rows + (narrow ? 0.85 : 1.15);
    });

    var bb = { x0: 1e9, y0: 1e9, x1: -1e9, y1: -1e9 };
    employees.forEach(function (e) {
      var p = pos[e.id];
      if (!p) return;
      bb.x0 = Math.min(bb.x0, p.x - 10); bb.y0 = Math.min(bb.y0, p.y - 60);
      bb.x1 = Math.max(bb.x1, p.x + DESK.W + 40); bb.y1 = Math.max(bb.y1, p.y + DESK.D + 60);
    });
    if (!isFinite(bb.x0)) bb = { x0: 0, y0: 0, x1: 300, y1: 200 };

    return { pos: pos, cols: perRowMax, bbox: bb, zones: zones, aisle: aisle, narrow: !!narrow };
  }

  /* ---------- office sections ---------- */
  var ZONE_TINT = {
    lead: { fill: 'matLeadG', edge: 'rgba(240,192,112,.55)', tile: 'rgba(240,192,112,.10)', wall: '#3a2c14', wallTop: '#5a4522' },
    ai: { fill: 'matAiG', edge: 'rgba(142,197,255,.45)', tile: 'rgba(142,197,255,.10)', wall: '#12303f', wallTop: '#1d4a60' },
    assist: { fill: 'matAsG', edge: 'rgba(190,220,140,.42)', tile: 'rgba(190,220,140,.09)', wall: '#26301a', wallTop: '#3c4a28' },
    staff: { fill: 'matG', edge: 'rgba(94,240,220,.48)', tile: 'rgba(94,240,220,.09)', wall: '#0d3a41', wallTop: '#175a62' }
  };

  // a low partition wall running along +x at a fixed y
  function lowWall(xa, xb, y, h, t, col, top) {
    if (xb - xa < 8) return '';
    var o = '';
    o += '<polygon points="' + P(xa, y, h) + ' ' + P(xb, y, h) + ' ' + P(xb, y + t, h) + ' ' + P(xa, y + t, h) +
      '" fill="' + top + '"/>';
    o += '<polygon points="' + P(xa, y + t, h) + ' ' + P(xb, y + t, h) + ' ' + P(xb, y + t, 0) + ' ' + P(xa, y + t, 0) +
      '" fill="' + col + '"/>';
    return o;
  }

  // one section of the floor: tiled rug, raised edge, low partition at the back with a walkway gap
  function zonePlate(z) {
    var r = z.rect, t = ZONE_TINT[z.team] || ZONE_TINT.staff;
    var o = '<g class="zone-plate ' + z.team + '">';
    var pts = [P(r.x0, r.y0, 0.4), P(r.x1, r.y0, 0.4), P(r.x1, r.y1, 0.4), P(r.x0, r.y1, 0.4)].join(' ');
    o += '<polygon points="' + pts + '" fill="url(#' + t.fill + ')"/>';

    // tile seams so each area reads as its own flooring
    var step = 74, i;
    for (i = r.x0 + step; i < r.x1 - 10; i += step) {
      o += '<line x1="' + iso(i, r.y0, 0.4)[0].toFixed(1) + '" y1="' + iso(i, r.y0, 0.4)[1].toFixed(1) +
        '" x2="' + iso(i, r.y1, 0.4)[0].toFixed(1) + '" y2="' + iso(i, r.y1, 0.4)[1].toFixed(1) +
        '" stroke="' + t.tile + '" stroke-width="1"/>';
    }
    for (i = r.y0 + step; i < r.y1 - 10; i += step) {
      o += '<line x1="' + iso(r.x0, i, 0.4)[0].toFixed(1) + '" y1="' + iso(r.x0, i, 0.4)[1].toFixed(1) +
        '" x2="' + iso(r.x1, i, 0.4)[0].toFixed(1) + '" y2="' + iso(r.x1, i, 0.4)[1].toFixed(1) +
        '" stroke="' + t.tile + '" stroke-width="1"/>';
    }

    // solid edge + the two visible faces of a low platform
    o += '<polygon points="' + pts + '" fill="none" stroke="' + t.edge + '" stroke-width="2"/>';
    o += '<polygon points="' + P(r.x0, r.y1, 0.4) + ' ' + P(r.x1, r.y1, 0.4) + ' ' + P(r.x1, r.y1, -7) + ' ' + P(r.x0, r.y1, -7) +
      '" fill="#07202a" opacity=".55"/>';
    o += '<polygon points="' + P(r.x1, r.y1, 0.4) + ' ' + P(r.x1, r.y0, 0.4) + ' ' + P(r.x1, r.y0, -7) + ' ' + P(r.x1, r.y1, -7) +
      '" fill="#04161d" opacity=".55"/>';

    // partition wall behind the area, with a gap in the middle for the walkway
    var mid = (r.x0 + r.x1) / 2, gap = 96;
    o += lowWall(r.x0 + 6, mid - gap / 2, r.y0 - 10, 38, 10, t.wall, t.wallTop);
    o += lowWall(mid + gap / 2, r.x1 - 6, r.y0 - 10, 38, 10, t.wall, t.wallTop);
    // short return walls at both ends
    o += '<polygon points="' + P(r.x0 + 6, r.y0 - 10, 38) + ' ' + P(r.x0 + 6, r.y0 + 40, 38) + ' ' + P(r.x0 + 6, r.y0 + 40, 0) + ' ' + P(r.x0 + 6, r.y0 - 10, 0) +
      '" fill="' + t.wall + '"/>';
    o += '<polygon points="' + P(r.x0 + 6, r.y0 - 10, 38) + ' ' + P(r.x0 + 6, r.y0 + 40, 38) + ' ' + P(r.x0 + 16, r.y0 + 40, 38) + ' ' + P(r.x0 + 16, r.y0 - 10, 38) +
      '" fill="' + t.wallTop + '"/>';
    o += '</g>';
    return o;
  }

  /* ---------- build ---------- */

  function build(svg, employees, lay) {
    var order = employees.slice().sort(function (a, b) {
      var pa = lay.pos[a.id], pb = lay.pos[b.id];
      return (pa.x + pa.y) - (pb.x + pb.y);
    });

    var s = room(lay);

    lay.zones.forEach(function (z) { s += zonePlate(z); });

    if (lay.zones.length) {
      var z0 = lay.zones[0].rect;
      var zl = lay.zones[lay.zones.length - 1].rect;
      s += plant(z0.x1 + 40, z0.y0 - 30, 1.05);
      s += plant(z0.x0 - 58, z0.y0 + 18, 0.8);
      s += sideboard(z0.x0 - 140, z0.y0 + 108);
      s += plant(zl.x1 + 54, zl.y1 - 10, 0.95);
      s += plant(zl.x0 - 44, zl.y1 - 6, 0.72);
    }

    order.forEach(function (e) {
      var p = lay.pos[e.id];
      var c = iso(p.x + DESK.W / 2, p.y + DESK.D / 2, 0);
      s += '<ellipse cx="' + c[0].toFixed(1) + '" cy="' + c[1].toFixed(1) + '" rx="102" ry="56" fill="url(#ringG)"/>';
      var ringC = e.lead
        ? (e.st === 'working' ? 'rgba(240,192,112,.62)' : 'rgba(240,192,112,.30)')
        : (e.st === 'working' ? 'rgba(94,240,220,.40)' : 'rgba(94,240,220,.14)');
      s += '<ellipse cx="' + c[0].toFixed(1) + '" cy="' + c[1].toFixed(1) + '" rx="94" ry="50" fill="none" stroke="' +
        ringC + '" stroke-width="1.5"/>';
      if (e.lead) {
        s += '<ellipse cx="' + c[0].toFixed(1) + '" cy="' + c[1].toFixed(1) + '" rx="108" ry="59" fill="none" stroke="rgba(240,192,112,.18)" stroke-width="1"/>';
      }
    });

    var anchors = {};
    employees.forEach(function (e, i) {
      var p = lay.pos[e.id];
      var pal = e.pal || {};
      var seatX = p.x + DESK.W / 2 - 4, seatY = p.y - 24;
      s += '<g class="emp" data-emp="' + e.id + '" style="cursor:pointer">';
      s += personSVG(e, pal, seatX, seatY);
      s += deskBody(e, p, i);
      s += personArms(e, pal, seatX, seatY);
      s += '</g>';
      var a = iso(seatX, seatY, 0);
      anchors[e.id] = { x: a[0], y: a[1] - 152 };
    });

    var zoneTags = lay.zones.map(function (z) {
      var r = z.rect;
      var cs = [iso(r.x0, r.y0, 0), iso(r.x1, r.y0, 0), iso(r.x0, r.y1, 0), iso(r.x1, r.y1, 0)];
      var sx0 = Math.min(cs[0][0], cs[1][0], cs[2][0], cs[3][0]);
      var sy0 = Math.min(cs[0][1], cs[1][1], cs[2][1], cs[3][1]);
      var sy1 = Math.max(cs[0][1], cs[1][1], cs[2][1], cs[3][1]);
      return { team: z.team, label: z.label, x: sx0 - 118, y: (sy0 + sy1) / 2 };
    });

    if (window.__DEBUG_ANCHORS) {
      Object.keys(anchors).forEach(function (k) {
        s += '<circle cx="' + anchors[k].x.toFixed(1) + '" cy="' + anchors[k].y.toFixed(1) +
          '" r="4" fill="#ff2d55"/><circle cx="' + anchors[k].x.toFixed(1) + '" cy="' + (anchors[k].y + 152).toFixed(1) +
          '" r="2.5" fill="#ffe600"/>';
      });
    }
    svg.innerHTML = s;
    return { anchors: anchors, zoneTags: zoneTags };
  }

  window.OfficeScene = { iso: iso, P: P, box: box, build: build, layout: layout, DESK: DESK };
})();
