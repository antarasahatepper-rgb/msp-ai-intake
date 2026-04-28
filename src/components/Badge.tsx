import type { Flag } from '../types';

interface BadgeProps {
  type: Flag | string;
  className?: string;
}

const COLOR_MAP: Record<string, string> = {
  'Human Review Required': 'bg-red-100 text-red-800 border border-red-200',
  'Security Alert': 'bg-red-100 text-red-800 border border-red-200',
  'Possible Duplicate': 'bg-blue-100 text-blue-800 border border-blue-200',
  'Low Confidence': 'bg-yellow-100 text-yellow-800 border border-yellow-200',
  'Missing Info': 'bg-orange-100 text-orange-800 border border-orange-200',
  'Ready for Triage': 'bg-green-100 text-green-800 border border-green-200',
  'Needs Review': 'bg-yellow-100 text-yellow-800 border border-yellow-200',
  'SLA Risk': 'bg-orange-100 text-orange-800 border border-orange-200',
  'AI Suggested': 'bg-indigo-100 text-indigo-800 border border-indigo-200',
  'Editable': 'bg-gray-100 text-gray-700 border border-gray-200',
  // Priority colors
  'Critical': 'bg-red-100 text-red-800 border border-red-200',
  'High': 'bg-orange-100 text-orange-800 border border-orange-200',
  'Medium': 'bg-yellow-100 text-yellow-800 border border-yellow-200',
  'Low': 'bg-green-100 text-green-800 border border-green-200',
  // Category colors
  'Email': 'bg-blue-100 text-blue-800 border border-blue-200',
  'Network': 'bg-purple-100 text-purple-800 border border-purple-200',
  'Hardware': 'bg-gray-100 text-gray-700 border border-gray-200',
  'Software': 'bg-cyan-100 text-cyan-800 border border-cyan-200',
  'Access': 'bg-indigo-100 text-indigo-800 border border-indigo-200',
  'Security': 'bg-red-100 text-red-800 border border-red-200',
  'Backup': 'bg-amber-100 text-amber-800 border border-amber-200',
  'Server': 'bg-teal-100 text-teal-800 border border-teal-200',
  'Managed Service Alert': 'bg-violet-100 text-violet-800 border border-violet-200',
  // Status
  'New': 'bg-blue-100 text-blue-800 border border-blue-200',
  'In Progress': 'bg-yellow-100 text-yellow-800 border border-yellow-200',
  'Resolved': 'bg-green-100 text-green-800 border border-green-200',
  'Pending': 'bg-gray-100 text-gray-700 border border-gray-200',
};

export default function Badge({ type, className = '' }: BadgeProps) {
  const colorClass = COLOR_MAP[type] ?? 'bg-gray-100 text-gray-700 border border-gray-200';
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${colorClass} ${className}`}>
      {type}
    </span>
  );
}
