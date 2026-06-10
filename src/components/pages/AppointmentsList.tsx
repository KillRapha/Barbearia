"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Card } from "@/components/ui/Card"
import { Button } from "@/components/ui/Button"
import type { AppointmentListItem } from "@/types/appointments"
import { minutesToHHmm } from "@/lib/date"

function money(cents: number): string {
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(cents / 100)
}

export function AppointmentsList() {
  const [items, setItems] = useState<AppointmentListItem[]>([])
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState<string | null>(null)

  async function load() {
    setLoading(true)
    setMessage(null)
    const res = await fetch("/api/appointments")
    const data = (await res.json()) as { items?: AppointmentListItem[]; error?: string }
    if (!res.ok) setMessage(data.error ?? "Falha ao carregar")
    setItems(data.items ?? [])
    setLoading(false)
  }

  useEffect(() => {
    load()
  }, [])

  async function cancel(id: string) {
    setMessage(null)
    const res = await fetch(`/api/appointments/${encodeURIComponent(id)}/cancel`, { method: "POST" })
    const data = (await res.json()) as { error?: string }
    if (!res.ok) {
      setMessage(data.error ?? "Não foi possível cancelar.")
      return
    }
    await load()
  }

  return (
    <div className="py-5 space-y-5">
      <div className="flex items-center justify-between">
        <Link href="/dashboard" className="text-sm font-semibold">← Voltar</Link>
        <Link href="/api/auth/logout" className="text-sm font-semibold">Sair</Link>
      </div>

      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-xl font-extrabold">Meus agendamentos</h1>
          <p className="text-sm text-muted">Gerencie e cancele se precisar</p>
        </div>
        <Link href="/appointments/new">
          <Button className="px-3 py-2">Novo</Button>
        </Link>
      </div>

      {message ? <div className="text-sm text-red-600">{message}</div> : null}

      {loading ? (
        <Card className="p-4"><p className="text-sm text-muted">Carregando...</p></Card>
      ) : items.length === 0 ? (
        <Card className="p-4 space-y-3">
          <p className="text-sm text-muted">Você ainda não tem agendamentos.</p>
          <Link href="/appointments/new"><Button full>Agendar agora</Button></Link>
        </Card>
      ) : (
        <div className="space-y-3">
          {items.map((a) => (
            <Card key={a.id} className="p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-extrabold truncate">{a.serviceName}</p>
                  <p className="text-xs text-muted truncate">{a.barberName}</p>
                  <p className="text-sm font-semibold">
                    {a.date} • {minutesToHHmm(a.startMin)} ({a.durationMin} min)
                  </p>
                  <p className="text-sm font-extrabold">{money(a.totalPriceCents)}</p>
                </div>
                <div className="text-right space-y-2">
                  <span
                    className={[
                      "inline-block rounded-full px-2 py-1 text-[11px] font-bold",
                      a.status === "SCHEDULED" ? "bg-brand text-white" : "bg-line text-muted",
                    ].join(" ")}
                  >
                    {a.status === "SCHEDULED" ? "Ativo" : "Cancelado"}
                  </span>
                  {a.status === "SCHEDULED" ? (
                    <Button variant="secondary" className="px-3 py-2" onClick={() => cancel(a.id)}>
                      Cancelar
                    </Button>
                  ) : null}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
