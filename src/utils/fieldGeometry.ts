/**
 * Sports Field Geometry Generation Utilities
 * Calculates waypoints for various sports field layouts based on dimensions.
 */

import { calculateDestination } from './geoPatterns';

export type FieldType = 'soccer' | 'basketball' | 'handball' | 'volleyball' | 'kabaddi' | 'swimming';

export interface FieldGeneratorParams {
  type: FieldType;
  centerLat: number;
  centerLng: number;
  lengthM: number;
  widthM: number;
  rotationDeg: number;
  altitude: number;
}

/**
 * Generate waypoints for a Soccer (Football) field based on FIFA standards
 */
export function generateSoccerField(params: FieldGeneratorParams) {
  const { centerLat, centerLng, lengthM, widthM, rotationDeg, altitude } = params;
  const center = { lat: centerLat, lng: centerLng };
  const waypoints: { latitude: number; longitude: number }[] = [];

  const halfLen = lengthM / 2;
  const halfWid = widthM / 2;

  // Helper to add a relative point (ENU meters -> Lat/Lng)
  const addPoint = (x: number, y: number) => {
    // Rotate relative point
    const angleRad = (rotationDeg * Math.PI) / 180;
    const rx = x * Math.cos(angleRad) - y * Math.sin(angleRad);
    const ry = x * Math.sin(angleRad) + y * Math.cos(angleRad);
    
    // Calculate destination from center
    // Assuming x is East (lng) and y is North (lat) relative to center
    // We use bearing and distance
    const dist = Math.sqrt(rx * rx + ry * ry);
    const bearing = (Math.atan2(rx, ry) * 180 / Math.PI + 360) % 360;
    const dest = calculateDestination(center, bearing, dist);
    waypoints.push({ latitude: dest.lat, longitude: dest.lng });
  };

  // 1. Perimeter
  addPoint(-halfWid, -halfLen);
  addPoint(-halfWid, halfLen);
  addPoint(halfWid, halfLen);
  addPoint(halfWid, -halfLen);
  addPoint(-halfWid, -halfLen);

  // 2. Halfway line
  waypoints.push({ latitude: NaN, longitude: NaN }); // Pen lift
  addPoint(-halfWid, 0);
  addPoint(halfWid, 0);

  // 3. Center Circle (radius 9.15m)
  waypoints.push({ latitude: NaN, longitude: NaN });
  const circleRadius = 9.15;
  const steps = 32;
  for (let i = 0; i <= steps; i++) {
    const ang = (i * 360) / steps;
    const rad = (ang * Math.PI) / 180;
    addPoint(circleRadius * Math.sin(rad), circleRadius * Math.cos(rad));
  }

  // 4. Penalty Areas (16.5m from end line, 40.3m wide)
  const penDepth = 16.5;
  const penWidth = 40.3;
  const halfPenWidth = penWidth / 2;

  // Side A
  waypoints.push({ latitude: NaN, longitude: NaN });
  addPoint(-halfPenWidth, halfLen);
  addPoint(-halfPenWidth, halfLen - penDepth);
  addPoint(halfPenWidth, halfLen - penDepth);
  addPoint(halfPenWidth, halfLen);

  // Side B
  waypoints.push({ latitude: NaN, longitude: NaN });
  addPoint(-halfPenWidth, -halfLen);
  addPoint(-halfPenWidth, -halfLen + penDepth);
  addPoint(halfPenWidth, -halfLen + penDepth);
  addPoint(halfPenWidth, -halfLen);

  return waypoints;
}

/**
 * Generate waypoints for a Basketball court (FIBA standard)
 */
export function generateBasketballCourt(params: FieldGeneratorParams) {
  const { centerLat, centerLng, lengthM, widthM, rotationDeg, altitude } = params;
  const center = { lat: centerLat, lng: centerLng };
  const waypoints: { latitude: number; longitude: number }[] = [];

  const halfLen = lengthM / 2;
  const halfWid = widthM / 2;

  const addPoint = (x: number, y: number) => {
    const angleRad = (rotationDeg * Math.PI) / 180;
    const rx = x * Math.cos(angleRad) - y * Math.sin(angleRad);
    const ry = x * Math.sin(angleRad) + y * Math.cos(angleRad);
    const dist = Math.sqrt(rx * rx + ry * ry);
    const bearing = (Math.atan2(rx, ry) * 180 / Math.PI + 360) % 360;
    const dest = calculateDestination(center, bearing, dist);
    waypoints.push({ latitude: dest.lat, longitude: dest.lng });
  };

  // 1. Perimeter
  addPoint(-halfWid, -halfLen);
  addPoint(-halfWid, halfLen);
  addPoint(halfWid, halfLen);
  addPoint(halfWid, -halfLen);
  addPoint(-halfWid, -halfLen);

  // 2. Midcourt line
  waypoints.push({ latitude: NaN, longitude: NaN });
  addPoint(-halfWid, 0);
  addPoint(halfWid, 0);

  // 3. Center Circle (radius 1.8m)
  waypoints.push({ latitude: NaN, longitude: NaN });
  const circleRadius = 1.8;
  for (let i = 0; i <= 24; i++) {
    const rad = (i * 2 * Math.PI) / 24;
    addPoint(circleRadius * Math.sin(rad), circleRadius * Math.cos(rad));
  }

  // 4. Keys (Standard FIBA keys)
  const keyWidth = 4.9;
  const keyDepth = 5.8;
  const halfKey = keyWidth / 2;

  // Side A
  waypoints.push({ latitude: NaN, longitude: NaN });
  addPoint(-halfKey, halfLen);
  addPoint(-halfKey, halfLen - keyDepth);
  addPoint(halfKey, halfLen - keyDepth);
  addPoint(halfKey, halfLen);

  // Side B
  waypoints.push({ latitude: NaN, longitude: NaN });
  addPoint(-halfKey, -halfLen);
  addPoint(-halfKey, -halfLen + keyDepth);
  addPoint(halfKey, -halfLen + keyDepth);
  addPoint(halfKey, -halfLen);

  return waypoints;
}

