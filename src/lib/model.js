export const colors = {
  Woody: "#9baf92",
  Floral: "#e3a5a0",
  Citrus: "#efc464",
  Musk: "#adbacc",
  Amber: "#d88d54",
};
export const empty = {
  name: "",
  brand: "",
  family: "Woody",
  rating: 4,
  body: "",
};
export function validate(note) {
  const errors = {};
  for (const key of ["name", "brand", "body"])
    if (!note[key].trim()) errors[key] = "공백 외의 내용을 입력해 주세요.";
  return errors;
}
export function selectNotes(rows, family, q) {
  return rows.filter(
    (n) =>
      (!family || n.family === family) &&
      [n.name, n.brand]
        .join(" ")
        .toLowerCase()
        .includes(q.trim().toLowerCase()),
  );
}
