import React, { useState, useEffect, useRef, Suspense } from "react";
import { DispatchStatusButtons } from "./DispatchStatusButtons";
import { Typography } from "@material-tailwind/react";
import { fetchLiveDispatchData } from "@/apis/trips";

// Lazy-load the map for faster initial render
const MapWithDispatchMarkers = React.lazy(() =>
  import("./MapWithDispatchMarkers")
);

export function TrackDispatchPageComponent() {
  const REFRESH_INTERVAL = 15; // seconds

  const [statusCounts, setStatusCounts] = useState({
    active: 0,
    dispatched: 0,
  });
  const [hasUpdate, setHasUpdate] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [dataLoading, setDataLoading] = useState(false);
  const [error, setError] = useState("");
  const [refreshCountdown, setRefreshCountdown] = useState(REFRESH_INTERVAL);
  const [refreshing, setRefreshing] = useState(false);

  const countdownInterval = useRef(null);
  const lastNonEmptyDispatches = useRef([]);
  const isInitialLoad = useRef(true);

  // --- Fetch Data ---
  const fetchData = async (isInitial = false) => {
    if (isInitial) setInitialLoading(true);
    else setDataLoading(true);

    setError("");

    try {
      const token = localStorage.getItem("token");
      const data = await fetchLiveDispatchData(token);

      const list = Array.isArray(data.dispatchRecords)
        ? data.dispatchRecords
        : data?.dispatchRecords || [];

      const filtered = list.filter(
        (d) =>
          d.lastTripPathCoordinate &&
          d.lastTripPathCoordinate.lat &&
          d.lastTripPathCoordinate.lng
      );

      setStatusCounts({
        active: data.activeCount || 0,
        dispatched: data.dispatchedCount || 0,
      });

      // Update cache + state
      if (filtered.length > 0) {
        lastNonEmptyDispatches.current = filtered;
        localStorage.setItem("lastDispatchData", JSON.stringify(filtered));
        setHasUpdate(true);
      } else if (!hasUpdate) {
        setHasUpdate(false);
      }
    } catch (e) {
      console.error(e);
      setError("Failed to fetch dispatch data.");
    } finally {
      setInitialLoading(false);
      setDataLoading(false);
      if (isInitial) isInitialLoad.current = false;
    }
  };

  // --- On Mount ---
  useEffect(() => {
    // Load cached dispatch data immediately if available
    const cached = localStorage.getItem("lastDispatchData");
    if (cached) {
      try {
        lastNonEmptyDispatches.current = JSON.parse(cached);
        setHasUpdate(true);
        setInitialLoading(false);
      } catch {
        localStorage.removeItem("lastDispatchData");
      }
    }

    fetchData(true);

    // Polling interval
    countdownInterval.current = setInterval(() => {
      setRefreshCountdown((prev) => {
        if (prev === 1) {
          fetchData(false);
          return REFRESH_INTERVAL;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(countdownInterval.current);
  }, []);

  // --- Manual Refresh ---
  const handleManualRefresh = () => {
    setRefreshing(true);
    fetchData(false).finally(() => {
      setRefreshCountdown(REFRESH_INTERVAL);
      setRefreshing(false);
    });
  };

  const isLoading = initialLoading || (dataLoading && isInitialLoad.current);

  return (
    <div className="App flex flex-col h-screen bg-gray-50">
      {/* Header */}
      <div className="flex justify-between items-center p-4 bg-white border-b shadow-sm">
        <Typography variant="h5" color="blue-gray">
          Track Dispatches
        </Typography>
        <button
          className={`px-4 py-2 rounded-lg bg-blue-500 text-white text-sm font-medium hover:bg-blue-600 transition-colors disabled:bg-gray-300 disabled:text-gray-500 shadow-sm flex items-center gap-2`}
          onClick={handleManualRefresh}
          disabled={refreshing || dataLoading}
          title="Refresh Now"
        >
          {refreshing || dataLoading ? (
            <>
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              Refreshing...
            </>
          ) : (
            `Refresh (${refreshCountdown}s)`
          )}
        </button>
      </div>

      {/* Status Summary */}
      <div className="flex justify-center p-4 bg-white">
        <DispatchStatusButtons statusCounts={statusCounts} />
      </div>

      {/* Map with overlay states */}
      <div className="flex-1 relative">
        <Suspense
          fallback={
            <div className="flex justify-center items-center h-full">
              <Typography color="gray">Loading map...</Typography>
            </div>
          }
        >
          <MapWithDispatchMarkers
            dispatches={lastNonEmptyDispatches.current || []}
          />
        </Suspense>

        {/* Loading overlay */}
        {isLoading && (
          <div className="absolute inset-0 flex justify-center items-center bg-white/70 backdrop-blur-sm z-10">
            <Typography color="gray" className="text-lg">
              Loading live dispatches...
            </Typography>
          </div>
        )}

        {/* Error overlay */}
        {error && (
          <div className="absolute inset-0 flex justify-center items-center bg-white/70 backdrop-blur-sm z-10">
            <Typography color="red" className="text-lg text-center">
              {error}
            </Typography>
          </div>
        )}

        {/* Empty state overlay */}
        {!isLoading &&
          !error &&
          (!hasUpdate || lastNonEmptyDispatches.current.length === 0) && (
            <div className="absolute inset-0 flex justify-center items-center bg-white/70 backdrop-blur-sm z-10">
              <Typography color="gray" className="text-lg">
                No dispatches with live location to display.
              </Typography>
            </div>
          )}
      </div>
    </div>
  );
}

export default TrackDispatchPageComponent;
