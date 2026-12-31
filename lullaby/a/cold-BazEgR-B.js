var e=`
float gStuff = 0.;
// space filled with crooked grains: x = a number of this grain, y = how far from its middle, z = how far from the seam to the next one
vec3 grains_(vec3 p){ vec3 i = floor(p - .5); float a = 9., b = 9., id = 0.; for (int n = 0; n < 8; n++) { vec3 g = i + vec3(float(n & 1), float((n >> 1) & 1), float((n >> 2) & 1)), o = g + .5 + (vec3(hash13(g), hash13(g + 17.3), hash13(g + 43.1)) - .5) * .92; float d = distance(p, o); if (d < a) { b = a; a = d; id = hash13(g + 71.7); } else b = min(b, d); } return vec3(id, a, b - a); }
// slope of a height that is known only as a number for each pixel (h in units of the thing, p = its place in the thing): what to add to the world normal
vec3 reliefOf(vec3 p, float h){ vec3 a = dFdx(vWp), b = dFdy(vWp), n = normalize(cross(a, b)), r1 = cross(b, n), r2 = cross(n, a); float D = dot(a, r1), k = length(a) / max(length(dFdx(p)), 1e-6); vec3 g = -sign(D) * (dFdx(h) * r1 + dFdy(h) * r2) * k / max(abs(D), 1e-9); return g * min(1., 1.8 / max(length(g), 1e-4)) * smoothstep(.12, .45, abs(dot(n, normalize(cameraPosition - vWp)))) /* seen edge-on two neighbouring dots lie far apart on the stone: there the slope is only noise, rows of black dots */; }
// a stone broken open is far paler than its old skin: pale feldspar, grey quartz, black specks of mica; the break runs in steps and shells with fresh sharp lips. s = size of the grain, bn = what to add to the normal
vec3 fresh(vec3 p, float s, out vec3 bn){ vec3 q = p * s; float px = fwidth(q.x) + fwidth(q.y) + fwidth(q.z), a = 1. - smoothstep(.25, .9, px), n = vnoise3(q * .30 + 3.), m = vnoise3(q * .85 + 11.), g = vnoise3(q * 2.3), h = vnoise3(q * 5.6 + 9.);
  float st = (n + .35 * m) * 4.2, fs = fract(st), clear_ = 1. - smoothstep(.16, .50, fwidth(st)) /* steps smaller than two dots are rows of black and white dots: there the wall is plain */, shell = mix(st - .35, floor(st) + smoothstep(.0, .30, fs), clear_) / 4.2, H = shell * .75 + m * .24 + (g * .16 + h * .05) * a; bn = reliefOf(p, H / s * 2.8) * clear_ * (.45 + .55 * a); float lip = smoothstep(.0, .10, fs) * (1. - smoothstep(.10, .34, fs)) * clear_;
  // the crystals have their own size in the world, about a millimetre in the garden, however large the stone is: large pale ones, and between them fine pepper
  float gp = (fwidth(p.x) + fwidth(p.y) + fwidth(p.z)) * 23., a3 = 1. - smoothstep(.7, 2.2, gp), a4 = 1. - smoothstep(.20, .60, gp); vec3 c = a3 > .01 ? grains_(p * 23. + (vec3(g, h, m) - .5) * .7) : vec3(.3, .5, .5); float k = c.x, k2 = vnoise3(q * 11.), k3 = a4 > .01 ? vnoise3(p * 71. + 5.) : .5; vec3 grain = k < .55 ? vec3(.47, .44, .405) : k < .93 ? vec3(.345, .345, .355) : vec3(.13, .125, .13); grain *= (.84 + .32 * k2) * (.86 + .14 * smoothstep(.0, .14, c.z)) * mix(1., .52 + .55 * smoothstep(.16, .34, k3), a4);
  return mix(vec3(.385, .370, .348), grain, a3 * .85) * mix(.62, 1.12, smoothstep(.10, .85, shell * .5 + m * .5)) * mix(1., .72 + .56 * g, a) * (1. + .40 * lip); }
// fibres of split wood; q.y runs along the grain
vec3 split(vec3 q, float s, vec3 pale, vec3 dark, out vec3 bn){ float f = fwidth(q.x) + fwidth(q.z), a = 1. - smoothstep(.02 / s, .12 / s, f); vec3 e = q * vec3(s * 9., s * .55, s * 9.); float n = vnoise3(e), m = vnoise3(e * vec3(2.7, 1.6, 2.7) + 7.), r = .5 + .5 * sin((length(q.xz) + .06 * vnoise3(q * 2.)) * s * 26.); bn = reliefOf(q, (n * .7 + m * .3 * (1. - smoothstep(.16, .45, f * s * 24.))) / s * .16) * a * (1. - .5 * smoothstep(.20, .45, f * s * 9.)) /* what is finer than two dots makes a chessboard */; return mix(dark, pale, smoothstep(.15, .85, n * .55 + m * .30 + r * .15)) * (.80 + .40 * m); }
// a wall laid of blocks: warm pale stones, darker joints of mortar
vec3 masonry(vec3 p, float s, out vec3 bn){ float n1 = vnoise3(p * s * 1.3), n2 = vnoise3(p * s * 3.7 + 9.), n3 = vnoise3(p * s * 11.); vec3 c = p * s * vec3(1., 1.7, 1.) + (vec3(n1, n2, n3) - .5) * .30; float row = floor(c.y); c.xz += .5 * mod(row, 2.); vec3 j = abs(fract(c) - .5), w = fwidth(c) * .7 + .045; float joint = max(smoothstep(.5 - w.x, .5, j.x), max(smoothstep(.5 - w.y, .5, j.y), smoothstep(.5 - w.z, .5, j.z))), k = hash13(floor(c)); bn = reliefOf(p, ((1. - joint) * (.5 + .5 * k) + n3 * .2) / s * .16);
  return mix(mix(vec3(.40, .30, .22), vec3(.52, .46, .38), k) * (.70 + .50 * n2 + .20 * n3), vec3(.20, .185, .17) * (.7 + .6 * n3), joint); }
// a lamp that has been torn off: it flickers and goes out, one light for the whole piece (core/dress.ts, lampOf_)
float lampLeft(){ return vLoose; }
`,t=`
  bool piece_ = vTd.x < 8.9 && vTd.y <= 0.; vec2 calm_ = piece_ ? vec2(9., 0.) : vTd;
  if (piece_ || vInner > .5) { float r_ = max(uHole.w, 1e-3), fall_ = piece_ ? -vTd.y : 0., u_ = piece_ ? vTd.x : 9.; vec3 sp = vStone / r_;
    if (vInner > .5) { float ao = mix(.10, 1., smoothstep(.55, .95, vInner)); diffuseColor.rgb *= ao; outgoingLight *= ao; }      // in a crack it is dark
    float n1 = vnoise3(sp * 5.5 + 3.), n2 = vnoise3(sp * 15.);
    // the last of it falls apart grain by grain, not like burning paper
    if (fall_ > .001) { vec3 g = grains_(sp * (gStuff > 3.5 ? 6. : 11.) + (n2 - .5) * .6); if (g.x * .72 + n1 * .28 + .03 < 1.04 * smoothstep(gStuff > 2.5 ? .38 : .88 /* what is hard is ground down first (GRIND), only the last crumb falls apart */, 1., fall_)) discard; }
    if (piece_) u_ = mix(u_, length(vWp - uHole.xyz) / r_, .85);      // the side that looks at the hole is hotter
    float rub = gStuff < .5 ? (1. - smoothstep(1.12, 2.05, u_)) : gStuff < 1.5 ? (1. - smoothstep(1.16, 2.40, u_)) : gStuff > 3.5 ? (1. - smoothstep(1.16, 2.35, u_)) : (1. - smoothstep(1.10, 2.2, u_));
    rub *= clamp(vHeat / max(.5 * (1. - smoothstep(1.3, 3.1, u_)), .02), 0., 1.);
    if (rub > .001) { float edge = pow(1. - abs(dot(normal, normalize(vViewPosition))), 2.2), hot2 = rub * rub, end_ = hot2 * hot2 * hot2; vec3 heat = vec3(0.); float dark = 1.;
      if (gStuff < .5) { // it is heated from the side that looks at the hole: soot, dull red, orange, one running into the other; only the fine seams between its grains are a little brighter. (Embers in patches between dark ones were the skin of a leopard)
        vec3 g = grains_(sp * 6.5 + (n2 - .5) * .9); float px = fwidth(sp.x) + fwidth(sp.y) + fwidth(sp.z), warm = smoothstep(.12, 1.22, rub + (n1 - .5) * .22), seam = (1. - smoothstep(.0, .045 + px * 3., g.z)) * (1. - smoothstep(.05, .16, px)); dark = 1. - .74 * smoothstep(0., .7, rub); heat = heat_(warm * (.44 + .14 * n2) + .30 * seam * warm * (.4 + .6 * n1) + .18 * warm * edge) + heat_(end_ * (.10 + .14 * n2)); }
      else if (gStuff < 1.5) { float e = rub * 1.35 - .10 - n1 * .22 - n2 * .06, warm = smoothstep(.10, 1.25, e), w1 = vnoise3(sp * 11. + (n1 - .5) * 1.6), crack = pow(1. - abs(2. * w1 - 1.), 9.); /* it chars first, then the char begins to glow, from the side that looks at the hole */ dark = mix(1., .12, smoothstep(-.10, .42, e)); heat = heat_(warm * (.48 + .14 * n2) + .32 * crack * warm + .16 * warm * edge) + heat_(end_ * (.10 + .18 * n2)); }
      else if (gStuff < 2.5) { dark = 1. - .45 * rub; heat = heat_(.50 * hot2 * (.72 + .28 * n1) + .16 * rub * edge + .22 * end_); }
      else if (gStuff < 3.5) { dark = 1. - .2 * rub; heat = heat_(rub * (.22 + .55 * edge) + .2 * end_) * .8; }
      else if (gStuff > 4.5) { float e = rub * 1.5 - .15 - n1 * .7 - n2 * .3; dark = mix(1., .16, smoothstep(-.25, .15, e)); heat = heat_(.60) * exp(-e * e * 260.) * smoothstep(.35, .7, n2) + heat_(end_ * .5 * n2); if (e > .42) discard; }      // leaves wither to black; here and there one glows at its edge
      else { float e = rub * 1.9 - .10 - n1 * .8 - n2 * .3; dark = mix(1., .10, smoothstep(-.12, .02, e)); heat = heat_(.85) * exp(-e * e * 120.) * 1.4 + heat_(smoothstep(.0, .2, e) * n2 * .75) + heat_(end_ * .7 * n2); if (e > .60) discard; }
      diffuseColor.rgb *= dark; outgoingLight = outgoingLight * dark + heat; } }
  #define vTd calm_
  #undef vHeat
  #define vHeat 0.
`;export{e as n,t};