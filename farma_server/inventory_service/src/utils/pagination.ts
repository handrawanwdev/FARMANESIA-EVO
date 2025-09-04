export function parsePageToOffset(params: { page?: number; limit?: number }): number {
    const { page = 1, limit } = params;
    if (limit && page) {
      return (page - 1) * limit;
    }
    return 0;
  }
  