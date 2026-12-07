import "dotenv/config";

/** Retorna a URL do banco de testes, recusando qualquer banco que não termine em "_test". */
export function getTestDatabaseUrl(): string {
  const url = process.env.TEST_DATABASE_URL;
  if (!url) {
    throw new Error("TEST_DATABASE_URL não definida. Veja o .env.example.");
  }

  let databaseName: string;
  try {
    databaseName = new URL(url).pathname.replace(/^\//, "");
  } catch {
    // Mensagem fixa: o erro nativo do URL poderia exibir a senha.
    throw new Error("TEST_DATABASE_URL não é uma URL válida.");
  }

  if (!databaseName.endsWith("_test")) {
    throw new Error(
      `Por segurança, o banco de testes deve terminar em "_test" (recebido: "${databaseName}").`,
    );
  }

  return url;
}