import { useCallback, useState } from "react";
import {
  applyCNOT,
  applyGate,
  blochCoords,
  GATES,
  initialState,
  measure,
  type Complex,
  type GateMatrix,
} from "./quantumMath";

export type GateName = "I" | "X" | "Y" | "Z" | "H" | "S" | "T" | "CNOT" | "Measure" | "Reset";

export interface GateOp {
  gate: GateName;
  qubit?: number;
  control?: number;
  target?: number;
  outcome?: 0 | 1;
}

export function useQuantumSim(numQubits = 1) {
  const [state, setState] = useState<Complex[]>(() => initialState(numQubits));
  const [history, setHistory] = useState<GateOp[]>([]);
  const [numQ, setNumQ] = useState(numQubits);

  const apply = useCallback(
    (gate: GateName, qubitIndex = 0, cnotTarget?: number) => {
      if (gate === "CNOT") {
        const target = cnotTarget ?? 1;
        setState((prev) => applyCNOT(prev, qubitIndex, target, numQ));
        setHistory((h) => [...h, { gate, control: qubitIndex, target }]);
        return;
      }

      if (gate === "Measure") {
        setState((prev) => {
          const result = measure(prev, qubitIndex, numQ);
          setHistory((h) => [
            ...h,
            { gate: "Measure", qubit: qubitIndex, outcome: result.outcome },
          ]);
          return result.newState;
        });
        return;
      }

      const matrix: GateMatrix | undefined = GATES[gate];
      if (!matrix) return;

      setState((prev) => applyGate(prev, matrix, qubitIndex, numQ));
      setHistory((h) => [...h, { gate, qubit: qubitIndex }]);
    },
    [numQ]
  );

  const measureQubit = useCallback(
    (qubitIndex: number) => {
      apply("Measure", qubitIndex);
    },
    [apply]
  );

  const reset = useCallback(
    (qubits?: number) => {
      const n = qubits ?? numQ;
      setNumQ(n);
      setState(initialState(n));
      setHistory([]);
    },
    [numQ]
  );

  const getBloch = useCallback(() => blochCoords(state), [state]);

  const setQubitCount = useCallback((n: number) => {
    setNumQ(n);
    setState(initialState(n));
    setHistory([]);
  }, []);

  return {
    state,
    history,
    numQubits: numQ,
    apply,
    measureQubit,
    reset,
    getBloch,
    setQubitCount,
  };
}
