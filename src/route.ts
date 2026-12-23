export type Roof = { left: number; right: number; y: number; count: number }

function ledge(left: number, right: number, y: number, count = 1): Roof {
  return { left, right, y, count }
}

function stretch(name: string, ground: number, ...paths: Roof[]) {
  const roofs = [ledge(-12, 12, 0, ground), ...paths]
  return { name, roofs }
}

// Each stretch joins the next along the snowbank. The last argument on a
// ledge splits it into several patrol lanes without putting puffs on a gap.
export const route = [
  stretch('Lantern Lane', 3,
    ledge(-9.65, -4.05, 2.98), ledge(-2.3, 3.15, 3.16), ledge(5.2, 10.1, 2.93),
    ledge(-7.9, -1.05, 5.98), ledge(1.3, 7.55, 6.12)),
  stretch('Candy Cane Row', 3,
    ledge(-10, -2, 2.9, 2), ledge(0, 8, 3.08),
    ledge(-7, -3, 5.9), ledge(-1, 3, 6.12), ledge(5, 10, 6.16)),
  stretch('Pine Hollow', 3,
    ledge(-9, -5, 3.12), ledge(-3.5, 4, 2.96, 2), ledge(6, 10, 3.18),
    ledge(-10, -1, 6, 2), ledge(3, 8, 6.18)),
  stretch('Gingerbread Square', 4,
    ledge(-8, -1, 3.18), ledge(1, 9, 3.1, 2),
    ledge(-10, -6, 6.35), ledge(-4, 3, 6.24, 2), ledge(5, 10, 6.1)),
  stretch('Frost Market', 4,
    ledge(-10, -6, 2.96), ledge(-4, -1, 3.23), ledge(1, 4, 3.11), ledge(6, 10, 3.16),
    ledge(-8, 0, 6.11, 2), ledge(2, 9, 6.29, 2)),
  stretch('Bell Tower Walk', 4,
    ledge(-10, -3, 3.19, 2), ledge(-1, 2, 3.3), ledge(4, 10, 3.08, 2),
    ledge(-9, -5, 6.34), ledge(-3, 5, 6.28, 2), ledge(7, 10, 6.24)),
  stretch('Northwind Alley', 4,
    ledge(-9, -6, 3.17), ledge(-4, 4, 3.28, 3), ledge(7, 10, 3.2),
    ledge(-10, -3, 6.32, 2), ledge(-1, 2, 6.44), ledge(5, 9, 6.49)),
  stretch('Silver Switchbacks', 5,
    ledge(-10, -4, 3.22, 2), ledge(-1, 6, 3.28, 2), ledge(8, 10.5, 3.06),
    ledge(-8, -5, 6.43), ledge(-3, 0, 6.51), ledge(2, 9, 6.32, 2)),
  stretch('Icicle Heights', 5,
    ledge(-9, -3, 3.29, 2), ledge(0, 3, 3.16), ledge(5, 10, 3.26, 2),
    ledge(-10, -7, 6.58), ledge(-5, 1, 6.4, 2), ledge(4, 10, 6.5, 2)),
  stretch('Blizzard Bend', 5,
    ledge(-10, -7, 3.27), ledge(-5, 1, 3.32, 2), ledge(3, 10, 3.21, 2),
    ledge(-9, -3, 6.51, 2), ledge(-1, 5, 6.54, 2), ledge(7, 10, 6.52)),
  stretch('Midnight Pass', 5,
    ledge(-10, -5, 3.29, 2), ledge(-3, 2, 3.34, 2), ledge(5, 10, 3.29, 2),
    ledge(-8, -2, 6.57, 2), ledge(0, 3, 6.58), ledge(5, 10, 6.54, 2)),
  stretch('Polar Summit', 6,
    ledge(-10, -5, 3.33, 2), ledge(-2.5, 2.5, 3.34, 2), ledge(5, 10, 3.35, 2),
    ledge(-9, -4, 6.65, 2), ledge(-2, 3, 6.66, 2), ledge(5, 10, 6.68, 2)),
]

export const largestPatrol = Math.max(...route.map(s => s.roofs.reduce((n, r) => n + r.count, 0)))
