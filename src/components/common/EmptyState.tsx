interface Props {
  message?: string
}

const EmptyState = ({ message = 'Tidak ada data ditemukan' }: Props) => {
  return (
    <div style={{
      textAlign: 'center',
      padding: '4rem 2rem',
      color: 'var(--text-secondary)'
    }}>
      <div style={{ fontSize: '48px', marginBottom: '1rem' }}>🔍</div>
      <p style={{ fontSize: '16px', margin: 0 }}>{message}</p>
    </div>
  )
}

export default EmptyState