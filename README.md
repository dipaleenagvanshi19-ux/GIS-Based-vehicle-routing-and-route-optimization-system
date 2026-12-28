# GIS-Based-vehicle-routing-and-route-optimization-system
# Route Guard

**GIS-Based Vehicle Routing and Route Optimization System**

Route Guard is a mobile app that helps delivery drivers order multiple stops, follow vehicle-aware routes and navigate them with live GPS tracking.

## Features

- Driver registration and login
- Vehicle selection: Bike, Mini-Truck, Truck
- Address search and stop management
- Stop order optimization using the Nearest Neighbor method
- Road routes with distance, duration and turn-by-turn directions
- Voice guidance and live GPS tracking
- Route deviation detection and rerouting
- Add or change stops during a trip
- Route history

## Tech Stack

| Layer | Technology |
|---|---|
| Mobile app | React Native 0.81.5, Expo SDK 54, Expo Router, TypeScript |
| Backend | PHP REST API (JSON) |
| Database | MySQL |
| Routing | OpenRouteService (distance matrix, directions) |
| Address search | Photon (OpenStreetMap) |
| Device services | Expo Location, Expo Speech, Expo SecureStore, React Native Maps |

## Architecture

```mermaid
flowchart LR
    A[Mobile App<br/>React Native + Expo] <--> B[Backend<br/>PHP REST API]
    B <--> C[(MySQL)]
    A --> D[Photon<br/>Address Search]
    A --> E[OpenRouteService<br/>Matrix and Directions]
    A --> F[Device GPS<br/>Expo Location]
```

## How It Works

1. Log in and select a vehicle type.
2. Search for addresses and add delivery stops.
3. The current GPS location is used as the starting point.
4. A distance matrix is calculated between all points.
5. Nearest Neighbor repeatedly picks the closest unvisited stop.
6. OpenRouteService returns the road route and directions.
7. Navigate with voice guidance. The app reroutes if you go off the route.

## Getting Started

### Prerequisites

- Node.js and npm
- Expo Go (matching SDK 54) or an Android/iOS emulator
- PHP and MySQL (for example, XAMPP)
- An [OpenRouteService API key](https://openrouteservice.org/)

### Setup

1. Clone the repository.

   ```bash
   git clone https://github.com/<your-username>/<your-repo>.git
   cd <your-repo>
   ```

2. Create a MySQL database and import the project's SQL file.
3. Place the PHP backend in your server folder and set the database credentials.
4. Set the backend URL and OpenRouteService API key in the app configuration. Use your computer's local IP address, not `localhost`, when testing on a phone.
5. Install and run the app.

   ```bash
   npm install
   npx expo start
   ```

> Do not commit API keys or database passwords.

## Limitations

- Nearest Neighbor may not give the shortest possible stop order.
- Restriction handling depends on OpenStreetMap data completeness.
- An internet connection is needed for address search and routing.

## Future Enhancements

- Improved optimization (such as 2-opt)
- Live traffic information
- Offline maps
- Fleet manager dashboard
- Proof of delivery

## Team

- Diplaee
- Devasmitha SV
- S Thirumalesh
- Vikas S

**Guide:** Prof. Bharath Bharadwaj B S, Assistant Professor, Department of CS&E

Maharaja Institute of Technology Thandavapura


