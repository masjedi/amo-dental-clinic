import { createInertiaApp } from "@inertiajs/react";
import { resolvePageComponent } from "laravel-vite-plugin/inertia-helpers";
import "../../src/index.css";

// These images are referenced by the server-rendered page metadata.
import.meta.glob([
  "../../src/assets/logo/clinic_logo.png",
  "../../src/assets/logo/logo.png",
  "../../src/assets/logo/sharifi_symbol_1024.png",
]);

const pages = import.meta.glob("./pages/**/*.jsx");

createInertiaApp({
  resolve: (name) => resolvePageComponent(`./pages/${name}.jsx`, pages),
  strictMode: true,
});
