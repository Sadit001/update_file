"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { CheckCircle2, Shield, ArrowRight } from "lucide-react"

interface RegistrationSuccessProps {
  onProceedToLogin: () => void
}

export function RegistrationSuccess({ onProceedToLogin }: RegistrationSuccessProps) {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="w-full max-w-lg shadow-xl border-2 border-accent/30 text-center">
        <CardHeader className="space-y-4 pb-4">
          <div className="mx-auto w-24 h-24 bg-accent rounded-full flex items-center justify-center shadow-lg animate-in zoom-in duration-500">
            <CheckCircle2 className="w-14 h-14 text-accent-foreground" />
          </div>
          <CardTitle className="text-3xl font-bold text-accent">
            Registration Complete!
          </CardTitle>
          <CardDescription className="text-lg">
            Your account has been created successfully
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          <div className="bg-muted rounded-lg p-6 space-y-4 text-left">
            <div className="flex items-start gap-3">
              <Shield className="w-6 h-6 text-primary mt-0.5 shrink-0" />
              <div>
                <p className="font-semibold text-foreground">Your credentials are saved locally</p>
                <p className="text-muted-foreground text-sm">
                  Your data is securely stored on this device for offline access
                </p>
              </div>
            </div>
            
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-6 h-6 text-accent mt-0.5 shrink-0" />
              <div>
                <p className="font-semibold text-foreground">Daily login required</p>
                <p className="text-muted-foreground text-sm">
                  {"You'll now login daily with your Badge ID and Password"}
                </p>
              </div>
            </div>
          </div>

          <Button
            onClick={onProceedToLogin}
            className="w-full h-16 text-xl font-bold bg-primary hover:bg-primary/90"
          >
            <span className="flex items-center gap-2">
              Proceed to Login
              <ArrowRight className="w-6 h-6" />
            </span>
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
