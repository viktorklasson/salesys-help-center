'use client';

import React, { useEffect } from 'react';

// Events that belong to the code editor when typed inside it
const CODE_EDITOR_EVENTS = ['copy', 'cut', 'paste', 'keydown'] as const;

/**
 * Lets the code editor (Monaco) in the rich text editor's code blocks handle Ctrl+C/X/V and other
 * keys itself. Its events bubble up to the rich text editor (Lexical), which otherwise takes them
 * over: Lexical only leaves inputs, textareas and contentEditable elements alone, and Monaco types
 * into a plain element. Lexical skips events marked as already handled, so they're marked here,
 * before they reach it. Wraps the whole admin panel (admin.components.providers).
 */
export function CodeBlockKeyboardProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const controller = new AbortController();
    for (const type of CODE_EDITOR_EVENTS) {
      document.addEventListener(
        type,
        (event) => {
          if (event.target instanceof Element && event.target.closest('.monaco-editor')) {
            // Lexical's own flag for "already handled"; Monaco still gets the event as usual
            (event as Event & { _lexicalHandled?: boolean })._lexicalHandled = true;
          }
        },
        // Capture: runs on the way down, before the event bubbles up to Lexical
        { capture: true, signal: controller.signal },
      );
    }
    return () => controller.abort();
  }, []);

  return <>{children}</>;
}
