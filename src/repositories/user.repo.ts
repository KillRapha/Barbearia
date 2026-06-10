import { prisma } from "@/lib/prisma"

export const userRepo = {
  findByCpf: (cpf: string) => prisma.user.findUnique({ where: { cpf } }),
  findById: (id: string) => prisma.user.findUnique({ where: { id } }),
  create: (data: { name: string; cpf: string; passwordHash: string }) =>
    prisma.user.create({ data }),
}
