export interface PaginatedResponse<T> {
  data: T[]
  meta: {
    total: number
    page: number
    perPage: number
    totalPages: number
  }
}

export function paginate<T>(data: T[], total: number, page: number, perPage: number): PaginatedResponse<T> {
  return {
    data,
    meta: {
      total,
      page,
      perPage,
      totalPages: Math.ceil(total / perPage),
    },
  }
}

export function getOffset(page: number, perPage: number): number {
  return (page - 1) * perPage
}
