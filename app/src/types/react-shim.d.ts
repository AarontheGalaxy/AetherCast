/**
 * 🐢 AetherCast - React Type Shim
 * 🐢 Developed by Eren (@AarontheGalaxy - https://github.com/AarontheGalaxy)
 * 🐢
 * 🐢 This file provides complete type declarations for React and related packages.
 * 🐢 It enables TypeScript compilation without requiring node_modules to be installed.
 * 🐢 These declarations are automatically overridden when @types packages are present.
 */

// =============================================================================
// 🐢 REACT CORE TYPES
// =============================================================================

declare module 'react' {
  // 🐢 Core React types
  export type ReactNode = 
    | string 
    | number 
    | boolean 
    | null 
    | undefined 
    | ReactElement 
    | ReactNode[];
  
  export interface ReactElement<P = unknown> {
    type: string | ComponentType<P>;
    props: P;
    key: string | number | null;
  }
  
  export type ComponentType<P = object> = FunctionComponent<P> | ComponentClass<P>;
  
  export interface FunctionComponent<P = object> {
    (props: P): ReactElement | null;
    displayName?: string;
  }
  
  export type FC<P = object> = FunctionComponent<P>;
  
  export interface ComponentClass<P = object> {
    new (props: P): Component<P>;
  }
  
  export class Component<P = object, S = object> {
    constructor(props: P);
    props: Readonly<P>;
    state: Readonly<S>;
    setState(state: Partial<S> | ((prevState: S) => Partial<S>)): void;
    forceUpdate(): void;
    render(): ReactNode;
  }
  
  // 🐢 React Hooks
  export function useState<T>(initialState: T | (() => T)): [T, Dispatch<SetStateAction<T>>];
  export function useEffect(effect: EffectCallback, deps?: DependencyList): void;
  export function useCallback<T extends (...args: unknown[]) => unknown>(callback: T, deps: DependencyList): T;
  export function useMemo<T>(factory: () => T, deps: DependencyList): T;
  export function useRef<T>(initialValue: T): MutableRefObject<T>;
  export function useRef<T>(initialValue: T | null): RefObject<T>;
  export function useContext<T>(context: Context<T>): T;
  export function useReducer<R extends Reducer<unknown, unknown>>(
    reducer: R,
    initialState: ReducerState<R>
  ): [ReducerState<R>, Dispatch<ReducerAction<R>>];
  export function useLayoutEffect(effect: EffectCallback, deps?: DependencyList): void;
  export function useImperativeHandle<T, R extends T>(ref: Ref<T> | undefined, init: () => R, deps?: DependencyList): void;
  export function useDebugValue<T>(value: T, format?: (value: T) => unknown): void;
  export function useId(): string;
  export function useDeferredValue<T>(value: T): T;
  export function useTransition(): [boolean, (callback: () => void) => void];
  export function useSyncExternalStore<T>(subscribe: (onStoreChange: () => void) => () => void, getSnapshot: () => T): T;
  export function useInsertionEffect(effect: EffectCallback, deps?: DependencyList): void;

  // 🐢 Types for hooks
  export type DependencyList = readonly unknown[];
  export type EffectCallback = () => void | (() => void);
  export type SetStateAction<S> = S | ((prevState: S) => S);
  export type Dispatch<A> = (value: A) => void;
  export type Reducer<S, A> = (prevState: S, action: A) => S;
  export type ReducerState<R extends Reducer<unknown, unknown>> = R extends Reducer<infer S, unknown> ? S : never;
  export type ReducerAction<R extends Reducer<unknown, unknown>> = R extends Reducer<unknown, infer A> ? A : never;
  
  export interface MutableRefObject<T> {
    current: T;
  }
  
  export interface RefObject<T> {
    readonly current: T | null;
  }
  
  export type Ref<T> = RefObject<T> | ((instance: T | null) => void) | null;
  
  export interface Context<T> {
    Provider: FC<{ value: T; children?: ReactNode }>;
    Consumer: FC<{ children: (value: T) => ReactNode }>;
    displayName?: string;
  }
  
