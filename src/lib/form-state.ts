/** Estado devolvido pelas Server Actions de formulário (nunca contém senhas). */
export interface FormState<Field extends string = string> {
  errors?: Partial<Record<Field | "form", string[]>>;
  /** Valores devolvidos para repopular os campos depois de um erro. */
  values?: Partial<Record<Field, string>>;
}