"use client"

import { useEffect, useMemo, useState } from "react"
import { useRouter } from "next/navigation"

type BarberCard = {
  id: string
  name: string
  active: boolean
}

type ApiOk<T> = { ok: true; data: T }
type ApiErr = { ok: false; message: string }

function isOk<T>(v: unknown): v is ApiOk<T> {
  return typeof v === "object" && v !== null && (v as { ok?: unknown }).ok === true
}

function isErr(v: unknown): v is ApiErr {
  return typeof v === "object" && v !== null && (v as { ok?: unknown }).ok === false
}

export function Dashboard({ userName }: { userName: string }) {
  const router = useRouter()

  const [barbers, setBarbers] = useState<BarberCard[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)

  const count = useMemo(() => barbers.length, [barbers])

  useEffect(() => {
    let alive = true

    async function load() {
      setLoading(true)
      setError(null)

      try {
        const res = await fetch("/api/barbers", { cache: "no-store" })
        const json: unknown = await res.json()

        if (!alive) return

        if (res.status === 401) {
          router.replace("/login")
          return
        }

        if (res.status === 403) {
          setBarbers([])
          setError("Você não tem permissão para listar barbeiros (ADMIN).")
          return
        }

        if (isOk<BarberCard[]>(json)) {
          setBarbers(Array.isArray(json.data) ? json.data : [])
          return
        }

        if (isErr(json)) {
          setBarbers([])
          setError(json.message)
          return
        }

        setBarbers([])
        setError("Resposta inesperada da API.")
      } catch {
        if (!alive) return
        setBarbers([])
        setError("Falha ao carregar barbeiros.")
      } finally {
        if (!alive) return
        setLoading(false)
      }
    }

    load()
    return () => {
      alive = false
    }
  }, [router])

  return (
    <div className="px-5 pt-6 pb-8">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-zinc-500">Olá!</p>
          <h1 className="text-xl font-semibold text-zinc-900">{userName}</h1>
        </div>

        <button
          onClick={() => router.push("/appointments/new")}
          className="rounded-xl bg-zinc-900 px-4 py-2 text-sm font-semibold text-white active:scale-[0.99]"
        >
          Agendar
        </button>
      </div>

      <div className="mt-5">
        <input
          placeholder="Buscar barbeiro..."
          className="w-full rounded-2xl border border-zinc-200 bg-white px-4 py-3 text-sm outline-none focus:border-zinc-400"
        />
      </div>

      <div className="mt-5 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-zinc-900">Barbeiros disponíveis</h2>
        <span className="text-xs text-zinc-500">{loading ? "Carregando..." : `${count}`}</span>
      </div>

      {error && (
        <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          {error}
        </div>
      )}

      {!loading && barbers.length === 0 && !error && (
        <div className="mt-6 rounded-2xl border border-zinc-200 bg-white px-4 py-5 text-sm text-zinc-600">
          Nenhum barbeiro cadastrado ainda.
          <div className="mt-3">
            <button
              onClick={() => router.push("/admin/barbers")}
              className="rounded-xl bg-zinc-900 px-4 py-2 text-sm font-semibold text-white"
            >
              Cadastrar barbeiro (Admin)
            </button>
          </div>
        </div>
      )}

      <div className="mt-4 space-y-3">
        {barbers.map((b) => (
          <div key={b.id} className="rounded-2xl border border-zinc-200 bg-white p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-zinc-900">{b.name}</p>
                <p className="text-xs text-zinc-500">{b.active ? "Ativo" : "Inativo"}</p>
              </div>

              <button
                onClick={() => router.push(`/appointments/new?barberId=${b.id}`)}
                className="rounded-xl bg-zinc-900 px-4 py-2 text-xs font-semibold text-white"
              >
                Book now
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}