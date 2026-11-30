import type { Entry } from '../types.ts';

const seedEntries: Entry[] = [
  {
    id: 1,
    title: "Configuración inicial del proyecto",
    summary: "Preparé el entorno de trabajo y organicé la estructura inicial de carpetas.",
    mood: "happy",
    tags: ["setup", "estructura"],
    createdAt: "2026-11-25T09:00:00.000Z",
  },
  {
    id: 2,
    title: "Tipado con TypeScript",
    summary: "Aprendí a definir interfaces claras para asegurar que los datos mantengan la forma esperada.",
    mood: "curious",
    tags: ["typescript", "interfaces"],
    createdAt: "2026-11-26T10:30:00.000Z",
  },
  {
    id: 3,
    title: "Datos de ejemplo y exportaciones",
    summary: "Creé un conjunto de registros de prueba y practiqué las exportaciones con nombre y por defecto.",
    mood: "frustrated",
    tags: ["datos", "exports"],
    createdAt: "2026-11-27T15:15:00.000Z",
  },
  {
    id: 4,
    title: "Próximos pasos de la interfaz",
    summary: "Dejé listos los datos base para conectarlos más adelante con los componentes visuales.",
    mood: "neutral",
    tags: ["ui", "componentes"],
    createdAt: "2026-11-28T18:00:00.000Z",
  },
];

export default seedEntries;