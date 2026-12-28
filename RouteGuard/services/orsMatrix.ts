export interface Stop {
  latitude: number;
  longitude: number;
}

const ORS_API_KEY = "eyJvcmciOiI1YjNjZTM1OTc4NTExMTAwMDFjZjYyNDgiLCJpZCI6ImU4OTkxNTlkNjYxNjRjOGQ5ZGU3YzhhYjY5MGY3NzMxIiwiaCI6Im11cm11cjY0In0=";

export async function getDistanceMatrix(
  currentLocation: Stop,
  stops: Stop[],
  vehicle: "bike" | "mini-truck" | "truck"
): Promise<number[][]> {

  const locations = [
    currentLocation,
    ...stops,
  ].map((item) => [
    item.longitude,
    item.latitude,
  ]);

  let profile = "driving-car";

  const body: any = {
    locations,
    metrics: ["distance"],
    units: "km",
  };

  if (vehicle === "mini-truck" || vehicle === "truck") {

    profile = "driving-hgv";

    body.options = {
      profile_params: {
        restrictions:
          vehicle === "mini-truck"
            ? {
                height: 2.7,
                width: 2.0,
                weight: 3.5,
              }
            : {
                height: 4.2,
                width: 2.6,
                weight: 16,
              },
      },
    };
  }

  const response = await fetch(
    `https://api.openrouteservice.org/v2/matrix/${profile}`,
    {
      method: "POST",
      headers: {
        Authorization: ORS_API_KEY,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    }
  );

  if (!response.ok) {
    throw new Error("Unable to fetch ORS Matrix.");
  }

  const json = await response.json();

  return json.distances;
}