const STYLES = {
    fullTabWrapper: {
        width: '100%',
        height: '100%',
        position: 'relative',
        backgroundColor: 'var(--background-primary)',
        overflow: 'hidden',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        fontFamily: '"Montserrat", sans-serif'
    },
    textContainer: {
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        width: '100%',
        height: '100%'
    },
    guiContainer: {
        position: 'absolute',
        bottom: '10px',
        right: '10px',
        zIndex: 100,
        maxHeight: '90vh',
        overflowY: 'auto'
    }
};

return { STYLES };
