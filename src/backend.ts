import { attachWeftV4Backend } from "./v4/backendApp";
import type { SpindleBackendHost } from "./v4/runtime/hostTypes";

declare const spindle: SpindleBackendHost;

attachWeftV4Backend(spindle);
