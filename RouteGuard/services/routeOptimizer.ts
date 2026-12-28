import { getDistanceMatrix } from "../services/orsMatrix";

export interface Stop {
  id: string;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
}

export async function optimizeRoute(
  currentLocation: Stop,
  stops: Stop[],
  vehicle: "bike" | "mini-truck" | "truck"
): Promise<Stop[]> {

  if (!stops.length) return [];

  const matrix = await getDistanceMatrix(
    currentLocation,
    stops,
    vehicle
  );

  const remaining = [...stops];
  const optimized: Stop[] = [];

  // Matrix index
  // 0 = Driver
  // 1...n = Stops

  let currentMatrixIndex = 0;

  while (remaining.length) {

    let nearestIndex = 0;
    let nearestDistance = Infinity;

    for (let i = 0; i < remaining.length; i++) {

      const originalIndex =
        stops.findIndex(
          s => s.id === remaining[i].id
        ) + 1;

      const distance =
        matrix[currentMatrixIndex][originalIndex];

      if (distance < nearestDistance) {
        nearestDistance = distance;
        nearestIndex = i;
      }
    }

    const nextStop =
      remaining.splice(nearestIndex,1)[0];

    optimized.push(nextStop);

    currentMatrixIndex =
      stops.findIndex(
        s => s.id === nextStop.id
      ) + 1;
  }

  return optimized;
}