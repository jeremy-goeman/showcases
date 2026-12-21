export function rollingAverage(values: number[], windowSize = 5): number[] {
  return values.map((_, index) => {
    const start = Math.max(0, index - windowSize + 1);
    const window = values.slice(start, index + 1);
    return window.reduce((sum, v) => sum + v, 0) / window.length;
  });
}