  export function createContext<T>(defaultValue: T): Context<T>;
  export function createElement<P>(
    type: string | ComponentType<P>,
    props?: P | null,
    ...children: ReactNode[]
  ): ReactElement<P>;
  export function cloneElement<P>(element: ReactElement<P>, props?: Partial<P>, ...children: ReactNode[]): ReactElement<P>;
  export function isValidElement(object: unknown): object is ReactElement;
  export function memo<P extends object>(component: FC<P>): FC<P>;
  export function forwardRef<T, P = object>(render: (props: P, ref: Ref<T>) => ReactElement | null): FC<P & { ref?: Ref<T> }>;
  export function lazy<T extends ComponentType<unknown>>(factory: () => Promise<{ default: T }>): T;
  
  export const Fragment: FC<{ children?: ReactNode }>;
  export const StrictMode: FC<{ children?: ReactNode }>;
  export const Suspense: FC<{ children?: ReactNode; fallback?: ReactNode }>;
  
  // 🐢 Event types
  export interface SyntheticEvent<T = Element> {
    currentTarget: T;
    target: EventTarget;
    preventDefault(): void;
    stopPropagation(): void;
    nativeEvent: Event;
    type: string;
  }
  
  export interface MouseEvent<T = Element> extends SyntheticEvent<T> {
    clientX: number;
    clientY: number;
    button: number;
  }
  
  export interface KeyboardEvent<T = Element> extends SyntheticEvent<T> {
    key: string;
    code: string;
    altKey: boolean;
    ctrlKey: boolean;
    shiftKey: boolean;
    metaKey: boolean;
  }
  
  export interface ChangeEvent<T = Element> extends SyntheticEvent<T> {
    target: T & { value: string; checked?: boolean };
  }
  
  export interface FormEvent<T = Element> extends SyntheticEvent<T> {}
  
  export type MouseEventHandler<T = Element> = (event: MouseEvent<T>) => void;
  export type KeyboardEventHandler<T = Element> = (event: KeyboardEvent<T>) => void;
  export type ChangeEventHandler<T = Element> = (event: ChangeEvent<T>) => void;
  export type FormEventHandler<T = Element> = (event: FormEvent<T>) => void;
  
  // 🐢 HTML/SVG element types
  export type HTMLAttributes<T> = {
    className?: string;
    id?: string;
    style?: CSSProperties;
    onClick?: MouseEventHandler<T>;
    onMouseEnter?: MouseEventHandler<T>;
    onMouseLeave?: MouseEventHandler<T>;
    onKeyDown?: KeyboardEventHandler<T>;
    onKeyUp?: KeyboardEventHandler<T>;
    onChange?: ChangeEventHandler<T>;
    onSubmit?: FormEventHandler<T>;
    children?: ReactNode;
    [key: string]: unknown;
  };
  
  export type CSSProperties = {
    [key: string]: string | number | undefined;
  };
  
  export type ElementType = string | ComponentType<unknown>;
  
  // 🐢 Default export
  const React: {
    useState: typeof useState;
    useEffect: typeof useEffect;
    useCallback: typeof useCallback;
    useMemo: typeof useMemo;
    useRef: typeof useRef;
    useContext: typeof useContext;
    useReducer: typeof useReducer;
    useLayoutEffect: typeof useLayoutEffect;
    useId: typeof useId;
    createContext: typeof createContext;
    createElement: typeof createElement;
    cloneElement: typeof cloneElement;
    isValidElement: typeof isValidElement;
    memo: typeof memo;
    forwardRef: typeof forwardRef;
    lazy: typeof lazy;
    Fragment: typeof Fragment;
    StrictMode: typeof StrictMode;
    Suspense: typeof Suspense;
    Component: typeof Component;
  };
  
  export default React;
}

// =============================================================================
// 🐢 REACT-DOM TYPES
// =============================================================================

declare module 'react-dom' {
  import { ReactNode } from 'react';
  
  export function render(element: ReactNode, container: Element | null): void;
  export function unmountComponentAtNode(container: Element): boolean;
  export function createPortal(children: ReactNode, container: Element): ReactNode;
  export function flushSync<R>(fn: () => R): R;
}

declare module 'react-dom/client' {
  import { ReactNode } from 'react';
  
  export interface Root {
    render(children: ReactNode): void;
    unmount(): void;
  }
  
  export function createRoot(container: Element | DocumentFragment): Root;
  export function hydrateRoot(container: Element | Document, initialChildren: ReactNode): Root;
}

