import { ButtonLink } from "./ButtonLink";

interface PaginationProps {
  page: number;
  pageCount: number;
  /** Monta o endereço de uma página, preservando os filtros. */
  hrefFor: (page: number) => string;
}

export function Pagination({ page, pageCount, hrefFor }: PaginationProps) {
  if (pageCount <= 1) return null;

  return (
    <nav
      aria-label="Paginação"
      className="flex items-center justify-between gap-3 border-t border-line px-5 py-3 sm:px-6"
    >
      {page > 1 ? (
        <ButtonLink href={hrefFor(page - 1)} variant="secondary" size="sm">
          Anterior
        </ButtonLink>
      ) : (
        <span />
      )}
      <p className="text-sm text-muted">
        Página {page} de {pageCount}
      </p>
      {page < pageCount ? (
        <ButtonLink href={hrefFor(page + 1)} variant="secondary" size="sm">
          Próxima
        </ButtonLink>
      ) : (
        <span />
      )}
    </nav>
  );
}