/**
 * Generate waypoints for a Handball court
 */
export function generateHandballCourt(params: FieldGeneratorParams) {
  const { centerLat, centerLng, lengthM, widthM, rotationDeg } = params;
  const center = { lat: centerLat, lng: centerLng };
  const waypoints: { latitude: number; longitude: number }[] = [];

  const halfLen = lengthM / 2;
  const halfWid = widthM / 2;

  const addPoint = (x: number, y: number) => {
    const angleRad = (rotationDeg * Math.PI) / 180;
    const rx = x * Math.cos(angleRad) - y * Math.sin(angleRad);
    const ry = x * Math.sin(angleRad) + y * Math.cos(angleRad);
    const dist = Math.sqrt(rx * rx + ry * ry);
    const bearing = (Math.atan2(rx, ry) * 180 / Math.PI + 360) % 360;
    const dest = calculateDestination(center, bearing, dist);
    waypoints.push({ latitude: dest.lat, longitude: dest.lng });
  };

  // 1. Perimeter
  addPoint(-halfWid, -halfLen);
  addPoint(-halfWid, halfLen);
  addPoint(halfWid, halfLen);
  addPoint(halfWid, -halfLen);
  addPoint(-halfWid, -halfLen);

  // 2. Center line
  waypoints.push({ latitude: NaN, longitude: NaN });
  addPoint(-halfWid, 0);
  addPoint(halfWid, 0);

  // 3. Goal Area Arcs (6m)
  const goalAreaRadius = 6;
  const goalWidth = 3;
  const halfGoal = goalWidth / 2;

  // Simple approximation for handball arcs
  const addHandballGoalArea = (yOffset: number, flip: boolean) => {
    const dir = flip ? -1 : 1;
    waypoints.push({ latitude: NaN, longitude: NaN });
    // Left straight line
    addPoint(-halfGoal - goalAreaRadius, yOffset);
    addPoint(-halfGoal - goalAreaRadius, yOffset - (6 * dir));
    // Arc (approximated)
    for (let i = 0; i <= 8; i++) {
        const rad = Math.PI + (i * Math.PI / 2 / 8) * dir;
        addPoint(-halfGoal + goalAreaRadius * Math.sin(rad), yOffset + goalAreaRadius * Math.cos(rad));
    }
    // Middle straight line
    addPoint(-halfGoal, yOffset - (6 * dir));
    addPoint(halfGoal, yOffset - (6 * dir));
    // Right arc
    for (let i = 0; i <= 8; i++) {
        const rad = Math.PI / 2 + (i * Math.PI / 2 / 8) * dir;
        addPoint(halfGoal + goalAreaRadius * Math.sin(rad), yOffset + goalAreaRadius * Math.cos(rad));
    }
    addPoint(halfGoal + goalAreaRadius, yOffset);
  };

  addHandballGoalArea(halfLen, false);
  addHandballGoalArea(-halfLen, true);

  return waypoints;
}

/**
 * Generate waypoints for a Volleyball court
 */
export function generateVolleyballCourt(params: FieldGeneratorParams) {
  const { centerLat, centerLng, lengthM, widthM, rotationDeg } = params;
  const center = { lat: centerLat, lng: centerLng };
  const waypoints: { latitude: number; longitude: number }[] = [];

  const halfLen = lengthM / 2;
  const halfWid = widthM / 2;

  const addPoint = (x: number, y: number) => {
    const angleRad = (rotationDeg * Math.PI) / 180;
    const rx = x * Math.cos(angleRad) - y * Math.sin(angleRad);
    const ry = x * Math.sin(angleRad) + y * Math.cos(angleRad);
    const dist = Math.sqrt(rx * rx + ry * ry);
    const bearing = (Math.atan2(rx, ry) * 180 / Math.PI + 360) % 360;
    const dest = calculateDestination(center, bearing, dist);
    waypoints.push({ latitude: dest.lat, longitude: dest.lng });
  };

  // 1. Perimeter
  addPoint(-halfWid, -halfLen);
  addPoint(-halfWid, halfLen);
  addPoint(halfWid, halfLen);
  addPoint(halfWid, -halfLen);
  addPoint(-halfWid, -halfLen);

  // 2. Center line
  waypoints.push({ latitude: NaN, longitude: NaN });
  addPoint(-halfWid, 0);
  addPoint(halfWid, 0);

  // 3. Attack lines (3m from center)
  waypoints.push({ latitude: NaN, longitude: NaN });
  addPoint(-halfWid, 3);
  addPoint(halfWid, 3);

  waypoints.push({ latitude: NaN, longitude: NaN });
  addPoint(-halfWid, -3);
  addPoint(halfWid, -3);

  return waypoints;
}