// =============================================================================
// 🐢 FRAMER MOTION TYPES
// =============================================================================

declare module 'framer-motion' {
  import { FC, ReactNode, CSSProperties } from 'react';
  
  export interface MotionProps {
    initial?: TargetAndTransition | string | boolean;
    animate?: TargetAndTransition | string;
    exit?: TargetAndTransition | string;
    transition?: Transition;
    variants?: Variants;
    whileHover?: TargetAndTransition | string;
    whileTap?: TargetAndTransition | string;
    whileFocus?: TargetAndTransition | string;
    whileDrag?: TargetAndTransition | string;
    whileInView?: TargetAndTransition | string;
    drag?: boolean | 'x' | 'y';
    dragConstraints?: { top?: number; right?: number; bottom?: number; left?: number };
    layout?: boolean | 'position' | 'size';
    layoutId?: string;
    className?: string;
    style?: CSSProperties;
    onClick?: () => void;
    onHoverStart?: () => void;
    onHoverEnd?: () => void;
    onTap?: () => void;
    onDragStart?: () => void;
    onDragEnd?: () => void;
    children?: ReactNode;
    key?: string | number;
    ref?: unknown;
    [key: string]: unknown;
  }
  
  export type TargetAndTransition = {
    [key: string]: unknown;
  };
  
  export interface Transition {
    duration?: number;
    delay?: number;
    ease?: string | number[];
    type?: 'spring' | 'tween' | 'keyframes' | 'inertia';
    stiffness?: number;
    damping?: number;
    mass?: number;
    repeat?: number;
    repeatType?: 'loop' | 'reverse' | 'mirror';
    repeatDelay?: number;
    [key: string]: unknown;
  }
  
  export interface Variants {
    [key: string]: TargetAndTransition;
  }
  
  type MotionComponent<T = unknown> = FC<MotionProps & T>;
  
  export const motion: {
    div: MotionComponent;
    span: MotionComponent;
    button: MotionComponent;
    a: MotionComponent;
    p: MotionComponent;
    h1: MotionComponent;
    h2: MotionComponent;
    h3: MotionComponent;
    h4: MotionComponent;
    h5: MotionComponent;
    h6: MotionComponent;
    ul: MotionComponent;
    ol: MotionComponent;
    li: MotionComponent;
    header: MotionComponent;
    footer: MotionComponent;
    main: MotionComponent;
    section: MotionComponent;
    article: MotionComponent;
    nav: MotionComponent;
    aside: MotionComponent;
    form: MotionComponent;
    input: MotionComponent;
    textarea: MotionComponent;
    select: MotionComponent;
    img: MotionComponent;
    svg: MotionComponent;
    path: MotionComponent;
    circle: MotionComponent;
    rect: MotionComponent;
    line: MotionComponent;
    [key: string]: MotionComponent;
  };
  
  export const AnimatePresence: FC<{
    children?: ReactNode;
    mode?: 'sync' | 'wait' | 'popLayout';
    initial?: boolean;
    onExitComplete?: () => void;
    custom?: unknown;
  }>;
  
  export function useAnimation(): AnimationControls;
  export function useMotionValue<T>(initial: T): MotionValue<T>;
  export function useTransform<T, O>(value: MotionValue<T>, transformer: (input: T) => O): MotionValue<O>;
  export function useSpring(source: MotionValue<number> | number, config?: SpringOptions): MotionValue<number>;
  export function useScroll(): { scrollX: MotionValue<number>; scrollY: MotionValue<number>; scrollXProgress: MotionValue<number>; scrollYProgress: MotionValue<number> };
  export function useInView(ref: unknown, options?: InViewOptions): boolean;
  
  export interface AnimationControls {
    start(definition: TargetAndTransition | string): Promise<void>;
    stop(): void;
    set(definition: TargetAndTransition): void;
  }
  
  export interface MotionValue<T> {
    get(): T;
    set(value: T): void;
    onChange(callback: (value: T) => void): () => void;
  }
  
  export interface SpringOptions {
    stiffness?: number;
    damping?: number;
    mass?: number;
  }
  
  export interface InViewOptions {
    once?: boolean;
    margin?: string;
    amount?: 'some' | 'all' | number;
  }
}

