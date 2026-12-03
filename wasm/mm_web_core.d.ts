/* tslint:disable */
/* eslint-disable */

export function calculate_difficulty(corr_taken: number, ppl_taken: number): bigint;

export function correct_percentage(corr_taken: number, ppl_taken: number): number;

export function parse_params(params_json: string): number;

export function ping(): string;

/**
 * Execute a parameterized query through the worker's sqlite-wasm bridge.
 * Returns the rows JSON string verbatim so the renderer sees the same row
 * shape as the native `db_query` command.
 */
export function query(sql: string, params_json: string): string;

export function quote_fts_query(input: string): string;

export type InitInput = RequestInfo | URL | Response | BufferSource | WebAssembly.Module;

export interface InitOutput {
    readonly memory: WebAssembly.Memory;
    readonly calculate_difficulty: (a: number, b: number) => bigint;
    readonly correct_percentage: (a: number, b: number) => number;
    readonly parse_params: (a: number, b: number, c: number) => void;
    readonly ping: (a: number) => void;
    readonly query: (a: number, b: number, c: number, d: number, e: number) => void;
    readonly quote_fts_query: (a: number, b: number, c: number) => void;
    readonly __wbindgen_export: (a: number, b: number) => number;
    readonly __wbindgen_export2: (a: number, b: number, c: number, d: number) => number;
    readonly __wbindgen_export3: (a: number, b: number, c: number) => void;
    readonly __wbindgen_externrefs: WebAssembly.Table;
    readonly __wbindgen_add_to_stack_pointer: (a: number) => number;
    readonly __wbindgen_export4: (a: number) => void;
    readonly __wbindgen_start: () => void;
}

export type SyncInitInput = BufferSource | WebAssembly.Module;

/**
 * Instantiates the given `module`, which can either be bytes or
 * a precompiled `WebAssembly.Module`.
 *
 * @param {{ module: SyncInitInput }} module - Passing `SyncInitInput` directly is deprecated.
 *
 * @returns {InitOutput}
 */
export function initSync(module: { module: SyncInitInput } | SyncInitInput): InitOutput;

/**
 * If `module_or_path` is {RequestInfo} or {URL}, makes a request and
 * for everything else, calls `WebAssembly.instantiate` directly.
 *
 * @param {{ module_or_path: InitInput | Promise<InitInput> }} module_or_path - Passing `InitInput` directly is deprecated.
 *
 * @returns {Promise<InitOutput>}
 */
export default function __wbg_init (module_or_path?: { module_or_path: InitInput | Promise<InitInput> } | InitInput | Promise<InitInput>): Promise<InitOutput>;