/**
 * Generate waypoints for a Kabaddi court (Pro Kabaddi Standard: 13m x 10m)
 */
export function generateKabaddiCourt(params: FieldGeneratorParams) {
  const { centerLat, centerLng, lengthM, widthM, rotationDeg } = params;
  const center = { lat: centerLat, lng: centerLng };
  const waypoints: { latitude: number; longitude: number }[] = [];

  const halfLen = lengthM / 2;
  const halfWid = widthM / 2;

  const addPoint = (x: number, y: number) => {
    const angleRad = (rotationDeg * Math.PI) / 180;
    const rx = x * Math.cos(angleRad) - y * Math.sin(angleRad);
    const ry = x * Math.sin(angleRad) + y * Math.cos(angleRad);
    const dist = Math.sqrt(rx * rx + ry * ry);
    const bearing = (Math.atan2(rx, ry) * 180 / Math.PI + 360) % 360;
    const dest = calculateDestination(center, bearing, dist);
    waypoints.push({ latitude: dest.lat, longitude: dest.lng });
  };

  // 1. Outer boundary
  addPoint(-halfWid, -halfLen);
  addPoint(-halfWid, halfLen);
  addPoint(halfWid, halfLen);
  addPoint(halfWid, -halfLen);
  addPoint(-halfWid, -halfLen);

  // 2. Mid line
  waypoints.push({ latitude: NaN, longitude: NaN });
  addPoint(-halfWid, 0);
  addPoint(halfWid, 0);

  // 3. Baulk lines (3.75m from mid line)
  waypoints.push({ latitude: NaN, longitude: NaN });
  addPoint(-halfWid, 3.75);
  addPoint(halfWid, 3.75);

  waypoints.push({ latitude: NaN, longitude: NaN });
  addPoint(-halfWid, -3.75);
  addPoint(halfWid, -3.75);

  // 4. Bonus lines (1m from baulk line, i.e., 4.75m from mid line)
  waypoints.push({ latitude: NaN, longitude: NaN });
  addPoint(-halfWid, 4.75);
  addPoint(halfWid, 4.75);

  waypoints.push({ latitude: NaN, longitude: NaN });
  addPoint(-halfWid, -4.75);
  addPoint(halfWid, -4.75);

  return waypoints;
}

/**
 * Generate waypoints for a Swimming Pool layout
 */
export function generateSwimmingPool(params: FieldGeneratorParams) {
  const { centerLat, centerLng, lengthM, widthM, rotationDeg } = params;
  const center = { lat: centerLat, lng: centerLng };
  const waypoints: { latitude: number; longitude: number }[] = [];

  const halfLen = lengthM / 2;
  const halfWid = widthM / 2;

  const addPoint = (x: number, y: number) => {
    const angleRad = (rotationDeg * Math.PI) / 180;
    const rx = x * Math.cos(angleRad) - y * Math.sin(angleRad);
    const ry = x * Math.sin(angleRad) + y * Math.cos(angleRad);
    const dist = Math.sqrt(rx * rx + ry * ry);
    const bearing = (Math.atan2(rx, ry) * 180 / Math.PI + 360) % 360;
    const dest = calculateDestination(center, bearing, dist);
    waypoints.push({ latitude: dest.lat, longitude: dest.lng });
  };

  // 1. Pool perimeter
  addPoint(-halfWid, -halfLen);
  addPoint(-halfWid, halfLen);
  addPoint(halfWid, halfLen);
  addPoint(halfWid, -halfLen);
  addPoint(-halfWid, -halfLen);

  // 2. Lane lines (assuming 2.5m wide lanes)
  const laneWidth = 2.5;
  const numLanes = Math.floor(widthM / laneWidth);
  const totalLanesWidth = numLanes * laneWidth;
  const startLaneX = -totalLanesWidth / 2;

  for (let i = 1; i < numLanes; i++) {
    waypoints.push({ latitude: NaN, longitude: NaN });
    const x = startLaneX + i * laneWidth;
    addPoint(x, -halfLen);
    addPoint(x, halfLen);
  }

  // 3. T-Marks at ends
  for (let i = 0; i < numLanes; i++) {
    const x = startLaneX + i * laneWidth + laneWidth / 2;
    // Top T
    waypoints.push({ latitude: NaN, longitude: NaN });
    addPoint(x, halfLen - 2);
    addPoint(x, halfLen);
    // Bottom T
    waypoints.push({ latitude: NaN, longitude: NaN });
    addPoint(x, -halfLen + 2);
    addPoint(x, -halfLen);
  }

  return waypoints;
}
