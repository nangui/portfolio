/**
 * Geometry of the OutbreakFlow C4 container diagram, drawn by hand on an 8-unit grid.
 * Two compositions share the same nodes, relations and flow numbers:
 * - landscape (viewBox 1120 wide, text 17 units): still 12px when drawn 800px wide;
 * - portrait (viewBox 336 wide, text 14 units): still 12px when drawn 288px wide; the plate
 *   gives it 290px at a 360px viewport and 294px at 320px (see .of-plate under 360px).
 * Connectors are orthogonal polylines; none crosses another or passes through a container.
 * Labels come from homeCopy[locale].build.diagram, looked up by id.
 */
import type { DiagramBoundaryId, DiagramLegendId, DiagramNodeId, DiagramRelId } from '@i18n/home';

export type LineStyle = 'sync' | 'deferred' | 'auth';
export type Point = readonly [number, number];
export type Anchor = 'start' | 'middle' | 'end';

export interface NodeBox {
  id: DiagramNodeId;
  x: number;
  y: number;
  w: number;
  h: number;
  shape: 'box' | 'db' | 'external';
}

export interface BoundaryBox {
  id: DiagramBoundaryId;
  x: number;
  y: number;
  w: number;
  h: number;
  /** Corner holding the name tag */
  corner: 'top-left' | 'top-right' | 'bottom-left';
  /** Ochre for the offline field, ink for the others */
  tone: 'ochre' | 'ink';
  /** Characters per line of the tag */
  max: number;
}

/** One relation label: each part is one relation id, wrapped, optionally led by a flow number */
export interface EdgeLabel {
  x: number;
  y: number;
  anchor: Anchor;
  max: number;
  parts: ReadonlyArray<{ rel: DiagramRelId; flow?: 1 | 2 | 3 | 4 }>;
}

export interface Edge {
  points: ReadonlyArray<Point>;
  style: LineStyle;
  label?: EdgeLabel;
}

/** A key placed next to a bundle of parallel lines (portrait only): one swatch per line */
export interface BundleKey {
  x: number;
  y: number;
  max: number;
  rows: ReadonlyArray<{ style: LineStyle; parts: EdgeLabel['parts'] }>;
}

export interface Composition {
  width: number;
  height: number;
  /** Text size in user units; names are drawn a little larger */
  text: number;
  name: number;
  lineHeight: number;
  /** Padding inside containers */
  pad: number;
  /** Radius of the flow number discs */
  disc: number;
  boundaries: ReadonlyArray<BoundaryBox>;
  nodes: ReadonlyArray<NodeBox>;
  edges: ReadonlyArray<Edge>;
  bundleKeys: ReadonlyArray<BundleKey>;
  /** Flow numbers drawn next to a connector (the others sit inside labels) */
  flows: ReadonlyArray<{ n: 1 | 2 | 3 | 4; x: number; y: number }>;
  legend: { x: number; y: number; w: number; columns: 1 | 2; rowHeight: number };
  cartouche: { x: number; y: number; w: number; split: number };
}

export const legendOrder: ReadonlyArray<DiagramLegendId> = [
  'sync',
  'deferred',
  'auth',
  'container',
  'database',
  'external',
  'boundary',
  'flow',
];

