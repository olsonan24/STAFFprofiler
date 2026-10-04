// Name composition only. Influence and matching calculations belong elsewhere.
export const PMEI_PLANES = ['physical', 'mental', 'emotional', 'intuitive'];
const planeForValue = [null, 'mental', 'emotional', 'emotional', 'physical',
  'physical', 'emotional', 'intuitive', 'mental', 'intuitive'];

export function calculatePMEI(fullBirthName = '') {
  // Filter before uppercasing so non A-Z characters cannot expand into letters.
  const letters = fullBirthName.match(/[a-z]/gi) || [];
  const counts = {physical: 0, mental: 0, emotional: 0, intuitive: 0};
  for (const letter of letters) {
    const value = (letter.toUpperCase().charCodeAt(0) - 65) % 9 + 1;
    counts[planeForValue[value]]++;
  }
  const totalLetters = letters.length;
  if (PMEI_PLANES.reduce((sum, plane) => sum + counts[plane], 0) !== totalLetters) {
    throw new Error('Each name letter must belong to exactly one PMEI plane.');
  }
  return Object.fromEntries([
    ...PMEI_PLANES.map(plane => [plane, {
      count: counts[plane],
      percentage: totalLetters ? counts[plane] / totalLetters * 100 : 0
    }]),
    ['totalLetters', totalLetters]
  ]);
}
