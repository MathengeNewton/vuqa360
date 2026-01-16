import React, { useState, useEffect } from 'react';
import { GoogleMap, Marker, DirectionsRenderer } from '@react-google-maps/api';
import { useMap } from '@/context/mapContext'; // Adjust the import path according to your folder structure

const containerStyle = {
  width: '100%',
  height: '100vh' // Full screen height
};

const center = {
  lat: -3.745, // Center coordinates
  lng: -38.523
};

const vehicles = [
  { id: 1, lat: -1.286389, lng: 36.817223, status: 'transit' },
  { id: 2, lat: -1.28333, lng: 36.82194, status: 'stopped' },
  { id: 3, lat: -1.28790, lng: 36.82120, status: 'transit' },
  { id: 4, lat: -1.29200, lng: 36.82250, status: 'stopped' },
  { id: 5, lat: -1.28560, lng: 36.82340, status: 'transit' },
  { id: 6, lat: -1.28940, lng: 36.81670, status: 'stopped' },
  { id: 7, lat: -1.29080, lng: 36.81900, status: 'transit' },
];

const getColor = (status) => {
  switch (status) {
    case 'transit':
      return 'http://maps.google.com/mapfiles/ms/icons/green-dot.png';
    case 'stopped':
      return 'http://maps.google.com/mapfiles/ms/icons/red-dot.png';
    default:
      return 'http://maps.google.com/mapfiles/ms/icons/blue-dot.png';
  }
};

function GoogleMapsSection() {
  const { isLoaded, loadError } = useMap();
  const [directions, setDirections] = useState([]);

  useEffect(() => {
    if (isLoaded) {
      const directionsService = new window.google.maps.DirectionsService();
      vehicles.forEach(vehicle => {
        directionsService.route(
          {
            origin: center,
            destination: { lat: vehicle.lat, lng: vehicle.lng },
            travelMode: window.google.maps.TravelMode.DRIVING,
          },
          (result, status) => {
            if (status === window.google.maps.DirectionsStatus.OK) {
              setDirections(prevDirections => [...prevDirections, result]);
            } else {
              console.error(`Error fetching directions for vehicle ${vehicle.id}: ${status}`);
            }
          }
        );
      });
    }
  }, [isLoaded]);

  if (loadError) {
    return <div>Error loading maps</div>;
  }

  if (!isLoaded) {
    return <div>Loading...</div>;
  }

  return (
    <GoogleMap mapContainerStyle={containerStyle} center={center} zoom={10}>
      {vehicles.map(vehicle => (
        <Marker
          key={vehicle.id}
          position={{ lat: vehicle.lat, lng: vehicle.lng }}
          icon={getColor(vehicle.status)}
        />
      ))}
      {directions.map((direction, index) => (
        <DirectionsRenderer key={index} directions={direction} />
      ))}
    </GoogleMap>
  );
}

export default GoogleMapsSection;
