import { useState, useEffect, useRef, useCallback } from 'react';
import {
  BaseAnnotation,
  AnnotationAudit,
  PointAnnotation,
  RectangleAnnotation,
} from '../types';

interface AnnotationCanvasProps {
  imageUrl: string;
  imageWidth: number;
  imageHeight: number;
  annotations: BaseAnnotation[];
  auditRecords: Record<string, AnnotationAudit>;
  selectedAnnotationId: string | null;
  onAnnotationClick?: (annotationId: string) => void;
}

export function AnnotationCanvas({
  imageUrl,
  imageWidth,
  imageHeight,
  annotations,
  auditRecords,
  selectedAnnotationId,
  onAnnotationClick,
}: AnnotationCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState({ x: 0, y: 0 });
  const [hasInitialized, setHasInitialized] = useState(false);
  const imageRef = useRef<HTMLImageElement | null>(null);

  const calculateFitScale = useCallback(() => {
    if (!containerRef.current) return null;
    
    const containerWidth = containerRef.current.clientWidth;
    const containerHeight = containerRef.current.clientHeight;
    
    if (containerWidth === 0 || containerHeight === 0) return null;
    
    const padding = 40;
    const availableWidth = containerWidth - padding * 2;
    const availableHeight = containerHeight - padding * 2;
    
    const scaleX = availableWidth / imageWidth;
    const scaleY = availableHeight / imageHeight;
    const newScale = Math.min(scaleX, scaleY, 1.5);
    
    const newOffsetX = (containerWidth - imageWidth * newScale) / 2;
    const newOffsetY = (containerHeight - imageHeight * newScale) / 2;
    
    return { scale: newScale, offset: { x: newOffsetX, y: newOffsetY } };
  }, [imageWidth, imageHeight]);

  const resetView = useCallback(() => {
    const result = calculateFitScale();
    if (result) {
      setScale(result.scale);
      setOffset(result.offset);
    }
  }, [calculateFitScale]);

  const handleWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? -0.1 : 0.1;
    setScale((prev) => Math.max(0.2, Math.min(3, prev + delta)));
  }, []);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (e.button === 0) {
      setIsPanning(true);
      setPanStart({ x: e.clientX - offset.x, y: e.clientY - offset.y });
    }
  }, [offset]);

  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      if (isPanning) {
        setOffset({
          x: e.clientX - panStart.x,
          y: e.clientY - panStart.y,
        });
      }
    },
    [isPanning, panStart]
  );

  const handleMouseUp = useCallback(() => {
    setIsPanning(false);
  }, []);

  const handleAnnotationClick = useCallback(
    (e: React.MouseEvent, annotationId: string) => {
      e.stopPropagation();
      onAnnotationClick?.(annotationId);
    },
    [onAnnotationClick]
  );

  const focusOnAnnotation = useCallback(
    (annotation: BaseAnnotation) => {
      if (!containerRef.current) return;

      const containerWidth = containerRef.current.clientWidth;
      const containerHeight = containerRef.current.clientHeight;

      if (containerWidth === 0 || containerHeight === 0) return;

      let cx: number, cy: number, cw: number, ch: number;

      if (annotation.annotationData.type === 'point') {
        const point = annotation.annotationData as PointAnnotation;
        cx = point.x;
        cy = point.y;
        cw = 80;
        ch = 80;
      } else {
        const rect = annotation.annotationData as RectangleAnnotation;
        cx = rect.x + rect.width / 2;
        cy = rect.y + rect.height / 2;
        cw = rect.width;
        ch = rect.height;
      }

      const padding = 60;
      const targetScaleX = (containerWidth - padding * 2) / (cw + padding * 2);
      const targetScaleY = (containerHeight - padding * 2) / (ch + padding * 2);
      const targetScale = Math.min(targetScaleX, targetScaleY, 2);

      const newOffsetX = containerWidth / 2 - cx * targetScale;
      const newOffsetY = containerHeight / 2 - cy * targetScale;

      setScale(targetScale);
      setOffset({ x: newOffsetX, y: newOffsetY });
    },
    []
  );

  useEffect(() => {
    if (selectedAnnotationId) {
      const annotation = annotations.find((a) => a.id === selectedAnnotationId);
      if (annotation) {
        focusOnAnnotation(annotation);
      }
    }
  }, [selectedAnnotationId, annotations, focusOnAnnotation]);

  const tryInitialize = useCallback(() => {
    if (hasInitialized) return;
    
    const result = calculateFitScale();
    if (result) {
      setScale(result.scale);
      setOffset(result.offset);
      setHasInitialized(true);
      return true;
    }
    return false;
  }, [hasInitialized, calculateFitScale]);

  useEffect(() => {
    if (hasInitialized) return;

    const init = () => {
      tryInitialize();
    };

    init();

    const rafId = requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (!hasInitialized) {
          tryInitialize();
        }
      });
    });

    const timeoutId = setTimeout(() => {
      if (!hasInitialized) {
        tryInitialize();
      }
    }, 100);

    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(timeoutId);
    };
  }, [hasInitialized, tryInitialize]);

  useEffect(() => {
    if (!containerRef.current) return;

    const resizeObserver = new ResizeObserver(() => {
      if (hasInitialized) {
        resetView();
      } else {
        tryInitialize();
      }
    });

    resizeObserver.observe(containerRef.current);

    return () => {
      resizeObserver.disconnect();
    };
  }, [hasInitialized, resetView, tryInitialize]);

  const getStatusColor = (status: string): string => {
    switch (status) {
      case 'approved':
        return '#10b981';
      case 'needs_modification':
        return '#f59e0b';
      case 'deleted':
        return '#ef4444';
      case 'pending':
      default:
        return '#3b82f6';
    }
  };

  const renderAnnotation = (annotation: BaseAnnotation) => {
    const isSelected = annotation.id === selectedAnnotationId;
    const auditRecord = auditRecords[annotation.id];
    const statusColor = getStatusColor(auditRecord?.status || 'pending');
    const strokeWidth = isSelected ? 3 : 2;
    const opacity = auditRecord?.status === 'deleted' ? 0.3 : 1;

    const commonProps = {
      key: annotation.id,
      onClick: (e: React.MouseEvent<SVGGraphicsElement>) =>
        handleAnnotationClick(e, annotation.id),
      style: { cursor: 'pointer', opacity },
    };

    if (annotation.annotationData.type === 'point') {
      const point = annotation.annotationData as PointAnnotation;
      const radius = isSelected ? 8 : 5;
      return (
        <g {...commonProps}>
          <circle
            cx={point.x}
            cy={point.y}
            r={radius + 2}
            fill="white"
            strokeWidth={strokeWidth}
            stroke={statusColor}
          />
          <circle
            cx={point.x}
            cy={point.y}
            r={radius}
            fill={statusColor}
            stroke="white"
            strokeWidth={1}
          />
        </g>
      );
    } else {
      const rect = annotation.annotationData as RectangleAnnotation;
      return (
        <g {...commonProps}>
          <rect
            x={rect.x}
            y={rect.y}
            width={rect.width}
            height={rect.height}
            fill={`${statusColor}20`}
            stroke={statusColor}
            strokeWidth={strokeWidth}
            strokeDasharray={isSelected ? '5,5' : undefined}
          />
          <rect
            x={rect.x}
            y={rect.y}
            width={60}
            height={20}
            fill={statusColor}
          />
          <text
            x={rect.x + 5}
            y={rect.y + 14}
            fill="white"
            fontSize={12}
            fontWeight="bold"
            style={{ userSelect: 'none' }}
          >
            {annotation.label}
          </text>
        </g>
      );
    }
  };

  const handleImageLoad = useCallback(() => {
    tryInitialize();
  }, [tryInitialize]);

  return (
    <div
      ref={containerRef}
      style={{
        width: '100%',
        height: '100%',
        position: 'relative',
        overflow: 'hidden',
        cursor: isPanning ? 'grabbing' : 'grab',
        backgroundColor: '#1f2937',
        minHeight: 0,
      }}
      onWheel={handleWheel}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
    >
      <svg
        width={imageWidth * scale}
        height={imageHeight * scale}
        style={{
          position: 'absolute',
          left: offset.x,
          top: offset.y,
          transformOrigin: 'top left',
        }}
        viewBox={`0 0 ${imageWidth} ${imageHeight}`}
      >
        <image
          ref={(el) => {
            imageRef.current = el;
            if (el && el.complete) {
              handleImageLoad();
            }
          }}
          href={imageUrl}
          width={imageWidth}
          height={imageHeight}
          onLoad={handleImageLoad}
          style={{ imageRendering: 'auto' }}
        />
        {annotations.map(renderAnnotation)}
      </svg>

      <div
        style={{
          position: 'absolute',
          bottom: 16,
          left: 16,
          backgroundColor: 'rgba(0, 0, 0, 0.7)',
          color: 'white',
          padding: '8px 12px',
          borderRadius: 8,
          fontSize: 12,
          display: 'flex',
          gap: 16,
          zIndex: 10,
        }}
      >
        <span>缩放: {(scale * 100).toFixed(0)}%</span>
        <button
          onClick={(e) => {
            e.stopPropagation();
            resetView();
          }}
          style={{
            background: 'none',
            border: '1px solid rgba(255,255,255,0.3)',
            color: 'white',
            padding: '2px 8px',
            borderRadius: 4,
            cursor: 'pointer',
            fontSize: 12,
          }}
        >
          重置视图
        </button>
      </div>

      <div
        style={{
          position: 'absolute',
          top: 16,
          right: 16,
          backgroundColor: 'rgba(0, 0, 0, 0.7)',
          color: 'white',
          padding: '8px 12px',
          borderRadius: 8,
          fontSize: 12,
          zIndex: 10,
        }}
      >
        <div>滚轮: 缩放</div>
        <div>拖拽: 平移</div>
        <div>点击标注: 选中</div>
      </div>
    </div>
  );
}
