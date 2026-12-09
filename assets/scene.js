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

  var SKINS = ['#f3cea9', '#e9bb92', '#d9a375', '#c2865c', '#a16b45', '#7f5334'];
  var HAIRCOL = ['#3a2a1e', '#4b3524', '#5d4029', '#2c211a', '#7a5738', '#96714a', '#c2a06a'];

  function lookOf(emp, pal) {
    var str = (emp.name || 'x') + '|' + (emp.palIdx || 0), seed = 7;
    for (var i = 0; i < str.length; i++) seed = (seed * 37 + str.charCodeAt(i)) % 99991;
    function pick(arr, off) { return arr[(seed + (off || 0)) % arr.length]; }
    var senior = !!emp.lead || !!emp.boss;
    var over = {
      'صاصا': { hair: 'bun', glasses: false, beard: false },
      'سوسو': { hijab: true, glasses: true },
      'لولو': { hair: 'long', glasses: false },
      'موظف جديد': { hair: 'curly', glasses: true },
      'كيرلس': { hair: 'short', beard: true, glasses: false, tie: '#e3bd74' },
      'HR': { hair: 'bun', glasses: true },
      'IT': { hair: 'curly', beard: true }
    }[emp.name] || {};
    var hair = over.hair || (senior ? pick(['short', 'side'], 1) : pick(['short', 'side', 'curly', 'long', 'bun', 'bald'], 3));
    return {
      skin: pick(SKINS, 0),
      hair: hair,
      hairCol: pick(HAIRCOL, 2),
      hijab: !!over.hijab,
      hijabCol: pick(['#2f5f6b', '#4a3d63', '#6b4a3d'], 5),
      beard: over.beard != null ? over.beard : (!over.hijab && seed % 3 === 0),
      glasses: over.glasses != null ? over.glasses : (seed % 2 === 0),
      senior: senior,
      tie: over.tie || (emp.boss ? '#e3bd74' : '#8fb6c9'),
      jacket: emp.boss ? '#15222e' : '#1d2f3d',
      casual: !senior
    };
  }

  function hairPath(style, col, skin) {
    var o = '';
    if (style === 'bald') return '';
    var cap = '<path d="M-17.8,-3.4 A17.8,17.8 0 0 1 17.8,-3.4 C11,-10.4 -11,-10.4 -17.8,-3.4 Z" fill="' + col + '"/>';
    if (style === 'short') {
      o += cap;
      o += '<path d="M-17.4,-4.6 q7,-5.6 15,-3.4 l-1.6,3.4 q-6,-1.6 -12.2,1.6 Z" fill="#fff" opacity=".07"/>';
    } else if (style === 'side') {
      o += '<path d="M-18,-3.6 A18,18 0 0 1 18,-3.6 C13,-9.6 -2,-11.6 -18,-3.6 Z" fill="' + col + '"/>';
      o += '<path d="M-18,-3.6 q8,-5 17,-3 l-3,4 q-7,-1.6 -12,2 Z" fill="' + col + '"/>';
      o += '<path d="M-14,-6.6 q6,-3 12,-2" stroke="#fff" stroke-width="1.4" opacity=".10" fill="none"/>';
    } else if (style === 'curly') {
      var pts = [[-13.6, -6.4], [-8, -10.6], [-1.4, -12.2], [5.4, -11], [11.6, -7.6], [15, -3.4], [-15.4, -3.2]];
      for (var i = 0; i < pts.length; i++) {
        o += '<circle cx="' + pts[i][0] + '" cy="' + pts[i][1] + '" r="4.6" fill="' + col + '"/>';
      }
      o += cap;
    } else if (style === 'long') {
      o += '<path d="M-18.4,-2 C-18.4,10 -16,18 -14,20 L-9,20 C-12,12 -12,4 -11,-1 L11,-1 C12,4 12,12 9,20 L14,20 C16,18 18.4,10 18.4,-2 C18.4,-14 10,-18 0,-18 C-10,-18 -18.4,-14 -18.4,-2 Z" fill="' + col + '"/>';
      o += '<path d="M-17.6,-3.6 A17.6,17.6 0 0 1 17.6,-3.6 C10,-9.6 -10,-9.6 -17.6,-3.6 Z" fill="' + col + '"/>';
    } else if (style === 'bun') {
      o += '<circle cx="0" cy="-19.6" r="7.2" fill="' + col + '"/>';
      o += '<circle cx="0" cy="-19.6" r="3.6" fill="#000" opacity=".14"/>';
      o += cap;
    }
    return o;
  }

  function personSVG(emp, pal, seatX, seatY) {
    var p = iso(seatX, seatY, 0);
    var sx = p[0], sy = p[1];
    var L = lookOf(emp, pal);
    var skin = L.skin, shirt = pal.shirt, shirtD = pal.shirtDark, shirtL = pal.shirtLight;
    var s = '<g class="person" transform="translate(' + sx.toFixed(1) + ',' + sy.toFixed(1) + ')"><g class="bob">';

    /* chair */
    s += '<rect x="-27" y="-66" width="54" height="54" rx="15" fill="#16262f" opacity=".95"/>';
    s += '<rect x="-27" y="-66" width="54" height="10" rx="5" fill="#223945" opacity=".95"/>';
    if (L.senior) {
      s += '<rect x="-17" y="-80" width="34" height="13" rx="6" fill="#223945"/>';
      s += '<rect x="-3" y="-72" width="6" height="9" rx="2" fill="#2c4753"/>';
      s += '<rect x="-27" y="-14" width="54" height="7" rx="3.5" fill="#101c24" opacity=".9"/>';
    }

    /* torso */
    s += '<path d="M-23,-6 C-23,-50 -14,-71 0,-71 C14,-71 23,-50 23,-6 Z" fill="' + shirt + '"/>';
    s += '<path d="M-23,-6 C-23,-50 -14,-71 0,-71 L0,-6 Z" fill="' + shirtL + '" opacity=".35"/>';
    s += '<path d="M0,-71 C14,-71 23,-50 23,-6 L10,-6 C10,-46 6,-64 0,-71 Z" fill="' + shirtD + '" opacity=".45"/>';

    if (L.senior) {
      /* jacket + shirt + tie */
      s += '<path d="M-23,-6 C-23,-50 -14,-71 0,-71 L-7,-64 C-13,-52 -15,-28 -15,-6 Z" fill="' + L.jacket + '"/>';
      s += '<path d="M23,-6 C23,-50 14,-71 0,-71 L7,-64 C13,-52 15,-28 15,-6 Z" fill="' + L.jacket + '"/>';
      s += '<path d="M-7,-64 L0,-52 L7,-64 L3,-69 L-3,-69 Z" fill="#eef5f8"/>';
      s += '<path d="M0,-53 L3.2,-46 L0,-30 L-3.2,-46 Z" fill="' + L.tie + '"/>';
      s += '<path d="M-15,-6 L-15,-40 C-15,-52 -11,-60 -7,-64 L-4,-58 C-9,-50 -10,-28 -10,-6 Z" fill="' + L.jacket +
        '" opacity=".55"/>';
      s += '<circle cx="-4" cy="-36" r="1.3" fill="#0c151c" opacity=".5"/>';
      s += '<circle cx="-4" cy="-24" r="1.3" fill="#0c151c" opacity=".5"/>';
    } else {
      /* casual: hoodie collar */
      s += '<ellipse cx="0" cy="-70" rx="15" ry="7.5" fill="' + shirtD + '"/>';
      s += '<path d="M-6,-66 q2,8 0,14" stroke="' + shirtL + '" stroke-width="1.6" fill="none" opacity=".7"/>';
      s += '<path d="M6,-66 q-2,8 0,14" stroke="' + shirtL + '" stroke-width="1.6" fill="none" opacity=".7"/>';
    }

    /* arms */
    s += '<path d="M-20,-58 q-8,14 -7,26" stroke="' + (L.senior ? L.jacket : shirtD) + '" stroke-width="10.5" stroke-linecap="round" fill="none"/>';
    s += '<path d="M20,-58 q8,14 7,26" stroke="' + (L.senior ? L.jacket : shirt) + '" stroke-width="10.5" stroke-linecap="round" fill="none"/>';

    /* neck */
    s += '<rect x="-6.6" y="-93" width="13.2" height="20" rx="5" fill="' + skin + '"/>';
    s += '<path d="M-6.6,-93 h13.2 v5 h-13.2 z" fill="#000" opacity=".16"/>';

    /* head */
    s += '<g transform="translate(0,-113)">';
    s += '<circle cx="-17.6" cy="3" r="4.2" fill="' + skin + '"/><circle cx="17.6" cy="3" r="4.2" fill="' + skin + '"/>';
    s += '<circle cx="0" cy="0" r="18" fill="' + skin + '"/>';
    s += '<path d="M0,18 A18,18 0 0 0 17.4,4.6 L17.4,0 L0,0 Z" fill="#000" opacity=".10"/>';
    if (L.hijab) {
      s += '<path d="M0,-19.5 C-13,-19.5 -20,-11 -20,1 C-20,12 -14,20 -8,23 L8,23 C14,20 20,12 20,1 C20,-11 13,-19.5 0,-19.5 Z" fill="' + L.hijabCol + '"/>';
      s += '<path d="M-11.5,-9 C-13.5,-2 -13.5,6 -10,13 C-6,17 6,17 10,13 C13.5,6 13.5,-2 11.5,-9 C8,-15 -8,-15 -11.5,-9 Z" fill="' + skin + '"/>';
      s += '<path d="M-11.5,-9 C-8,-15 8,-15 11.5,-9 L11.5,-6 C6,-11 -6,-11 -11.5,-6 Z" fill="#000" opacity=".13"/>';
      s += '<path d="M-16,14 q16,10 32,0 l0,9 q-16,8 -32,0 Z" fill="' + L.hijabCol + '" opacity=".9"/>';
    } else {
      s += hairPath(L.hair, L.hairCol, skin);
    }
    /* face */
    s += '<ellipse cx="-6.4" cy="1.6" rx="2.1" ry="2.4" fill="#20303a"/>';
    s += '<ellipse cx="6.4" cy="1.6" rx="2.1" ry="2.4" fill="#20303a"/>';
    s += '<circle cx="-5.7" cy="0.8" r=".75" fill="#fff" opacity=".8"/>';
    s += '<circle cx="7.1" cy="0.8" r=".75" fill="#fff" opacity=".8"/>';
    s += '<path d="M-9.6,-4.4 q3.2,-1.8 6.4,-.3" stroke="' + L.hairCol + '" stroke-width="1.5" fill="none" stroke-linecap="round" opacity=".85"/>';
    s += '<path d="M3.2,-4.7 q3.2,-1.5 6.4,.3" stroke="' + L.hairCol + '" stroke-width="1.5" fill="none" stroke-linecap="round" opacity=".85"/>';
    s += '<path d="M0,2.2 q1.4,2.6 0,3.6" stroke="#000" stroke-width="1.1" fill="none" opacity=".18"/>';
    s += '<path d="M-4.8,8.4 q4.8,3.6 9.6,0" stroke="#8a4f3c" stroke-width="1.7" fill="none" stroke-linecap="round"/>';
    if (L.beard) {
      s += '<path d="M-11.4,6 C-11.4,13 -6,17 0,17 C6,17 11.4,13 11.4,6 C8.4,10.4 4.4,12 0,12 C-4.4,12 -8.4,10.4 -11.4,6 Z" fill="' + L.hairCol + '" opacity=".8"/>';
    }
    if (L.glasses) {
      s += '<g stroke="#25333c" stroke-width="1.5" fill="none" opacity=".9">' +
        '<rect x="-11.4" y="-1.6" width="9.6" height="7" rx="2.6"/><rect x="1.8" y="-1.6" width="9.6" height="7" rx="2.6"/>' +
        '<path d="M-1.8,1.6 h3.6"/><path d="M-11.4,0.6 l-4.8,-1.4"/><path d="M11.4,0.6 l4.8,-1.4"/></g>';
    }
    if (emp.ai) {
      s += '<path d="M-17.6,-2 A17.6,17.6 0 0 1 17.6,-2" stroke="#7fe3ff" stroke-width="3" fill="none" opacity=".85"/>';
      s += '<rect x="-21" y="-3" width="7.6" height="13" rx="3.8" fill="#7fe3ff" opacity=".95"/>';
      s += '<rect x="13.4" y="-3" width="7.6" height="13" rx="3.8" fill="#7fe3ff" opacity=".95"/>';
      s += '<path d="M17.4,7 q8,4 7,11" stroke="#7fe3ff" stroke-width="2.2" fill="none" opacity=".7"/>';
      s += '<circle cx="24.4" cy="18" r="2.6" fill="#7fe3ff" opacity=".9"/>';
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

  var PS = 0.80;                                     // avatar scale about its seat
  var SX_WIDE = 200, SY_WIDE = 230;
  var SX_NARROW = 104, SY_NARROW = 330;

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
    var aisle = narrow ? 96 : 128;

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
      row += rows + (narrow ? 0.55 : 0.5);
    });

    // the manager gets his own band: centred over the floor, one clear desk-height above the
    // topmost desk of the staff grid, so no desk, plate or bubble of anyone else comes near it
    var bossEmp = employees.filter(function (e) { return e.boss || e.team === 'manager'; })[0];
    if (bossEmp) {
      var sb = { x0: 1e9, y0: 1e9, x1: -1e9, y1: -1e9 };
      employees.forEach(function (e) {
        if (e === bossEmp) return;
        var p = pos[e.id];
        if (!p) return;
        [[p.x - 8, p.y - 40], [p.x + DESK.W + 36, p.y - 40],
         [p.x - 8, p.y + DESK.D + 22], [p.x + DESK.W + 36, p.y + DESK.D + 22]].forEach(function (q) {
          var s2 = iso(q[0], q[1], 0);
          sb.x0 = Math.min(sb.x0, s2[0]); sb.x1 = Math.max(sb.x1, s2[0]);
          sb.y0 = Math.min(sb.y0, s2[1]); sb.y1 = Math.max(sb.y1, s2[1]);
        });
      });
      if (!isFinite(sb.x0)) sb = { x0: -160, y0: -160, x1: 160, y1: 160 };
      var clear = 520;                                   // clear band, in projected units
      var X = (sb.x0 + sb.x1) / 2, Y = sb.y0 - clear;
      pos[bossEmp.id] = {
        x: X / (2 * A) + Y - DESK.W / 2,
        y: Y - X / (2 * A) - DESK.D / 2
      };
      zones.unshift({ team: 'manager', label: 'المدير', rect: zoneRect([bossEmp], pos, 40) });
    }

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
    manager: { fill: 'matLeadG', edge: 'rgba(255,214,140,.75)', tile: 'rgba(255,214,140,.14)', wall: '#4a3413', wallTop: '#7a5a24' },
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
      var boss = e.boss || e.team === 'manager';
      var cc = iso(p.x + DESK.W / 2, p.y + DESK.D / 2, 0);
      if (boss) s += '<g transform="translate(' + cc[0].toFixed(1) + ',' + cc[1].toFixed(1) + ') scale(1.16) translate(' +
        (-cc[0]).toFixed(1) + ',' + (-cc[1]).toFixed(1) + ')">';
      s += '<g class="emp" data-emp="' + e.id + '" style="cursor:pointer">';
      var sa = iso(seatX, seatY, 0);
      var psc = 'translate(' + sa[0].toFixed(1) + ',' + sa[1].toFixed(1) + ') scale(' + PS +
        ') translate(' + (-sa[0]).toFixed(1) + ',' + (-sa[1]).toFixed(1) + ')';
      s += '<g transform="' + psc + '">' + personSVG(e, pal, seatX, seatY) + '</g>';
      s += '<g class="desk">' + deskBody(e, p, i) + '</g>';
      s += '<g transform="' + psc + '">' + personArms(e, pal, seatX, seatY) + '</g>';
      s += '</g>';
      if (boss) s += '</g>';
      if (boss) {
        var np = iso(p.x + DESK.W / 2, p.y + DESK.D + 10, 0);
        var pw = 132, ph = 28;
        s += '<g class="nameplate" pointer-events="none">' +
          '<rect x="' + (np[0] - pw / 2).toFixed(1) + '" y="' + (np[1] - ph / 2).toFixed(1) + '" width="' + pw +
          '" height="' + ph + '" rx="8" fill="rgba(6,18,24,.92)" stroke="rgba(255,214,140,.65)"/>' +
          '<text x="' + np[0].toFixed(1) + '" y="' + (np[1] + 5).toFixed(1) +
          '" text-anchor="middle" font-size="13" font-weight="700" fill="#ffd68c" style="font-family:inherit">كيرلس — المدير</text></g>';
      }
      var a = iso(seatX, seatY, 0);
      if (boss) {
        var hx = cc[0] + 1.16 * (a[0] - cc[0]);
        var hy = cc[1] + 1.16 * ((a[1] - 113) - cc[1]);
        anchors[e.id] = { x: hx, y: hy - 6 };
      } else {
        anchors[e.id] = { x: a[0], y: a[1] - 119 };
      }
    });

    var zoneTags = lay.zones.filter(function (z) { return z.team !== 'manager'; }).map(function (z) {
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
