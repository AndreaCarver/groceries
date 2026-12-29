// Every picture in the app: one-color symbols drawn here, and the poster art behind recipes.
// class k = line cut out of a shape, c = shape cut out of a shape, s = drawn line.
const S = (body, cls = '') => `<svg class="ico${cls}" viewBox="0 0 32 32" aria-hidden="true">${body}</svg>`;
const P = d => `<path d="${d}"/>`, K = d => `<path class="k" d="${d}"/>`, L = (d, w) => `<path class="s" d="${d}"${w ? ` style="stroke-width:${w}"` : ''}/>`;
const C = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}"${c ? ` class="${c}"` : ''}/>`, dots = (r, ...p) => p.map(([x, y]) => C(x, y, r, 'c')).join('');
const E = (x, y, rx, ry, c) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}"${c ? ` class="${c}"` : ''}/>`, R = (x, y, w, h, r, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"${c ? ` class="${c}"` : ''}/>`;
const turn = (a, b) => `<g transform="rotate(${a} 16 16)">${b}</g>`, at = (x, y, a, b) => `<g transform="translate(${x} ${y}) rotate(${a})">${b}</g>`;
const BOWL = P('M3 15h26c0 6.500-4 11-9 12.500V29h-8v-1.500C7 26 3 21.500 3 15z');
const LEAF = P('M0 0c0-5 3-8 8-8 0 5-3 8-8 8z'), LEAF2 = P('M0 0c0-5-3-8-8-8 0 5 3 8 8 8z');
const PEAR = 'M16 4c3 0 4.500 2.500 5 6 .6 4 4.500 6 4.500 11 0 5.500-4.500 8-9.500 8s-9.500-2.500-9.500-8c0-5 3.900-7 4.500-11 .5-3.500 2-6 5-6z';
const BOTTLE = P('M13 2h6v3h-6zM13 6.500h6V11c0 2.500 5 3.500 5 8v8c0 1.200-.8 2-2 2H10c-1.200 0-2-.8-2-2v-8c0-4.500 5-5.500 5-8z');
const wave = y => `M3 ${y}c3-4 5-4 6.500 0s3.500 4 6.500 0 5-4 6.500 0 3.500 4 6.500 0`;

// Food symbols. All show in one color; the groups only set the order in the picker.
const FOOD = {
  s: {
    leaf: P('M27 5C12 3 4 11 5 24c0 1 .5 2 1 2.500C19 28 28 20 27 5z') + K('M5 28 20 12M12 20.500V13M12 20.500h7.500'),
    lettuce: P('M16 3c4 0 5 2 6 4 3 1 4 4 3 6.500 2 2 2 5 0 7C25 25 21 28 16 29c-5-1-9-4-9-8.500-2-2-2-5 0-7C6 11 7 8 10 7c1-2 2-4 6-4z') + K('M16 30V10M16 17l-4-4M16 17l4-4M16 24l-5-4.500M16 24l5-4.500'),
    cabbage: C(16, 16, 12.5) + K('M16 29V13M16 21c-5-1-8-4-8.500-9M16 21c5-1 8-4 8.500-9M16 13c-2-2-2-5 0-7.500'),
    herb: L('M16 30V9') + [25, 18].map(y => at(16, y, 0, LEAF) + at(16, y, 0, LEAF2)).join('') + P('M16 11c-3.500-3-3.500-6 0-9.500 3.500 3.500 3.500 6.500 0 9.500z'),
    broccoli: C(9.5, 12, 6) + C(22.5, 12, 6) + C(16, 8.500, 6) + C(16, 14, 6) + P('M11.500 19h9l-1.500 4 1.500 6h-9L13 23z') + K('M10 18.500c3 2 9 2 12 0'),
    cucumber: turn(45, R(10, 1.5, 12, 29, 6) + K('M14 8v3M18 13v3M14 18v3M18 23v3')),
    zucchini: turn(45, P('M13.500 2h5v4.500h-5zM16 7.500c4 0 5.500 4 5.500 10S20 30 16 30s-5.500-6.500-5.500-12.500 1.500-10 5.500-10z') + K('M14 12v13M18 12v13')),
    celery: R(7, 12, 5, 17, 2) + R(13.5, 10, 5, 19, 2) + R(20, 12, 5, 17, 2) + C(8, 8.5, 4) + C(16, 5.5, 4) + C(24, 8.5, 4),
    scallion: L('M12.500 28V18M19.500 28V18', 5) + L('M12.500 19C12 11 9 7 5 4M12.500 19c0-7 1-11 2-16M19.500 19c0-7-.5-11-1.500-15M19.500 19c.5-8 3-12 7.500-15'),
    peas: turn(-35, P('M1 16C5 9.500 10 8 16 8s11 1.500 15 8c-4 6.500-9 8-15 8S5 22.500 1 16z') + dots(3.2, [9, 16], [16, 16], [23, 16])),
    pepper: P('M16 10c2-2 5-2.500 7-1.500 4 2 4 7 3 11-1 5-3 9-6 9-2 0-2.500-1-4-1s-2 1-4 1c-3 0-5-4-6-9-1-4-1-9 3-11 2-1 5-.5 7 1.500z') + L('M16 9c0-3 1-4.500 3.500-5.500', 2.6) + K('M12.500 13.500c-1.500 4-1 7.500 0 10.500M19.500 13.500c1.500 4 1 7.500 0 10.500'),
    avocado: P(PEAR) + C(16, 20.5, 5.6, 'c') + C(16, 20.5, 3.6),
    lime: C(16, 16, 12.5) + '<circle class="k" cx="16" cy="16" r="8.800"/>' + K('M16 8v16M9 12l14 8M23 12 9 20'),
    olive: turn(-30, E(16, 18, 8, 10.5) + C(16, 11.5, 2.4, 'c')) + at(16, 8, 20, LEAF),
    salad: BOWL + at(8, 13.5, -40, LEAF) + at(14, 13.5, -15, LEAF) + at(20, 13.5, 5, LEAF) + at(11, 13.5, 0, LEAF2),
    sprout: L('M16 29V14', 2.6) + `<g transform="translate(16 17) scale(1.500)">${LEAF}</g><g transform="translate(16 20) scale(1.400)">${LEAF2}</g>`,
    oil: BOTTLE + `<path class="c" d="M16 16.500c2 2.500 3.500 4.300 3.500 6a3.500 3.500 0 0 1-7 0c0-1.700 1.500-3.500 3.500-6z"/>`,
    spice: R(9.5, 3, 13, 6, 1.5) + R(7, 10.5, 18, 18.5, 4) + `<g class="c" transform="translate(13 23) scale(.9)">${LEAF}</g>`,
    watermelon: P('M2 10h28c0 9-6 16-14 16S2 19 2 10z') + K('M6 12.500c1 6 5 9.500 10 9.500s9-3.500 10-9.500') + dots(1.1, [12, 14], [16, 17], [20, 14])
  },
  l: {
    onion: P('M16 2c1 4.500 3 6 6 8 3.500 2 5 5 5 8.500 0 6-5 10-11 10S5 24.500 5 18.500C5 15 6.500 12 10 10c3-2 5-3.500 6-8z') + K('M16 10c-5.500 4-6 12-2.500 18M16 10c5.500 4 6 12 2.500 18'),
    garlic: P('M14.500 2h3c0 5 2 6.500 5 9 3 2.300 5 5 5 9 0 5-4 8.500-7.500 8.500-2 0-2.500-1-4-1s-2 1-4 1C8.500 28.500 4.500 25 4.500 20c0-4 2-6.700 5-9 3-2.500 5-4 5-9z') + K('M15 12c-3 2-4.500 5-4.500 9M17 12c3 2 4.500 5 4.500 9M16 16v7'),
    cauliflower: C(9.5, 12.5, 5.5) + C(22.5, 12.5, 5.5) + C(16, 9, 6) + C(16, 15, 6) + '<path class="o" d="M3 16c0 8.500 5 13.500 13 13.500S29 24.500 29 16c-5 0-8 2.500-9 5.500h-8c-1-3-4-5.500-9-5.500z"/>',
    eggplant: P('M20 9c5.500 3 5 10 .5 15S8 30.500 5 27s0-9 5-12.500S15.500 7 20 9z') + P('M17 8c2-3 7-3 9 2-3-.5-6-.5-9-2z') + L('M22.500 7 25 3', 2.6),
    grapes: [[9, 12], [16, 12], [23, 12], [12.5, 18.5], [19.5, 18.5], [16, 25]].map(([x, y]) => C(x, y, 3.7)).join('') + L('M16 8V3'),
    egg: P('M16 2.500c5.500 0 10 9 10 15.500S22 29 16 29 6 24.500 6 18 10.500 2.500 16 2.500z') + K('M11 18c0-4 1.500-7 3.500-9'),
    milk: P('M10 2h12v5l4 6v14c0 1.200-.8 2-2 2H8c-1.200 0-2-.8-2-2V13l4-6z') + K('M10 7h12M6 13.500h20') + '<path class="c" d="M16 17c1.700 2 3 3.600 3 5a3 3 0 0 1-6 0c0-1.400 1.300-3 3-5z"/>',
    cream: P('M12 2h8v3h-8zM12 6.500h8c0 4 4.500 4 4.500 9.500v11c0 1.200-.8 2-2 2h-13c-1.200 0-2-.8-2-2V16c0-5.500 4.500-5.500 4.500-9.500z') + K('M7 18c3-2 6 2 9 0s6-2 9 0'),
    yogurt: R(4, 5, 24, 5, 2) + P('M6 12h20l-2 15c-.2 1.200-1 2-2.200 2H10.200C9 29 8.200 28.200 8 27z') + C(16, 20, 4, 'c'),
    butter: P('M8 9h16c1.200 0 2 .8 2 2v10H6V11c0-1.200.8-2 2-2z') + R(2, 22.5, 28, 3.500, 1.7) + K('M13 9v12M19 9v12'),
    rice: P('M6 13.500C7 8 11 5 16 5s9 3 10 8.500z') + BOWL + dots(.9, [12, 11], [16, 8.500], [20, 11]),
    cereal: BOWL + C(10, 11, 2.6) + C(16, 8, 2.6) + C(22, 11, 2.6),
    bag: P('M9 2.500h14L21.500 8l3.500 4.500V27c0 1.200-.8 2-2 2H9c-1.200 0-2-.8-2-2V12.500L10.500 8z') + K('M10 8h12') + C(16, 19.5, 4, 'c'),
    box: R(6.5, 3, 19, 26, 2) + K('M6.500 9h19') + R(11, 14, 10, 9, 4.5, 'c'),
    shaker: P('M9.500 9.500C10 5 12.500 2.500 16 2.500S22 5 22.500 9.500zM9 11h14l2 16c0 1.200-.8 2-2 2H9c-1.200 0-2-.8-2-2z') + dots(1, [13.5, 7], [16, 5.500], [18.5, 7]) + K('M8 22h16'),
    seeds: [[9, 8, 30], [20, 7, -25], [15, 16, 10], [26, 15, 50], [6, 19, -40], [23, 24.500, 15], [12, 26, 60]].map(([x, y, a]) => at(x, y, a, P('M0-4.500c3 2.500 3.200 7 0 9-3.200-2-3-6.500 0-9z'))).join(''),
    snow: L('M16 3v26M4.700 9.500l22.600 13M27.300 9.500l-22.600 13M12.500 4.500 16 8l3.500-3.500M12.500 27.500 16 24l3.500 3.500M4.500 14.500 9 13.200 8 8.500M27.500 14.500 23 13.200l1-4.700M4.500 17.500 9 18.800 8 23.500M27.500 17.500 23 18.800l1 4.700'),
    cup: L('M17 9l1.500-6H23', 2) + R(5, 8, 22, 4, 1.500) + P('M7 13.500h18L23 27c-.2 1.200-1 2-2.200 2h-9.600C10 29 9.200 28.200 9 27z') + K('M8 20h16'),
    beer: R(5, 10, 16, 19, 2) + C(8, 8.5, 4) + C(13.5, 6.5, 4) + C(19, 8.5, 4) + L('M21 14h3.500c1.500 0 2.500 1 2.500 2.500v5c0 1.500-1 2.500-2.500 2.500H21', 2.600) + K('M10 15.500V25M16 15.500V25'),
    wine: P('M9 3h14c1 8-1 14-7 14S8 11 9 3z') + L('M16 16v11M10.500 28h11', 2.4) + K('M9.500 9h13'),
    coffee: P('M5 12h18v9c0 4-3 7-7 7h-4c-4 0-7-3-7-7z') + L('M23 14.500h2.500c1.500 0 2.500 1 2.500 2.500s-1 4-5 4M10 8.500c-1.500-2 1.500-3 0-5.500M16 8.500c-1.500-2 1.500-3 0-5.500'),
    water: P('M16 2c5.500 7 9.500 12 9.500 17a9.500 9.500 0 0 1-19 0c0-5 4-10 9.500-17z') + K('M11 19c0 3 2 5 4.500 5.500'),
    cheese: P('M2.500 15.500 20.500 5c5 .8 9 5 9 10.500v9.500c0 1.200-.8 2-2 2h-23c-1.200 0-2-.8-2-2z') + K('M2.500 15.500h27') + dots(2.400, [10, 21.500], [22, 20]) + dots(1.500, [16, 24.200]),
    tofu: P('M16 4 29 10.500v11L16 28 3 21.500v-11z') + K('M3 10.500 16 17l13-6.500M16 17v12'),
    icecream: P('M7.500 15C6.500 8 10 3 16 3s9.500 5 8.500 12zM9 17h14l-6 12.500c-.4.8-1.600.8-2 0z') + K('M12 17l5 8M20 17l-5 8'),
    paper: P('M11 4h13c3 0 5 4 5 9s-2 9-5 9v7l-3-2-3 2-3-2-3 2V22h-1c-3 0-5-4-5-9s2-9 5-9z') + E(11, 13, 2.2, 4, 'c') + K('M17 5c2 5 2 11 0 17'),
    spray: P('M9 3h12v4h3.500v4H21v2h-6v-2H9zM13 14.500h8c0 4 3 4 3 8V27c0 1.200-.8 2-2 2H12c-1.200 0-2-.8-2-2v-4.500c0-4 3-4 3-8z') + L('M3.500 4h.1M3.500 8h.1M6 6h.1', 2.400)
  },
  t: {
    tomato: E(16, 18.5, 12, 10.500) + K('M16 13V8M16 13l-6-2.500M16 13l6-2.500M16 13l-3.500 4M16 13l3.500 4') + L('M16 9V4', 2.600),
    berries: C(9.5, 21.5, 6.5) + C(22.5, 23, 6) + L('M9.500 16C10 10 14 5 20 4c0 5 1 9 2.500 14') + K('M6 21c0-1.500 1-2.700 2.300-3'),
    apple: P('M16 10c-2-2-5-2.500-7.500-1.500C4.500 10.500 3.500 15 4.500 19.500 5.700 25 9.500 29 12.500 29c1.500 0 2-.8 3.500-.8s2 .8 3.500.8c3 0 6.800-4 8-9.500 1-4.500 0-9-4-11C21 7.500 18 8 16 10z') + at(16, 8.5, 0, LEAF) + K('M9 17c0-2 .8-3.500 2.500-4.300'),
    orange: C(16, 17.5, 11.5) + at(16, 7.500, 10, LEAF) + K('M9.500 17c.3-3 2-5 4.500-5.800') + dots(.9, [19, 22], [22, 18.5], [15, 24]),
    lemon: P('M4 18C4 10.500 11 6 18.500 7c2 0 3-2 5.500-1.300 2.300.6 2.700 2.300 2.200 4.300-.4 1.700 1.300 3 1.300 6C27.500 23 21 27.500 13.500 26.500c-2 0-3 2-5.500 1.300-2.300-.6-2.700-2.300-2.200-4.300.4-1.700-1.800-2.500-1.800-5.500z') + K('M9 18c.5-3.500 3.500-6 7.500-6.500'),
    banana: P('M8 3C5 14 12 27 26 27.500c2.500 0 3-2.500 1-3.500C18 20.500 13 13 12.500 3.500 12.400 1.500 8.500 1.200 8 3z') + K('M10 9c1.500 7.500 5.500 13 12 16'),
    mango: P('M9 8c5-4.500 13-3.500 16.500 3C29 18 24.500 27.500 16 28.500S3 23 4 17c.5-4 2-6.500 5-9z') + at(20, 8, 0, LEAF) + K('M8.500 18c.3-3 1.800-5.500 4.300-7'),
    pear: P(PEAR) + L('M16 5c0-2 .5-3 2-4') + K('M11 21c0-2.500 1-4 2-5'),
    strawberry: P('M16 29C9 25 4.500 18.500 5.500 13.500 6.500 9 12 8 16 10c4-2 9.500-1 10.500 3.500C27.500 18.500 23 25 16 29z') + L('M16 9l-5.500-4M16 9l5.500-4M16 9V3.500', 2.600) + dots(1.1, [12, 15], [20, 15], [16, 18.500], [12.500, 21], [19.500, 21]),
    carrot: turn(40, P('M11 12h10c1.700 0 2.300 1.200 1.800 2.700L17.700 29c-.6 1.700-2.800 1.700-3.400 0L9.200 14.700C8.700 13.200 9.300 12 11 12zM16 11c-5-1.500-6.500-5-5.500-9C14 3 16 6.500 16 11zM16 11c5-1.500 6.500-5 5.500-9C18 3 16 6.500 16 11z') + K('M9.500 17h5M22 20.500h-4.500')),
    corn: turn(35, P('M16 1c4.500 0 6.500 5.500 6.500 12S20 26 16 26 9.500 19.500 9.500 13 11.500 1 16 1z') + K('M9 7.500h14M9 12.500h14M9 17.500h14M13.700 2v20M18.300 2v20') + '<path class="o" d="M6.500 14C5 23 9 29.500 16 31c7-1.500 11-8 9.500-17-5 2.500-8.500 6.500-9.500 12-1-5.500-4.500-9.500-9.500-12z"/>'),
    chili: P('M22 9.500c4 1.500 5 5.500 3 9.500-3 6-10.500 10-19.500 10-1.300 0-1.300-1.300 0-1.700C12 25.500 14 21 14.500 16c.5-5 4-8 7.500-6.500z') + L('M22 9c-.3-3 1-5 4-6', 2.600) + K('M22.500 13.500c1 2-.5 5-3 7.500'),
    potato: P('M8 7c5-5 14-4 18 1.500S28 21 23 25 10 29 6 24 3 12 8 7z') + dots(1.300, [12, 13], [20, 11], [22, 19], [12, 21], [17, 17]),
    yam: turn(-35, P('M1 16c5-3 8-8.500 15-8.500S26 13 31 16c-5 3-8 8.500-15 8.500S6 19 1 16z') + K('M10 14h3M17 18h4M18 12.500h2.500')),
    ginger: P('M4 21c0-4 4-5.500 7.500-5.500 0-4-1.500-9 3-10.500s6.500 3 5 8.500c3 .5 4-2.500 7-1.500 3.500 1.500 3 7-1 9-3 1.500-5.500.5-6.500 3.500s-4 5-7 3-1-3.500-2.500-4S4 24 4 21z') + K('M12.500 10h3.500M9 19.500v3M23.500 14.500l1 3'),
    mushroom: P('M3.500 17C3.500 9 9 4 16 4s12.500 5 12.500 13c0 1.200-.8 2-2 2h-21c-1.200 0-2-.8-2-2zM12 20.500h8l1.500 6.500c0 1.200-.8 2-2 2h-7c-1.200 0-2-.8-2-2z') + dots(1.800, [10, 13], [16, 9], [22, 13]),
    bread: P('M7 5h18c3.300 0 5.500 2 5.500 5 0 2-1 3.300-2.500 4.200V26c0 1.200-.8 2-2 2H6c-1.200 0-2-.8-2-2V14.200C2.500 13.300 1.500 12 1.500 10c0-3 2.200-5 5.500-5z') + K('M10 11.500h7M10 16h4'),
    roll: P('M3 20.500C3 12 8.500 7 16 7s13 5 13 13.500c0 3-2 5.500-5 5.500H8c-3 0-5-2.500-5-5.500z') + K('M9.500 13l3 5M15.500 11.500l3 5M21.500 13l2 4'),
    baguette: turn(-40, R(1, 10.5, 30, 11, 5.5) + K('M8 12.500l2.500 6M14.500 12.500l2.500 6M21 12.500l2.500 6')),
    burger: P('M4 13.500C4 7.500 9 4 16 4s12 3.500 12 9.500z') + R(3, 15.5, 26, 4.500, 2.200) + P('M4 22h24v1c0 3-2 5-5 5H9c-3 0-5-2-5-5z') + dots(1, [11, 9.500], [16, 7.500], [21, 9.500]),
    bagel: C(16, 16, 12.5) + C(16, 16, 4, 'c') + K('M8.500 11.500l1.200 1M16 7v1.500M23.500 11.500l-1.200 1M8.500 21l1.200-1M23.500 21l-1.200-1M16 23.500V25'),
    tortilla: C(12, 13, 9.500) + '<circle class="o" cx="18" cy="18.500" r="11"/>' + dots(1.300, [14, 16], [21, 14], [18, 20.500], [23, 21], [15, 24]),
    sandwich: P('M7 4h18c2.500 0 4 1.500 4 4v2.500H3V8c0-2.500 1.500-4 4-4z') + L('M4 14.500c2 3 4 3 6 0 2 3 4 3 6 0 2 3 4 3 6 0 2 3 4 3 6 0', 2.600) + P('M3 20h26v4.500c0 2-1.500 3.500-3.500 3.500h-19C4.500 28 3 26.500 3 24.500z'),
    taco: C(7.5, 11.5, 4) + C(13, 8, 4) + C(19, 8, 4) + C(24.5, 11.5, 4) + '<path class="o" d="M2 25C2 15 8 10 16 10s14 5 14 15c0 1.200-.8 2-2 2H4c-1.200 0-2-.8-2-2z"/>' + dots(1.100, [10, 20], [16, 17], [22, 21]),
    drumstick: turn(40, P('M16 1.500c5.500 0 8.500 4 8.500 9 0 4.500-3 7-5.500 9h-6c-2.500-2-5.500-4.500-5.500-9 0-5 3-9 8.500-9zM14.200 20.500h3.600V26h-3.600z') + C(13.7, 27.5, 2.5) + C(18.3, 27.5, 2.5) + K('M11.500 10.500c0-3 1.500-5 4-5.500')),
    chicken: P('M4 9.500C4.500 6 7 3.500 10.500 3.500 15 3.500 16 7 16 10.500c4 2 8.500 1 12.500-3.500 1.500 11-3.500 18-12 18C9 25 6 21 6 14.500L1.500 12.500z') + L('M13 25v4.500M18.500 25v4.500') + C(10, 9, 1.300, 'c') + K('M13 16c2 3.500 6 4 9 1.500'),
    steak: P('M7 7.500c6.500-5.500 18-4.500 21 3 2.500 7-2 14.500-9.500 15.500-4 .5-5.500-2-8.500-3S2.500 19 2.500 15c0-3 1.500-5.500 4.500-7.500z') + C(20, 12, 3.2, 'c') + K('M7 15c0 2.500 1.500 3.500 4.500 4.500s4.500 2.500 7 2.500'),
    bacon: L('M9 4c-4 5 4 7.500 0 12s4 7.500 0 12M22 4c-4 5 4 7.500 0 12s4 7.500 0 12', 7) + K('M9 4c-4 5 4 7.500 0 12s4 7.500 0 12M22 4c-4 5 4 7.500 0 12s4 7.500 0 12'),
    slices: '<ellipse class="o" cx="16" cy="22.500" rx="13" ry="6"/><ellipse class="o" cx="16" cy="16.500" rx="13" ry="6"/><ellipse class="o" cx="16" cy="10.500" rx="13" ry="6"/>' + K('M9 10.500c1-1.500 3-2.300 5.500-2.500'),
    salami: C(16, 16, 12.5) + dots(1.800, [11, 11], [19, 9], [23, 15], [16, 16], [10, 19], [19, 22]),
    fish: P('M2 16C6 9.500 11 7 17 7c4 0 6.500 3 8.500 5.500L31 8c-1.500 5.500-1.500 10.500 0 16l-5.500-4.500C23.500 22 21 25 17 25 11 25 6 22.500 2 16z') + C(9, 14.500, 1.500, 'c') + K('M14 10.500c2.500 3.500 2.500 7.500 0 11'),
    crab: E(16, 20, 9.5, 6.5) + L('M8 17 5.500 12M24 17l2.500-5M7.500 22 3 23.500M9 25l-3.500 3.500M24.500 22l4.500 1.500M23 25l3.500 3.500') + P('M6 2c-4 1-5 8-1 10 4 1 6-3 5-7L7 8zM26 2c4 1 5 8 1 10-4 1-6-3-5-7l3 3z') + dots(1.200, [13, 18], [19, 18]),
    shrimp: L('M25 7C12 5 6 11 7.500 18.500S17 28 22 24', 7) + K('M18 3v8M10 7l5 5M4.500 15.500 12 15M6 23.500l5.500-4M15 29l.5-6') + L('M25 7c3-1 4-2.500 4-4.500M25 8.500c3 .5 4.500 2 4.500 4', 1.800),
    beans: at(10, 11, -30, P('M-5-4C-3-8 6-7 7-1S2 8-1 6s0-4-2-5-4-2-2-5z')) + at(22, 20, 40, P('M-5-4C-3-8 6-7 7-1S2 8-1 6s0-4-2-5-4-2-2-5z')) + at(9, 24, 10, P('M-4-3C-2-6 5-5 5.500 0S2 6-1 5s0-3-1.500-4-3-1.500-1.500-4z')),
    can: P('M6 6.500C6 4.500 10 3 16 3s10 1.500 10 3.500v19c0 2-4 3.500-10 3.500S6 27.500 6 25.500z') + K('M6 7c0 2 4 3.500 10 3.500S26 9 26 7M6 13c0 2 4 3.500 10 3.500S26 15 26 13M6 22c0 2 4 3.500 10 3.500S26 24 26 22'),
    jar: R(8.5, 2.5, 15, 5.500, 1.500) + R(5.500, 9.500, 21, 19.500, 5) + R(10, 15.500, 12, 7.500, 2, 'c'),
    bottle: BOTTLE + R(11, 18.5, 10, 6, 1, 'c'),
    squeeze: P('M14.500 1.500h3L19 8h-6zM9 9.500h14c1.500 0 2.500 1 2.500 2.500v14c0 1.700-1.300 3-3 3h-13c-1.700 0-3-1.300-3-3V12c0-1.500 1-2.500 2.500-2.500z') + C(16, 19, 4.2, 'c'),
    honey: P('M9 3h14c1 0 1.500.5 1.500 1.500V7h-17V4.500C7.500 3.500 8 3 9 3zM8 8.500h16c3 3 4 6 4 9.500 0 7-4 11-9 11h-6c-5 0-9-4-9-11 0-3.500 1-6.500 4-9.500z') + K('M4 15c2.500 0 2.500 5 5 5s2.500-4 5-4 2.500 7 5 7 2.500-6 5-6 2-2 4-2'),
    pasta: L('M7.500 14C7.500 6 13 6 13 14M12 14c0-9 7.500-9 7.500 0M19 14c0-8 5.500-8 5.500 0', 2.400) + BOWL,
    noodles: L('M17 14 27 2M22 14l8-9') + L('M6.500 14c0-7 5-7 5 0M11.500 14c0-5 4-5 4 0', 2.400) + BOWL,
    rigatoni: turn(-35, P('M4 10h23c2 0 3.500 2.700 3.500 6S29 22 27 22H4z') + E(4.500, 16, 3.300, 6) + E(4.500, 16, 1.500, 3.500, 'c') + K('M11 13h16M11 16h17M11 19h16')),
    lasagna: L([8, 16, 24].map(wave).join(''), 4.500),
    gnocchi: [[10, 10, -20], [22, 14, 25], [12, 23, 10]].map(([x, y, a]) => at(x, y, a, E(0, 0, 7.500, 5) + K('M-3.500-2.500v5M0-3v6M3.500-2.500v5'))).join(''),
    nest: C(16, 16, 12.5) + K('M7 14c4-6 13-6 17 0M6 18.500c5-6 13-6 18 1M9 23.500c4-5 10-4 13 1M12 9.500c5-2 10 1 12 6'),
    soup: BOWL + L('M10.500 11.500c-2-2.500 2-4 0-7.500M16 11.500c-2-2.500 2-4 0-7.500M21.500 11.500c-2-2.500 2-4 0-7.500'),
    stew: P('M5 13h22v10c0 3.300-2.200 5.500-5.500 5.500h-11C7.200 28.500 5 26.300 5 23zM4 8h24v3.500H4zM13 4h6v3h-6z') + L('M4.500 16.500H2M27.500 16.500H30', 3) + K('M10 18.500v4'),
    onigiri: P('M16 3.500c2 0 3.200 1 4.200 2.700l8.300 15.300c1.700 3.200-.5 6-3.500 6H7c-3 0-5.200-2.800-3.500-6L11.800 6.200C12.800 4.500 14 3.500 16 3.500z') + R(11.500, 18, 9, 9.500, 1, 'c'),
    pizza: P('M3 8.500c8.500-6 17.500-6 26 0L18 28.500c-.9 1.600-3.100 1.600-4 0z') + K('M5 13c7-4.500 15-4.500 22 0') + dots(1.900, [12, 16.500], [19, 17], [16, 23]),
    dumpling: P('M2 21C3 13 9 8 16 8s13 5 14 13c0 3.500-4 5-14 5S2 24.500 2 21z') + K('M9 11.500l2 5.500M13.700 9.500l.8 6.500M18.300 9.500l-.8 6.500M23 11.500 21 17'),
    croissant: P('M2 23C2 13 8 6.500 16 6.500S30 13 30 23c0 3.500-5.500 4-7 0-1.200-3.300-3.500-5-7-5s-5.800 1.700-7 5c-1.500 4-7 3.500-7 0z') + K('M13 6l1 12M19 6l-1 12M6 12l5 7.500M26 12l-5 7.500'),
    wheat: L('M16 30V8') + [24, 17.500, 11].map(y => `<g transform="translate(16 ${y}) scale(.9)">${LEAF}${LEAF2}</g>`).join('') + P('M16 7c-2.500-2-2.500-4 0-6 2.500 2 2.500 4 0 6z'),
    chocolate: R(5.500, 3, 21, 26, 2) + K('M5.500 11.500h21M5.500 20h21M16 3v26'),
    chips: [[10, 14, 1], [22, 13, .9], [16, 27, 1.100]].map(([x, y, s]) => `<g transform="translate(${x} ${y}) scale(${s})">${P('M0-10c1 4 6.500 5 6.500 8 0 2-3 2.500-6.500 2.500S-6.500 0-6.500-2c0-3 5.500-4 6.500-8z')}</g>`).join(''),
    jello: P('M10 6h12c1.500 0 2.300 1 2.600 2.200L28 22H4L7.400 8.200C7.700 7 8.500 6 10 6z') + R(1.500, 23.500, 29, 3.500, 1.700) + K('M12.500 6 11 22M19.500 6 21 22'),
    cinnamon: L('M8 25 21 7M14 26.500 27 11', 6) + K('M8 25 21 7M14 26.500 27 11'),
    nut: turn(30, P('M16 2c6 2 9 8 9 14s-3 12-9 14c-6-2-9-8-9-14s3-12 9-14z') + K('M16 6v20M11.500 10c-1.500 4-1.500 8 0 12M20.500 10c1.500 4 1.500 8 0 12')),
    peanut: turn(-20, P('M16 1.500c4.500 0 7 3 7 6.500 0 3-1.500 4.500-1.500 7S25 19 25 23s-4 7.500-9 7.500S7 27 7 23s3.500-5.500 3.500-8S9 11 9 8c0-3.500 2.500-6.500 7-6.500z') + dots(1.200, [13.500, 7], [18.500, 9], [13, 20], [19, 20], [16, 25])),
    popcorn: C(9, 9.500, 4) + C(16, 6.500, 4.500) + C(23, 9.500, 4) + P('M5 13h22l-3 14.200c-.3 1.100-1 1.800-2.200 1.800H10.200c-1.200 0-1.900-.7-2.200-1.800z') + K('M12 14l1 15M20 14l-1 15'),
    cupcake: P('M5 16C3 11 7 9 9.500 9c.5-4 3-6 6.500-6s6 2 6.500 6C25 9 29 11 27 16zM7 17.500h18l-2.300 9.800c-.3 1-1 1.700-2.200 1.700h-9c-1.200 0-1.900-.7-2.200-1.700z') + K('M13 18l.8 11M19 18l-.8 11'),
    cookie: C(16, 16, 12.500) + dots(1.900, [11, 11], [19, 10], [22, 17], [14, 18], [19, 23], [9.500, 21]),
    paw: E(16, 21.500, 7.500, 6.500) + E(6.500, 14.500, 3, 4) + E(25.500, 14.500, 3, 4) + E(12, 8, 3, 4.500) + E(20, 8, 3, 4.500),
    basket: P('M3 13h26l-3 13.500c-.3 1.500-1.300 2.500-3 2.500H9c-1.700 0-2.700-1-3-2.500z') + L('M8 13l6-9.500M24 13l-6-9.500', 2.600) + K('M11 18v6M16 18v6M21 18v6'),
    whisk: turn(35, '<path class="s" style="stroke-width:2" d="M16 11C7 16 7.500 29.500 16 29.500S25 16 16 11zM16 11c-4 6-4 18.500 0 18.500S20 17 16 11zM16 11v18"/>' + R(14, 1, 4, 11, 2)),
    spoon: turn(35, E(16, 8.500, 6, 7.500) + R(14.500, 14, 3, 17, 1.500) + K('M12.800 9c0-2.500 1-4 2.500-5'))
  }
};
const ALL = Object.assign({}, ...Object.values(FOOD));
export const NAMES = Object.keys(ALL);

// What an ingredient or dish is called decides its symbol. The first match wins.
const RULES = Object.entries({
  soup: /\b(soup|chowder|bisque|pozole|pho)\b/, stew: /\b(chili|stew|curry|casserole|crock ?pot|instant pot)$|^chili\b(?! (powder|oil|crisp|garlic|sauce|flake|lime|pepper))/,
  lasagna: /lasagna/, burger: /burger|slider|sloppy joes|\bbuns?\b/, sandwich: /sandwich(es)?$|panini|\bblt\b|\bmelts?$/, taco: /taco|burrito|enchilada|fajita|tostada|quesadilla/, pizza: /pizza|flatbread|calzone/,
  dumpling: /dumpling|gyoza|potsticker|wonton|ravioli/, salad: /\bsalad|slaw/, noodles: /noodle|ramen|lo mein|udon/, rice: /\brice\b(?! (vinegar|cake))|risotto|rice bowl|quinoa|couscous/,
  cheese: /cheese|cheddar|provolone|parmesan|mozzarella|swiss|colby|jack\b|cotija|queso|feta|gouda|brie/,
  jar: /\b(mayo|mayonnaise|jelly|jam|salsa|pesto|tahini|relish|horseradish|glaze|kimchi|paste|gochujang|sauerkraut)\b/, squeeze: /mustard|ketchup|\bsub sauce|\bbbq|barbecue|sriracha|ranch|dressing|aioli/,
  bottle: /vinegar|soy sauce|tamari|worcestershire|hoisin|stir fry sauce|(fish|oyster|teriyaki|hot|chili) sauce|syrup|extract|vanilla/, oil: /\boil\b/,
  can: /broth|stock|canned|crushed tomato|diced tomato|tomato sauce|red sauce|marinara|\bcans?\b|coconut milk|bouillon|(evaporated|condensed) milk/, peanut: /peanut/, nut: /pecan|walnut|almond|cashew|pistachio|\bnuts?\b|nutmeg/,
  chili: /chili powder|cayenne|pepper flake|jalape|poblano|chipotle|shishito|banana pepper|serrano|habanero|\bancho\b/, cinnamon: /cinnamon/,
  shaker: /\bsalt\b|(black|white) pepper|peppercorn|^pepper$/, spice: /(?:^|[^g] )powder$|(garlic|onion|chili|curry|mustard) powder|seasoning|paprika|cumin|curry|turmeric|oregano|\bmix$|\brub\b|spice|cardamom|\bcloves?$|allspice|coriander|bay lea/,
  box: /baking (soda|powder)|cornstarch|cracker|stuffing|cereal bar/, bag: /sugar|cornmeal|flour tortilla mix/, tortilla: /tortilla|pita|naan/, wheat: /flour|yeast/, chips: /chocolate chip/, chocolate: /chocolate|cocoa|brownie/, jello: /jell-?o|gelatin|pudding/,
  seeds: /\bseeds?$/, snow: /\bfrozen\b|\bice\b/, icecream: /ice cream|popsicle/, corn: /corn/, wine: /\bwine\b/, beer: /beer|cider\b/, coffee: /coffee|\btea\b|espresso/, water: /\bwater\b/, cup: /soda|juice|lemonade|coke|gatorade/,
  gnocchi: /gnocchi|tater/, rigatoni: /rigatoni|penne|ziti|macaroni|\bmac\b/, nest: /tagliatelle|fettuccine|angel hair/, pasta: /pasta|spaghetti|linguine|orzo|alfredo/, onigiri: /seaweed|nori|sushi/,
  slices: /\b(deli|ham|prosciutto|bologna|sandwich meat)\b/, salami: /salami|pepperoni/, bacon: /bacon|pancetta/, fish: /salmon|\bfish\b|tuna|cod\b|tilapia|halibut|trout/, shrimp: /shrimp|prawn/, crab: /crab|lobster/, steak: /steak|beef|brisket|pork|ground|sausage|chorizo|lamb|meatball/,
  drumstick: /turkey|thigh|wing|drumstick|breast|rotisserie/, chicken: /chicken/, tofu: /tofu|tempeh/, egg: /\beggs?\b/, butter: /butter|margarine/, yogurt: /yogurt|sour cream|cottage cheese|hummus|crema\b|guacamole|\bdip\b/,
  cream: /cream|half and half/, milk: /milk/, honey: /honey/, cereal: /cereal|oat|granola/, avocado: /avocado/, olive: /olive|caper/, peas: /\bpeas?\b|edamame|green bean/, beans: /bean|lentil|chickpea|frijol|hominy/,
  berries: /cherry tomato|cranberr|cherr|blueberr|raspberr|blackberr|berr(y|ies)$/, strawberry: /strawberr/, tomato: /tomato/, scallion: /green onion|scallion|leek|chive/, onion: /onion|shallot/, garlic: /garlic/, ginger: /ginger/, yam: /sweet potato|\byams?\b/, potato: /potato|\bfries\b/, carrot: /carrot/,
  cauliflower: /cauliflower/, broccoli: /broccoli/, cabbage: /cabbage|sprout|bok choy/, lettuce: /lettuce|romaine/, leaf: /spinach|arugula|kale|greens|chard/, celery: /celery|asparagus/, cucumber: /cucumber|pickle/, zucchini: /zucchini|squash/, eggplant: /eggplant/, mushroom: /mushroom/, pepper: /\bpeppers?\b/,
  herb: /basil|parsley|thyme|dill|cilantro|rosemary|mint|sage|herb/, banana: /banana/, orange: /orange|clementine|mandarin|tangerine|peach|nectarine|apricot/, apple: /apple(?!.*pine)/, lemon: /lemon/, lime: /\blimes?\b/, mango: /mango|papaya|pineapple/, pear: /\bpears?\b/, grapes: /grape|raisin/, watermelon: /melon/,
  bagel: /bagel|donut/, baguette: /baguette|sub roll|french bread|hoagie/, croissant: /croissant|puff pastry|pie crust/, roll: /\brolls?\b|biscuit/, bread: /bread|toast/, cookie: /cookie|chips ahoy|oreo/, popcorn: /popcorn|\bchips\b|pretzel/, cupcake: /cake|muffin|cupcake/,
  paper: /paper|towel|tissue|napkin|foil|\bwrap\b/, spray: /soap|cleaner|detergent|spray|bleach|sponge|shampoo/, paw: /\b(dog|cat|pet|kitty)\b/
}).filter(([k]) => ALL[k]);
const EMO = Object.fromEntries(Object.entries({
  leaf: '🥬🍃', herb: '🌿☘🍀', sprout: '🌱🪴', broccoli: '🥦', cucumber: '🥒', peas: '🫛', pepper: '🫑', avocado: '🥑', olive: '🫒', salad: '🥗', onion: '🧅', garlic: '🧄', eggplant: '🍆', grapes: '🍇', egg: '🥚🍳', milk: '🥛🍼', butter: '🧈', rice: '🍚🍛🍙🍘', cereal: '🥣', shaker: '🧂', snow: '🧊❄', cup: '🥤🧃🧋', beer: '🍺🍻', wine: '🍷🍸🍹🥂🍾', coffee: '☕🍵🫖', water: '💧🚰', icecream: '🍦🍨🍧',
  paper: '🧻', spray: '🧴🧼🧽🧹', tomato: '🍅', berries: '🍒🫐', apple: '🍎🍏', orange: '🍊🍑', lemon: '🍋', banana: '🍌', mango: '🥭🍍', pear: '🍐', strawberry: '🍓', watermelon: '🍉🍈', carrot: '🥕', corn: '🌽', chili: '🌶', potato: '🥔🍟', yam: '🍠', ginger: '🫚', mushroom: '🍄', bread: '🍞', baguette: '🥖', burger: '🍔', bagel: '🥯🍩', tortilla: '🫓🥞🧇', sandwich: '🥪🌭', taco: '🌮🌯🫔🥙', drumstick: '🍗🍖🦃', chicken: '🐓🐔', steak: '🥩🐖🐄🐷🐮', bacon: '🥓',
  fish: '🐟🐠🍣🎣', crab: '🦀🦞', shrimp: '🦐🍤', cheese: '🧀', beans: '🫘', can: '🥫', jar: '🫙', bottle: '🍶🫗🥢', honey: '🍯', pasta: '🍝', noodles: '🍜', stew: '🍲🥘🫕', pizza: '🍕', dumpling: '🥟🥠', croissant: '🥐', wheat: '🌾', chocolate: '🍫', jello: '🍮', peanut: '🥜', nut: '🌰', popcorn: '🍿', cupcake: '🧁🎂🍰🥧', cookie: '🍪', paw: '🐶🐱🐾', box: '📦🍱'
}).flatMap(([k, v]) => [...v].map(e => [e, k])));
const byEmoji = g => EMO[[...(g?.emoji || '').trim()][0]];
const byName = g => { const n = (g?.name || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); return n && RULES.find(([, re]) => re.test(n))?.[0]; };
const chosen = g => ALL[g?.sym] && g.sym;
/** Symbol name for an ingredient or recipe: the one someone picked, else by name, else by what was imported. */
export const symOf = g => chosen(g) || byName(g) || byEmoji(g) || 'basket';
export const glyph = k => S(ALL[k] || ALL.basket, ' g');
export const icon = g => glyph(symOf(g));

// Buttons and signs.
const U = {
  search: 'M14 5a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM21 21l7 7', x: 'M7 7l18 18M25 7 7 25', plus: 'M16 5v22M5 16h22', minus: 'M5 16h22', check: 'M5 17l7.500 7.500L27 8', back: 'M20 5 9 16l11 11', next: 'M4 16h24M19 7l9 9-9 9', down: 'M6 12l10 9 10-9', up: 'M6 21l10-9 10 9',
  pencil: 'M5 27l1.500-6.500L21 6l5 5-14.500 14.500zM17.500 9.500l5 5', link: 'M13 19l6-6M14 9l3-3c3-3 6-2 7.500-.500S29 10 26 13l-3 3M18 23l-3 3c-3 3-6 2-7.500.500S3 22 6 19l3-3', more: 'M7 16h.1M16 16h.1M25 16h.1', grip: 'M6 10h20M6 16h20M6 22h20',
  sign: 'M16 3v26M6 6h17l4 4-4 4H6zM26 17H11l-4 3.500 4 3.500h15z', repeat: 'M5 14c0-4 3-6 6-6h15M21 3l5 5-5 5M27 18c0 4-3 6-6 6H6M11 29l-5-5 5-5', ban: 'M16 4a12 12 0 1 0 0 24 12 12 0 0 0 0-24zM8 8l16 16', undo: 'M6 6v8h8M7 14a10.500 10.500 0 1 1-1 7',
  camera: 'M4 10h6l2-4h8l2 4h6v16H4zM16 13a4.500 4.500 0 1 0 0 9 4.500 4.500 0 0 0 0-9z', wait: 'M8 4h16M8 28h16M10 4c0 7 12 9 12 24M22 4c0 7-12 9-12 24'
};
export const ui = k => k === 'heart' ? S(P('M16 28C6 21 2.500 16 3.500 10.500 4.500 5 12 3 16 9c4-6 11.500-4 12.500 1.500C29.500 16 26 21 16 28z'), ' ui') : k === 'cart' ? S(L('M2.500 5H7l4 15h14l4-11H8.500', 2.600) + C(12.500, 26, 2.600) + C(23.500, 26, 2.600), ' ui') : ALL[k] ? S(ALL[k], ' ui') : S(L(U[k], k === 'more' ? 4.500 : 2.800), ' ui');

/** A whisk going round a bowl. */
export const whisking = () => `<svg class="mixing" viewBox="0 0 96 96" role="img" aria-label="Loading"><g class="wh"><path class="s" d="M48 34c-15 9-14 30 0 30s15-21 0-30zM48 34c-6 10-6 30 0 30s6-20 0-30z"/><rect x="45" y="6" width="6" height="30" rx="3"/></g><path class="bo" d="M12 54h72c0 17-10 28-24 31v4H36v-4C22 82 12 71 12 54z"/><path class="li" d="M24 63c2 6 5 10 10 13"/></svg>`;

// Mid-century poster behind each dish. The same recipe always gets the same one.
const ray = (n, a, b) => [...Array(n * 2)].map((_, i) => { const r = i % 2 ? b : a, t = i * Math.PI / n; return `${(60 + r * Math.sin(t)).toFixed(1)},${(48 - r * Math.cos(t)).toFixed(1)}`; }).join(' ');
const star = (x, y, s) => `<path d="M${x} ${y - s}q${s * .18} ${s * .82} ${s} ${s}q${-s * .82} ${s * .18} ${-s} ${s}q${-s * .18} ${-s * .82} ${-s} ${-s}q${s * .82} ${-s * .18} ${s} ${-s}z"/>`;
const BACK = [
  '<circle cx="60" cy="48" r="37"/>', `<polygon points="${ray(14, 47, 34)}"/>`, '<path d="M26 96V44a34 34 0 0 1 68 0v52z"/>', '<path d="M60-4 112 48 60 100 8 48z"/>', '<path d="M22 40C26 12 58 4 82 14s28 40 12 58-44 18-60 6-14-24-12-38z"/>', '<path d="M12 96a48 48 0 0 1 96 0z"/><circle cx="60" cy="48" r="34"/>'
];
const EXTRA = [star(14, 16, 9) + star(107, 80, 7), star(13, 82, 7) + star(108, 14, 9), '<circle cx="12" cy="14" r="5"/><circle cx="108" cy="14" r="5"/>', '<path d="M0 0h20A20 20 0 0 1 0 20zM120 96h-20a20 20 0 0 1 20-20z"/>'];
const hash = s => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
export function art(r) { const h = hash(r.name || ''), k = symOf(r); return `<svg class="art a${h % 5}" viewBox="0 0 120 96" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g class="b1">${BACK[(h >>> 4) % BACK.length]}</g><g class="b2">${EXTRA[(h >>> 9) % EXTRA.length]}</g><svg x="37" y="25" width="46" height="46" viewBox="0 0 32 32">${ALL[k]}</svg></svg>`; }
