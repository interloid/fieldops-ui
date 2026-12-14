'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import {
  AlertCircle,
  Download,
  ExternalLink,
  File,
  FileArchive,
  FileSpreadsheet,
  FileText,
  ImageIcon,
  Loader2,
  Paperclip,
  Trash2,
  UploadCloud,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  attachmentsService,
  type Attachment,
  type AttachmentEntityType,
} from '@/services/attachments.service';

interface AttachmentsManagerProps {
  entityType: AttachmentEntityType;
  entityId: string;
  readOnly?: boolean;
  className?: string;
  title?: string;
  defaultType?: string;
}

function formatBytes(bytes: number, decimals = 1): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
}

function getFileIcon(mimeType: string, fileName: string) {
  const ext = fileName.split('.').pop()?.toLowerCase();
  if (mimeType.startsWith('image/')) {
    return <ImageIcon className="h-5 w-5 text-sky-500" />;
  }
  if (mimeType === 'application/pdf' || ext === 'pdf') {
    return <FileText className="h-5 w-5 text-rose-500" />;
  }
  if (
    mimeType.includes('spreadsheet') ||
    mimeType.includes('excel') ||
    ext === 'xlsx' ||
    ext === 'xls' ||
    ext === 'csv'
  ) {
    return <FileSpreadsheet className="h-5 w-5 text-emerald-500" />;
  }
  if (
    mimeType.includes('zip') ||
    mimeType.includes('tar') ||
    mimeType.includes('compressed') ||
    ext === 'zip' ||
    ext === 'rar' ||
    ext === 'tar' ||
    ext === 'gz'
  ) {
    return <FileArchive className="h-5 w-5 text-amber-500" />;
  }
  return <File className="h-5 w-5 text-muted-foreground" />;
}

export function AttachmentsManager({
  entityType,
  entityId,
  readOnly = false,
  className = '',
  title = 'Attachments',
  defaultType = 'general',
}: AttachmentsManagerProps) {
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const loadAttachments = useCallback(async () => {
    if (!entityId) {
      setAttachments([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const params: Record<string, string> = {};
      if (entityType === 'case') params.serviceCaseId = entityId;
      else if (entityType === 'work_order') params.workOrderId = entityId;
      else if (entityType === 'asset') params.assetId = entityId;
      else if (entityType === 'user') params.userId = entityId;

      const data = await attachmentsService.list(params);
      setAttachments(data);
    } catch (err) {
      console.error('Failed to load attachments:', err);
      setError('Failed to load attachments.');
    } finally {
      setLoading(false);
    }
  }, [entityType, entityId]);

  useEffect(() => {
    loadAttachments();
  }, [loadAttachments]);

  const handleUploadFiles = async (files: FileList | File[]) => {
    if (!files.length || !entityId) return;

    setUploading(true);
    setError(null);

    try {
      const uploadedItems: Attachment[] = [];
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const res = await attachmentsService.upload(
          file,
          entityType,
          entityId,
          defaultType
        );
        uploadedItems.push(res);
      }
      setAttachments((prev) => [...uploadedItems, ...prev]);
    } catch (err: any) {
      console.error('Failed to upload file:', err);
      setError(err?.message || 'Failed to upload one or more files.');
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleDelete = async (id: string) => {
    try {
      setDeletingId(id);
      await attachmentsService.delete(id);
      setAttachments((prev) => prev.filter((a) => a.id !== id));
    } catch (err: any) {
      console.error('Failed to delete attachment:', err);
      setError(err?.message || 'Failed to delete attachment.');
    } finally {
      setDeletingId(null);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!readOnly) setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (readOnly || !e.dataTransfer.files?.length) return;
    handleUploadFiles(e.dataTransfer.files);
  };

  return (
    <div className={`space-y-3 ${className}`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Paperclip className="h-4 w-4 text-muted-foreground" />
          <h4 className="text-sm font-semibold tracking-tight text-foreground">
            {title}
          </h4>
          <span className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground font-medium">
            {attachments.length}
          </span>
        </div>
        {!readOnly && (
          <div>
            <input
              ref={fileInputRef}
              type="file"
              multiple
              className="hidden"
              onChange={(e) => {
                if (e.target.files?.length) {
                  handleUploadFiles(e.target.files);
                }
              }}
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={uploading || !entityId}
              onClick={() => fileInputRef.current?.click()}
              className="gap-1.5 text-xs h-8"
              leftIcon={
                uploading ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <UploadCloud className="h-3.5 w-3.5" />
                )
              }
            >
              {uploading ? 'Uploading…' : 'Add File'}
            </Button>
          </div>
        )}
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-md border border-destructive/20 bg-destructive/10 p-2.5 text-xs text-destructive">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {!readOnly && (
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => !uploading && fileInputRef.current?.click()}
          className={`group relative flex cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed p-4 text-center transition-colors ${
            isDragging
              ? 'border-primary bg-primary/5'
              : 'border-muted-foreground/25 hover:border-primary/50 hover:bg-muted/50'
          }`}
        >
          <UploadCloud className="mb-1.5 h-6 w-6 text-muted-foreground transition-colors group-hover:text-foreground" />
          <p className="text-xs font-medium text-foreground">
            Drop files here or{' '}
            <span className="text-primary underline underline-offset-2">
              browse
            </span>
          </p>
          <p className="mt-0.5 text-[10px] text-muted-foreground">
            Supported formats: Images (PNG, JPG, WebP), PDFs, and Documents
            (DOC, DOCX, XLS, XLSX, CSV) up to 50MB
          </p>
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-6 text-muted-foreground">
          <Loader2 className="h-5 w-5 animate-spin mr-2" />
          <span className="text-xs">Loading attachments…</span>
        </div>
      ) : attachments.length === 0 ? (
        <div className="py-4 text-center text-xs text-muted-foreground">
          No attachments uploaded yet.
        </div>
      ) : (
        <div className="grid gap-2">
          {attachments.map((file) => {
            const isImage = file.mimeType.startsWith('image/');
            const isDeleting = deletingId === file.id;

            return (
              <div
                key={file.id}
                className="group flex items-center justify-between rounded-lg border bg-card p-2.5 text-card-foreground shadow-sm transition-all hover:bg-accent/40"
              >
                <div className="flex items-center gap-3 overflow-hidden">
                  {isImage ? (
                    <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-md border bg-muted">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={file.signedUrl}
                        alt={file.fileName}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  ) : (
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border bg-muted/60">
                      {getFileIcon(file.mimeType, file.fileName)}
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <div
                      className="truncate text-xs font-medium text-foreground"
                      title={file.fileName}
                    >
                      {file.fileName}
                    </div>
                    <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
                      <span>{formatBytes(file.fileSize)}</span>
                      <span>•</span>
                      <span>
                        {new Date(file.createdAt).toLocaleDateString(
                          undefined,
                          {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          }
                        )}
                      </span>
                      {file.uploadedBy && (
                        <>
                          <span>•</span>
                          <span className="truncate">
                            {file.uploadedBy.firstName}{' '}
                            {file.uploadedBy.lastName}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0 ml-2">
                  <a
                    href={file.signedUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    download={file.fileName}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                    title="Download / Open file"
                  >
                    <Download className="h-3.5 w-3.5" />
                  </a>
                  <a
                    href={file.signedUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                    title="View in new tab"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                  {!readOnly && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      disabled={isDeleting}
                      onClick={() => handleDelete(file.id)}
                      className="h-8 w-8 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                      title="Delete file"
                    >
                      {isDeleting ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Trash2 className="h-3.5 w-3.5" />
                      )}
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
