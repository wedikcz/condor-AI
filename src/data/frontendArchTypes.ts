export type FrontendLayer =
  | 'App Router'
  | 'Layouts & Shell'
  | 'Shadcn Primitives'
  | 'Feature Modules'
  | 'State & Query'
  | 'Transport & Auth';

export type UxInterfaceId =
  | 'chat'
  | 'research'
  | 'projects'
  | 'vault'
  | 'admin';

export interface FrontendFolderNode {
  path: string;
  layer: FrontendLayer;
  purpose: string;
  keyFiles: string[];
}

export interface NextPageRouteSpec {
  route: string;
  filePath: string;
  renderMode: 'RSC + Streaming SSR' | 'Client Island Shell' | 'Static Edge' | 'RSC Guarded';
  authGuard: string;
  primaryLayout: string;
  dataFetching: string;
  loadingAndErrorBoundary: string;
}

export interface LayoutSpec {
  id: string;
  name: string;
  filePath: string;
  slotStructure: string;
  responsiveBehavior: string;
  keyboardAndA11y: string;
  stickyBudget: string;
}

export interface FrontendComponentSpec {
  name: string;
  layer: 'Shadcn UI Primitive' | 'Composite Feature Component' | 'Transport Hook';
  modulePath: string;
  shadcnDependencies: string[];
  propsContract: string;
  a11yAndStates: string;
}

export interface StateLayerSpec {
  layer: string;
  library: string;
  ownedState: string[];
  persistenceAndSync: string;
  antiPatternsAvoided: string;
}

export interface UxInterfaceSpec {
  id: UxInterfaceId;
  name: string;
  route: string;
  primaryPersona: string;
  northStarMetric: string;
  layoutTopology: string;
  shadcnPrimitives: string[];
  interactionStates: {
    empty: string;
    loading: string;
    activeOrStreaming: string;
    errorAndRecovery: string;
  };
  keyboardShortcuts: Array<{ keys: string; action: string }>;
  uxPrinciples: string[];
  componentHierarchy: string[];
}
