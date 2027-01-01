import { useRef, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { parseCsvExtrato } from '@/calculations/csv';
import type { MovementType } from '@/types/database';

interface Props {
  onImport: (linhas: { descricao: string; valor: number; data: string; tipo: MovementType }[]) => Promise<void>;
}

/**
 * Importação manual de extrato via CSV (fase de transição antes do Open Finance).
 * Formato esperado: data,descricao,valor  (valor negativo = despesa, positivo = receita)
 */
export function CsvImportButton({ onImport }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<string | null>(null);

  async function handleFile(file: File) {
    setStatus('Lendo arquivo…');
    try {
      const texto = await file.text();
      const linhas = parseCsvExtrato(texto);
      if (linhas.length === 0) {
        setStatus('Nenhuma linha válida encontrada no CSV.');
        return;
      }
      await onImport(linhas);
      setStatus(`${linhas.length} lançamento(s) importado(s) com sucesso.`);
    } catch (err) {
      setStatus(err instanceof Error ? err.message : 'Erro ao importar CSV.');
    } finally {
      if (inputRef.current) inputRef.current.value = '';
    }
  }

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept=".csv,text/csv"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleFile(file);
        }}
      />
      <Button type="button" variant="secondary" className="w-full" onClick={() => inputRef.current?.click()}>
        Importar CSV
      </Button>
      {status && <p className="mt-2 text-xs text-gray-500">{status}</p>}
      <p className="mt-1 text-[11px] text-gray-400">
        Formato: data,descrição,valor — valor com ponto decimal (ex.: -150.30); negativo = despesa, positivo = receita.
      </p>
    </div>
  );
}
