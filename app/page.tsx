"use client"

import { useState, useEffect } from "react"
import { RegistrationForm } from "@/components/registration-form"
import { RegistrationSuccess } from "@/components/registration-success"
import { LoginScreen } from "@/components/login-screen"
import { Dashboard } from "@/components/dashboard"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Shield, ArrowRight, UserPlus, AlertTriangle } from "lucide-react"

type Screen = "welcome" | "register" | "success" | "login" | "dashboard"

export default function Home() {
  const [currentScreen, setCurrentScreen] = useState<Screen>("welcome")
  const [isRegistered, setIsRegistered] = useState(false)
  const [isLoggedIn, setIsLoggedIn] = useState(false)

  useEffect(() => {
    // Check if user is already registered
    const userData = localStorage.getItem("policeOfficerData")
    if (userData) {
      setIsRegistered(true)
    }

    // Check if user has active login session
    const loginSession = localStorage.getItem("loginSession")
    if (loginSession) {
      const { loggedIn, timestamp } = JSON.parse(loginSession)
      const hoursSinceLogin = (Date.now() - timestamp) / (1000 * 60 * 60)
      if (loggedIn && hoursSinceLogin < 24) {
        setIsLoggedIn(true)
        setCurrentScreen("dashboard")
      }
    }
  }, [])

  const handleLogout = () => {
    localStorage.removeItem("loginSession")
    setIsLoggedIn(false)
    setCurrentScreen("welcome")
  }

  // Dashboard Screen
  if (currentScreen === "dashboard" && isLoggedIn) {
    return <Dashboard onLogout={handleLogout} />
  }

  // Login Screen
  if (currentScreen === "login") {
    return (
      <LoginScreen
        onLoginSuccess={() => {
          setIsLoggedIn(true)
          setCurrentScreen("dashboard")
        }}
        onBackToWelcome={() => setCurrentScreen("welcome")}
      />
    )
  }

  // Registration Form Screen
  if (currentScreen === "register") {
    return (
      <RegistrationForm
        onSuccess={() => {
          setIsRegistered(true)
          setCurrentScreen("success")
        }}
      />
    )
  }

  // Registration Success Screen
  if (currentScreen === "success") {
    return <RegistrationSuccess onProceedToLogin={() => setCurrentScreen("login")} />
  }

  // Welcome Screen
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="w-full max-w-lg shadow-xl border-2 border-primary/20">
        <CardHeader className="text-center space-y-4 pb-6">
          <div className="mx-auto w-24 h-24 bg-primary rounded-full flex items-center justify-center shadow-lg">
            <Shield className="w-14 h-14 text-primary-foreground" />
          </div>
          <CardTitle className="text-3xl font-bold text-primary text-balance">
            Traffic Police Alert System
          </CardTitle>
          <CardDescription className="text-lg">
            Real-time ambulance alerts for traffic officers
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          <div className="bg-muted rounded-lg p-5 space-y-3">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-6 h-6 text-amber-600 mt-0.5 shrink-0" />
              <div>
                <p className="font-semibold text-foreground">One-time registration required</p>
                <p className="text-muted-foreground text-sm">
                  First-time users need to register with their Badge ID and personal details
                </p>
              </div>
            </div>
          </div>

          {isRegistered ? (
            <div className="space-y-3">
              <Button
                onClick={() => setCurrentScreen("login")}
                className="w-full h-16 text-xl font-bold bg-primary hover:bg-primary/90"
              >
                <span className="flex items-center gap-2">
                  <Shield className="w-6 h-6" />
                  Login to Continue
                </span>
              </Button>
              <Button
                onClick={() => setCurrentScreen("register")}
                variant="outline"
                className="w-full h-14 text-lg bg-transparent"
              >
                <span className="flex items-center gap-2">
                  <UserPlus className="w-5 h-5" />
                  Register New Account
                </span>
              </Button>
            </div>
          ) : (
            <Button
              onClick={() => setCurrentScreen("register")}
              className="w-full h-16 text-xl font-bold bg-primary hover:bg-primary/90"
            >
              <span className="flex items-center gap-2">
                Get Started
                <ArrowRight className="w-6 h-6" />
              </span>
            </Button>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
