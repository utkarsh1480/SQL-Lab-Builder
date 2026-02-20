import React from 'react';
import CodeMirror from '@uiw/react-codemirror';
import { sql } from '@codemirror/lang-sql';
import { vscodeDark } from '@uiw/codemirror-theme-vscode';

interface SqlEditorProps {
  value: string;
  onChange: (value: string) => void;
  onRun?: () => void;
  disabled?: boolean;
}

export function SqlEditor({ value, onChange, onRun, disabled }: SqlEditorProps) {
  return (
    <div className="rounded-xl overflow-hidden border border-border bg-[#1e1e1e] shadow-lg shadow-black/20 h-full flex flex-col">
      <div className="bg-[#252526] px-4 py-2 border-b border-white/5 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-red-500/20 border border-red-500/50" />
          <div className="w-3 h-3 rounded-full bg-yellow-500/20 border border-yellow-500/50" />
          <div className="w-3 h-3 rounded-full bg-green-500/20 border border-green-500/50" />
          <span className="ml-2 text-xs font-mono text-muted-foreground">SQL Query Editor</span>
        </div>
        <div className="text-xs text-muted-foreground/60 font-mono">PostgreSQL (WASM)</div>
      </div>
      <div className="flex-1 overflow-auto sql-editor-container relative group">
        <CodeMirror
          value={value}
          height="100%"
          theme={vscodeDark}
          extensions={[sql()]}
          onChange={onChange}
          editable={!disabled}
          basicSetup={{
            lineNumbers: true,
            foldGutter: true,
            highlightActiveLine: true,
          }}
          className="h-full text-[15px]"
          onKeyDown={(e) => {
            if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
              e.preventDefault();
              onRun?.();
            }
          }}
        />
        <div className="absolute bottom-4 right-6 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none">
          <span className="text-xs text-muted-foreground bg-black/50 px-2 py-1 rounded border border-white/10">Cmd + Enter to run</span>
        </div>
      </div>
    </div>
  );
}
