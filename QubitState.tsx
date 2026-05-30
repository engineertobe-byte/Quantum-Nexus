import {
  blochCoords,
  formatState,
  probQubitZero,
  singleQubitAmplitudes,
  type Complex,
} from "./quantumMath";

interface QubitStateProps {
  state: Complex[];
  numQubits?: number;
}

function getVisualState(prob0: number): "zero" | "one" | "super" {
  if (prob0 > 0.99) return "zero";
  if (prob0 < 0.01) return "one";
  return "super";
}

export function QubitState({ state, numQubits = 1 }: QubitStateProps) {
  const prob0 = probQubitZero(state, 0, numQubits);
  const prob1 = 1 - prob0;
  const visual = getVisualState(prob0);

  const displayState =
    numQubits === 1
      ? singleQubitAmplitudes(state)
      : state;
  const formatted =
    numQubits === 1
      ? formatState(displayState as Complex[])
      : formatState(state);

  const bloch = numQubits === 1 ? blochCoords(singleQubitAmplitudes(state)) : null;

  return (
    <div className={`qubit-state state-${visual}`}>
      <div className="state-formula">|ψ⟩ = {formatted}</div>

      <div className="prob-bar-row">
        <span className="prob-label">|0⟩</span>
        <div className="prob-track">
          <div
            className="prob-fill zero"
            style={{ width: `${prob0 * 100}%` }}
          />
        </div>
        <span className="prob-value">{(prob0 * 100).toFixed(0)}%</span>
      </div>

      <div className="prob-bar-row">
        <span className="prob-label">|1⟩</span>
        <div className="prob-track">
          <div
            className="prob-fill one"
            style={{ width: `${prob1 * 100}%` }}
          />
        </div>
        <span className="prob-value">{(prob1 * 100).toFixed(0)}%</span>
      </div>

      {bloch && (
        <div className="bloch-coords">
          Bloch: x={bloch.x.toFixed(2)} y={bloch.y.toFixed(2)} z=
          {bloch.z.toFixed(2)}
        </div>
      )}
    </div>
  );
}
