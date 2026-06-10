import { prisma } from "@/lib/prisma"

export class BarberRepository {
  findById(id: string) {
    return prisma.barber.findUnique({
      where: { id },
    })
  }

  listActive() {
    return prisma.barber.findMany({
      where: { active: true },
      orderBy: { name: "asc" },
    })
  }

  listAll() {
    return prisma.barber.findMany({
      orderBy: { name: "asc" },
    })
  }

  create(name: string) {
    return prisma.barber.create({
      data: {
        name,
        active: true,
      },
    })
  }

  setActive(id: string, active: boolean) {
    return prisma.barber.update({
      where: { id },
      data: { active },
    })
  }
}