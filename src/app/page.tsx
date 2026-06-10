import Link from "next/link"
import { PhoneFrame } from "@/components/layout/PhoneFrame"
import { Button } from "@/components/ui/Button"

export default function HomePage() {
  return (
    <PhoneFrame>
      <div className="flex flex-col items-center gap-6 py-10">
        <div className="flex flex-col items-center gap-3">
          <div className="h-20 w-20 rounded-full bg-accent/30 flex items-center justify-center">
            <span className="text-3xl">🧔</span>
          </div>
          <div className="text-center">
            <p className="text-xs tracking-widest text-muted">THE</p>
            <h1 className="text-3xl font-extrabold">BARBER</h1>
            <p className="text-xs text-muted">Get the best haircut here</p>
          </div>
        </div>

        <div className="w-full space-y-3">
          <Link href="/dashboard">
            <Button full>Book Now</Button>
          </Link>
          <Link href="/login">
            <Button full variant="secondary">
              Login
            </Button>
          </Link>
        </div>

        <p className="text-center text-xs text-muted">
          Mobile-first • CPF + senha • Agendamento rápido
        </p>
      </div>
    </PhoneFrame>
  )
}
