import { useState, useEffect, useCallback } from 'react';
import {
  AuditStatus,
  AnnotationAudit,
  AuditWorkspaceState,
  BaseAnnotation,
} from '../types';
import { mockImageData } from '../mockData';

const STORAGE_KEY = 'annotation_audit_records';

function initializeAuditRecords(annotations: BaseAnnotation[]): Record<string, AnnotationAudit> {
  const records: Record<string, AnnotationAudit> = {};
  annotations.forEach((ann) => {
    records[ann.id] = {
      annotationId: ann.id,
      status: 'pending',
    };
  });
  return records;
}

function loadFromStorage(annotations: BaseAnnotation[]): Record<string, AnnotationAudit> {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored) as Record<string, AnnotationAudit>;
      const initialized = initializeAuditRecords(annotations);
      return { ...initialized, ...parsed };
    }
  } catch (e) {
    console.error('Failed to load from localStorage', e);
  }
  return initializeAuditRecords(annotations);
}

function saveToStorage(records: Record<string, AnnotationAudit>): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  } catch (e) {
    console.error('Failed to save to localStorage', e);
  }
}

export function useAuditState(): AuditWorkspaceState & {
  updateAuditStatus: (annotationId: string, status: AuditStatus, comment?: string) => void;
  selectAnnotation: (annotationId: string | null) => void;
  setFilterStatus: (status: AuditStatus | 'all') => void;
  getFilteredAnnotations: () => BaseAnnotation[];
  getStatistics: () => {
    approved: number;
    needsModification: number;
    deleted: number;
    pending: number;
  };
} {
  const [state, setState] = useState<AuditWorkspaceState>(() => ({
    imageData: mockImageData,
    auditRecords: loadFromStorage(mockImageData.annotations),
    selectedAnnotationId: null,
    filterStatus: 'all',
  }));

  const updateAuditStatus = useCallback(
    (annotationId: string, status: AuditStatus, comment?: string) => {
      setState((prev) => {
        const newRecords = {
          ...prev.auditRecords,
          [annotationId]: {
            annotationId,
            status,
            comment: status === 'needs_modification' ? comment : undefined,
          },
        };
        saveToStorage(newRecords);
        return { ...prev, auditRecords: newRecords };
      });
    },
    []
  );

  const selectAnnotation = useCallback((annotationId: string | null) => {
    setState((prev) => ({ ...prev, selectedAnnotationId: annotationId }));
  }, []);

  const setFilterStatus = useCallback((status: AuditStatus | 'all') => {
    setState((prev) => ({ ...prev, filterStatus: status }));
  }, []);

  const getFilteredAnnotations = useCallback(() => {
    return state.imageData.annotations.filter((ann) => {
      if (state.filterStatus === 'all') return true;
      return state.auditRecords[ann.id]?.status === state.filterStatus;
    });
  }, [state.imageData.annotations, state.auditRecords, state.filterStatus]);

  const getStatistics = useCallback(() => {
    const stats = {
      approved: 0,
      needsModification: 0,
      deleted: 0,
      pending: 0,
    };
    Object.values(state.auditRecords).forEach((record) => {
      switch (record.status) {
        case 'approved':
          stats.approved++;
          break;
        case 'needs_modification':
          stats.needsModification++;
          break;
        case 'deleted':
          stats.deleted++;
          break;
        case 'pending':
          stats.pending++;
          break;
      }
    });
    return stats;
  }, [state.auditRecords]);

  return {
    ...state,
    updateAuditStatus,
    selectAnnotation,
    setFilterStatus,
    getFilteredAnnotations,
    getStatistics,
  };
}
