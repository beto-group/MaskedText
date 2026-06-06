# 🛠️ Contributing to Masked Text (main)

Welcome! This document outlines the core developer standards, design guidelines, and compilation loops required to maintain the Masked Text component.

---

## 🏛️ Core Architecture Pillars

1.  **Full-Pane DOM Interception**:
    *   The view targets the nearest `.workspace-leaf-content` ancestor and replaces standard Markdown leaves with a full-pane portal overlay.
    *   Dynamic lifecycle hooks manage mounting and cleanups edge-to-edge.
2.  **Anti-Bleed Style Isolation**:
    *   All styles must be scoped tightly under standard container variables and DOM wrappers to avoid spilling into the Obsidian UI or interfering with active user themes.
3.  **Host-Native Theme Adaptability**:
    *   The component relies heavily on Obsidian's core CSS variables (`var(--background-primary)`, `var(--text-normal)`, etc.) to natively support both light and dark modes seamlessly without hardcoded hex colors.
4.  **Sterile Zero-Dependency Flow**:
    *   The view must rely strictly on standard pre-loaded React hooks (`useState`, `useEffect`, `useRef`) provided by the `dc` host workspace compiler leaf.

---

## 🚀 Local Compilation & Test Runner Loop

*   **Hot Reload Trigger**: During development, use the reload action menu or press the reload button inside the UI panel (or use the internal daemon `data/mcp_commands.json`) to invoke `dc.app.workspace.activeLeaf.rebuildView()`. This automatically flushes Obsidian's internal module cache, loading your latest React changes instantly with zero system reboots.
