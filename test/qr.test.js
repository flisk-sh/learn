// web/qr.js draws the same squares as the package it was made from. The package is not installed here: these two results came from
// qrcode-generator 2.0.4 with qrcode(0, 'M'), addData(address) and make().
import { expect, test } from 'bun:test';
import { createHash } from 'node:crypto';
import { qrModules } from '../web/qr.js';

const drawn = (url) => qrModules(url).map((row) => row.map((on) => (on ? '#' : '.')).join('')).join('\n');
const ADDRESS = 'https://badges.flisk.si/learn/K7QF3M9XH2TD/';
const PACKAGE = `
#######.###.####......##..#######
#.....#..#..###...###.....#.....#
#.###.#..####.#..#####.##.#.###.#
#.###.#.#..#....##.#.###..#.###.#
#.###.#.##.#....#..#..#...#.###.#
#.....#.##.##..#.##.##.##.#.....#
#######.#.#.#.#.#.#.#.#.#.#######
........##..#.#..#####..#........
#...#.######.#.#.#..##.#######..#
##..##..##..#.#####.##.#.#...####
.#...###.....####.#.#..##.#..#.#.
#.####...#...#..#..#..#.#......#.
####..#.######..#.....#.###..#.##
#..#.#.##.#.#.#..#####..#..#.##..
#.#..####...#.##.#..#..#########.
.#.#.#..#..##..####..##.####.#...
#..#.#######.##.#########.#.##.#.
#..###.##...#.###.#....#.#...##.#
.....##..###...#.#..####...#.#.#.
#......###...#.#####.#.##.##...##
.##.#.#.#.#.#.....###...#.##.#..#
#.###....###....##.#..###.##..##.
..#.###..#.#.#..#.##...#....#.##.
........##.......########.##...##
###.#.###..#####.#...##.#####.##.
........###...#####..#..#...#.#..
#######.#..#..##..#.#...#.#.##...
#.....#....#####......#.#...#..##
#.###.#.#.#.#...#.....#.######.#.
#.###.#...###.#..#####.##.####.#.
#.###.#.....#.##.##.##.#..###....
#.....#.....#.####...###.#...#...
#######.#.##.....#.########..#..#`.trim();

test('the QR code of a certificate is the one the package draws', () => {
  expect(drawn(ADDRESS)).toBe(PACKAGE);
});
test('so is every address of 1 to 106 bytes, which are versions 1 to 6', () => {
  const long = `https://badges.flisk.si/learn/${'K7QF3M9XH2TD/'.repeat(6)}`;
  const all = Array.from({ length: 106 }, (_, i) => `${drawn(long.slice(0, i + 1))}\n`).join('');
  expect(createHash('sha256').update(all).digest('hex')).toBe('9780b34d30eadc987dc7b2407b44204dab6b893143c521051cb46366d7abf45b');
});
test('an address that does not fit is an error, not a broken code', () => {
  expect(() => qrModules('x'.repeat(107))).toThrow(/too long/);
});
