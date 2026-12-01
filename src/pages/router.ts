export type RouteHandler = (params: Record<string, string>) => void;
export type NotFoundHandler = (path: string) => void;

export interface RouteDefinition {
  pattern: RegExp;
  paramNames: string[];
  handler: RouteHandler;
}

/**
 * Lightweight Client-Side SPA Router (History API)
 * Seamlessly handles direct URL loads, refreshes, pushState, and Back/Forward popstate events.
 */
export class Router {
  private routes: RouteDefinition[] = [];
  private notFoundHandler: NotFoundHandler | null = null;
  private onPopStateBound: () => void;
  private onDocumentClickBound: (e: MouseEvent) => void;

  constructor() {
    this.onPopStateBound = this.handlePopState.bind(this);
    window.addEventListener('popstate', this.onPopStateBound);

    this.onDocumentClickBound = this.handleDocumentClick.bind(this);
    document.addEventListener('click', this.onDocumentClickBound);
  }

  public on(pathPattern: string, handler: RouteHandler): this {
    const paramNames: string[] = [];
    const regexPath = pathPattern
      .replace(/:([a-zA-Z0-9_]+)/g, (_, paramName) => {
        paramNames.push(paramName);
        return '([^/]+)';
      })
      .replace(/\//g, '\\/');

    this.routes.push({
      pattern: new RegExp(`^${regexPath}$`),
      paramNames,
      handler,
    });

    return this;
  }

  public notFound(handler: NotFoundHandler): this {
    this.notFoundHandler = handler;
    return this;
  }

  public navigate(path: string, push: boolean = true): void {
    const normalized = this.normalizePath(path);
    if (push && window.location.pathname !== normalized) {
      window.history.pushState({}, '', normalized);
    }
    this.resolve(normalized);
  }

  public replace(path: string): void {
    const normalized = this.normalizePath(path);
    window.history.replaceState({}, '', normalized);
    this.resolve(normalized);
  }

  public resolve(rawPath: string = window.location.pathname): void {
    const path = this.normalizePath(rawPath);

    for (const route of this.routes) {
      const match = path.match(route.pattern);
      if (match) {
        const params: Record<string, string> = {};
        route.paramNames.forEach((name, i) => {
          params[name] = match[i + 1];
        });
        route.handler(params);
        return;
      }
    }

    if (this.notFoundHandler) {
      this.notFoundHandler(path);
    }
  }

  private handlePopState(): void {
    this.resolve(window.location.pathname);
  }

  private handleDocumentClick(e: MouseEvent): void {
    // Intercept standard SPA anchor clicks
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
      return;
    }

    const anchor = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href]');
    if (!anchor) return;

    const href = anchor.getAttribute('href');
    if (!href) return;

    // Skip hash links, mailto, tel, external URLs, and target="_blank"
    if (
      href.startsWith('#') ||
      href.startsWith('mailto:') ||
      href.startsWith('tel:') ||
      anchor.target === '_blank' ||
      anchor.hasAttribute('download') ||
      href.includes('://')
    ) {
      return;
    }

    if (href.startsWith('/')) {
      e.preventDefault();
      this.navigate(href);
    }
  }

  private normalizePath(path: string): string {
    const clean = path.split('?')[0].split('#')[0];
    if (clean.length > 1 && clean.endsWith('/')) {
      return clean.slice(0, -1);
    }
    return clean || '/';
  }

  public getCurrentPath(): string {
    return this.normalizePath(window.location.pathname);
  }

  public dispose(): void {
    window.removeEventListener('popstate', this.onPopStateBound);
    document.removeEventListener('click', this.onDocumentClickBound);
    this.routes = [];
  }
}
