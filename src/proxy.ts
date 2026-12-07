import { getSessionCookie } from "better-auth/cookies";
import { NextResponse, type NextRequest } from "next/server";

/** Páginas acessíveis sem estar logado. Todo o resto é privado. */
const PUBLIC_PATHS = ["/entrar", "/cadastro"];

/**
 * Barreira OTIMISTA: só confere se existe um cookie de sessão. Quem decide de
 * verdade se a sessão é válida é a DAL (src/server/auth/session.ts).
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isPublic = PUBLIC_PATHS.includes(pathname);
  const hasSessionCookie = Boolean(getSessionCookie(request));

  if (!isPublic && !hasSessionCookie) {
    return NextResponse.redirect(new URL("/entrar", request.url));
  }

  return NextResponse.next();
}

export const config = {
  // Ignora a API de autenticação, arquivos internos do Next e arquivos com extensão.
  matcher: ["/((?!api/|_next/|.*\\..*).*)"],
};