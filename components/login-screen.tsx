"use client"

import React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp"
import {
  Shield,
  BadgeCheck,
  Lock,
  Eye,
  EyeOff,
  AlertCircle,
  Wifi,
  WifiOff,
  ArrowLeft,
  Phone,
  CheckCircle2,
} from "lucide-react"

interface LoginScreenProps {
  onLoginSuccess: () => void
  onBackToWelcome: () => void
}

export function LoginScreen({ onLoginSuccess, onBackToWelcome }: LoginScreenProps) {
  const [badgeId, setBadgeId] = useState("")
  const [password, setPassword] = useState("")
  const [rememberMe, setRememberMe] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [isOnline, setIsOnline] = useState(true)
  const [showForgotPassword, setShowForgotPassword] = useState(false)
  const [otpSent, setOtpSent] = useState(false)
  const [otp, setOtp] = useState("")
  const [otpVerified, setOtpVerified] = useState(false)
  const [newPassword, setNewPassword] = useState("")
  const [maskedPhone, setMaskedPhone] = useState("")

  useEffect(() => {
    // Check network status
    setIsOnline(navigator.onLine)
    const handleOnline = () => setIsOnline(true)
    const handleOffline = () => setIsOnline(false)
    window.addEventListener("online", handleOnline)
    window.addEventListener("offline", handleOffline)

    // Check for remembered login
    const rememberedLogin = localStorage.getItem("rememberedLogin")
    if (rememberedLogin) {
      const { badgeId: savedBadgeId, timestamp } = JSON.parse(rememberedLogin)
      const hoursSinceLogin = (Date.now() - timestamp) / (1000 * 60 * 60)
      if (hoursSinceLogin < 24) {
        setBadgeId(savedBadgeId)
        setRememberMe(true)
      } else {
        localStorage.removeItem("rememberedLogin")
      }
    }

    return () => {
      window.removeEventListener("online", handleOnline)
      window.removeEventListener("offline", handleOffline)
    }
  }, [])

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setIsLoading(true)

    // Simulate network delay
    await new Promise((resolve) => setTimeout(resolve, 1000))

    // Get stored credentials
    const userData = localStorage.getItem("policeOfficerData")
    const storedAuth = localStorage.getItem("policeAuth")

    if (!userData || !storedAuth) {
      setError("No registered account found. Please register first.")
      setIsLoading(false)
      return
    }

    const { badgeId: storedBadgeId } = JSON.parse(userData)
    const storedPassword = atob(storedAuth)

    if (badgeId !== storedBadgeId) {
      setError("Invalid Badge ID. Please check and try again.")
      setIsLoading(false)
      return
    }

    if (password !== storedPassword) {
      setError("Incorrect password. Please try again.")
      setIsLoading(false)
      return
    }

    // Save remember me preference
    if (rememberMe) {
      localStorage.setItem(
        "rememberedLogin",
        JSON.stringify({ badgeId, timestamp: Date.now() })
      )
    } else {
      localStorage.removeItem("rememberedLogin")
    }

    // Store login session
    localStorage.setItem(
      "loginSession",
      JSON.stringify({ loggedIn: true, timestamp: Date.now() })
    )

    setIsLoading(false)
    onLoginSuccess()
  }

  const handleForgotPassword = () => {
    const userData = localStorage.getItem("policeOfficerData")
    if (userData) {
      const { contactNumber } = JSON.parse(userData)
      // Mask phone number for display
      setMaskedPhone(`******${contactNumber.slice(-4)}`)
    }
    setShowForgotPassword(true)
  }

  const handleSendOtp = async () => {
    setIsLoading(true)
    // Simulate OTP sending
    await new Promise((resolve) => setTimeout(resolve, 1500))
    setOtpSent(true)
    setIsLoading(false)
  }

  const handleVerifyOtp = async () => {
    setIsLoading(true)
    // Simulate OTP verification (accept any 6-digit code for demo)
    await new Promise((resolve) => setTimeout(resolve, 1000))
    if (otp.length === 6) {
      setOtpVerified(true)
    }
    setIsLoading(false)
  }

  const handleResetPassword = async () => {
    if (newPassword.length < 6) {
      setError("Password must be at least 6 characters")
      return
    }
    setIsLoading(true)
    await new Promise((resolve) => setTimeout(resolve, 1000))
    // Update stored password
    localStorage.setItem("policeAuth", btoa(newPassword))
    setIsLoading(false)
    setShowForgotPassword(false)
    setOtpSent(false)
    setOtpVerified(false)
    setOtp("")
    setNewPassword("")
    setPassword("")
    setError("")
  }

  const closeForgotPassword = () => {
    setShowForgotPassword(false)
    setOtpSent(false)
    setOtpVerified(false)
    setOtp("")
    setNewPassword("")
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="w-full max-w-lg shadow-xl border-2 border-primary/20">
        <CardHeader className="text-center space-y-3 pb-6">
          {/* Network Status Indicator */}
          <div
            className={`absolute top-4 right-4 flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium ${
              isOnline
                ? "bg-safe/10 text-safe"
                : "bg-warning/10 text-warning-foreground"
            }`}
          >
            {isOnline ? (
              <>
                <Wifi className="w-4 h-4" />
                Online
              </>
            ) : (
              <>
                <WifiOff className="w-4 h-4" />
                Offline
              </>
            )}
          </div>

          <div className="mx-auto w-20 h-20 bg-primary rounded-full flex items-center justify-center shadow-lg">
            <Shield className="w-10 h-10 text-primary-foreground" />
          </div>
          <CardTitle className="text-2xl font-bold text-primary">Officer Login</CardTitle>
          <CardDescription className="text-base">
            Traffic Police Alert System
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-5">
          <form onSubmit={handleLogin} className="space-y-5">
            {/* Badge ID */}
            <div className="space-y-2">
              <Label htmlFor="loginBadgeId" className="text-base font-semibold flex items-center gap-2">
                <BadgeCheck className="w-5 h-5 text-primary" />
                Police Badge ID
              </Label>
              <Input
                id="loginBadgeId"
                type="text"
                inputMode="numeric"
                placeholder="Enter your Badge ID"
                value={badgeId}
                onChange={(e) => {
                  setBadgeId(e.target.value.replace(/\D/g, ""))
                  setError("")
                }}
                className="h-14 text-lg"
                maxLength={8}
              />
            </div>

            {/* Password */}
            <div className="space-y-2">
              <Label htmlFor="loginPassword" className="text-base font-semibold flex items-center gap-2">
                <Lock className="w-5 h-5 text-primary" />
                Password
              </Label>
              <div className="relative">
                <Input
                  id="loginPassword"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value)
                    setError("")
                  }}
                  className="h-14 text-lg pr-12"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground p-1"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            {/* Remember Me & Forgot Password */}
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="rememberMe"
                  checked={rememberMe}
                  onCheckedChange={(checked) => setRememberMe(checked === true)}
                />
                <Label htmlFor="rememberMe" className="text-sm font-medium cursor-pointer">
                  Remember me (24h)
                </Label>
              </div>
              <button
                type="button"
                onClick={handleForgotPassword}
                className="text-sm font-medium text-primary hover:underline"
              >
                Forgot Password?
              </button>
            </div>

            {/* Error Message */}
            {error && (
              <div className="flex items-center gap-2 p-3 bg-destructive/10 border border-destructive/20 rounded-lg text-destructive">
                <AlertCircle className="w-5 h-5 shrink-0" />
                <span className="text-sm font-medium">{error}</span>
              </div>
            )}

            {/* Offline Mode Notice */}
            {!isOnline && (
              <div className="flex items-center gap-2 p-3 bg-warning/10 border border-warning/20 rounded-lg text-warning-foreground">
                <WifiOff className="w-5 h-5 shrink-0" />
                <span className="text-sm">Using cached credentials (offline mode)</span>
              </div>
            )}

            {/* Login Button */}
            <Button
              type="submit"
              disabled={isLoading || !badgeId || !password}
              className="w-full h-16 text-xl font-bold bg-primary hover:bg-primary/90"
            >
              {isLoading ? (
                <span className="flex items-center gap-2">
                  <span className="w-5 h-5 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" />
                  Logging in...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <Shield className="w-6 h-6" />
                  Login
                </span>
              )}
            </Button>
          </form>

          {/* Back to Welcome */}
          <Button
            variant="outline"
            onClick={onBackToWelcome}
            className="w-full h-12 bg-transparent"
          >
            <ArrowLeft className="w-5 h-5 mr-2" />
            Back to Welcome
          </Button>
        </CardContent>
      </Card>

      {/* Forgot Password Dialog */}
      <Dialog open={showForgotPassword} onOpenChange={closeForgotPassword}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-primary">
              {otpVerified ? "Reset Password" : otpSent ? "Enter OTP" : "Forgot Password"}
            </DialogTitle>
            <DialogDescription>
              {otpVerified
                ? "Enter your new password"
                : otpSent
                ? `Enter the 6-digit code sent to ${maskedPhone}`
                : "We will send an OTP to your registered phone number"}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 pt-4">
            {!otpSent && !otpVerified && (
              <>
                <div className="flex items-center gap-3 p-4 bg-muted rounded-lg">
                  <Phone className="w-6 h-6 text-primary" />
                  <div>
                    <p className="font-medium">Registered Phone</p>
                    <p className="text-muted-foreground">{maskedPhone}</p>
                  </div>
                </div>
                <Button
                  onClick={handleSendOtp}
                  disabled={isLoading}
                  className="w-full h-14 text-lg font-bold"
                >
                  {isLoading ? (
                    <span className="flex items-center gap-2">
                      <span className="w-5 h-5 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" />
                      Sending OTP...
                    </span>
                  ) : (
                    "Send OTP"
                  )}
                </Button>
              </>
            )}

            {otpSent && !otpVerified && (
              <>
                <div className="flex justify-center">
                  <InputOTP maxLength={6} value={otp} onChange={setOtp}>
                    <InputOTPGroup>
                      <InputOTPSlot index={0} />
                      <InputOTPSlot index={1} />
                      <InputOTPSlot index={2} />
                      <InputOTPSlot index={3} />
                      <InputOTPSlot index={4} />
                      <InputOTPSlot index={5} />
                    </InputOTPGroup>
                  </InputOTP>
                </div>
                <Button
                  onClick={handleVerifyOtp}
                  disabled={isLoading || otp.length !== 6}
                  className="w-full h-14 text-lg font-bold"
                >
                  {isLoading ? (
                    <span className="flex items-center gap-2">
                      <span className="w-5 h-5 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" />
                      Verifying...
                    </span>
                  ) : (
                    "Verify OTP"
                  )}
                </Button>
                <p className="text-center text-sm text-muted-foreground">
                  {"Didn't receive code?"}{" "}
                  <button
                    type="button"
                    onClick={handleSendOtp}
                    className="text-primary hover:underline font-medium"
                  >
                    Resend
                  </button>
                </p>
              </>
            )}

            {otpVerified && (
              <>
                <div className="flex items-center gap-2 p-3 bg-safe/10 border border-safe/20 rounded-lg text-safe">
                  <CheckCircle2 className="w-5 h-5" />
                  <span className="text-sm font-medium">OTP Verified Successfully</span>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="newPassword" className="text-base font-semibold">
                    New Password
                  </Label>
                  <Input
                    id="newPassword"
                    type="password"
                    placeholder="Minimum 6 characters"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="h-14 text-lg"
                  />
                </div>
                {error && (
                  <p className="text-destructive text-sm flex items-center gap-1">
                    <AlertCircle className="w-4 h-4" />
                    {error}
                  </p>
                )}
                <Button
                  onClick={handleResetPassword}
                  disabled={isLoading || !newPassword}
                  className="w-full h-14 text-lg font-bold"
                >
                  {isLoading ? (
                    <span className="flex items-center gap-2">
                      <span className="w-5 h-5 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" />
                      Updating...
                    </span>
                  ) : (
                    "Update Password"
                  )}
                </Button>
              </>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
