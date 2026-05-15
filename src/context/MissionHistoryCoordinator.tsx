import React, { useEffect, useRef } from 'react';
import { useTelemetry } from './TelemetryContext';
import { useMission } from './MissionContext';
import { PersistentStorage, MissionHistoryItem } from '../services/PersistentStorage';
import { calculateMissionDistance } from '../utils/missionCalculator';

/**
 * MissionHistoryCoordinator — Pure side-effect component to track and save mission history.
 * 
 * Watches mission status transitions:
 * IDLE -> RUNNING: Records start time and initial mission data.
 * RUNNING -> IDLE/COMPLETED/ABORTED: Calculates final metrics and saves to persistent history.
 */
export const MissionHistoryCoordinator: React.FC = () => {
  const { telemetry } = useTelemetry();
  const { missionWaypoints, missionMode } = useMission();
  
  // Local state to track active mission
  const activeMissionRef = useRef<{
    startTime: Date;
    startWpCount: number;
    modeAtStart: string;
    isTracking: boolean;
    lastReportedWp: number;
  } | null>(null);

  const missionStatus = (telemetry?.mission?.status || 'idle').toLowerCase().trim();

  useEffect(() => {
    // 1. Detect Mission START
    if (missionStatus === 'running' && !activeMissionRef.current?.isTracking) {
      console.log('[History] Mission start detected. Initializing tracking...');
      activeMissionRef.current = {
        startTime: new Date(),
        startWpCount: missionWaypoints.length,
        modeAtStart: missionMode,
        isTracking: true,
        lastReportedWp: telemetry.mission.current_wp || 0
      };
    }

    // 2. Detect Mission END
    const isEnding = activeMissionRef.current?.isTracking && 
                     (missionStatus === 'completed' || 
                      missionStatus === 'idle' || 
                      missionStatus === 'stopped' || 
                      missionStatus === 'error');

    if (isEnding && activeMissionRef.current) {
      console.log('[History] Mission end detected. Processing record...');
      
      const { startTime, startWpCount, modeAtStart } = activeMissionRef.current;
      const endTime = new Date();
      const duration = Math.floor((endTime.getTime() - startTime.getTime()) / 1000);
      
      // Determine final status
      let status: 'SUCCESS' | 'FAILED' | 'STOPPED' = 'SUCCESS';
      if (missionStatus === 'error') status = 'FAILED';
      else if (missionStatus === 'stopped' || missionStatus === 'idle') {
          // If it returned to idle before all points were marked, it was stopped
          const progress = telemetry.mission.progress_pct || 0;
          if (progress < 95) status = 'STOPPED';
      }

      // Calculate distance based on what was marked
      // Note: This is an approximation based on total distance
      const totalDist = calculateMissionDistance(missionWaypoints as any);
      const markedDist = (totalDist * (telemetry.mission.progress_pct || 0)) / 100;

      const historyItem: MissionHistoryItem = {
        id: `m-${Date.now()}`,
        name: `Mission ${startTime.toLocaleDateString()} ${startTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`,
        timestamp: startTime.toISOString(),
        startTime: startTime.toISOString(),
        endTime: endTime.toISOString(),
        duration,
        distance: markedDist,
        status,
        pointCount: startWpCount,
        mode: modeAtStart
      };

      // Save to disk
      PersistentStorage.saveToHistory(historyItem).then(success => {
        if (success) console.log('[History] ✅ Mission record saved successfully');
      });

      // Reset tracker
      activeMissionRef.current = null;
    }
  }, [missionStatus, telemetry.mission.progress_pct, missionWaypoints, missionMode]);

  return null; // Side-effect only
};
