'use client'

import { APIProvider, Map, Marker } from '@vis.gl/react-google-maps'

/**
 * Elona's Toys — Khaldeh, Lebanon (Plus Code QFPH+QQV, Khalde).
 * Renders a live Google Map when NEXT_PUBLIC_GOOGLE_MAPS_API_KEY is set,
 * otherwise a keyless embedded map so the section is never empty.
 */
const LOCATION = { lat: 33.78665431326193, lng: 35.47914679325364 }
// Keyless embed — shows the live map with a labeled marker, no API key required.
const EMBED_URL =
  'https://maps.google.com/maps?q=33.78665431326193%2C35.47914679325364(Elona%27s%20Toys)&t=&z=17&ie=UTF8&iwloc=B&output=embed'

export function LocationMap({ className }: { className?: string }) {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY

  if (!apiKey) {
    return (
      <div
        className={
          className ??
          'h-64 w-full overflow-hidden rounded-2xl border border-[var(--border)]'
        }
      >
        <iframe
          title="Elona's Toys location in Khaldeh, Lebanon"
          src={EMBED_URL}
          width="100%"
          height="100%"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
          className="h-full w-full border-0"
        />
      </div>
    )
  }

  return (
    <div className={className ?? 'h-64 w-full overflow-hidden rounded-2xl border border-[var(--border)]'}>
      <APIProvider apiKey={apiKey}>
        <Map
          defaultCenter={LOCATION}
          defaultZoom={15}
          gestureHandling="greedy"
          disableDefaultUI={false}
          mapId="elonas-toys-map"
          style={{ width: '100%', height: '100%' }}
        >
          <Marker position={LOCATION} title="Elona's Toys" />
        </Map>
      </APIProvider>
    </div>
  )
}