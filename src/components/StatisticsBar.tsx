interface StatisticsBarProps {
  statistics: {
    approved: number;
    needsModification: number;
    deleted: number;
    pending: number;
  };
  total: number;
}

export function StatisticsBar({ statistics, total }: StatisticsBarProps) {
  const completed = statistics.approved + statistics.needsModification + statistics.deleted;
  const progress = total > 0 ? (completed / total) * 100 : 0;

  return (
    <div
      style={{
        backgroundColor: '#ffffff',
        borderBottom: '1px solid #e5e7eb',
        padding: '16px 24px',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 12,
        }}
      >
        <h2
          style={{
            margin: 0,
            fontSize: 18,
            fontWeight: 600,
            color: '#111827',
          }}
        >
          图片标注审核工作台
        </h2>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
          }}
        >
          <span
            style={{
              fontSize: 14,
              color: '#6b7280',
            }}
          >
            审核进度:
          </span>
          <div
            style={{
              width: 200,
              height: 8,
              backgroundColor: '#e5e7eb',
              borderRadius: 4,
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                height: '100%',
                width: `${progress}%`,
                backgroundColor: '#10b981',
                borderRadius: 4,
                transition: 'width 0.3s ease',
              }}
            />
          </div>
          <span
            style={{
              fontSize: 14,
              fontWeight: 500,
              color: '#111827',
            }}
          >
            {completed}/{total} ({progress.toFixed(0)}%)
          </span>
        </div>
      </div>

      <div
        style={{
          display: 'flex',
          gap: 24,
        }}
      >
        <StatItem
          label="通过"
          count={statistics.approved}
          color="#10b981"
        />
        <StatItem
          label="需修改"
          count={statistics.needsModification}
          color="#f59e0b"
        />
        <StatItem
          label="已删除"
          count={statistics.deleted}
          color="#ef4444"
        />
        <StatItem
          label="待审核"
          count={statistics.pending}
          color="#3b82f6"
        />
      </div>
    </div>
  );
}

function StatItem({
  label,
  count,
  color,
}: {
  label: string;
  count: number;
  color: string;
}) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 8,
      }}
    >
      <div
        style={{
          width: 12,
          height: 12,
          borderRadius: '50%',
          backgroundColor: color,
        }}
      />
      <span
        style={{
          fontSize: 14,
          color: '#6b7280',
        }}
      >
        {label}:
      </span>
      <span
        style={{
          fontSize: 16,
          fontWeight: 600,
          color: color,
        }}
      >
        {count}
      </span>
    </div>
  );
}
