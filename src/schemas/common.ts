import { z } from "zod";

/** Identificador (UUID) vindo da URL ou de formulário: sempre validado antes de ir ao banco. */
export const idSchema = z.uuid("Identificador inválido.");