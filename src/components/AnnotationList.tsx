import { useState } from 'react';
import {
  BaseAnnotation,
  AnnotationAudit,
  AuditStatus,
} from '../types';

interface AnnotationListProps {
  annotations: BaseAnnotation[];
  auditRecords: Record<string, AnnotationAudit>;
  selectedAnnotationId: string | null;
  filterStatus: AuditStatus | 'all';
  onSelectAnnotation: (annotationId: string) => void;
  onUpdateStatus: (annotationId: string, status: AuditStatus, comment?: string) => void;
  onFilterChange: (status: AuditStatus | 'all') => void;
}

const statusLabelMap: Record<AuditStatus, string> = {
  pending: '待审核',
  approved: '通过',
  needs_modification: '需修改',
  deleted: '已删除',
};

const statusColorMap: Record<AuditStatus, string> = {
  pending: '#3b82f6',
  approved: '#10b981',
  needs_modification: '#f59e0b',
  deleted: '#ef4444',
};

const annotationTypeLabelMap: Record<string, string> = {
  rectangle: '矩形框',
  point: '点',
};

export function AnnotationList({
  annotations,
  auditRecords,
  selectedAnnotationId,
  filterStatus,
  onSelectAnnotation,
  onUpdateStatus,
  onFilterChange,
}: AnnotationListProps) {
  const [editingAnnotationId, setEditingAnnotationId] = useState<string | null>(null);
  const [commentInput, setCommentInput] = useState('');

  const handleStatusChange = (
    annotationId: string,
    status: AuditStatus
  ) => {
    if (status === 'needs_modification') {
      setEditingAnnotationId(annotationId);
      const currentComment = auditRecords[annotationId]?.comment || '';
      setCommentInput(currentComment);
    } else {
      onUpdateStatus(annotationId, status);
      setEditingAnnotationId(null);
    }
  };

  const handleConfirmComment = (annotationId: string) => {
    if (commentInput.trim()) {
      onUpdateStatus(annotationId, 'needs_modification', commentInput.trim());
      setEditingAnnotationId(null);
      setCommentInput('');
    }
  };

  const handleCancelComment = () => {
    setEditingAnnotationId(null);
    setCommentInput('');
  };

  return (
    <div
      style={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: '#ffffff',
        borderLeft: '1px solid #e5e7eb',
      }}
    >
      <div
        style={{
          padding: 16,
          borderBottom: '1px solid #e5e7eb',
        }}
      >
        <h3
          style={{
            margin: '0 0 12px 0',
            fontSize: 16,
            fontWeight: 600,
            color: '#111827',
          }}
        >
          标注列表 ({annotations.length})
        </h3>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 8,
          }}
        >
          {(['all', 'pending', 'approved', 'needs_modification', 'deleted'] as const).map(
            (status) => (
              <button
                key={status}
                onClick={() => onFilterChange(status)}
                style={{
                  padding: '6px 12px',
                  borderRadius: 6,
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: 12,
                  fontWeight: 500,
                  backgroundColor:
                    filterStatus === status
                      ? status === 'all'
                        ? '#1f2937'
                        : statusColorMap[status as AuditStatus]
                      : '#f3f4f6',
                  color: filterStatus === status ? '#ffffff' : '#374151',
                  transition: 'all 0.2s',
                }}
              >
                {status === 'all' ? '全部' : statusLabelMap[status as AuditStatus]}
              </button>
            )
          )}
        </div>
      </div>

      <div
        style={{
          flex: 1,
          overflowY: 'auto',
        }}
      >
        {annotations.length === 0 ? (
          <div
            style={{
              padding: 40,
              textAlign: 'center',
              color: '#9ca3af',
            }}
          >
            暂无标注数据
          </div>
        ) : (
          annotations.map((annotation) => {
            const auditRecord = auditRecords[annotation.id];
            const isSelected = annotation.id === selectedAnnotationId;
            const isEditing = annotation.id === editingAnnotationId;

            return (
              <div
                key={annotation.id}
                onClick={() => !isEditing && onSelectAnnotation(annotation.id)}
                style={{
                  padding: 16,
                  borderBottom: '1px solid #f3f4f6',
                  cursor: isEditing ? 'default' : 'pointer',
                  backgroundColor: isSelected ? '#eff6ff' : 'transparent',
                  transition: 'background-color 0.2s',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    marginBottom: 8,
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 4,
                    }}
                  >
                    <span
                      style={{
                        fontSize: 14,
                        fontWeight: 600,
                        color: '#111827',
                      }}
                    >
                      {annotation.label}
                    </span>
                    <span
                      style={{
                        fontSize: 11,
                        color: '#6b7280',
                        fontFamily: 'monospace',
                      }}
                    >
                      ID: {annotation.id}
                    </span>
                  </div>
                  <span
                    style={{
                      padding: '2px 8px',
                      borderRadius: 4,
                      fontSize: 11,
                      fontWeight: 500,
                      backgroundColor: `${statusColorMap[auditRecord?.status || 'pending']}15`,
                      color: statusColorMap[auditRecord?.status || 'pending'],
                    }}
                  >
                    {statusLabelMap[auditRecord?.status || 'pending']}
                  </span>
                </div>

                <div
                  style={{
                    display: 'flex',
                    gap: 16,
                    marginBottom: 8,
                    fontSize: 12,
                    color: '#6b7280',
                  }}
                >
                  <span>类型: {annotationTypeLabelMap[annotation.annotationData.type]}</span>
                  <span>置信度: {(annotation.confidence * 100).toFixed(0)}%</span>
                </div>

                {auditRecord?.comment && (
                  <div
                    style={{
                      padding: 8,
                      backgroundColor: '#fffbeb',
                      borderRadius: 4,
                      fontSize: 12,
                      color: '#92400e',
                      marginBottom: 8,
                    }}
                  >
                    <span style={{ fontWeight: 600 }}>备注:</span> {auditRecord.comment}
                  </div>
                )}

                {isEditing ? (
                  <div
                    style={{
                      marginTop: 12,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 8,
                    }}
                  >
                    <input
                      type="text"
                      value={commentInput}
                      onChange={(e) => setCommentInput(e.target.value)}
                      placeholder="请输入审核备注（必填）"
                      onClick={(e) => e.stopPropagation()}
                      style={{
                        padding: '8px 12px',
                        border: '1px solid #d1d5db',
                        borderRadius: 6,
                        fontSize: 13,
                        outline: 'none',
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          handleConfirmComment(annotation.id);
                        }
                        if (e.key === 'Escape') {
                          handleCancelComment();
                        }
                      }}
                    />
                    <div
                      style={{
                        display: 'flex',
                        gap: 8,
                      }}
                    >
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleConfirmComment(annotation.id);
                        }}
                        disabled={!commentInput.trim()}
                        style={{
                          padding: '6px 16px',
                          backgroundColor: '#f59e0b',
                          color: 'white',
                          border: 'none',
                          borderRadius: 4,
                          cursor: commentInput.trim() ? 'pointer' : 'not-allowed',
                          fontSize: 12,
                          fontWeight: 500,
                          opacity: commentInput.trim() ? 1 : 0.5,
                        }}
                      >
                        确认
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleCancelComment();
                        }}
                        style={{
                          padding: '6px 16px',
                          backgroundColor: '#f3f4f6',
                          color: '#374151',
                          border: 'none',
                          borderRadius: 4,
                          cursor: 'pointer',
                          fontSize: 12,
                          fontWeight: 500,
                        }}
                      >
                        取消
                      </button>
                    </div>
                  </div>
                ) : (
                  <div
                    style={{
                      marginTop: 12,
                      display: 'flex',
                      gap: 8,
                    }}
                  >
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleStatusChange(annotation.id, 'approved');
                      }}
                      style={{
                        padding: '6px 12px',
                        backgroundColor: '#10b981',
                        color: 'white',
                        border: 'none',
                        borderRadius: 4,
                        cursor: 'pointer',
                        fontSize: 12,
                        fontWeight: 500,
                      }}
                    >
                      通过
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleStatusChange(annotation.id, 'needs_modification');
                      }}
                      style={{
                        padding: '6px 12px',
                        backgroundColor: '#f59e0b',
                        color: 'white',
                        border: 'none',
                        borderRadius: 4,
                        cursor: 'pointer',
                        fontSize: 12,
                        fontWeight: 500,
                      }}
                    >
                      需修改
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleStatusChange(annotation.id, 'deleted');
                      }}
                      style={{
                        padding: '6px 12px',
                        backgroundColor: '#ef4444',
                        color: 'white',
                        border: 'none',
                        borderRadius: 4,
                        cursor: 'pointer',
                        fontSize: 12,
                        fontWeight: 500,
                      }}
                    >
                      已删除
                    </button>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
