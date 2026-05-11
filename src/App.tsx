import { useState, useEffect } from 'react';
import { AnnotationCanvas } from './components/AnnotationCanvas';
import { AnnotationList } from './components/AnnotationList';
import { StatisticsBar } from './components/StatisticsBar';
import { useAuditState } from './hooks/useAuditState';

const DESKTOP_BREAKPOINT = 1024;
const SIDEBAR_WIDTH = 360;

function useWindowSize() {
  const [windowSize, setWindowSize] = useState({
    width: typeof window !== 'undefined' ? window.innerWidth : 1200,
    height: typeof window !== 'undefined' ? window.innerHeight : 800,
  });

  useEffect(() => {
    let ticking = false;
    
    function handleResize() {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          setWindowSize({
            width: window.innerWidth,
            height: window.innerHeight,
          });
          ticking = false;
        });
        ticking = true;
      }
    }

    window.addEventListener('resize', handleResize);
    handleResize();

    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return windowSize;
}

function App() {
  const { width: windowWidth } = useWindowSize();
  const isDesktop = windowWidth >= DESKTOP_BREAKPOINT;

  const auditState = useAuditState();
  const {
    imageData,
    auditRecords,
    selectedAnnotationId,
    filterStatus,
    updateAuditStatus,
    selectAnnotation,
    setFilterStatus,
    getFilteredAnnotations,
    getStatistics,
  } = auditState;

  const filteredAnnotations = getFilteredAnnotations();
  const statistics = getStatistics();

  const canvasSection = (
    <div
      style={{
        flex: isDesktop ? 1 : '0 0 auto',
        width: isDesktop ? 'auto' : '100%',
        height: isDesktop ? '100%' : '50vh',
        minHeight: isDesktop ? 0 : '300px',
        maxHeight: isDesktop ? 'none' : '60vh',
        minWidth: 0,
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <AnnotationCanvas
        imageUrl={imageData.url}
        imageWidth={imageData.width}
        imageHeight={imageData.height}
        annotations={filteredAnnotations}
        auditRecords={auditRecords}
        selectedAnnotationId={selectedAnnotationId}
        onAnnotationClick={selectAnnotation}
      />
    </div>
  );

  const listSection = (
    <div
      style={{
        width: isDesktop ? SIDEBAR_WIDTH : '100%',
        minWidth: isDesktop ? SIDEBAR_WIDTH : 'auto',
        flex: isDesktop ? 'none' : '1',
        height: isDesktop ? '100%' : 'auto',
        minHeight: isDesktop ? 0 : '200px',
        maxHeight: isDesktop ? 'none' : '50vh',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        flexShrink: 0,
      }}
    >
      <AnnotationList
        annotations={filteredAnnotations}
        auditRecords={auditRecords}
        selectedAnnotationId={selectedAnnotationId}
        filterStatus={filterStatus}
        onSelectAnnotation={selectAnnotation}
        onUpdateStatus={updateAuditStatus}
        onFilterChange={setFilterStatus}
      />
    </div>
  );

  return (
    <div
      style={{
        width: '100vw',
        height: '100vh',
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: '#f3f4f6',
        overflow: 'hidden',
        margin: 0,
        padding: 0,
        boxSizing: 'border-box',
      }}
    >
      <div
        style={{
          flexShrink: 0,
          width: '100%',
        }}
      >
        <StatisticsBar
          statistics={statistics}
          total={imageData.annotations.length}
        />
      </div>

      <div
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: isDesktop ? 'row' : 'column',
          minHeight: 0,
          width: '100%',
          overflow: 'hidden',
        }}
      >
        {canvasSection}
        {listSection}
      </div>
    </div>
  );
}

export default App;
