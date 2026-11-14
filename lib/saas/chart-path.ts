/** Horizontal Bézier handles make a smooth line without overshooting recorded values. */
export function getLinePath(points: { x: number; y: number }[]): string {
  if (points.length === 0) return "";
  return points.slice(1).reduce((path, point, index) => {
    const previous = points[index];
    const third = (point.x - previous.x) / 3;
    return `${path} C ${(previous.x + third).toFixed(1)} ${previous.y.toFixed(1)} ${(point.x - third).toFixed(1)} ${point.y.toFixed(1)} ${point.x.toFixed(1)} ${point.y.toFixed(1)}`;
  }, `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`);
}