const landscapeBase: Composition = {
  width: 1120,
  height: 1288,
  text: 17,
  name: 20,
  lineHeight: 21,
  pad: 12,
  disc: 13,
  boundaries: [
    { id: 'field', x: 16, y: 16, w: 592, h: 272, corner: 'top-left', tone: 'ochre', max: 40 },
    { id: 'browser', x: 656, y: 16, w: 448, h: 144, corner: 'top-left', tone: 'ink', max: 24 },
    { id: 'vm', x: 16, y: 432, w: 1088, h: 640, corner: 'top-right', tone: 'ink', max: 22 },
    { id: 'internal', x: 248, y: 840, w: 840, h: 208, corner: 'bottom-left', tone: 'ink', max: 40 },
  ],
  nodes: [
    { id: 'app', x: 32, y: 64, w: 208, h: 208, shape: 'box' },
    { id: 'miniApps', x: 344, y: 64, w: 248, h: 96, shape: 'box' },
    { id: 'store', x: 344, y: 176, w: 248, h: 96, shape: 'db' },
    { id: 'admin', x: 672, y: 64, w: 416, h: 80, shape: 'box' },
    { id: 'caddy', x: 32, y: 464, w: 816, h: 64, shape: 'box' },
    { id: 'nginx', x: 32, y: 600, w: 176, h: 152, shape: 'box' },
    { id: 'keycloak', x: 240, y: 600, w: 208, h: 152, shape: 'box' },
    { id: 'wso2', x: 568, y: 600, w: 208, h: 152, shape: 'box' },
    { id: 'coreApi', x: 888, y: 600, w: 200, h: 152, shape: 'box' },
    { id: 'pgKeycloak', x: 264, y: 872, w: 160, h: 128, shape: 'db' },
    { id: 'pgCore', x: 456, y: 872, w: 160, h: 128, shape: 'db' },
    { id: 'pgFhir', x: 648, y: 872, w: 160, h: 128, shape: 'db' },
    { id: 'hapi', x: 888, y: 872, w: 200, h: 128, shape: 'box' },
    { id: 'resend', x: 128, y: 1104, w: 192, h: 104, shape: 'external' },
  ],
  edges: [
    // Inside the phone
    { points: [[240, 112], [344, 112]], style: 'sync', label: { x: 292, y: 112, anchor: 'middle', max: 12, parts: [{ rel: 'loads' }] } },
    { points: [[240, 224], [344, 224]], style: 'sync', label: { x: 292, y: 224, anchor: 'middle', max: 14, parts: [{ rel: 'readsWrites' }] } },
    // Clients to Caddy: one lane per relation, spread so that each label has its own column
    { points: [[80, 272], [80, 464]], style: 'sync', label: { x: 88, y: 368, anchor: 'start', max: 16, parts: [{ rel: 'bundles' }] } },
    { points: [[136, 272], [136, 336], [296, 336], [296, 464]], style: 'auth', label: { x: 304, y: 368, anchor: 'start', max: 13, parts: [{ rel: 'pkce' }] } },
    {
      points: [[192, 272], [192, 304], [488, 304], [488, 464]],
      style: 'deferred',
      label: { x: 496, y: 344, anchor: 'start', max: 16, parts: [{ rel: 'syncPush', flow: 2 }, { rel: 'syncPull', flow: 4 }] },
    },
    { points: [[704, 144], [704, 464]], style: 'auth', label: { x: 712, y: 368, anchor: 'start', max: 13, parts: [{ rel: 'pkce' }] } },
    { points: [[832, 144], [832, 464]], style: 'sync', label: { x: 840, y: 368, anchor: 'start', max: 20, parts: [{ rel: 'api' }] } },
    // Caddy routes
    { points: [[120, 528], [120, 600]], style: 'sync', label: { x: 128, y: 564, anchor: 'start', max: 16, parts: [{ rel: 'routeMini' }] } },
    { points: [[344, 528], [344, 600]], style: 'auth', label: { x: 352, y: 564, anchor: 'start', max: 16, parts: [{ rel: 'routeAuth' }] } },
    { points: [[672, 528], [672, 600]], style: 'sync', label: { x: 680, y: 564, anchor: 'start', max: 16, parts: [{ rel: 'routeGw' }] } },
    // Behind the gateway
    { points: [[568, 664], [448, 664]], style: 'auth', label: { x: 512, y: 664, anchor: 'middle', max: 12, parts: [{ rel: 'keyManager' }] } },
    { points: [[776, 664], [888, 664]], style: 'sync', label: { x: 832, y: 664, anchor: 'middle', max: 12, parts: [{ rel: 'apiCalls' }] } },
    { points: [[904, 752], [904, 784], [416, 784], [416, 752]], style: 'auth', label: { x: 672, y: 784, anchor: 'middle', max: 30, parts: [{ rel: 'jwt' }] } },
    { points: [[936, 752], [936, 816], [536, 816], [536, 872]], style: 'sync', label: { x: 744, y: 816, anchor: 'middle', max: 8, parts: [{ rel: 'sql' }] } },
    { points: [[1040, 752], [1040, 872]], style: 'sync', label: { x: 1040, y: 802, anchor: 'middle', max: 10, parts: [{ rel: 'fhirRest' }] } },
    { points: [[888, 936], [808, 936]], style: 'sync', label: { x: 848, y: 936, anchor: 'middle', max: 8, parts: [{ rel: 'sql' }] } },
    { points: [[320, 752], [320, 872]], style: 'sync', label: { x: 320, y: 812, anchor: 'middle', max: 8, parts: [{ rel: 'sql' }] } },
    { points: [[256, 752], [256, 800], [224, 800], [224, 1104]], style: 'sync', label: { x: 212, y: 940, anchor: 'end', max: 13, parts: [{ rel: 'smtp' }] } },
  ],
  bundleKeys: [],
  flows: [
    { n: 1, x: 292, y: 190 },
    { n: 3, x: 1012, y: 856 },
  ],
  legend: { x: 336, y: 1104, w: 464, columns: 2, rowHeight: 32 },
  cartouche: { x: 816, y: 1104, w: 288, split: 0 },
};

