// The browser preview and the command-line renderer both use this function.
// A period is the number of frames one complete back-and-forth takes.
export function frameAt(index, { period, lag }) {
  const wave = (step, length) => {
    const cycle = ((step % length) + length) % length;
    return 0.5 + 0.5 * Math.sin((2 * Math.PI * cycle) / length);
  };
  // AnimSpec maps these three values (0 to 1) to the angles in wave.json.
  const values = Float64Array.of(
    wave(index, period), // band:0 — forearm or leading bone
    wave(index - lag, period), // band:1 — wrist or following bone
    wave(index, 120), // band:2 — slow head tilt
  );
  return {
    index,
    t: index / 30,
    values,
    spectrum: values,
    amplitude: 0.5,
    energy: 0.5,
  };
}
