export type BoardCard = {
  id: string
  title: string
  description: string | null
  position: string
  createdAt: string
  updatedAt: string
}

export type BoardList = {
  id: string
  title: string
  position: string
  cards: BoardCard[]
}

export type BoardData = {
  id: string
  name: string
  lists: BoardList[]
}
