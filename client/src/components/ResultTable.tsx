import { type QueryResult } from "@/hooks/use-pglite";
import { motion } from "framer-motion";

interface ResultTableProps {
  result: QueryResult | null;
  isLoading?: boolean;
  error?: string | null;
}

export function ResultTable({ result, isLoading, error }: ResultTableProps) {
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full text-muted-foreground animate-pulse">
        <div className="flex flex-col items-center gap-2">
          <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          <span className="text-sm font-mono">Executing query...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 text-red-400 font-mono text-sm bg-red-950/20 h-full border-l-2 border-red-500">
        <h3 className="font-bold mb-2 flex items-center gap-2">
          <span className="text-lg">⚠</span> Error
        </h3>
        {error}
      </div>
    );
  }

  if (!result) {
    return (
      <div className="flex items-center justify-center h-full text-muted-foreground/40">
        <div className="text-center">
          <div className="text-4xl mb-2 opacity-20">⌨️</div>
          <p className="text-sm font-mono">Run a query to see results</p>
        </div>
      </div>
    );
  }

  if (result.rows.length === 0) {
    return (
      <div className="flex flex-col h-full w-full">
         <div className="px-4 py-2 bg-muted/30 border-b border-border text-xs font-mono text-muted-foreground">
          Result: 0 rows
        </div>
        <div className="flex-1 flex items-center justify-center text-muted-foreground">
          No records found.
        </div>
      </div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="h-full flex flex-col w-full overflow-hidden"
    >
      <div className="px-4 py-2 bg-muted/30 border-b border-border text-xs font-mono text-muted-foreground flex justify-between">
        <span>Result: {result.rows.length} rows</span>
        {result.affectedRows !== undefined && <span>Affected: {result.affectedRows}</span>}
      </div>
      <div className="flex-1 overflow-auto">
        <table className="w-full text-left border-collapse result-table">
          <thead>
            <tr>
              {result.columns.map((col, i) => (
                <th key={i}>{col}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {result.rows.map((row, i) => (
              <tr key={i}>
                {row.map((cell, j) => (
                  <td key={j}>{String(cell)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </motion.div>
  );
}
