
'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Wrapper, Status } from '@googlemaps/react-wrapper';
import { Loader2 } from 'lucide-react';

const render = (status: Status) => {
  if (status === Status.FAILURE) return <p>Error loading map. Please check the API key and permissions.</p>;
  return <div className="flex items-center justify-center h-full"><Loader2 className="h-8 w-8 animate-spin text-muted-foreground" /></div>;
};

interface MapProps extends google.maps.MapOptions {
  address: string;
}

const MapComponent: React.FC<MapProps> = ({ address, ...options }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<google.maps.Map>();
  const [geocoder, setGeocoder] = useState<google.maps.Geocoder>();

  useEffect(() => {
    if (ref.current && !map) {
      setMap(new window.google.maps.Map(ref.current, {
        center: { lat: 20.5937, lng: 78.9629 }, // Default to center of India
        zoom: 5,
        ...options,
      }));
    }
  }, [ref, map, options]);

  useEffect(() => {
    if (typeof window.google !== 'undefined' && !geocoder) {
      setGeocoder(new window.google.maps.Geocoder());
    }
  }, [geocoder]);

  useEffect(() => {
    if (map && geocoder && address) {
      geocoder.geocode({ address: address }, (results, status) => {
        if (status === 'OK' && results) {
          map.setCenter(results[0].geometry.location);
          map.setZoom(15);
          new window.google.maps.Marker({
            map: map,
            position: results[0].geometry.location,
          });
        } else {
          console.error(`Geocode was not successful for the following reason: ${status}`);
        }
      });
    }
  }, [map, geocoder, address]);

  return <div ref={ref} style={{ width: '100%', height: '100%' }} />;
};

const Map: React.FC<{ address: string }> = ({ address }) => {
  const [apiKey, setApiKey] = useState<string | null>(null);
  const [keyError, setKeyError] = useState<boolean>(false);

  useEffect(() => {
    const key = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
    if (key && key !== 'YOUR_GOOGLE_MAPS_API_KEY_HERE') {
      setApiKey(key);
    } else {
      setKeyError(true);
    }
  }, []);

  if (keyError) {
    return (
        <div className="w-full h-full bg-muted rounded-lg flex items-center justify-center text-center p-4">
            <p className="text-muted-foreground text-sm">Google Maps API Key is missing. Please add `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` to your .env file to display the map.</p>
        </div>
    )
  }

  if (!apiKey) {
     return <div className="flex items-center justify-center h-full"><Loader2 className="h-8 w-8 animate-spin text-muted-foreground" /></div>;
  }

  return (
    <Wrapper apiKey={apiKey} render={render}>
      <MapComponent address={address} />
    </Wrapper>
  );
};

export default Map;
