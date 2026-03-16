"use client"

import React from "react"

import { useState, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Shield, Camera, User, Phone, Lock, BadgeCheck, MapPin, Eye, EyeOff, CheckCircle2, AlertCircle } from "lucide-react"

interface FormData {
  badgeId: string
  fullName: string
  password: string
  confirmPassword: string
  zone: string
  contactNumber: string
  photo: string | null
}

interface FormErrors {
  badgeId?: string
  fullName?: string
  password?: string
  confirmPassword?: string
  zone?: string
  contactNumber?: string
}

interface RegistrationFormProps {
  onSuccess: () => void
}

export function RegistrationForm({ onSuccess }: RegistrationFormProps) {
  const [formData, setFormData] = useState<FormData>({
    badgeId: "",
    fullName: "",
    password: "",
    confirmPassword: "",
    zone: "",
    contactNumber: "",
    photo: null,
  })
  const [errors, setErrors] = useState<FormErrors>({})
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const zones = [
    "Zone A - North District",
    "Zone B - South District",
    "Zone C - East District",
    "Zone D - West District",
    "Zone E - Central District",
    "Zone F - Highway Patrol",
  ]

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {}

    // Badge ID validation (6-8 digits)
    if (!formData.badgeId) {
      newErrors.badgeId = "Badge ID is required"
    } else if (!/^\d{6,8}$/.test(formData.badgeId)) {
      newErrors.badgeId = "Badge ID must be 6-8 digits"
    }

    // Full Name validation
    if (!formData.fullName.trim()) {
      newErrors.fullName = "Full name is required"
    } else if (formData.fullName.trim().length < 3) {
      newErrors.fullName = "Name must be at least 3 characters"
    }

    // Password validation (min 6 chars)
    if (!formData.password) {
      newErrors.password = "Password is required"
    } else if (formData.password.length < 6) {
      newErrors.password = "Password must be at least 6 characters"
    }

    // Confirm password validation
    if (!formData.confirmPassword) {
      newErrors.confirmPassword = "Please confirm your password"
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match"
    }

    // Zone validation
    if (!formData.zone) {
      newErrors.zone = "Please select your assigned zone"
    }

    // Contact number validation (10 digits)
    if (!formData.contactNumber) {
      newErrors.contactNumber = "Contact number is required"
    } else if (!/^\d{10}$/.test(formData.contactNumber)) {
      newErrors.contactNumber = "Contact number must be 10 digits"
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleInputChange = (field: keyof FormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    // Clear error when user starts typing
    if (errors[field as keyof FormErrors]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }))
    }
  }

  const handlePhotoCapture = () => {
    fileInputRef.current?.click()
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => {
        setFormData((prev) => ({ ...prev, photo: reader.result as string }))
      }
      reader.readAsDataURL(file)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validateForm()) {
      return
    }

    setIsSubmitting(true)

    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1500))

    // Save to localStorage (as per requirements - local storage for offline capability)
    localStorage.setItem(
      "policeOfficerData",
      JSON.stringify({
        badgeId: formData.badgeId,
        fullName: formData.fullName,
        zone: formData.zone,
        contactNumber: formData.contactNumber,
        photo: formData.photo,
        registeredAt: new Date().toISOString(),
      })
    )

    // Store hashed password separately (in real app, this would be server-side)
    localStorage.setItem("policeAuth", btoa(formData.password))

    setIsSubmitting(false)
    onSuccess()
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="w-full max-w-lg shadow-xl border-2 border-primary/20">
        <CardHeader className="text-center space-y-3 pb-6">
          <div className="mx-auto w-20 h-20 bg-primary rounded-full flex items-center justify-center shadow-lg">
            <Shield className="w-10 h-10 text-primary-foreground" />
          </div>
          <CardTitle className="text-2xl font-bold text-primary">
            Officer Registration
          </CardTitle>
          <CardDescription className="text-base">
            Traffic Police Alert System - One-time Registration
          </CardDescription>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Badge ID */}
            <div className="space-y-2">
              <Label htmlFor="badgeId" className="text-base font-semibold flex items-center gap-2">
                <BadgeCheck className="w-5 h-5 text-primary" />
                Police Badge ID *
              </Label>
              <Input
                id="badgeId"
                type="text"
                inputMode="numeric"
                placeholder="Enter 6-8 digit Badge ID"
                value={formData.badgeId}
                onChange={(e) => handleInputChange("badgeId", e.target.value.replace(/\D/g, ""))}
                className={`h-14 text-lg ${errors.badgeId ? "border-destructive ring-destructive" : ""}`}
                maxLength={8}
              />
              {errors.badgeId && (
                <p className="text-destructive text-sm flex items-center gap-1">
                  <AlertCircle className="w-4 h-4" />
                  {errors.badgeId}
                </p>
              )}
            </div>

            {/* Full Name */}
            <div className="space-y-2">
              <Label htmlFor="fullName" className="text-base font-semibold flex items-center gap-2">
                <User className="w-5 h-5 text-primary" />
                Full Name *
              </Label>
              <Input
                id="fullName"
                type="text"
                placeholder="Enter your full name"
                value={formData.fullName}
                onChange={(e) => handleInputChange("fullName", e.target.value)}
                className={`h-14 text-lg ${errors.fullName ? "border-destructive ring-destructive" : ""}`}
              />
              {errors.fullName && (
                <p className="text-destructive text-sm flex items-center gap-1">
                  <AlertCircle className="w-4 h-4" />
                  {errors.fullName}
                </p>
              )}
            </div>

            {/* Password */}
            <div className="space-y-2">
              <Label htmlFor="password" className="text-base font-semibold flex items-center gap-2">
                <Lock className="w-5 h-5 text-primary" />
                Password *
              </Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Minimum 6 characters"
                  value={formData.password}
                  onChange={(e) => handleInputChange("password", e.target.value)}
                  className={`h-14 text-lg pr-12 ${errors.password ? "border-destructive ring-destructive" : ""}`}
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
              {errors.password && (
                <p className="text-destructive text-sm flex items-center gap-1">
                  <AlertCircle className="w-4 h-4" />
                  {errors.password}
                </p>
              )}
            </div>

            {/* Confirm Password */}
            <div className="space-y-2">
              <Label htmlFor="confirmPassword" className="text-base font-semibold flex items-center gap-2">
                <Lock className="w-5 h-5 text-primary" />
                Confirm Password *
              </Label>
              <div className="relative">
                <Input
                  id="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="Re-enter your password"
                  value={formData.confirmPassword}
                  onChange={(e) => handleInputChange("confirmPassword", e.target.value)}
                  className={`h-14 text-lg pr-12 ${errors.confirmPassword ? "border-destructive ring-destructive" : ""}`}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground p-1"
                  aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                >
                  {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
              {errors.confirmPassword && (
                <p className="text-destructive text-sm flex items-center gap-1">
                  <AlertCircle className="w-4 h-4" />
                  {errors.confirmPassword}
                </p>
              )}
              {formData.password && formData.confirmPassword && formData.password === formData.confirmPassword && (
                <p className="text-accent text-sm flex items-center gap-1">
                  <CheckCircle2 className="w-4 h-4" />
                  Passwords match
                </p>
              )}
            </div>

            {/* Assigned Zone */}
            <div className="space-y-2">
              <Label htmlFor="zone" className="text-base font-semibold flex items-center gap-2">
                <MapPin className="w-5 h-5 text-primary" />
                Assigned Zone *
              </Label>
              <Select value={formData.zone} onValueChange={(value) => handleInputChange("zone", value)}>
                <SelectTrigger className={`h-14 text-lg ${errors.zone ? "border-destructive ring-destructive" : ""}`}>
                  <SelectValue placeholder="Select your zone" />
                </SelectTrigger>
                <SelectContent>
                  {zones.map((zone) => (
                    <SelectItem key={zone} value={zone} className="text-base py-3">
                      {zone}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.zone && (
                <p className="text-destructive text-sm flex items-center gap-1">
                  <AlertCircle className="w-4 h-4" />
                  {errors.zone}
                </p>
              )}
            </div>

            {/* Contact Number */}
            <div className="space-y-2">
              <Label htmlFor="contactNumber" className="text-base font-semibold flex items-center gap-2">
                <Phone className="w-5 h-5 text-primary" />
                Contact Number *
              </Label>
              <Input
                id="contactNumber"
                type="tel"
                inputMode="numeric"
                placeholder="Enter 10 digit mobile number"
                value={formData.contactNumber}
                onChange={(e) => handleInputChange("contactNumber", e.target.value.replace(/\D/g, ""))}
                className={`h-14 text-lg ${errors.contactNumber ? "border-destructive ring-destructive" : ""}`}
                maxLength={10}
              />
              {errors.contactNumber && (
                <p className="text-destructive text-sm flex items-center gap-1">
                  <AlertCircle className="w-4 h-4" />
                  {errors.contactNumber}
                </p>
              )}
            </div>

            {/* Photo Upload (Optional) */}
            <div className="space-y-2">
              <Label className="text-base font-semibold flex items-center gap-2">
                <Camera className="w-5 h-5 text-primary" />
                Profile Photo (Optional)
              </Label>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                capture="user"
                onChange={handleFileChange}
                className="hidden"
              />
              <div className="flex items-center gap-4">
                {formData.photo ? (
                  <div className="relative">
                    <img
                      src={formData.photo || "/placeholder.svg"}
                      alt="Profile preview"
                      className="w-20 h-20 rounded-full object-cover border-2 border-primary"
                    />
                    <button
                      type="button"
                      onClick={() => setFormData((prev) => ({ ...prev, photo: null }))}
                      className="absolute -top-1 -right-1 w-6 h-6 bg-destructive text-destructive-foreground rounded-full flex items-center justify-center text-sm font-bold"
                    >
                      ×
                    </button>
                  </div>
                ) : (
                  <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center border-2 border-dashed border-muted-foreground/30">
                    <User className="w-8 h-8 text-muted-foreground" />
                  </div>
                )}
                <Button
                  type="button"
                  variant="outline"
                  onClick={handlePhotoCapture}
                  className="h-12 px-6 bg-transparent"
                >
                  <Camera className="w-5 h-5 mr-2" />
                  {formData.photo ? "Change Photo" : "Take Photo"}
                </Button>
              </div>
            </div>

            {/* Submit Button */}
            <Button
              type="submit"
              disabled={isSubmitting}
              className="w-full h-16 text-xl font-bold mt-6 bg-primary hover:bg-primary/90"
            >
              {isSubmitting ? (
                <span className="flex items-center gap-2">
                  <span className="w-5 h-5 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" />
                  Registering...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <Shield className="w-6 h-6" />
                  Complete Registration
                </span>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
