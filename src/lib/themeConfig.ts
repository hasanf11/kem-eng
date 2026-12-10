// Shared by the server layout (boot script) and the client theme store.
export type Theme = 'light' | 'dark'

export const THEME_KEY = 'kem-theme'
export const themeColors: Record<Theme, string> = { light: '#f5f8fa', dark: '#070a0f' }

/** Runs before first paint (inline in <head>) so a saved dark choice never flashes light. */
export const themeBootScript = `(function(){try{var t=localStorage.getItem('${THEME_KEY}');if(t==='dark'||t==='light'){document.documentElement.setAttribute('data-theme',t);var m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute('content',t==='dark'?'${themeColors.dark}':'${themeColors.light}')}}catch(e){}})()`