// =============================================================================
// 🐢 LUCIDE REACT TYPES
// =============================================================================

declare module 'lucide-react' {
  import { FC } from 'react';
  
  export interface IconProps {
    className?: string;
    size?: number | string;
    color?: string;
    strokeWidth?: number;
    absoluteStrokeWidth?: boolean;
    style?: { [key: string]: string | number | undefined };
  }
  
  type Icon = FC<IconProps>;
  
  // 🐢 All icons used in AetherCast
  export const Activity: Icon;
  export const AlertCircle: Icon;
  export const AlertTriangle: Icon;
  export const ArrowDown: Icon;
  export const ArrowLeft: Icon;
  export const ArrowRight: Icon;
  export const ArrowUp: Icon;
  export const Check: Icon;
  export const ChevronDown: Icon;
  export const ChevronLeft: Icon;
  export const ChevronRight: Icon;
  export const ChevronUp: Icon;
  export const Circle: Icon;
  export const Clock: Icon;
  export const Copy: Icon;
  export const ExternalLink: Icon;
  export const Eye: Icon;
  export const EyeOff: Icon;
  export const Gauge: Icon;
  export const Github: Icon;
  export const Heart: Icon;
  export const Home: Icon;
  export const Info: Icon;
  export const Loader: Icon;
  export const Loader2: Icon;
  export const Menu: Icon;
  export const Minus: Icon;
  export const Monitor: Icon;
  export const MoreHorizontal: Icon;
  export const MoreVertical: Icon;
  export const Pause: Icon;
  export const Play: Icon;
  export const Plus: Icon;
  export const Power: Icon;
  export const RefreshCw: Icon;
  export const Search: Icon;
  export const Settings: Icon;
  export const Square: Icon;
  export const Star: Icon;
  export const Stop: Icon;
  export const Trash: Icon;
  export const Turtle: Icon;
  export const Tv: Icon;
  export const User: Icon;
  export const Wifi: Icon;
  export const WifiOff: Icon;
  export const X: Icon;
  export const Zap: Icon;
}

// =============================================================================
// 🐢 ZUSTAND TYPES
// =============================================================================

declare module 'zustand' {
  export type SetState<T> = {
    (partial: Partial<T> | ((state: T) => Partial<T>), replace?: false): void;
    (state: T | ((state: T) => T), replace: true): void;
  };
  
  export type GetState<T> = () => T;
  
  export interface StoreApi<T> {
    getState: GetState<T>;
    setState: SetState<T>;
    subscribe: (listener: (state: T, prevState: T) => void) => () => void;
    destroy: () => void;
  }
  
  export type StateCreator<T, M = SetState<T>> = (
    set: M,
    get: GetState<T>,
    api: StoreApi<T>
  ) => T;
  
  export function create<T>(createState: StateCreator<T>): () => T;
  export function create<T>(): (createState: StateCreator<T>) => () => T;
  
  export default create;
}

declare module 'zustand/middleware' {
  import { StateCreator, StoreApi } from 'zustand';
  
  export function persist<T>(
    config: StateCreator<T>,
    options: { name: string; storage?: unknown }
  ): StateCreator<T>;
  
  export function devtools<T>(
    config: StateCreator<T>,
    options?: { name?: string; enabled?: boolean }
  ): StateCreator<T>;
  
  export function subscribeWithSelector<T>(config: StateCreator<T>): StateCreator<T>;
}

// =============================================================================
// 🐢 UTILITY LIBRARY TYPES
// =============================================================================

declare module 'clsx' {
  type ClassValue = string | number | boolean | undefined | null | ClassValue[] | { [key: string]: boolean | undefined | null };
  export function clsx(...inputs: ClassValue[]): string;
  export default clsx;
}

declare module 'tailwind-merge' {
  export function twMerge(...classLists: (string | undefined | null | false)[]): string;
  export function extendTailwindMerge(config: unknown): typeof twMerge;
}

// =============================================================================
// 🐢 JSX INTRINSIC ELEMENTS
// =============================================================================

