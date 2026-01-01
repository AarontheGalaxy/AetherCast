/**
 * 🐢 AetherCast - Global Type Declarations
 * 🐢 Developed by @AarontheGalaxy (https://github.com/AarontheGalaxy)
 * 🐢
 * 🐢 This file provides type declarations for the project.
 * 🐢 These serve as stubs when node_modules isn't installed,
 * 🐢 and are overridden by actual @types packages when available.
 */

// 🐢 React module declarations (stub for when @types/react isn't installed)
declare module 'react' {
  export function useState<T>(initialState: T | (() => T)): [T, (value: T | ((prev: T) => T)) => void];
  export function useEffect(effect: () => void | (() => void), deps?: readonly unknown[]): void;
  export function useCallback<T extends (...args: unknown[]) => unknown>(callback: T, deps: readonly unknown[]): T;
  export function useRef<T>(initialValue: T): { current: T };
  export function useMemo<T>(factory: () => T, deps: readonly unknown[]): T;
  export function useContext<T>(context: React.Context<T>): T;
  export function createContext<T>(defaultValue: T): React.Context<T>;
  
  export interface FC<P = object> {
    (props: P): JSX.Element | null;
  }
  
  export interface Context<T> {
    Provider: FC<{ value: T; children?: ReactNode }>;
    Consumer: FC<{ children: (value: T) => ReactNode }>;
  }
  
  export type ReactNode = string | number | boolean | null | undefined | JSX.Element | ReactNode[];
  export type ElementType = string | FC<unknown>;
  export const StrictMode: FC<{ children?: ReactNode }>;
  
  const React: {
    useState: typeof useState;
    useEffect: typeof useEffect;
    useCallback: typeof useCallback;
    useRef: typeof useRef;
    useMemo: typeof useMemo;
    useContext: typeof useContext;
    createContext: typeof createContext;
    StrictMode: typeof StrictMode;
  };
  
  export default React;
}

declare module 'react-dom' {
  export function createRoot(container: Element): {
    render(element: JSX.Element): void;
    unmount(): void;
  };
}

declare module 'react-dom/client' {
  export function createRoot(container: Element): {
    render(element: JSX.Element): void;
    unmount(): void;
  };
}

// 🐢 Framer Motion declarations
declare module 'framer-motion' {
  import { FC, ReactNode } from 'react';
  
  export interface MotionProps {
    initial?: object | string;
    animate?: object | string;
    exit?: object | string;
    transition?: object;
    variants?: object;
    whileHover?: object;
    whileTap?: object;
    className?: string;
    style?: object;
    onClick?: () => void;
    children?: ReactNode;
    [key: string]: unknown;
  }
  
  type MotionComponent = FC<MotionProps>;
  
  export const motion: {
    div: MotionComponent;
    span: MotionComponent;
    button: MotionComponent;
    a: MotionComponent;
    p: MotionComponent;
    h1: MotionComponent;
    h2: MotionComponent;
    h3: MotionComponent;
    ul: MotionComponent;
    li: MotionComponent;
    header: MotionComponent;
    footer: MotionComponent;
    main: MotionComponent;
    section: MotionComponent;
    article: MotionComponent;
    nav: MotionComponent;
    aside: MotionComponent;
    [key: string]: MotionComponent;
  };
  
  export const AnimatePresence: FC<{
    children?: ReactNode;
    mode?: 'sync' | 'wait' | 'popLayout';
    initial?: boolean;
    onExitComplete?: () => void;
  }>;
}

// 🐢 Lucide React declarations
declare module 'lucide-react' {
  import { FC } from 'react';
  
  export interface IconProps {
    className?: string;
    size?: number | string;
    color?: string;
    strokeWidth?: number;
    style?: object;
  }
  
  type Icon = FC<IconProps>;
  
  export const Activity: Icon;
  export const AlertCircle: Icon;
  export const AlertTriangle: Icon;
  export const Check: Icon;
  export const ChevronDown: Icon;
  export const ChevronUp: Icon;
  export const ChevronLeft: Icon;
  export const ChevronRight: Icon;
  export const Clock: Icon;
  export const Copy: Icon;
  export const ExternalLink: Icon;
  export const Eye: Icon;
  export const EyeOff: Icon;
  export const Gauge: Icon;
  export const Github: Icon;
  export const Grid: Icon;
  export const Heart: Icon;
  export const Info: Icon;
  export const Loader2: Icon;
  export const Minus: Icon;
  export const Monitor: Icon;
  export const Play: Icon;
  export const QrCode: Icon;
  export const RefreshCw: Icon;
  export const Scan: Icon;
  export const Settings: Icon;
  export const ShieldAlert: Icon;
  export const Smartphone: Icon;
  export const Square: Icon;
  export const Star: Icon;
  export const Stop: Icon;
  export const Turtle: Icon;
  export const Tv: Icon;
  export const Users: Icon;
  export const Volume2: Icon;
  export const VolumeX: Icon;
  export const Wifi: Icon;
  export const X: Icon;
  export const Zap: Icon;
}

// 🐢 Zustand declarations
declare module 'zustand' {
  type SetState<T> = (partial: Partial<T> | ((state: T) => Partial<T>)) => void;
  type GetState<T> = () => T;
  
  export interface StoreApi<T> {
    getState: GetState<T>;
    setState: SetState<T>;
    subscribe: (listener: (state: T, prevState: T) => void) => () => void;
  }
  
  type StateCreator<T> = (set: SetState<T>, get: GetState<T>, api: StoreApi<T>) => T;
  
