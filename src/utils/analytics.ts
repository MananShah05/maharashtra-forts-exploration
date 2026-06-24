/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type TrackingEvent = "fort_scene_loaded" | "hotspot_opened" | "narration_completed";

export interface TrackingPayloadMap {
  fort_scene_loaded: {
    fortId: string;
    fortName: string;
    loadTimeMs?: number;
    devicePixelRatio?: number;
  };
  hotspot_opened: {
    fortId: string;
    hotspotId: string;
    hotspotTitle: string;
    language: string;
  };
  narration_completed: {
    fortId: string;
    hotspotId: string;
    hotspotTitle: string;
    language: string;
    durationSeconds?: number;
  };
}

export async function trackEvent<T extends TrackingEvent>(
  eventName: T,
  properties: TrackingPayloadMap[T]
): Promise<void> {
  const payload = {
    event: eventName,
    timestamp: new Date().toISOString(),
    properties,
    sessionId: getSessionId(),
  };

  // Styled console logs for real-time diagnostics and local performance review
  console.groupCollapsed(
    `%c[Analytics] 📊 Event recorded: ${eventName}`,
    "color: #D48C45; font-weight: bold; background: #1A1A1A; padding: 2px 6px; border-radius: 4px;"
  );
  console.log("Timestamp:", payload.timestamp);
  console.log("Properties:", payload.properties);
  console.log("Session ID:", payload.sessionId);
  console.groupEnd();

  // Attempt to submit to endpoint for interaction/performance analysis
  try {
    let response: Response;
    
    // Support local mock endpoint interceptor to avoid actual 404s in a pure SPA client environment
    const isMockEnabled = true;
    
    if (isMockEnabled) {
      // Simulate real server response payload
      response = new Response(JSON.stringify({
        status: "success",
        message: "Telemetry event captured successfully",
        received: true,
        event: eventName,
        payload
      }), {
        status: 200,
        headers: { "Content-Type": "application/json" }
      });

      // Maintain a simulated persistent database in localStorage for performance and engagement reviews
      try {
        const historyJson = localStorage.getItem("forts_telemetry_history") || "[]";
        const history = JSON.parse(historyJson);
        history.push(payload);
        // Retain last 100 telemetry traces to prevent storage exhaustion
        if (history.length > 100) {
          history.shift();
        }
        localStorage.setItem("forts_telemetry_history", JSON.stringify(history));
      } catch (storageErr) {
        console.debug("[Analytics] Local storage storage limit or exception:", storageErr);
      }

      console.log(
        `%c[Analytics Mock Server] POST /api/analytics 🟢 200 OK (Event logged locally)`,
        "color: #10B981; font-weight: bold; font-family: monospace;"
      );
    } else {
      response = await fetch("/api/analytics", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });
    }

    if (!response.ok) {
      console.debug(`[Analytics] Analytics endpoint response status: ${response.status}.`);
    }
  } catch (error) {
    // Graceful offline failover so analytics never interfere with user session
    console.debug("[Analytics] Local fallback active (endpoint not reachable).", error);
  }
}

// Retrieve or generate a transient user session ID
function getSessionId(): string {
  try {
    let sessionId = sessionStorage.getItem("forts_explorer_session_id");
    if (!sessionId) {
      sessionId = `sess_${Math.random().toString(36).substring(2, 11)}_${Date.now()}`;
      sessionStorage.setItem("forts_explorer_session_id", sessionId);
    }
    return sessionId;
  } catch {
    return "session_fallback";
  }
}