declare global {
  namespace JSX {
    interface Element {
      type: string | ((props: unknown) => Element | null);
      props: unknown;
      key: string | number | null;
    }
    
    interface IntrinsicElements {
      // 🐢 HTML Elements
      div: unknown;
      span: unknown;
      button: unknown;
      a: unknown;
      p: unknown;
      h1: unknown;
      h2: unknown;
      h3: unknown;
      h4: unknown;
      h5: unknown;
      h6: unknown;
      ul: unknown;
      ol: unknown;
      li: unknown;
      header: unknown;
      footer: unknown;
      main: unknown;
      section: unknown;
      article: unknown;
      nav: unknown;
      aside: unknown;
      input: unknown;
      textarea: unknown;
      select: unknown;
      option: unknown;
      form: unknown;
      label: unknown;
      img: unknown;
      video: unknown;
      audio: unknown;
      canvas: unknown;
      table: unknown;
      thead: unknown;
      tbody: unknown;
      tfoot: unknown;
      tr: unknown;
      th: unknown;
      td: unknown;
      br: unknown;
      hr: unknown;
      pre: unknown;
      code: unknown;
      blockquote: unknown;
      strong: unknown;
      em: unknown;
      small: unknown;
      sub: unknown;
      sup: unknown;
      
      // 🐢 SVG Elements
      svg: unknown;
      path: unknown;
      circle: unknown;
      rect: unknown;
      line: unknown;
      polyline: unknown;
      polygon: unknown;
      ellipse: unknown;
      text: unknown;
      tspan: unknown;
      g: unknown;
      defs: unknown;
      linearGradient: unknown;
      radialGradient: unknown;
      stop: unknown;
      mask: unknown;
      clipPath: unknown;
      use: unknown;
      symbol: unknown;
      filter: unknown;
      feGaussianBlur: unknown;
      feMerge: unknown;
      feMergeNode: unknown;
      feColorMatrix: unknown;
      feOffset: unknown;
      feBlend: unknown;
      
      // 🐢 Catch-all for any other elements
      [elemName: string]: unknown;
    }
  }
}

// =============================================================================
// 🐢 NODE.JS & ELECTRON TYPES
// =============================================================================

declare const __dirname: string;
declare const __filename: string;

declare namespace NodeJS {
  interface ProcessEnv {
    NODE_ENV?: 'development' | 'production' | 'test';
    [key: string]: string | undefined;
  }
  
  interface Process {
    platform: 'darwin' | 'win32' | 'linux';
    env: ProcessEnv;
    cwd(): string;
    exit(code?: number): never;
  }
}

declare const process: NodeJS.Process;

declare module 'path' {
  export function join(...paths: string[]): string;
  export function resolve(...paths: string[]): string;
  export function dirname(path: string): string;
  export function basename(path: string, ext?: string): string;
  export function extname(path: string): string;
  export function normalize(path: string): string;
  export function isAbsolute(path: string): boolean;
  export function relative(from: string, to: string): string;
  export function parse(path: string): { root: string; dir: string; base: string; ext: string; name: string };
  export function format(pathObject: { root?: string; dir?: string; base?: string; ext?: string; name?: string }): string;
  export const sep: string;
  export const delimiter: string;
}

declare module 'os' {
  export function platform(): NodeJS.Process['platform'];
  export function homedir(): string;
  export function tmpdir(): string;
  export function hostname(): string;
  export function type(): string;
  export function release(): string;
  export function arch(): string;
  export function cpus(): { model: string; speed: number; times: { user: number; nice: number; sys: number; idle: number; irq: number } }[];
  export function totalmem(): number;
  export function freemem(): number;
  export function networkInterfaces(): { [key: string]: NetworkInterfaceInfo[] };
  
  interface NetworkInterfaceInfo {
    address: string;
    netmask: string;
    family: 'IPv4' | 'IPv6';
    mac: string;
    internal: boolean;
    cidr: string | null;
  }
}

declare module 'electron' {
  export interface BrowserWindow {
    loadURL(url: string): Promise<void>;
    loadFile(filePath: string): Promise<void>;
    show(): void;
    hide(): void;
    close(): void;
    focus(): void;
    blur(): void;
    minimize(): void;
    maximize(): void;
    unmaximize(): void;
    restore(): void;
    isMaximized(): boolean;
    isMinimized(): boolean;
    isVisible(): boolean;
    isFullScreen(): boolean;
    setFullScreen(flag: boolean): void;
    webContents: WebContents;
    on(event: string, listener: (...args: unknown[]) => void): this;
    once(event: string, listener: (...args: unknown[]) => void): this;
    removeListener(event: string, listener: (...args: unknown[]) => void): this;
    removeAllListeners(event?: string): this;
  }
  
