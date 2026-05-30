export interface Lesson {
  id: string;
  title: string;
  description: string;
  gatesUnlocked: string[];
  concept: string;
  objectives: string[];
  numQubits: number;
}

export const lessons: Lesson[] = [
  {
    id: "lesson-1",
    title: "The Qubit",
    description: "Discover the fundamental unit of quantum information.",
    gatesUnlocked: ["H", "Measure", "Reset"],
    concept: "A qubit can exist in |0⟩, |1⟩, or a superposition of both.",
    objectives: [
      "Apply Hadamard gate",
      "Measure the qubit",
      "Observe superposition collapse",
    ],
    numQubits: 1,
  },
  {
    id: "lesson-2",
    title: "Superposition",
    description: "Explore equal superposition and bit-flip operations.",
    gatesUnlocked: ["H", "X", "Measure", "Reset"],
    concept: "Superposition means the qubit holds both outcomes until measured.",
    objectives: [
      "Create superposition with H",
      "Flip state with X gate",
      "Measure and observe outcome",
    ],
    numQubits: 1,
  },
  {
    id: "lesson-3",
    title: "Phase",
    description: "Learn about global and relative phase with S and T gates.",
    gatesUnlocked: ["H", "S", "T", "X", "Measure", "Reset"],
    concept: "Phase gates rotate the state on the Bloch sphere around the Z axis.",
    objectives: [
      "Apply S gate after H",
      "Apply T gate for finer rotation",
      "Compare Bloch coordinates",
    ],
    numQubits: 1,
  },
  {
    id: "lesson-4",
    title: "Entanglement",
    description: "Create entangled qubit pairs with CNOT.",
    gatesUnlocked: ["H", "X", "CNOT", "Measure", "Reset"],
    concept: "Entangled qubits share a quantum state — measuring one affects the other.",
    objectives: [
      "Prepare |00⟩ state",
      "Apply H then CNOT",
      "Measure both qubits",
    ],
    numQubits: 2,
  },
];