  export function create<T>(createState: StateCreator<T>): () => T;
  export default create;
}

// 🐢 clsx declarations
declare module 'clsx' {
  type ClassValue = string | number | boolean | undefined | null | ClassValue[] | { [key: string]: boolean | undefined | null };
  export function clsx(...inputs: ClassValue[]): string;
  export default clsx;
}

// 🐢 tailwind-merge declarations
declare module 'tailwind-merge' {
  export function twMerge(...classLists: (string | undefined | null | false)[]): string;
}

// 🐢 JSX namespace for React
declare namespace JSX {
  interface Element {
    type: string | ((props: unknown) => Element | null);
    props: object;
    key: string | number | null;
  }
  
  interface IntrinsicElements {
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
    svg: unknown;
    path: unknown;
    circle: unknown;
    rect: unknown;
    line: unknown;
    polyline: unknown;
    polygon: unknown;
    text: unknown;
    g: unknown;
    defs: unknown;
    linearGradient: unknown;
    radialGradient: unknown;
    stop: unknown;
    mask: unknown;
    clipPath: unknown;
    use: unknown;
    symbol: unknown;
    [elemName: string]: unknown;
  }
}

// 🐢 Vite module declarations
declare module 'vite' {
  export interface UserConfig {
    plugins?: unknown[];
    resolve?: { alias?: Record<string, string> };
    base?: string;
    build?: object;
    server?: object;
    [key: string]: unknown;
  }
  export function defineConfig(config: UserConfig): UserConfig;
}

declare module '@vitejs/plugin-react' {
  const plugin: () => unknown;
  export default plugin;
}

// 🐢 Electron namespace for type references
declare namespace Electron {
  interface NativeImage {
    setTemplateImage(option: boolean): void;
    isEmpty(): boolean;
  }
}

// 🐢 Electron module declarations
declare module 'electron' {
  export interface ContextBridge {
    exposeInMainWorld(apiKey: string, api: object): void;
  }
  
  export const contextBridge: ContextBridge;
  
  export interface BrowserWindow {
    loadURL(url: string): Promise<void>;
    loadFile(filePath: string): Promise<void>;
    show(): void;
    hide(): void;
    close(): void;
    focus(): void;
    minimize(): void;
    maximize(): void;
    unmaximize(): void;
    isMaximized(): boolean;
    isVisible(): boolean;
    webContents: WebContents;
    on(event: string, listener: (...args: unknown[]) => void): this;
    once(event: string, listener: (...args: unknown[]) => void): this;
  }
  
  export interface WebContents {
    send(channel: string, ...args: unknown[]): void;
    openDevTools(options?: { mode?: string }): void;
  }
  
  export interface App {
    whenReady(): Promise<void>;
    quit(): void;
    on(event: string, listener: (...args: unknown[]) => void): this;
  }
  
  export interface IpcMain {
    handle(channel: string, listener: (event: unknown, ...args: unknown[]) => unknown): void;
    on(channel: string, listener: (event: unknown, ...args: unknown[]) => void): void;
  }
  
  export interface IpcRenderer {
    invoke(channel: string, ...args: unknown[]): Promise<unknown>;
    send(channel: string, ...args: unknown[]): void;
    on(channel: string, listener: (event: unknown, ...args: unknown[]) => void): void;
  }
  
  export interface Screen {
    getAllDisplays(): Display[];
    getPrimaryDisplay(): Display;
  }
  
  export interface Display {
    id: number;
    bounds: { x: number; y: number; width: number; height: number };
    workArea: { x: number; y: number; width: number; height: number };
    scaleFactor: number;
  }
  
  export interface Tray {
    setToolTip(toolTip: string): void;
    setContextMenu(menu: Menu): void;
    on(event: string, listener: (...args: unknown[]) => void): this;
  }
  
  export interface Menu {
    popup(): void;
  }
  
  export interface NativeImage {
    setTemplateImage(option: boolean): void;
  }
  
  export interface SystemPreferences {
    getMediaAccessStatus(mediaType: string): string;
    askForMediaAccess(mediaType: string): Promise<boolean>;
  }
  
  export const app: App;
  export const ipcMain: IpcMain;
  export const ipcRenderer: IpcRenderer;
  export const screen: Screen;
  export const systemPreferences: SystemPreferences;
  
  export class BrowserWindow {
    constructor(options?: object);
    static getAllWindows(): BrowserWindow[];
  }
  
  export class Tray {
    constructor(image: NativeImage | string);
  }
  
  export class Menu {
    static buildFromTemplate(template: object[]): Menu;
  }
  
  export const nativeImage: {
    createEmpty(): NativeImage;
    createFromPath(path: string): NativeImage;
  };
}

// 🐢 Node.js declarations for Electron main process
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
  }
}

declare const process: NodeJS.Process;
declare function require(moduleName: string): unknown;

declare module 'path' {
  export function join(...paths: string[]): string;
  export function resolve(...paths: string[]): string;
  export function dirname(path: string): string;
  export function basename(path: string, ext?: string): string;
  export function extname(path: string): string;
}

declare module 'os' {
  export function platform(): string;
  export function homedir(): string;
  export function tmpdir(): string;
  export function networkInterfaces(): { [key: string]: NetworkInterfaceInfo[] };
  
  interface NetworkInterfaceInfo {
    address: string;
    netmask: string;
    family: 'IPv4' | 'IPv6';
    mac: string;
    internal: boolean;
  }
}

// 🐢 CSS Module declarations
declare module '*.css' {
  const content: { [className: string]: string };
  export default content;
}
