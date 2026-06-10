"use client"

import { useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/Button"
import { Input } from "@/components/ui/Input"

type FieldErrors = Partial<Record<"cpf" | "password", string>>

export function LoginForm() {
  const [cpf, setCpf] = useState("")
  const [password, setPassword] = useState("")
  const [errors, setErrors] = useState<FieldErrors>({})
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<string | null>(null)

  async function onSubmit() {
    setLoading(true)
    setErrors({})
    setMessage(null)
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cpf, password }),
      })
      const data = (await res.json()) as { error?: string; fieldErrors?: FieldErrors }
      if (!res.ok) {
        if (data.fieldErrors) setErrors(data.fieldErrors)
        setMessage(data.error ?? "Falha no login")
        return
      }
      window.location.href = "/dashboard"
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="py-6 space-y-5">
      <div className="space-y-1">
        <h1 className="text-2xl font-extrabold">Login</h1>
        <p className="text-sm text-muted">Acesse com CPF + senha</p>
      </div>

      <div className="space-y-4">
        <Input
          label="CPF"
          inputMode="numeric"
          placeholder="000.000.000-00"
          value={cpf}
          onChange={(e) => setCpf(e.target.value)}
          error={errors.cpf}
        />
        <Input
          label="Senha"
          type="password"
          placeholder="••••••••"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={errors.password}
        />
      </div>

      {message ? <div className="text-sm text-red-600">{message}</div> : null}

      <div className="space-y-3">
        <Button full onClick={onSubmit} disabled={loading}>
          {loading ? "Entrando..." : "Entrar"}
        </Button>
        <Link href="/register">
          <Button full variant="secondary">
            Criar conta
          </Button>
        </Link>
      </div>
    </div>
  )
}
