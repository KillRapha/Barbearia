import { requireAdmin } from "@/lib/authz"
import { BarberService } from "@/services/barber.service"
import { createBarberSchema } from "@/validators/barber.validators"

function toStatus(message: string): number {
  if (message === "UNAUTHORIZED") return 401
  if (message === "FORBIDDEN") return 403
  return 400
}

export async function GET(): Promise<Response> {
  try {
    const service = new BarberService()
    const data = await service.listAll()

    return Response.json({ ok: true, data })
  } catch (err) {
    const message = err instanceof Error ? err.message : "Erro"

    return Response.json(
      { ok: false, message },
      { status: 400 }
    )
  }
}

export async function POST(req: Request): Promise<Response> {
  try {
    await requireAdmin()

    const body = await req.json()
    const input = createBarberSchema.parse(body)

    const service = new BarberService()
    const barber = await service.createBarber(input.name)

    return Response.json(
      { ok: true, barber },
      { status: 201 }
    )
  } catch (err) {
    const message = err instanceof Error ? err.message : "Erro"

    return Response.json(
      { ok: false, message },
      { status: toStatus(message) }
    )
  }
}
