/**
 * View factory for MASKED TEXT
 * Implements Full-tab lifecycle and modular assembly
 */
async function View({ folderPath, isInception, dc, ...props }) {
    const { useState, useEffect, useRef } = dc;

    // Load all static dependencies
    const { findNearestAncestorWithClass, findDirectChildByClass } = await dc.require(folderPath + '/src/utils/domUtils.jsx');
    const { STYLES } = await dc.require(folderPath + '/src/styles/styles.jsx');
    const { App } = await dc.require(folderPath + '/src/App.jsx');

    // LoadScript utility local to component
    const { getLoader } = await dc.require(folderPath + '/src/utils/loadScript.js');
    const { loadScript } = getLoader(folderPath);

    return function ViewComponent() {
        const [key, setKey] = useState(0);
        const [isFullTab, setIsFullTab] = useState(!isInception);
        const containerRef = useRef(null);
        const [isHijacked, setHijacked] = useState(false);

        // --- MCP Polling Daemon ---
        useEffect(() => {
            if (isInception) return;
            let active = true;
            let currentTimestamp = 0;

            const pollCommand = async () => {
                try {
                    const content = await dc.app.vault.adapter.read(folderPath + "/data/mcp_commands.json");
                    const cmd = JSON.parse(content);
                    if (cmd.action === "reload" && cmd.timestamp > currentTimestamp && !cmd.executed) {
                        currentTimestamp = cmd.timestamp;
                        setKey(prev => prev + 1);
                        await dc.app.vault.adapter.write(
                            folderPath + "/data/mcp_commands.json",
                            JSON.stringify({ ...cmd, executed: true }, null, 2)
                        );
                    }
                } catch (err) {
                    // Ignore missing file or parse errors quietly in background
                }
            };

            const intervalId = setInterval(() => {
                if (active) pollCommand();
            }, 1000);

            return () => {
                active = false;
                clearInterval(intervalId);
            };
        }, [isInception]);

        const handleCodeReload = () => {
            setKey((prev) => prev + 1);
            if (dc.app.workspace.activeLeaf?.rebuildView) {
                dc.app.workspace.activeLeaf.rebuildView();
            }
        };

        const toggleFullTab = () => {
            if (isInception) return;
            setIsFullTab(!isFullTab);
        };

        // --- Layer 1: FullTab Stylesheet Suppressions ---
        const FULLTAB_ID = 'fulltab-maskedtext-styles';
        useEffect(() => {
            if (!isFullTab || isInception) return;

            let el = document.getElementById(FULLTAB_ID);
            if (!el) {
                el = document.createElement('style');
                el.id = FULLTAB_ID;
                el.innerHTML = `
                    body > .app-container .status-bar, .status-bar,
                    .inline-title, .view-footer, .workspace-leaf-content-footer,
                    .mod-footer, .embedded-backlinks { display: none !important; }
                    .workspace-leaf-content { padding: 0 !important; margin: 0 !important; }
                    .markdown-preview-view, .markdown-preview-section { padding: 0 !important; max-width: 100% !important; }
                    .markdown-preview-sizer { padding: 0 !important; margin: 0 !important; min-height: unset !important; }
                `;
                document.head.appendChild(el);
            }
            return () => {
                const s = document.getElementById(FULLTAB_ID);
                if (s) s.remove();
            };
        }, [isFullTab, isInception]);

        // --- Layer 2: DOM Reparenting into cm-scroller ---
        useEffect(() => {
            if (!isFullTab || isInception) return;
            const root = containerRef.current;
            if (!root) return;
            
            let attempts = 0;
            const hijack = () => {
                const leaf = root.closest('.workspace-leaf');
                const scroller = leaf?.querySelector('.cm-scroller');
                if (scroller) {
                    scroller.appendChild(root);
                    Object.assign(root.style, {
                        position: 'absolute',
                        top: '0',
                        left: '0',
                        width: '100%',
                        height: '100%',
                        zIndex: '10',
                        visibility: 'visible',
                        backgroundColor: 'var(--background-primary)',
                        borderRadius: '0'
                    });
                    setHijacked(true);
                    return true;
                }
                return false;
            };

            if (hijack()) return;
            
            const p = setInterval(() => {
                if (hijack() || attempts++ > 100) clearInterval(p);
            }, 16);
            
            return () => {
                clearInterval(p);
                // On unmount, React typically cleans up the node itself
            };
        }, [isFullTab, isInception]);

        // Force compact if inception is active
        const effectiveFullTab = isFullTab && !isInception;

        return (
            <div ref={containerRef} style={{ width: '100%', height: effectiveFullTab ? '100%' : '600px', backgroundColor: 'var(--background-primary)', borderRadius: effectiveFullTab ? '0' : '8px', overflow: 'hidden', visibility: effectiveFullTab && !isHijacked ? 'hidden' : 'visible' }}>
                <App
                    dc={dc}
                    loadScript={loadScript}
                    key={key}
                    onCodeReloadRequest={handleCodeReload}
                    isFullTab={effectiveFullTab}
                    isInception={isInception}
                    onToggleFullTab={toggleFullTab}
                    styles={STYLES}
                />
            </div>
        );
    }
}

return { View };
