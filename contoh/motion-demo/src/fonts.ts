import { loadFont as loadJakarta } from "@remotion/google-fonts/PlusJakartaSans";
import { loadFont as loadMono } from "@remotion/google-fonts/JetBrainsMono";

// Loaded once; the scenes refer to the families by name ("Plus Jakarta Sans", "JetBrains Mono")
// so their styles stay inline and editable in the Studio.
loadJakarta("normal", { weights: ["500", "800"], subsets: ["latin"] });
loadMono("normal", { weights: ["400", "500", "700"], subsets: ["latin"] });
