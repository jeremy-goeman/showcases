export interface ConfidenceResult {
  index: number; // 0..1, 1 = confiant/prévisible
  label: string;
}

export function computeConfidence(
  homeWinProb: number,
  drawProb: number,
  awayWinProb: number,
): ConfidenceResult {
  const p = [homeWinProb, drawProb, awayWinProb];
  const sum = p.reduce((a, b) => a + b, 0);
  const norm = sum > 0 ? p.map((v) => v / sum) : p;

  const [top = 0, second = 0] = [...norm].sort((a, b) => b - a);
  const index = top - second;

  const label =
    index >= 0.66
      ? 'Match prévisible'
      : index >= 0.33
        ? 'Incertitude modérée'
        : 'Match imprévisible';

  return { index, label };
}