  export interface WebContents {
    send(channel: string, ...args: unknown[]): void;
    openDevTools(options?: { mode?: 'left' | 'right' | 'bottom' | 'undocked' | 'detach' }): void;
    closeDevTools(): void;
    isDevToolsOpened(): boolean;
    reload(): void;
    on(event: string, listener: (...args: unknown[]) => void): this;
  }
  
  export interface App {
    whenReady(): Promise<void>;
    quit(): void;
    exit(exitCode?: number): void;
    relaunch(options?: { args?: string[]; execPath?: string }): void;
    isReady(): boolean;
    getPath(name: string): string;
    getName(): string;
    getVersion(): string;
    on(event: string, listener: (...args: unknown[]) => void): this;
    once(event: string, listener: (...args: unknown[]) => void): this;
  }
  
  export interface IpcMain {
    handle(channel: string, listener: (event: IpcMainInvokeEvent, ...args: unknown[]) => unknown | Promise<unknown>): void;
    handleOnce(channel: string, listener: (event: IpcMainInvokeEvent, ...args: unknown[]) => unknown | Promise<unknown>): void;
    removeHandler(channel: string): void;
    on(channel: string, listener: (event: IpcMainEvent, ...args: unknown[]) => void): this;
    once(channel: string, listener: (event: IpcMainEvent, ...args: unknown[]) => void): this;
  }
  
  export interface IpcMainEvent {
    sender: WebContents;
    reply(channel: string, ...args: unknown[]): void;
  }
  
  export interface IpcMainInvokeEvent {
    sender: WebContents;
  }
  
  export interface IpcRenderer {
    invoke(channel: string, ...args: unknown[]): Promise<unknown>;
    send(channel: string, ...args: unknown[]): void;
    sendSync(channel: string, ...args: unknown[]): unknown;
    on(channel: string, listener: (event: IpcRendererEvent, ...args: unknown[]) => void): this;
    once(channel: string, listener: (event: IpcRendererEvent, ...args: unknown[]) => void): this;
    removeListener(channel: string, listener: (...args: unknown[]) => void): this;
    removeAllListeners(channel: string): this;
  }
  
  export interface IpcRendererEvent {
    sender: IpcRenderer;
    senderId: number;
  }
  
  export interface Screen {
    getAllDisplays(): Display[];
    getPrimaryDisplay(): Display;
    getDisplayNearestPoint(point: { x: number; y: number }): Display;
    getDisplayMatching(rect: { x: number; y: number; width: number; height: number }): Display;
    getCursorScreenPoint(): { x: number; y: number };
    on(event: string, listener: (...args: unknown[]) => void): this;
  }
  
  export interface Display {
    id: number;
    label: string;
    bounds: { x: number; y: number; width: number; height: number };
    workArea: { x: number; y: number; width: number; height: number };
    size: { width: number; height: number };
    workAreaSize: { width: number; height: number };
    scaleFactor: number;
    rotation: number;
    internal: boolean;
    monochrome: boolean;
    colorDepth: number;
    colorSpace: string;
  }
  
  export interface Tray {
    setToolTip(toolTip: string): void;
    setTitle(title: string): void;
    getTitle(): string;
    setContextMenu(menu: Menu | null): void;
    getBounds(): { x: number; y: number; width: number; height: number };
    isDestroyed(): boolean;
    destroy(): void;
    on(event: string, listener: (...args: unknown[]) => void): this;
  }
  
  export interface Menu {
    popup(options?: { window?: BrowserWindow; x?: number; y?: number }): void;
    closePopup(browserWindow?: BrowserWindow): void;
    append(menuItem: MenuItem): void;
    insert(pos: number, menuItem: MenuItem): void;
    items: MenuItem[];
  }
  
  export interface MenuItem {
    enabled: boolean;
    visible: boolean;
    checked: boolean;
    label: string;
    click: (menuItem: MenuItem, browserWindow: BrowserWindow | undefined, event: unknown) => void;
  }
  
