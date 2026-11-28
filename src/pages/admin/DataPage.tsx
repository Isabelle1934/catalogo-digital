import { useRef, useState } from 'react';
import { Download, FileJson, Globe, RotateCcw, Upload } from 'lucide-react';
import { useStore } from '../../contexts/StoreContext';
import { useToast } from '../../contexts/ToastContext';
import { useConfirm } from '../../contexts/ConfirmContext';
import { usePageTitle } from '../../hooks';
import { AdminPageHeader, Card } from '../../components/admin/AdminUI';
import { Button } from '../../components/ui/Button';
import { exportCatalog, parseCatalog } from '../../services/catalogService';
import { pluralize } from '../../utils/format';
import { slugify } from '../../utils/string';

export function DataPage() {
  usePageTitle('Dados');
  const { data, replaceCatalog, resetDemo } = useStore();
  const toast = useToast();
  const confirm = useConfirm();
  const fileRef = useRef<HTMLInputElement>(null);
  const [importing, setImporting] = useState(false);

  const download = (filename: string) => {
    const blob = new Blob([exportCatalog(data)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleExport = () => {
    const date = new Date().toISOString().slice(0, 10);
    download(`catalogo-${slugify(data.settings.name) || 'loja'}-${date}.json`);
    toast.success('Catálogo exportado', 'O arquivo JSON foi baixado.');
  };

  const handleImport = async (file: File | undefined) => {
    if (!file) return;
    setImporting(true);
    try {
      if (file.size > 20 * 1024 * 1024) throw new Error('Arquivo muito grande (máx. 20 MB).');
      let raw: unknown;
      try {
        raw = JSON.parse(await file.text());
      } catch {
        throw new Error('O arquivo não é um JSON válido.');
      }
      const result = parseCatalog(raw);
      if (!result.ok) throw new Error(result.error);
      const { products, categories, settings } = result.data;
      const ok = await confirm({
        title: 'Importar catálogo?',
        description: (
          <>
            O arquivo contém <strong>{pluralize(products.length, 'produto', 'produtos')}</strong> e{' '}
            <strong>{pluralize(categories.length, 'categoria', 'categorias')}</strong> da loja “{settings.name}”. Todos os dados atuais
            serão substituídos. Recomendamos exportar um backup antes.
          </>
        ),
        confirmLabel: 'Substituir e importar',
      });
      if (!ok) return;
      replaceCatalog(result.data);
      toast.success('Catálogo importado com sucesso');
    } catch (err) {
      toast.error('Falha na importação', err instanceof Error ? err.message : undefined);
    } finally {
      setImporting(false);
    }
  };

  const handleReset = async () => {
    const ok = await confirm({
      title: 'Restaurar dados demonstrativos?',
      description: 'Produtos, categorias e personalização atuais serão substituídos pelos dados de exemplo. Esta ação não pode ser desfeita.',
      confirmLabel: 'Restaurar demonstração',
    });
    if (!ok) return;
    try {
      resetDemo();
      toast.success('Dados demonstrativos restaurados');
    } catch (err) {
      toast.error('Não foi possível restaurar', err instanceof Error ? err.message : undefined);
    }
  };

  return (
    <>
      <AdminPageHeader title="Gerenciamento de dados" description="Backup, migração e publicação do catálogo." />

      <div className="grid gap-6 md:grid-cols-2">
        <Card title="Exportar catálogo">
          <p className="text-sm text-stone-600">
            Baixe um arquivo JSON com produtos, categorias e personalização. Use como backup ou para levar o catálogo a outro navegador.
          </p>
          <Button className="mt-5" icon={<Download className="size-4" />} onClick={handleExport}>
            Exportar JSON
          </Button>
        </Card>

        <Card title="Importar catálogo">
          <p className="text-sm text-stone-600">Carregue um arquivo JSON exportado anteriormente. Os dados atuais serão substituídos.</p>
          <Button className="mt-5" variant="secondary" loading={importing} icon={<Upload className="size-4" />} onClick={() => fileRef.current?.click()}>
            Selecionar arquivo
          </Button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={(e) => {
              handleImport(e.target.files?.[0]);
              e.target.value = '';
            }}
          />
        </Card>

        <Card title="Publicar para os visitantes" className="md:col-span-2">
          <div className="flex gap-4">
            <Globe className="mt-0.5 size-5 shrink-0 text-stone-500" />
            <div className="space-y-2 text-sm text-stone-600">
              <p>
                As edições do painel ficam salvas <strong>somente neste navegador</strong>. Para que todos os visitantes vejam o catálogo
                atualizado:
              </p>
              <ol className="list-decimal space-y-1 pl-5">
                <li>Clique em <strong>Baixar catalog.json</strong> abaixo;</li>
                <li>Coloque o arquivo na pasta <code className="rounded bg-stone-100 px-1.5 py-0.5 text-xs">public/</code> do projeto;</li>
                <li>Gere o build e publique novamente (Vercel, Netlify ou GitHub Pages).</li>
              </ol>
              <p className="text-xs text-stone-500">Ao abrir o site, o catálogo publicado é carregado automaticamente.</p>
              <Button
                className="mt-3"
                variant="secondary"
                icon={<FileJson className="size-4" />}
                onClick={() => {
                  download('catalog.json');
                  toast.success('catalog.json baixado', 'Coloque-o na pasta public/ e publique o site.');
                }}
              >
                Baixar catalog.json
              </Button>
            </div>
          </div>
        </Card>

        <Card title="Restaurar demonstração" className="border-red-200 md:col-span-2">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-stone-600">Volta aos produtos, categorias e personalização de exemplo. Útil para apresentações.</p>
            <Button variant="danger" icon={<RotateCcw className="size-4" />} onClick={handleReset}>
              Restaurar dados
            </Button>
          </div>
        </Card>
      </div>
    </>
  );
}
