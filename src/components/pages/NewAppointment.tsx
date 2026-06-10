"use client"

import { useEffect, useMemo, useState } from "react"
import { useSearchParams } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/Button"
import { Card } from "@/components/ui/Card"
import type { BarberListItem } from "@/types/barbers"
import type { ServiceItem } from "@/types/services"
import type { AvailabilityResponse } from "@/types/availability"
import { minutesToHHmm, toISODateOnly } from "@/lib/date"

type Step = "service" | "details" | "confirm"

function money(cents: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(cents / 100)
}

export function NewAppointment() {
  const search = useSearchParams()
  const preselectedBarberId = search.get("barberId") ?? ""

  const [step, setStep] = useState<Step>("service")
  const [services, setServices] = useState<ServiceItem[]>([])
  const [barbers, setBarbers] = useState<BarberListItem[]>([])
  const [serviceId, setServiceId] = useState("")
  const [barberId, setBarberId] = useState(preselectedBarberId)
  const [date, setDate] = useState(() => toISODateOnly(new Date()))
  const [slots, setSlots] = useState<AvailabilityResponse["slots"]>([])
  const [startMin, setStartMin] = useState<number | null>(null)
  const [loadingSlots, setLoadingSlots] = useState(false)
  const [message, setMessage] = useState<string | null>(null)

  useEffect(() => {
    async function loadInitialData() {
      try {
        const [bRes, sRes] = await Promise.all([
          fetch("/api/barbers"),
          fetch("/api/services"),
        ])

        const bData = await bRes.json()
        const sData = await sRes.json()

        const barberList = Array.isArray(bData.data)
          ? bData.data
          : Array.isArray(bData.barbers)
          ? bData.barbers
          : []

        const serviceList = Array.isArray(sData.data)
          ? sData.data
          : Array.isArray(sData.services)
          ? sData.services
          : []

        setBarbers(barberList)
        setServices(serviceList)
      } catch (error) {
        console.error(error)
        setBarbers([])
        setServices([])
        setMessage("Erro ao carregar dados iniciais.")
      }
    }

    loadInitialData()
  }, [])

  const service = useMemo(() => {
    return services.find((s) => s.id === serviceId) ?? null
  }, [services, serviceId])

  const barber = useMemo(() => {
    return barbers.find((b) => b.id === barberId) ?? null
  }, [barbers, barberId])

  useEffect(() => {
    async function loadAvailability() {
      if (!barberId) {
        setSlots([])
        return
      }

      try {
        setLoadingSlots(true)
        setStartMin(null)
        setMessage(null)

        const url = new URL("/api/availability", window.location.origin)
        url.searchParams.set("barberId", barberId)
        url.searchParams.set("date", date)

        const res = await fetch(url.toString())
        const data = await res.json()

        if (!res.ok) {
          setSlots([])
          setMessage(data.error ?? "Falha ao carregar horários")
          return
        }

        setSlots(Array.isArray(data.slots) ? data.slots : [])
      } catch {
        setSlots([])
        setMessage("Erro ao carregar horários.")
      } finally {
        setLoadingSlots(false)
      }
    }

    loadAvailability()
  }, [barberId, date])

  async function confirm() {
    if (!serviceId || !barberId || startMin === null) {
      setMessage("Selecione serviço, barbeiro e horário.")
      return
    }

    try {
      setMessage(null)

      const res = await fetch("/api/appointments", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          serviceId,
          barberId,
          date,
          startMin,
        }),
      })

      const data = await res.json()

      if (!res.ok) {
        setMessage(data.error ?? "Não foi possível agendar.")
        return
      }

      window.location.href = "/appointments"
    } catch {
      setMessage("Erro ao criar agendamento.")
    }
  }

  return (
    <div className="py-5 space-y-5">
      <div className="flex items-center justify-between">
        <Link href="/dashboard" className="text-sm font-semibold">
          ← Voltar
        </Link>

        <div className="text-xs text-muted">
          Novo agendamento
        </div>
      </div>

      <div className="space-y-3">
        <h1 className="text-xl font-extrabold">
          Categories
        </h1>

        <div className="flex gap-2 overflow-x-auto pb-1">
          <span className="text-xs font-semibold rounded-full bg-brand text-white px-3 py-1">
            Services
          </span>

          <span className="text-xs font-semibold rounded-full bg-white border border-line px-3 py-1">
            Price
          </span>

          <span className="text-xs font-semibold rounded-full bg-white border border-line px-3 py-1">
            Promo
          </span>

          <span className="text-xs font-semibold rounded-full bg-white border border-line px-3 py-1">
            Place
          </span>
        </div>

        <div className="grid grid-cols-3 gap-3">
          {services.map((s) => {
            const active = s.id === serviceId

            return (
              <button
                key={s.id}
                onClick={() => setServiceId(s.id)}
                className={[
                  "rounded-xl2 border p-3 text-left",
                  active
                    ? "border-brand bg-brand/5"
                    : "border-line bg-white",
                ].join(" ")}
              >
                <div className="text-2xl">
                  {s.code === "HAIRCUT"
                    ? "✂️"
                    : s.code === "BEARD"
                    ? "🧔"
                    : "🪒"}
                </div>

                <div className="mt-2">
                  <p className="text-xs font-extrabold leading-tight">
                    {s.name}
                  </p>

                  <p className="text-[11px] text-muted">
                    {s.durationMin} min
                  </p>
                </div>
              </button>
            )
          })}
        </div>

        <div className="pt-1">
          <Button
            full
            variant="secondary"
            onClick={() => setStep("details")}
          >
            Load more
          </Button>
        </div>
      </div>

      <Card className="p-4 space-y-4">
        <div>
          <h2 className="font-extrabold">
            Your order
          </h2>

          <p className="text-xs text-muted">
            Select service • barber • schedule
          </p>
        </div>

        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs text-muted">
              Serviço
            </p>

            <p className="font-bold truncate">
              {service ? service.name : "Selecione um serviço"}
            </p>
          </div>

          <div className="text-right">
            <p className="text-xs text-muted">
              Valor
            </p>

            <p className="font-extrabold">
              {service ? money(service.priceCents) : "—"}
            </p>
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-xs text-muted">
            Select barber
          </p>

          <select
            className="w-full rounded-xl border border-line bg-white px-4 py-3 text-sm"
            value={barberId}
            onChange={(e) => setBarberId(e.target.value)}
          >
            <option value="">
              Selecione...
            </option>

            {barbers.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <p className="text-xs text-muted">
            Select schedule
          </p>

          <input
            type="date"
            className="w-full rounded-xl border border-line bg-white px-4 py-3 text-sm"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </div>

        <div className="space-y-2">
          {loadingSlots ? (
            <p className="text-sm text-muted">
              Carregando horários...
            </p>
          ) : slots.length === 0 ? (
            <p className="text-sm text-muted">
              Sem horários disponíveis.
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              {slots.slice(0, 6).map((s) => {
                const active = startMin === s.startMin

                return (
                  <button
                    key={s.startMin}
                    onClick={() => setStartMin(s.startMin)}
                    className={[
                      "rounded-xl border px-3 py-2 text-sm font-semibold",
                      active
                        ? "border-brand bg-brand text-white"
                        : "border-line bg-white",
                    ].join(" ")}
                  >
                    {s.label}
                  </button>
                )
              })}
            </div>
          )}

          {barber && startMin !== null && (
            <p className="text-xs text-muted">
              {barber.name} • {date} • {minutesToHHmm(startMin)}
            </p>
          )}
        </div>

        {message && (
          <div className="text-sm text-red-600">
            {message}
          </div>
        )}

        <Button
          full
          onClick={confirm}
          disabled={!serviceId || !barberId || startMin === null}
        >
          Confirmar agendamento
        </Button>
      </Card>
    </div>
  )
}