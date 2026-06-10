"use client"

import { useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/Button"
import { Input } from "@/components/ui/Input"

type FieldErrors = Partial<Record<"name" | "cpf" | "password", string>>

export function RegisterForm() {
  const [name, setName] = useState("")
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
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, cpf, password }),
      })
      const data = (await res.json()) as { error?: string; fieldErrors?: FieldErrors }
      if (!res.ok) {
        if (data.fieldErrors) setErrors(data.fieldErrors)
        setMessage(data.error ?? "Falha no cadastro")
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
        <h1 className="text-2xl font-extrabold">Criar conta</h1>
        <p className="text-sm text-muted">Cadastro rápido para agendar</p>
      </div>

      <div className="space-y-4">
        <Input label="Nome" placeholder="Seu nome" value={name} onChange={(e) => setName(e.target.value)} error={errors.name} />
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
          placeholder="mínimo 6 caracteres"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={errors.password}
        />
      </div>

      {message ? <div className="text-sm text-red-600">{message}</div> : null}

      <div className="space-y-3">
        <Button full onClick={onSubmit} disabled={loading}>
          {loading ? "Criando..." : "Criar conta"}
        </Button>
        <Link href="/login">
          <Button full variant="secondary">
            Voltar para login
          </Button>
        </Link>
      </div>
    </div>
  )
}