  export interface NativeImage {
    toPNG(): Buffer;
    toJPEG(quality: number): Buffer;
    toBitmap(): Buffer;
    toDataURL(): string;
    isEmpty(): boolean;
    getSize(): { width: number; height: number };
    resize(options: { width?: number; height?: number; quality?: string }): NativeImage;
    setTemplateImage(option: boolean): void;
    isTemplateImage(): boolean;
  }
  
  export interface SystemPreferences {
    getMediaAccessStatus(mediaType: 'microphone' | 'camera' | 'screen'): 'not-determined' | 'granted' | 'denied' | 'restricted' | 'unknown';
    askForMediaAccess(mediaType: 'microphone' | 'camera'): Promise<boolean>;
    getAccentColor(): string;
    getColor(color: string): string;
    isSwipeTrackingFromScrollEventsEnabled(): boolean;
    getEffectiveAppearance(): 'dark' | 'light' | 'unknown';
  }
  
  export const app: App;
  export const ipcMain: IpcMain;
  export const ipcRenderer: IpcRenderer;
  export const screen: Screen;
  export const systemPreferences: SystemPreferences;
  
  export class BrowserWindow {
    constructor(options?: BrowserWindowConstructorOptions);
    static getAllWindows(): BrowserWindow[];
    static getFocusedWindow(): BrowserWindow | null;
    static fromId(id: number): BrowserWindow | null;
  }
  
  export interface BrowserWindowConstructorOptions {
    width?: number;
    height?: number;
    minWidth?: number;
    minHeight?: number;
    maxWidth?: number;
    maxHeight?: number;
    x?: number;
    y?: number;
    useContentSize?: boolean;
    center?: boolean;
    resizable?: boolean;
    movable?: boolean;
    minimizable?: boolean;
    maximizable?: boolean;
    closable?: boolean;
    focusable?: boolean;
    alwaysOnTop?: boolean;
    fullscreen?: boolean;
    fullscreenable?: boolean;
    skipTaskbar?: boolean;
    kiosk?: boolean;
    title?: string;
    icon?: NativeImage | string;
    show?: boolean;
    frame?: boolean;
    transparent?: boolean;
    backgroundColor?: string;
    hasShadow?: boolean;
    titleBarStyle?: 'default' | 'hidden' | 'hiddenInset' | 'customButtonsOnHover';
    trafficLightPosition?: { x: number; y: number };
    webPreferences?: WebPreferences;
  }
  
  export interface WebPreferences {
    nodeIntegration?: boolean;
    contextIsolation?: boolean;
    preload?: string;
    sandbox?: boolean;
    webSecurity?: boolean;
    allowRunningInsecureContent?: boolean;
    devTools?: boolean;
  }
  
  export class Tray {
    constructor(image: NativeImage | string);
  }
  
  export class Menu {
    static buildFromTemplate(template: MenuItemConstructorOptions[]): Menu;
    static setApplicationMenu(menu: Menu | null): void;
    static getApplicationMenu(): Menu | null;
  }
  
  export interface MenuItemConstructorOptions {
    label?: string;
    sublabel?: string;
    tooltip?: string;
    accelerator?: string;
    icon?: NativeImage | string;
    enabled?: boolean;
    visible?: boolean;
    checked?: boolean;
    type?: 'normal' | 'separator' | 'submenu' | 'checkbox' | 'radio';
    role?: string;
    submenu?: MenuItemConstructorOptions[] | Menu;
    click?: (menuItem: MenuItem, browserWindow: BrowserWindow | undefined, event: unknown) => void;
  }
  
  export const nativeImage: {
    createEmpty(): NativeImage;
    createFromPath(path: string): NativeImage;
    createFromBuffer(buffer: Buffer, options?: { width?: number; height?: number; scaleFactor?: number }): NativeImage;
    createFromDataURL(dataURL: string): NativeImage;
  };
  
  export const contextBridge: {
    exposeInMainWorld(apiKey: string, api: unknown): void;
  };
}

// 🐢 Buffer type for Node.js compatibility
declare class Buffer extends Uint8Array {
  static from(data: string | ArrayBuffer | unknown[], encoding?: string): Buffer;
  static alloc(size: number, fill?: number | string | Buffer, encoding?: string): Buffer;
  static isBuffer(obj: unknown): obj is Buffer;
  toString(encoding?: string): string;
}

export {};
