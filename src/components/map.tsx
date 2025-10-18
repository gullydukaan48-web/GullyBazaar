

'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Wrapper, Status } from '@googlemaps/react-wrapper';
import { Loader2 } from 'lucide-react';

const render = (status: Status) => {
  if (status === Status.FAILURE) return <p>Error loading map. Please check the API key and permissions.</p>;
  return <div className="flex items-center justify-center h-full"><Loader2 className="h-8 w-8 animate-spin text-muted-foreground" /></div>;
};

interface MapProps extends google.maps.MapOptions {
  address?: string;
  center?: google.maps.LatLngLiteral;
  zoom?: number;
  deliveryAgentLocation?: google.maps.LatLngLiteral;
  destinationLocation?: google.maps.LatLngLiteral;
}

const MapComponent: React.FC<MapProps> = ({
  address,
  center,
  zoom = 15,
  deliveryAgentLocation,
  destinationLocation,
  ...options
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<google.maps.Map>();
  const [geocoder, setGeocoder] = useState<google.maps.Geocoder>();
  const [agentMarker, setAgentMarker] = useState<google.maps.Marker | null>(null);
  const [destinationMarker, setDestinationMarker] = useState<google.maps.Marker | null>(null);
  const [routePolyline, setRoutePolyline] = useState<google.maps.Polyline | null>(null);
  
  // Initialize map and geocoder
  useEffect(() => {
    if (ref.current && !map) {
      setMap(new window.google.maps.Map(ref.current, {
        center: center || { lat: 20.5937, lng: 78.9629 },
        zoom: center ? zoom : 5,
        ...options,
      }));
    }
    if (typeof window.google !== 'undefined' && !geocoder) {
      setGeocoder(new window.google.maps.Geocoder());
    }
  }, [ref, map, geocoder, center, zoom, options]);

  // Geocode address for single-point maps
  useEffect(() => {
    if (map && geocoder && address && !deliveryAgentLocation && !destinationLocation) {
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
  }, [map, geocoder, address, deliveryAgentLocation, destinationLocation]);
  
  // Handle live tracking map
  useEffect(() => {
    if (map && deliveryAgentLocation && destinationLocation) {

      // Update or create agent marker
      if (agentMarker) {
        agentMarker.setPosition(deliveryAgentLocation);
      } else {
        setAgentMarker(new window.google.maps.Marker({
          position: deliveryAgentLocation,
          map: map,
          title: "Delivery Agent",
          icon: {
            path: window.google.maps.SymbolPath.CIRCLE,
            scale: 8,
            fillColor: "#4285F4",
            fillOpacity: 1,
            strokeWeight: 2,
            strokeColor: "white",
          }
        }));
      }

      // Create destination marker if it doesn't exist
      if (!destinationMarker) {
        setDestinationMarker(new window.google.maps.Marker({
          position: destinationLocation,
          map: map,
          title: "Your Location",
        }));
      }
      
      // Update route and bounds
      const bounds = new window.google.maps.LatLngBounds();
      bounds.extend(deliveryAgentLocation);
      bounds.extend(destinationLocation);
      map.fitBounds(bounds);

      // Create or update polyline (simulated route)
      const routePath = [deliveryAgentLocation, destinationLocation];
      if (routePolyline) {
        routePolyline.setPath(routePath);
      } else {
        setRoutePolyline(new window.google.maps.Polyline({
            path: routePath,
            geodesic: true,
            strokeColor: '#4285F4',
            strokeOpacity: 0.8,
            strokeWeight: 4,
            map: map,
        }));
      }

    }
  }, [map, deliveryAgentLocation, destinationLocation, agentMarker, destinationMarker, routePolyline]);


  return <div ref={ref} style={{ width: '100%', height: '100%' }} />;
};

const Map: React.FC<MapProps> = (props) => {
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
      <MapComponent {...props} />
    </Wrapper>
  );
};

export default Map;
