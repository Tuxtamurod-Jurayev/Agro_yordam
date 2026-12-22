export function formatDateTime(value) {
  if (!value) {
    return '-'
  }

  const parsed = value instanceof Date ? value : new Date(value)

  if (Number.isNaN(parsed.getTime())) {
    return '-'
  }

  return new Intl.DateTimeFormat('uz-UZ', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(parsed)
}

export function roleLabel(role) {
  return role === 'admin' ? 'Admin' : 'Foydalanuvchi'
}

export function severityBadgeClass(severity) {
  const normalized = String(severity || '').toLowerCase()

  if (normalized.includes('yuqori')) {
    return 'bg-[#FBEFEF] text-[#A62C2B] border-[#EAC9C9]'
  }

  if (normalized.includes("o'rta")) {
    return 'bg-[#FDF6E9] text-[#9A6012] border-[#EED8AE]'
  }

  return 'bg-[#EBF5F0] text-[#1E6B52] border-[#C7E3D7]'
}
