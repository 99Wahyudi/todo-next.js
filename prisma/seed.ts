import { PrismaClient, Role } from "@prisma/client"
import { generateKeyBetween } from "fractional-indexing"
import bcrypt from "bcryptjs"

const db = new PrismaClient()
const devPassword = process.env.DEV_USER_PASSWORD ?? "devpassword123"

async function upsertUser(email: string, name: string) {
  const passwordHash = await bcrypt.hash(devPassword, 10)
  return db.user.upsert({
    where: { email },
    update: { name, passwordHash, emailVerified: new Date() },
    create: {
      email,
      name,
      passwordHash,
      emailVerified: new Date(),
    },
  })
}

async function upsertWorkspace(slug: string, name: string) {
  return db.workspace.upsert({
    where: { slug },
    update: { name },
    create: { slug, name },
  })
}

async function ensureMembership(userId: string, workspaceId: string, role: Role) {
  await db.membership.upsert({
    where: { userId_workspaceId: { userId, workspaceId } },
    update: { role },
    create: { userId, workspaceId, role },
  })
}

type SeedList = { title: string; cards: string[] }

async function ensureBoard(workspaceId: string, name: string, lists: SeedList[]) {
  const existing = await db.board.findFirst({ where: { workspaceId, name } })
  if (existing) return existing

  const board = await db.board.create({ data: { workspaceId, name } })
  let listPosition: string | null = null

  for (const list of lists) {
    listPosition = generateKeyBetween(listPosition, null)
    const created = await db.list.create({
      data: { boardId: board.id, title: list.title, position: listPosition },
    })

    let cardPosition: string | null = null
    for (const title of list.cards) {
      cardPosition = generateKeyBetween(cardPosition, null)
      await db.card.create({
        data: { listId: created.id, title, position: cardPosition },
      })
    }
  }

  return board
}

async function main() {
  const dev = await upsertUser("dev@taskflow.local", "Dev User")
  const teammate = await upsertUser("teammate@taskflow.local", "Team Mate")
  const outsider = await upsertUser("outsider@taskflow.local", "Out Sider")

  const demo = await upsertWorkspace("demo-workspace", "Demo Workspace")
  const outside = await upsertWorkspace("outside-workspace", "Outside Workspace")

  await ensureMembership(dev.id, demo.id, Role.OWNER)
  await ensureMembership(teammate.id, demo.id, Role.MEMBER)
  await ensureMembership(outsider.id, outside.id, Role.OWNER)

  await ensureBoard(demo.id, "Product Launch", [
    { title: "To do", cards: ["Define launch goals", "Draft landing page copy"] },
    { title: "In progress", cards: ["Build onboarding flow"] },
    { title: "Done", cards: ["Set up project repository", "Pick a color palette"] },
  ])

  await ensureBoard(outside.id, "Private Board", [
    { title: "Backlog", cards: ["Secret task"] },
  ])

  console.log("Seed complete")
  console.log(`Dev login: ${process.env.DEV_USER_EMAIL ?? "dev@taskflow.local"} / ${devPassword}`)
}

main()
  .catch((error) => {
    console.error(error)
    process.exitCode = 1
  })
  .finally(async () => {
    await db.$disconnect()
  })