const portraitBase: Composition = {
  width: 336,
  height: 2448,
  text: 14,
  name: 16,
  lineHeight: 18,
  pad: 10,
  disc: 11,
  boundaries: [
    { id: 'field', x: 8, y: 8, w: 320, h: 352, corner: 'top-left', tone: 'ochre', max: 34 },
    { id: 'browser', x: 80, y: 520, w: 248, h: 160, corner: 'top-left', tone: 'ink', max: 24 },
    { id: 'vm', x: 8, y: 776, w: 320, h: 1136, corner: 'top-right', tone: 'ink', max: 22 },
    { id: 'internal', x: 20, y: 1568, w: 276, h: 328, corner: 'bottom-left', tone: 'ink', max: 30 },
  ],
  nodes: [
    { id: 'miniApps', x: 24, y: 48, w: 136, h: 128, shape: 'box' },
    { id: 'store', x: 176, y: 48, w: 136, h: 128, shape: 'db' },
    { id: 'app', x: 24, y: 232, w: 288, h: 112, shape: 'box' },
    { id: 'admin', x: 96, y: 552, w: 216, h: 112, shape: 'box' },
    { id: 'caddy', x: 32, y: 840, w: 256, h: 80, shape: 'box' },
    { id: 'nginx', x: 32, y: 992, w: 120, h: 160, shape: 'box' },
    { id: 'keycloak', x: 168, y: 992, w: 120, h: 112, shape: 'box' },
    { id: 'wso2', x: 32, y: 1192, w: 120, h: 136, shape: 'box' },
    { id: 'coreApi', x: 32, y: 1376, w: 120, h: 152, shape: 'box' },
    { id: 'hapi', x: 32, y: 1584, w: 120, h: 112, shape: 'box' },
    { id: 'pgCore', x: 168, y: 1584, w: 120, h: 128, shape: 'db' },
    { id: 'pgFhir', x: 32, y: 1736, w: 120, h: 112, shape: 'db' },
    { id: 'pgKeycloak', x: 168, y: 1752, w: 120, h: 96, shape: 'db' },
    { id: 'resend', x: 168, y: 1984, w: 160, h: 104, shape: 'external' },
  ],
  edges: [
    // Inside the phone: the shell sits below the mini-apps and the store
    { points: [[92, 232], [92, 176]], style: 'sync', label: { x: 92, y: 204, anchor: 'middle', max: 12, parts: [{ rel: 'loads' }] } },
    { points: [[236, 232], [236, 176]], style: 'sync', label: { x: 236, y: 204, anchor: 'middle', max: 14, parts: [{ rel: 'readsWrites' }] } },
    // Mobile to Caddy: a bundle of three lines, explained by the key on its right
    { points: [[40, 344], [40, 840]], style: 'sync' },
    { points: [[50, 344], [50, 840]], style: 'auth' },
    { points: [[60, 344], [60, 840]], style: 'deferred' },
    // Admin to Caddy: a bundle of two lines
    { points: [[112, 664], [112, 840]], style: 'auth' },
    { points: [[122, 664], [122, 840]], style: 'sync' },
    // Caddy routes
    { points: [[64, 920], [64, 992]], style: 'sync', label: { x: 72, y: 956, anchor: 'start', max: 16, parts: [{ rel: 'routeMini' }] } },
    { points: [[184, 920], [184, 992]], style: 'auth', label: { x: 192, y: 956, anchor: 'start', max: 16, parts: [{ rel: 'routeAuth' }] } },
    { points: [[32, 904], [20, 904], [20, 1216], [32, 1216]], style: 'sync', label: { x: 28, y: 1172, anchor: 'start', max: 16, parts: [{ rel: 'routeGw' }] } },
    // Behind the gateway
    { points: [[152, 1216], [216, 1216], [216, 1104]], style: 'auth', label: { x: 216, y: 1148, anchor: 'middle', max: 8, parts: [{ rel: 'keyManager' }] } },
    { points: [[92, 1328], [92, 1376]], style: 'sync', label: { x: 100, y: 1352, anchor: 'start', max: 12, parts: [{ rel: 'apiCalls' }] } },
    { points: [[152, 1400], [272, 1400], [272, 1104]], style: 'auth', label: { x: 264, y: 1272, anchor: 'end', max: 12, parts: [{ rel: 'jwt' }] } },
    { points: [[152, 1488], [228, 1488], [228, 1584]], style: 'sync', label: { x: 228, y: 1528, anchor: 'middle', max: 8, parts: [{ rel: 'sql' }] } },
    { points: [[92, 1528], [92, 1584]], style: 'sync', label: { x: 100, y: 1548, anchor: 'start', max: 10, parts: [{ rel: 'fhirRest', flow: 3 }] } },
    { points: [[92, 1696], [92, 1736]], style: 'sync', label: { x: 100, y: 1716, anchor: 'start', max: 8, parts: [{ rel: 'sql' }] } },
    { points: [[288, 1072], [304, 1072], [304, 1800], [288, 1800]], style: 'sync', label: { x: 284, y: 1732, anchor: 'end', max: 8, parts: [{ rel: 'sql' }] } },
    { points: [[288, 1024], [316, 1024], [316, 1984]], style: 'sync', label: { x: 304, y: 1940, anchor: 'end', max: 18, parts: [{ rel: 'smtp' }] } },
  ],
  bundleKeys: [
    {
      x: 76,
      y: 384,
      max: 26,
      rows: [
        { style: 'sync', parts: [{ rel: 'bundles' }] },
        { style: 'auth', parts: [{ rel: 'pkce' }] },
        { style: 'deferred', parts: [{ rel: 'syncPush', flow: 2 }, { rel: 'syncPull', flow: 4 }] },
      ],
    },
    {
      x: 138,
      y: 704,
      max: 18,
      rows: [
        { style: 'auth', parts: [{ rel: 'pkce' }] },
        { style: 'sync', parts: [{ rel: 'api' }] },
      ],
    },
  ],
  flows: [
    { n: 1, x: 296, y: 204 },
  ],
  legend: { x: 8, y: 2112, w: 320, columns: 2, rowHeight: 36 },
  cartouche: { x: 8, y: 2296, w: 320, split: 0 },
};

