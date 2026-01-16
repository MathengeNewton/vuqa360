import React, { useState, useRef } from 'react';
import { GoogleMap, LoadScript, Autocomplete, DirectionsService, DirectionsRenderer } from '@react-google-maps/api';

const libraries = ['places'];

const MapComponent = ({ setStart, setEnd, setDistance }) => {
  const [directionsResponse, setDirectionsResponse] = useState(null);
  const [map, setMap] = useState(null);
  const startRef = useRef();
  const endRef = useRef();

  const calculateRoute = async () => {
    if (startRef.current.value === '' || endRef.current.value === '') {
      return;
    }

    const directionsService = new window.google.maps.DirectionsService();
    const result = await directionsService.route({
      origin: startRef.current.value,
      destination: endRef.current.value,
      travelMode: window.google.maps.TravelMode.DRIVING,
    });

    setDirectionsResponse(result);
    const distance = result.routes[0].legs[0].distance.text;
    setDistance(distance);
    setStart(startRef.current.value);
    setEnd(endRef.current.value);
  };

  return (
    <LoadScript googleMapsApiKey="YOUR_API_KEY" libraries={libraries}>
      <GoogleMap
        onLoad={(map) => setMap(map)}
        mapContainerStyle={{ height: '400px', width: '100%' }}
        zoom={10}
        center={{ lat: -34.397, lng: 150.644 }}
      >
        <Autocomplete>
          <input
            type="text"
            placeholder="Start location"
            ref={startRef}
            style={{ width: '300px', height: '40px', margin: '10px' }}
          />
        </Autocomplete>
        <Autocomplete>
          <input
            type="text"
            placeholder="End location"
            ref={endRef}
            style={{ width: '300px', height: '40px', margin: '10px' }}
          />
        </Autocomplete>
        <button onClick={calculateRoute}>Calculate Route</button>
        {directionsResponse && (
          <DirectionsRenderer directions={directionsResponse} />
        )}
      </GoogleMap>
    </LoadScript>
  );
};

export default MapComponent;
