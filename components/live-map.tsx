"use client"

import dynamic from 'next/dynamic'

interface Position {
  lat: number
  lng: number
}

interface LiveMapProps {
  policePosition: Position
  ambulancePosition: Position | null
  ambulanceDirection: string
  isActive: boolean
}

// Dynamically import the mapping component to avoid SSR issues
const LiveMapClient = dynamic(() => import('./live-map-client'), {
  ssr: false,
  loading: () => (
    <div className="flex w-full items-center justify-center bg-muted/50 rounded-lg h-[300px] border-2 border-border">
      <p className="text-muted-foreground">Loading Map...</p>
    </div>
  )
})

export function LiveMap(props: LiveMapProps) {
  return <LiveMapClient {...props} />
}
