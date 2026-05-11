export type AnnotationType = 'rectangle' | 'point';

export type AuditStatus = 'pending' | 'approved' | 'needs_modification' | 'deleted';

export interface PointAnnotation {
  type: 'point';
  x: number;
  y: number;
}

export interface RectangleAnnotation {
  type: 'rectangle';
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface BaseAnnotation {
  id: string;
  label: string;
  confidence: number;
  annotationData: PointAnnotation | RectangleAnnotation;
}

export interface AnnotationAudit {
  annotationId: string;
  status: AuditStatus;
  comment?: string;
}

export interface ImageData {
  id: string;
  url: string;
  width: number;
  height: number;
  annotations: BaseAnnotation[];
}

export interface AuditWorkspaceState {
  imageData: ImageData;
  auditRecords: Record<string, AnnotationAudit>;
  selectedAnnotationId: string | null;
  filterStatus: AuditStatus | 'all';
}
