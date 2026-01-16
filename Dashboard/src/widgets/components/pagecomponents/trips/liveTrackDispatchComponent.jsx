import React, { useEffect, useState } from "react";

const DEFAULT_COORDS = { lat: -1.2914136370252547, lng: 36.79139769714726 };

const LiveTrackDispatch = ({ dispatch }) => {
  const [map, setMap] = useState(null);
  const [marker, setMarker] = useState(null);
  const [currentDistance, setCurrentDistance] = useState(0);
  const [directionsRenderer, setDirectionsRenderer] = useState(null);
  const [isOnline, setIsOnline] = useState(false);
  const API_KEY = import.meta.env.VITE_GOOGLEMAPS_API_KEY;
  const socket_url = import.meta.env.VITE_SOCKET_URL + "/ws/update";

  const createMarkerIcon = (statusText) => {
    const canvas = document.createElement("canvas");
    canvas.width = 100;
    canvas.height = 100;
    const ctx = canvas.getContext("2d");

    const img = new Image();
    img.src = "https://maps.google.com/mapfiles/kml/shapes/cabs.png";
    img.onload = () => {
      ctx.drawImage(img, 0, 0, 50, 50);
      ctx.font = "12px Arial";
      ctx.fillStyle = "red";
      ctx.fillText(statusText, 10, 60);
    };

    return canvas.toDataURL();
  };

  // Helper to get coordinates or fallback
  const getCoords = () => {
    const lat = parseFloat(dispatch?.trip?.route?.start_point);
    const lng = parseFloat(dispatch?.trip?.route?.end_point);
    if (isNaN(lat) || isNaN(lng)) {
      return DEFAULT_COORDS;
    }
    return { lat, lng };
  };

  useEffect(() => {
    const loadScript = () => {
      const existingScript = document.getElementById("maps");

      if (!existingScript) {
        const script = document.createElement("script");
        // Remove invalid 'avoid' parameter from the URL
        script.src = `https://maps.googleapis.com/maps/api/js?key=${API_KEY}&libraries=places`;
        script.id = "maps";
        script.async = true;
        script.onload = () => {
          console.log("Google Maps script loaded");
          initMap();
        };
        script.onerror = () => {
          console.error("Failed to load Google Maps script");
        };
        document.head.appendChild(script);
      } else {
        console.log("Google Maps script already loaded");
        initMap();
      }
    };

    const initMap = () => {
      const mapElement = document.getElementById("map");
      if (!mapElement) {
        console.error("Map container not found");
        return;
      }

      try {
        const coords = getCoords();
        const mapInstance = new window.google.maps.Map(mapElement, {
          zoom: 15,
          center: coords,
        });

        const customIcon = {
          url: createMarkerIcon("offline") || "https://maps.google.com/mapfiles/ms/icons/red-dot.png",
          scaledSize: new window.google.maps.Size(50, 50),
        };

        const markerInstance = new window.google.maps.Marker({
          position: coords,
          map: mapInstance,
          title: dispatch.dispatchCode || 'dispatch',
          icon: customIcon,
        });

        const directionsRendererInstance = new window.google.maps.DirectionsRenderer({
          map: mapInstance,
          suppressMarkers: true,
          polylineOptions: {
            strokeColor: "#FF0000",
            strokeOpacity: 0.7,
            strokeWeight: 5,
          },
        });

        setMap(mapInstance);
        setMarker(markerInstance);
        setDirectionsRenderer(directionsRendererInstance);
      } catch (error) {
        console.error("Error initializing map:", error);
      }
    };

    if (!window.google) {
      loadScript();
    } else {
      initMap();
    }
  }, [dispatch]);

  useEffect(() => {
    if (!marker || !map || !directionsRenderer || !dispatch?.id) return;

    // Use fallback if no coordinates
    const coords = getCoords();
    marker.setPosition(coords);
    map.setCenter(coords);
    setCurrentDistance(0);

    const socket = new WebSocket(socket_url);

    socket.onopen = () => {
      console.log("WebSocket connection established.");
      socket.send(JSON.stringify({ dispatchId: dispatch.id }));
    };

    socket.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data && data.liveLocation && data.liveLocation.lat && data.liveLocation.lng) {
        const newPosition = {
          lat: parseFloat(data.liveLocation.lat),
          lng: parseFloat(data.liveLocation.lng),
        };
        marker.setPosition(newPosition);
        map.setCenter(newPosition);
        setCurrentDistance(data.liveLocation.distance_travelled);
        setIsOnline(true);
      } else {
        setIsOnline(false);
      }
    };

    socket.onerror = (error) => {
      console.error("WebSocket error:", error);
      setIsOnline(false);
    };

    socket.onclose = () => {
      console.log("WebSocket connection closed.");
      setIsOnline(false);
    };

    return () => {
      socket.close();
    };
  }, [marker, map, directionsRenderer, dispatch]);

  useEffect(() => {
    const exec_ = () => {
      try {
        if (!map || !directionsRenderer) return;

        const coords = getCoords();
        const directionsService = new window.google.maps.DirectionsService();
        directionsService.route(
          {
            origin: coords,
            destination: coords,
            travelMode: window.google.maps.TravelMode.DRIVING,
          },
          (response, status) => {
            if (status === window.google.maps.DirectionsStatus.OK) {
              directionsRenderer.setDirections(response);
            } else {
              console.error(`Directions request failed due to ${status}`);
            }
          }
        );
      } catch (error) {
        console.error(error);
      }
    };
    exec_();
  }, [map, directionsRenderer, dispatch]);

  useEffect(() => {
    if (marker) {
      const iconText = isOnline ? "Online" : "Offline";
      const customIcon = createMarkerIcon(iconText);
      marker.setIcon(customIcon);
      marker.setMap(map);
    }
  }, [isOnline, marker, map]);

  // Show fallback message if no coordinates
  const noCoords =
    !dispatch?.trip?.route?.start_point ||
    !dispatch?.trip?.route?.end_point ||
    isNaN(parseFloat(dispatch?.trip?.route?.start_point)) ||
    isNaN(parseFloat(dispatch?.trip?.route?.end_point));

  return (
    <div className="App">
      <div style={{ width: "100%", height: "600px" }} id="map"></div>
      {noCoords && (
        <div style={{ color: "red", textAlign: "center", marginTop: 10 }}>
          No coordinates available to plot. Showing default location.
        </div>
      )}
    </div>
  );
};

export default LiveTrackDispatch;