import React, { useState } from 'react';
import {
  FolderOpen,
  Upload,
  FileText,
  FileCode,
  FileSpreadsheet,
  Trash2,
  Search,
  CheckCircle2,
  Clock,
  Plus,
  Folder,
} from 'lucide-react';
import type { FileItem } from '../../types/index.ts';

interface KnowledgeHubProps {
  files: FileItem[];
  onUploadFile: (data: { name: string; size: number; type: string; folder?: string; tags?: string[] }) => Promise<void>;
  onDeleteFile: (id: string) => Promise<void>;
}

export const KnowledgeHub: React.FC<KnowledgeHubProps> = ({
  files,
  onUploadFile,
  onDeleteFile,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFolder, setSelectedFolder] = useState('All');
  const [isUploading, setIsUploading] = useState(false);

  const folders = ['All', 'Research', 'Engineering', 'Strategy', 'Compliance'];

  const filteredFiles = files.filter((f) => {
    const matchesSearch = f.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFolder = selectedFolder === 'All' || f.folder === selectedFolder;
    return matchesSearch && matchesFolder;
  });

  const handleSimulatedUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    if (!fileList || fileList.length === 0) return;
    const file = fileList[0];

    setIsUploading(true);
    try {
      const type = file.name.endsWith('.pdf')
        ? 'PDF'
        : file.name.endsWith('.csv')
        ? 'CSV'
        : file.name.endsWith('.md')
        ? 'Markdown'
        : 'Document';

      await onUploadFile({
        name: file.name,
        size: file.size,
        type,
        folder: selectedFolder === 'All' ? 'General' : selectedFolder,
        tags: ['Uploaded', type],
      });
    } catch (err) {
      console.error('Failed to upload file:', err);
    } finally {
      setIsUploading(false);
    }
  };

  const getFileIcon = (type: string) => {
    if (type === 'PDF') return <FileText className="h-5 w-5 text-rose-400" />;
    if (type === 'CSV') return <FileSpreadsheet className="h-5 w-5 text-emerald-400" />;
    if (type === 'Markdown') return <FileCode className="h-5 w-5 text-blue-400" />;
    return <FileText className="h-5 w-5 text-amber-400" />;
  };

  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 space-y-6 bg-slate-950 text-slate-100 light:bg-slate-50 light:text-slate-900">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <FolderOpen className="h-5 w-5 text-blue-400" />
            <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-white light:text-slate-900">
              File & Knowledge Hub
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-400">
            Enterprise document repository indexed for multi-agent semantic retrieval and chat grounding
          </p>
        </div>

        {/* Upload Trigger */}
        <label className="flex items-center gap-2 cursor-pointer rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-500 transition-colors shadow-sm">
          <Upload className="h-3.5 w-3.5" />
          <span>{isUploading ? 'Indexing File...' : 'Upload Knowledge File'}</span>
          <input
            type="file"
            onChange={handleSimulatedUpload}
            className="hidden"
            accept=".pdf,.txt,.docx,.csv,.md,.json"
          />
        </label>
      </div>

      {/* Search & Folders */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {folders.map((f) => (
            <button
              key={f}
              onClick={() => setSelectedFolder(f)}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                selectedFolder === f
                  ? 'bg-slate-800 text-white font-semibold light:bg-slate-200 light:text-slate-900'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Folder className="h-3.5 w-3.5" />
              <span>{f}</span>
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search documents..."
            className="w-full rounded-xl border border-slate-800 bg-slate-900 pl-8 pr-3 py-1.5 text-xs text-slate-100 focus:outline-hidden light:border-slate-300 light:bg-white light:text-slate-900"
          />
        </div>
      </div>

      {/* Files List Table */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/40 overflow-hidden light:border-slate-200 light:bg-white shadow-sm">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-slate-800 bg-slate-950/60 text-slate-400 light:border-slate-200 light:bg-slate-100">
            <tr>
              <th className="px-4 py-3 font-semibold">Document Name</th>
              <th className="px-4 py-3 font-semibold">Folder</th>
              <th className="px-4 py-3 font-semibold">Size</th>
              <th className="px-4 py-3 font-semibold">Status</th>
              <th className="px-4 py-3 font-semibold">Uploaded By</th>
              <th className="px-4 py-3 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/80 light:divide-slate-200">
            {filteredFiles.map((file) => (
              <tr key={file.id} className="hover:bg-slate-900/60 light:hover:bg-slate-50 transition-colors">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-800 light:bg-slate-200">
                      {getFileIcon(file.type)}
                    </div>
                    <div>
                      <p className="font-semibold text-slate-200 light:text-slate-800">{file.name}</p>
                      <p className="text-[10px] text-slate-500">{file.uploadDate}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 text-slate-400">{file.folder}</td>
                <td className="px-4 py-3 font-mono text-slate-300 light:text-slate-700">{file.sizeFormatted}</td>
                <td className="px-4 py-3">
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-400">
                    <CheckCircle2 className="h-3 w-3" />
                    <span>Indexed</span>
                  </span>
                </td>
                <td className="px-4 py-3 text-slate-400">{file.uploadedBy}</td>
                <td className="px-4 py-3 text-right">
                  <button
                    onClick={() => onDeleteFile(file.id)}
                    className="rounded p-1 text-slate-500 hover:text-rose-400 transition-colors"
                    title="Delete document"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
