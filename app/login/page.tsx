
'use client'

import { useState } from 'react'
import { login, signup } from './actions'

export default function LoginPage() {
    const [isLoading, setIsLoading] = useState(false)
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [clientError, setClientError] = useState<string | null>(null)

    // Parse URL search params for server-side errors
    // Note: In Next.js 15, searchParams is a promise, but for client components
    // we can use useSearchParams() hook, or just handle client-side validation primarily.
    // Since we are now a client component (use client), we can use standard React state.

    // However, if we redirect back with ?error=..., we can grab it. 
    // For simplicity and aesthetic, we'll try to keep interaction dynamic.

    const validate = () => {
        if (!email.trim()) {
            setClientError('Email address is required')
            return false
        }
        if (!password.trim()) {
            setClientError('Password is required')
            return false
        }
        setClientError(null)
        return true
    }

    const handleSubmit = async (formData: FormData) => {
        if (!validate()) return

        setIsLoading(true)
        // We let the server action handle the actual request
        // The form action will be triggered automatically by the button
        // But we want to intercept for loading state. 
        // Actually, with server actions passed to formAction, we can't easily intercept *before* 
        // unless we wrap.
    }

    // Wrapper to handle loading state with Server Actions
    const handleLogin = async (formData: FormData) => {
        if (!validate()) return
        setIsLoading(true)
        await login(formData)
        setIsLoading(false)
    }

    const handleSignup = async (formData: FormData) => {
        if (!validate()) return
        setIsLoading(true)
        await signup(formData)
        setIsLoading(false)
    }

    return (
        <div className="flex min-h-screen flex-col items-center justify-center p-4 relative overflow-hidden">
            {/* Background Effects matching Landing Page */}
            <div className="absolute inset-0 z-0">
                <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-indigo-500/10 blur-[120px]" />
                <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] rounded-full bg-purple-500/10 blur-[120px]" />
            </div>

            <div className="w-full max-w-sm space-y-8 glass-card p-8 shadow-2xl relative z-10 animate-slide-up">
                <div className="text-center">
                    <h2 className="text-3xl font-bold tracking-tight text-gradient mb-2">
                        DNEA
                    </h2>
                    <p className="text-sm text-secondary">
                        Sign in to access your dashboard
                    </p>
                </div>

                {clientError && (
                    <div className="bg-red-500/10 border border-red-500/20 p-3 rounded-lg text-red-400 text-sm text-center animate-fade-in flex items-center justify-center gap-2">
                        ⚠️<span>{clientError}</span>
                    </div>
                )}

                {/* We use a URL parameter check for server errors safely inside effect or just simpler: directly read if present
                    For a client component, we use useSearchParams hook 
                */}
                <ServerErrorMessage />

                <form className="mt-8 space-y-6">
                    <div className="space-y-4">
                        <div>
                            <label htmlFor="email" className="block text-xs font-medium text-muted mb-1 uppercase tracking-wider">
                                Email address
                            </label>
                            <input
                                id="email"
                                name="email"
                                type="email"
                                autoComplete="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="input"
                                placeholder="you@example.com"
                            />
                        </div>
                        <div>
                            <label htmlFor="password" className="block text-xs font-medium text-muted mb-1 uppercase tracking-wider">
                                Password
                            </label>
                            <input
                                id="password"
                                name="password"
                                type="password"
                                autoComplete="current-password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="input"
                                placeholder="••••••••"
                            />
                        </div>
                    </div>

                    <div className="space-y-3">
                        <button
                            formAction={handleLogin}
                            disabled={isLoading}
                            className="btn btn-primary w-full relative"
                        >
                            {isLoading ? 'Processing...' : 'Sign in'}
                        </button>
                        <button
                            formAction={handleSignup}
                            disabled={isLoading}
                            className="btn btn-secondary w-full"
                        >
                            Create account
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}

// Separate component to safely use useSearchParams in Suspense boundary if needed, 
// or clean extraction.
import { useSearchParams } from 'next/navigation'
import { Suspense } from 'react'

function ServerErrorMessage() {
    return (
        <Suspense fallback={null}>
            <ErrorMessageContent />
        </Suspense>
    )
}

function ErrorMessageContent() {
    const searchParams = useSearchParams()
    const error = searchParams.get('error')

    if (!error) return null

    return (
        <div className="bg-red-500/10 border border-red-500/20 p-3 rounded-lg text-red-400 text-sm text-center animate-fade-in mt-4">
            {error}
        </div>
    )
}
