// Dawn valley wind: a steady crosswind plus slow gusts. Pure
// function of elapsed sim-time, so replays and tests are exact.
export function windAt(t, mission) {
  const base = mission.wind; // m/s, + blows toward +x (east)
  const gust = Math.sin(t * 0.35) * 1.6 + Math.sin(t * 0.11 + 2.0) * 2.2;
  const thermal = Math.max(0, Math.sin(t * 0.07)) * mission.thermal;
  return { cross: base + gust, lift: thermal };
}
export function windLabel(w) {
  const dir = w.cross >= 0 ? 'E' : 'W';
  return `${Math.abs(w.cross).toFixed(0)} m/s ${dir}`;
}
