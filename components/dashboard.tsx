"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import {
  Shield,
  Power,
  Wifi,
  WifiOff,
  MapPin,
  Clock,
  Volume2,
  VolumeX,
  AlertTriangle,
  Ambulance,
  Construction,
  CheckCircle2,
  History,
  Settings,
  LogOut,
  ChevronRight,
  Timer,
  Hospital,
  Navigation,
  Play,
  Square,
  Map,
} from "lucide-react"
import { LiveMap } from "@/components/live-map"

interface AmbulanceData {
  id: string
  destination: string
  eta: string
  direction: string
  position: { lat: number; lng: number }
}

interface AlertLogEntry {
  id: string
  timestamp: Date
  type: "ambulance_enter" | "ambulance_leave" | "road_blocked" | "road_cleared"
  ambulanceId?: string
}

interface DashboardProps {
  onLogout: () => void
}

export function Dashboard({ onLogout }: DashboardProps) {
  const [dutyStatus, setDutyStatus] = useState(false)
  const [isOnline, setIsOnline] = useState(true)
  const [lastUpdate, setLastUpdate] = useState(new Date())
  const [isMuted, setIsMuted] = useState(false)
  const [alertActive, setAlertActive] = useState(false)
  const [alertAcknowledged, setAlertAcknowledged] = useState(false)
  const [ambulanceData, setAmbulanceData] = useState<AmbulanceData | null>(null)
  const [timeInRange, setTimeInRange] = useState(0)
  const [alertLog, setAlertLog] = useState<AlertLogEntry[]>([])
  const [roadBlocked, setRoadBlocked] = useState(false)
  const [showSettings, setShowSettings] = useState(false)
  const [userData, setUserData] = useState<{ fullName: string; zone: string; badgeId: string } | null>(null)
  const [policePosition] = useState({ lat: 23.8103, lng: 90.4125 }) // Default position (can be updated with GPS)
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  // Load user data
  useEffect(() => {
    const storedData = localStorage.getItem("policeOfficerData")
    if (storedData) {
      const data = JSON.parse(storedData)
      setUserData({
        fullName: data.fullName,
        zone: data.zone,
        badgeId: data.badgeId,
      })
    }

    // Load duty status
    const savedDutyStatus = localStorage.getItem("dutyStatus")
    if (savedDutyStatus === "true") {
      setDutyStatus(true)
    }

    // Load alert log
    const savedLog = localStorage.getItem("alertLog")
    if (savedLog) {
      setAlertLog(JSON.parse(savedLog).map((entry: AlertLogEntry) => ({
        ...entry,
        timestamp: new Date(entry.timestamp),
      })))
    }
  }, [])

  // Network status monitoring
  useEffect(() => {
    setIsOnline(navigator.onLine)
    const handleOnline = () => setIsOnline(true)
    const handleOffline = () => setIsOnline(false)
    window.addEventListener("online", handleOnline)
    window.addEventListener("offline", handleOffline)
    return () => {
      window.removeEventListener("online", handleOnline)
      window.removeEventListener("offline", handleOffline)
    }
  }, [])

  // Update timestamp every minute
  useEffect(() => {
    const interval = setInterval(() => {
      setLastUpdate(new Date())
    }, 60000)
    return () => clearInterval(interval)
  }, [])

  // Save duty status
  useEffect(() => {
    localStorage.setItem("dutyStatus", dutyStatus.toString())
  }, [dutyStatus])

  // Save alert log
  useEffect(() => {
    localStorage.setItem("alertLog", JSON.stringify(alertLog))
  }, [alertLog])

  // Timer for ambulance in range
  useEffect(() => {
    if (alertActive && !roadBlocked) {
      timerRef.current = setInterval(() => {
        setTimeInRange((prev) => prev + 1)
      }, 1000)
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current)
      }
    }
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current)
      }
    }
  }, [alertActive, roadBlocked])

  // Vibration pattern
  const triggerVibration = useCallback(() => {
    if ("vibrate" in navigator) {
      // Continuous vibration pattern for emergency
      navigator.vibrate([300, 100, 300, 100, 500, 200, 300, 100, 300])
    }
  }, [])

  // Play alert sound
  const playAlertSound = useCallback(() => {
    if (!isMuted && audioRef.current) {
      audioRef.current.loop = true
      audioRef.current.play().catch(() => {
        // Audio autoplay may be blocked
      })
    }
  }, [isMuted])

  // Stop alert sound
  const stopAlertSound = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause()
      audioRef.current.currentTime = 0
    }
  }, [])

  // Simulate ambulance entering
  const simulateAmbulanceEntering = useCallback(() => {
    if (!dutyStatus) return

    const directions = ["North", "South", "East", "West"]
    const selectedDirection = directions[Math.floor(Math.random() * 4)]

    // Calculate ambulance start position based on direction
    let ambLat = policePosition.lat
    let ambLng = policePosition.lng
    const offset = 0.005

    switch (selectedDirection) {
      case "North":
        ambLat = policePosition.lat + offset
        break
      case "South":
        ambLat = policePosition.lat - offset
        break
      case "East":
        ambLng = policePosition.lng + offset
        break
      case "West":
        ambLng = policePosition.lng - offset
        break
    }

    const mockAmbulance: AmbulanceData = {
      id: `AMB-${Math.floor(1000 + Math.random() * 9000)}`,
      destination: ["City General Hospital", "Metro Medical Center", "Regional Emergency Center", "National Health Institute"][
        Math.floor(Math.random() * 4)
      ],
      eta: `${Math.floor(2 + Math.random() * 5)} min`,
      direction: selectedDirection,
      position: { lat: ambLat, lng: ambLng },
    }

    setAmbulanceData(mockAmbulance)
    setAlertActive(true)
    setAlertAcknowledged(false)
    setRoadBlocked(false)
    setTimeInRange(0)
    triggerVibration()
    playAlertSound()

    setAlertLog((prev) => [
      {
        id: Date.now().toString(),
        timestamp: new Date(),
        type: "ambulance_enter",
        ambulanceId: mockAmbulance.id,
      },
      ...prev.slice(0, 19),
    ])
  }, [dutyStatus, policePosition, triggerVibration, playAlertSound])

  // Simulate ambulance leaving
  const simulateAmbulanceLeaving = useCallback(() => {
    if (!alertActive) return

    setAlertActive(false)
    setRoadBlocked(false)
    stopAlertSound()

    if (ambulanceData) {
      setAlertLog((prev) => [
        {
          id: Date.now().toString(),
          timestamp: new Date(),
          type: "ambulance_leave",
          ambulanceId: ambulanceData.id,
        },
        ...prev.slice(0, 19),
      ])
    }

    setAmbulanceData(null)
    setTimeInRange(0)
  }, [alertActive, ambulanceData, stopAlertSound])

  // Handle road blocked - send notification to ambulance
  const handleRoadBlocked = () => {
    setRoadBlocked(true)
    stopAlertSound()

    if (ambulanceData) {
      setAlertLog((prev) => [
        {
          id: Date.now().toString(),
          timestamp: new Date(),
          type: "road_blocked",
          ambulanceId: ambulanceData.id,
        },
        ...prev.slice(0, 19),
      ])
    }

    // Vibrate to confirm action
    if ("vibrate" in navigator) {
      navigator.vibrate([100, 50, 100])
    }
  }

  // Handle road cleared
  const handleRoadCleared = () => {
    simulateAmbulanceLeaving()

    setAlertLog((prev) => [
      {
        id: Date.now().toString(),
        timestamp: new Date(),
        type: "road_cleared",
        ambulanceId: ambulanceData?.id,
      },
      ...prev.slice(0, 19),
    ])
  }

  // Acknowledge alert (stops flashing)
  const acknowledgeAlert = () => {
    setAlertAcknowledged(true)
  }

  // Test vibration
  const testVibration = () => {
    triggerVibration()
  }

  // Test audio
  const testAudio = () => {
    if (audioRef.current) {
      audioRef.current.play().then(() => {
        setTimeout(() => {
          if (audioRef.current) {
            audioRef.current.pause()
            audioRef.current.currentTime = 0
          }
        }, 2000)
      }).catch(() => {
        // Audio autoplay may be blocked
      })
    }
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, "0")}`
  }

  const formatLogTime = (date: Date) => {
    return date.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  const getLogEntryText = (entry: AlertLogEntry) => {
    switch (entry.type) {
      case "ambulance_enter":
        return `${entry.ambulanceId} entered your range`
      case "ambulance_leave":
        return `${entry.ambulanceId} passed through`
      case "road_blocked":
        return `Road blocked - ${entry.ambulanceId} rerouted`
      case "road_cleared":
        return `Road cleared for ${entry.ambulanceId}`
      default:
        return "Unknown event"
    }
  }

  return (
    <div
      className={`min-h-screen transition-colors duration-300 ${alertActive && !roadBlocked
          ? "bg-emergency/10"
          : dutyStatus
            ? "bg-background"
            : "bg-muted"
        }`}
    >
      {/* Audio element for siren */}
      <audio
        ref={audioRef}
        src="data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2teleG5KQm2X2Oejdi4IP4za0aFkLQk8ftC/k04eA0WIyraGOwkCRJDNqXMvAgRUntmvfjoHCV2l4aqESxwFaLXuqYlRHAZotOmefCwAClu7+p5/Mg0HULzykmwhABdg1v2NaBsCHW/g+H1aDwhPk+7YYTECL4rv2FYuAC+Q+NZQJwAvkPjWUCcAL5D41lAnAC+Q+NZQJwAvkPjWUCcAL5D41lAnADCQ99NMIAA1l/7NRhgAN5wC0EARADqhCMw5CgA/pyLILgIDRa0swyUABUu0McAcAAlSuzbCFgAMWMLAyg8ADGHHyMgIAA9pzc/GBAAN"
      />

      {/* Alert Flashing Overlay */}
      {alertActive && !alertAcknowledged && !roadBlocked && (
        <div
          className="fixed inset-0 bg-emergency/20 animate-pulse pointer-events-none z-10"
          style={{ animationDuration: "0.5s" }}
        />
      )}

      {/* Header */}
      <header className="sticky top-0 z-20 bg-card border-b-2 border-border shadow-sm">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center">
                <Shield className="w-6 h-6 text-primary-foreground" />
              </div>
              <div>
                <h1 className="font-bold text-lg text-foreground leading-tight">
                  {userData?.fullName || "Officer"}
                </h1>
                <p className="text-sm text-muted-foreground">{userData?.zone || "Zone"}</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {/* Network Status */}
              <Badge
                variant="outline"
                className={`${isOnline ? "border-safe text-safe" : "border-warning text-warning-foreground"
                  }`}
              >
                {isOnline ? <Wifi className="w-3 h-3 mr-1" /> : <WifiOff className="w-3 h-3 mr-1" />}
                {isOnline ? "Online" : "Offline"}
              </Badge>

              {/* Settings */}
              <Sheet open={showSettings} onOpenChange={setShowSettings}>
                <SheetTrigger asChild>
                  <Button variant="outline" size="icon" className="h-10 w-10 bg-transparent">
                    <Settings className="w-5 h-5" />
                  </Button>
                </SheetTrigger>
                <SheetContent>
                  <SheetHeader>
                    <SheetTitle>Settings</SheetTitle>
                    <SheetDescription>Configure your alert preferences</SheetDescription>
                  </SheetHeader>
                  <div className="space-y-6 pt-6">
                    {/* Sound Toggle */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        {isMuted ? (
                          <VolumeX className="w-5 h-5 text-muted-foreground" />
                        ) : (
                          <Volume2 className="w-5 h-5 text-primary" />
                        )}
                        <Label htmlFor="sound-toggle" className="font-medium">
                          Alert Sound
                        </Label>
                      </div>
                      <Switch
                        id="sound-toggle"
                        checked={!isMuted}
                        onCheckedChange={(checked) => setIsMuted(!checked)}
                      />
                    </div>

                    {/* Test Buttons */}
                    <div className="space-y-3">
                      <Label className="font-medium">Test Controls</Label>
                      <div className="grid grid-cols-2 gap-3">
                        <Button variant="outline" onClick={testVibration} className="h-12 bg-transparent">
                          <Play className="w-4 h-4 mr-2" />
                          Vibration
                        </Button>
                        <Button variant="outline" onClick={testAudio} className="h-12 bg-transparent">
                          <Volume2 className="w-4 h-4 mr-2" />
                          Audio
                        </Button>
                      </div>
                    </div>

                    {/* Logout */}
                    <Button
                      variant="destructive"
                      onClick={onLogout}
                      className="w-full h-14 text-lg font-bold mt-8"
                    >
                      <LogOut className="w-5 h-5 mr-2" />
                      Logout
                    </Button>
                  </div>
                </SheetContent>
              </Sheet>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6 space-y-6">
        {/* Duty Status Toggle */}
        <Card className={`border-2 ${dutyStatus ? "border-safe" : "border-muted-foreground/30"}`}>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div
                  className={`w-14 h-14 rounded-full flex items-center justify-center ${dutyStatus ? "bg-safe" : "bg-muted"
                    }`}
                >
                  <Power className={`w-7 h-7 ${dutyStatus ? "text-safe-foreground" : "text-muted-foreground"}`} />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-foreground">Duty Status</h2>
                  <p className={`text-sm font-medium ${dutyStatus ? "text-safe" : "text-muted-foreground"}`}>
                    {dutyStatus ? "ON DUTY - System Active" : "OFF DUTY - System Disabled"}
                  </p>
                </div>
              </div>
              <Switch
                checked={dutyStatus}
                onCheckedChange={(checked) => {
                  setDutyStatus(checked)
                  if (!checked && alertActive) {
                    simulateAmbulanceLeaving()
                  }
                }}
                className="scale-150"
              />
            </div>
          </CardContent>
        </Card>

        {/* Main Content Area */}
        <div className={`transition-opacity ${dutyStatus ? "opacity-100" : "opacity-50 pointer-events-none"}`}>
          {/* Alert State */}
          {alertActive ? (
            <div className="space-y-4">
              {/* Emergency Banner */}
              <Card
                className={`border-4 ${roadBlocked ? "border-warning bg-warning/10" : "border-emergency bg-emergency/10"
                  }`}
                onClick={acknowledgeAlert}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === "Enter" && acknowledgeAlert()}
              >
                <CardContent className="p-6 text-center">
                  <div
                    className={`inline-flex items-center justify-center w-20 h-20 rounded-full mb-4 ${roadBlocked ? "bg-warning" : "bg-emergency animate-pulse"
                      }`}
                    style={{ animationDuration: "0.5s" }}
                  >
                    {roadBlocked ? (
                      <Construction className="w-10 h-10 text-warning-foreground" />
                    ) : (
                      <AlertTriangle className="w-10 h-10 text-emergency-foreground" />
                    )}
                  </div>
                  <h2
                    className={`text-2xl font-black mb-2 ${roadBlocked ? "text-warning-foreground" : "text-emergency"
                      }`}
                  >
                    {roadBlocked ? "ROAD BLOCKED" : "AMBULANCE APPROACHING"}
                  </h2>
                  <p
                    className={`text-lg font-bold ${roadBlocked ? "text-warning-foreground" : "text-emergency"
                      }`}
                  >
                    {roadBlocked ? "Ambulance notified to take alternate route" : "CLEAR THE ROAD IMMEDIATELY"}
                  </p>
                  {!alertAcknowledged && !roadBlocked && (
                    <p className="text-sm text-muted-foreground mt-2">Tap to acknowledge alert</p>
                  )}
                </CardContent>
              </Card>

              {/* Live Map */}
              <Card className="border-2 border-primary/30">
                <CardHeader className="pb-2">
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <Map className="w-5 h-5 text-primary" />
                    Live Ambulance Tracking
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <LiveMap
                    policePosition={policePosition}
                    ambulancePosition={ambulanceData?.position || null}
                    ambulanceDirection={ambulanceData?.direction || "North"}
                    isActive={alertActive}
                  />
                </CardContent>
              </Card>

              {/* Ambulance Info */}
              {ambulanceData && (
                <Card className="border-2 border-border">
                  <CardHeader className="pb-2">
                    <CardTitle className="flex items-center gap-2 text-lg">
                      <Ambulance className="w-5 h-5 text-emergency" />
                      Ambulance Details
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-muted rounded-lg p-4">
                        <p className="text-sm text-muted-foreground mb-1">Ambulance ID</p>
                        <p className="text-xl font-bold text-foreground">{ambulanceData.id}</p>
                      </div>
                      <div className="bg-muted rounded-lg p-4">
                        <p className="text-sm text-muted-foreground mb-1">Time in Range</p>
                        <p className="text-xl font-bold text-emergency flex items-center gap-1">
                          <Timer className="w-5 h-5" />
                          {formatTime(timeInRange)}
                        </p>
                      </div>
                    </div>
                    <div className="bg-muted rounded-lg p-4">
                      <p className="text-sm text-muted-foreground mb-1 flex items-center gap-1">
                        <Hospital className="w-4 h-4" />
                        Destination
                      </p>
                      <p className="text-lg font-bold text-foreground">{ambulanceData.destination}</p>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-muted rounded-lg p-4">
                        <p className="text-sm text-muted-foreground mb-1">ETA</p>
                        <p className="text-lg font-bold text-foreground">{ambulanceData.eta}</p>
                      </div>
                      <div className="bg-emergency/10 rounded-lg p-4 border border-emergency/30">
                        <p className="text-sm text-muted-foreground mb-1 flex items-center gap-1">
                          <Navigation className="w-4 h-4" />
                          Coming From
                        </p>
                        <p className="text-lg font-bold text-emergency">{ambulanceData.direction}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Action Buttons */}
              <div className="space-y-3">
                {!roadBlocked ? (
                  <Button
                    onClick={handleRoadBlocked}
                    className="w-full h-20 text-xl font-black bg-emergency hover:bg-emergency/90 text-emergency-foreground"
                  >
                    <Construction className="w-8 h-8 mr-3" />
                    ROAD BLOCKED - NOTIFY AMBULANCE
                  </Button>
                ) : null}
                <Button
                  onClick={handleRoadCleared}
                  className="w-full h-20 text-xl font-black bg-safe hover:bg-safe/90 text-safe-foreground"
                >
                  <CheckCircle2 className="w-8 h-8 mr-3" />
                  {roadBlocked ? "AMBULANCE REROUTED" : "ROAD CLEARED - AMBULANCE PASSED"}
                </Button>
              </div>
            </div>
          ) : (
            /* Normal State - All Clear */
            <div className="space-y-6">
              <Card className="border-2 border-safe/30 bg-safe/5">
                <CardContent className="p-8 text-center">
                  <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-safe/20 mb-4">
                    <CheckCircle2 className="w-12 h-12 text-safe" />
                  </div>
                  <h2 className="text-2xl font-bold text-foreground mb-2">All Clear</h2>
                  <p className="text-muted-foreground">No ambulances in your area</p>
                  <p className="text-sm text-muted-foreground mt-4">
                    You will be alerted with vibration and sound when an ambulance approaches
                  </p>
                </CardContent>
              </Card>

              {/* Map Preview */}
              <Card className="border-2 border-border">
                <CardHeader className="pb-2">
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <Map className="w-5 h-5 text-primary" />
                    Your Location
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <LiveMap
                    policePosition={policePosition}
                    ambulancePosition={null}
                    ambulanceDirection="North"
                    isActive={false}
                  />
                </CardContent>
              </Card>
            </div>
          )}

          {/* Status Info */}
          <div className="grid grid-cols-2 gap-4 mt-6">
            <Card>
              <CardContent className="p-4 flex items-center gap-3">
                <MapPin className="w-5 h-5 text-primary shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs text-muted-foreground">Zone</p>
                  <p className="text-sm font-bold text-foreground truncate">
                    {userData?.zone?.split(" - ")[0] || "N/A"}
                  </p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 flex items-center gap-3">
                <Clock className="w-5 h-5 text-primary shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs text-muted-foreground">Last Update</p>
                  <p className="text-sm font-bold text-foreground">
                    {lastUpdate.toLocaleTimeString("en-US", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Alert History */}
          {alertLog.length > 0 && (
            <Card className="mt-6">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <History className="w-5 h-5 text-primary" />
                  Recent Activity
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {alertLog.slice(0, 5).map((entry) => (
                    <div
                      key={entry.id}
                      className="flex items-center gap-3 p-3 bg-muted rounded-lg"
                    >
                      <div
                        className={`w-2 h-2 rounded-full shrink-0 ${entry.type === "ambulance_enter"
                            ? "bg-emergency"
                            : entry.type === "road_blocked"
                              ? "bg-warning"
                              : "bg-safe"
                          }`}
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-foreground truncate">
                          {getLogEntryText(entry)}
                        </p>
                      </div>
                      <p className="text-xs text-muted-foreground shrink-0">
                        {formatLogTime(entry.timestamp)}
                      </p>
                      <ChevronRight className="w-4 h-4 text-muted-foreground shrink-0" />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Demo Controls */}
          <Card className="mt-6 border-dashed border-2 border-primary/30 bg-primary/5">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-lg text-primary">
                <Play className="w-5 h-5" />
                Demo Simulation
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm text-muted-foreground mb-4">
                Test the alert system by simulating an ambulance entering and leaving your area
              </p>
              <div className="grid grid-cols-2 gap-3">
                <Button
                  onClick={simulateAmbulanceEntering}
                  disabled={alertActive || !dutyStatus}
                  className="h-14 bg-emergency hover:bg-emergency/90 text-emergency-foreground font-bold"
                >
                  <Ambulance className="w-5 h-5 mr-2" />
                  Ambulance Enter
                </Button>
                <Button
                  onClick={simulateAmbulanceLeaving}
                  disabled={!alertActive}
                  variant="outline"
                  className="h-14 font-bold bg-transparent border-2"
                >
                  <Square className="w-5 h-5 mr-2" />
                  Ambulance Leave
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
