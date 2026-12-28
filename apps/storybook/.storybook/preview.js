import "@taproot-ds/tokens/css";
import "@taproot-ds/tokens/palettes/fjord";
import "@taproot-ds/tokens/palettes/flint";
import "@taproot-ds/tokens/palettes/loam";
import "@taproot-ds/tokens/palettes/pine";
import "@taproot-ds/tokens/palettes/spruce";
import "@taproot-ds/tokens/palettes/tidal";
import "@taproot-ds/web-components";
import "./preview.css";

/**
 * tokens.css follows the OS color scheme unless `data-theme` is set on the
 * root, so "system" removes the attribute and the others force a theme.
 */
function withTheme(story, { globals }) {
  const root = document.documentElement;
  if (globals.theme === "system") root.removeAttribute("data-theme");
  else root.setAttribute("data-theme", globals.theme);
  if (globals.palette === "default") root.removeAttribute("data-palette");
  else root.setAttribute("data-palette", globals.palette);
  return story();
}

/** @type {import("@storybook/web-components-vite").Preview} */
export default {
  decorators: [withTheme],
  globalTypes: {
    theme: {
      description: "Token theme",
      toolbar: {
        title: "Theme",
        icon: "mirror",
        items: [
          { value: "system", title: "System" },
          { value: "light", title: "Light" },
          { value: "dark", title: "Dark" },
        ],
        dynamicTitle: true,
      },
    },
    palette: {
      description: "Color palette",
      toolbar: {
        title: "Palette",
        icon: "paintbrush",
        items: [
          { value: "default", title: "Default palette" },
          { value: "fjord", title: "Fjord" },
          { value: "flint", title: "Flint" },
          { value: "loam", title: "Loam" },
          { value: "pine", title: "Pine" },
          { value: "spruce", title: "Spruce" },
          { value: "tidal", title: "Tidal" },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { theme: "system", palette: "default" },
  parameters: {
    backgrounds: { disable: true },
    controls: { expanded: true },
    options: {
      storySort: {
        order: ["Introduction", "Tokens", ["Overview", "Primitives", "Semantic"], "Components"],
      },
    },
    a11y: { test: "error" },
  },
  tags: ["autodocs"],
};