/** Opens a horizontal gap of dy units at y0: everything below moves down, whatever spans y0 grows */
function shiftBelow(c: Composition, y0: number, dy: number): Composition {
  const y = (v: number) => (v >= y0 ? v + dy : v);
  const box = <T extends { y: number; h: number }>(b: T): T =>
    b.y >= y0 ? { ...b, y: b.y + dy } : b.y + b.h > y0 ? { ...b, h: b.h + dy } : b;
  return {
    ...c,
    height: c.height + dy,
    boundaries: c.boundaries.map(box),
    nodes: c.nodes.map(box),
    edges: c.edges.map((e) => ({
      ...e,
      points: e.points.map(([px, py]) => [px, y(py)] as const),
      label: e.label && { ...e.label, y: y(e.label.y) },
    })),
    bundleKeys: c.bundleKeys.map((k) => ({ ...k, y: y(k.y) })),
    flows: c.flows.map((f) => ({ ...f, y: y(f.y) })),
    legend: { ...c.legend, y: y(c.legend.y) },
    cartouche: { ...c.cartouche, y: y(c.cartouche.y) },
  };
}

export const landscape: Composition = shiftBelow(landscapeBase, 990, 16);

export const portrait: Composition = [
  [170, 16],
  [500, 40],
  [1520, 24],
  [1690, 32],
  [1840, 16],
].reduceRight((c, [y0, dy]) => shiftBelow(c, y0, dy), portraitBase);
