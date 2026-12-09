/** Lê um campo de texto do formulário (vazio se não existir ou não for texto). */
export function getField(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}