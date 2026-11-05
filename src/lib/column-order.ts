/** A copy of `ids` with `columnId` moved to `toIndex`. */
export const moveColumnId = (
  ids: string[],
  columnId: string,
  toIndex: number,
) => {
  const next = ids.filter((id) => id !== columnId);
  next.splice(toIndex, 0, columnId);
  return next;
};
