'use client';

import { useState, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import {
  Plus,
  Search,
  Filter,
  Edit,
  Trash2,
  AlertTriangle,
  Wrench,
  Ban,
  Lock,
  Clock,
  Calendar,
  MapPin,
  Building,
  Tent,
  Truck,
  Home,
} from 'lucide-react';

// Block type interface
interface BlockTypeInfo {
  id: string;
  name: string;
  icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>;
  color: string;
  description: string;
}

// Block types
const blockTypes: BlockTypeInfo[] = [
  { id: 'maintenance', name: 'Maintenance', icon: Wrench, color: '#f59e0b', description: 'Scheduled maintenance or repairs' },
  { id: 'closure', name: 'Closure', icon: Ban, color: '#ef4444', description: 'Temporary closure' },
  { id: 'private_hold', name: 'Private Hold', icon: Lock, color: '#8b5cf6', description: 'Reserved for private use' },
  { id: 'buffer', name: 'Buffer', icon: Clock, color: '#6b7280', description: 'System-generated buffer time' },
];

// Mock resource types
const resourceTypes = [
  { id: 'tent', name: 'Tent Campsite', icon: Tent, color: '#22c55e' },
  { id: 'rv', name: 'RV Site', icon: Truck, color: '#3b82f6' },
  { id: 'cabin', name: 'Rustic Cabin', icon: Home, color: '#f59e0b' },
];

// Mock resources
const resources = [
  { id: 'r1', name: 'Site A1 - Lakefront', code: 'A1', typeId: 'tent', typeName: 'Tent Campsite' },
  { id: 'r2', name: 'Site A2 - Forest', code: 'A2', typeId: 'tent', typeName: 'Tent Campsite' },
  { id: 'r3', name: 'Site A3 - Meadow', code: 'A3', typeId: 'tent', typeName: 'Tent Campsite' },
  { id: 'r4', name: 'RV-01 Pull-Through', code: 'RV01', typeId: 'rv', typeName: 'RV Site' },
  { id: 'r5', name: 'RV-02 Back-In', code: 'RV02', typeId: 'rv', typeName: 'RV Site' },
  { id: 'r6', name: 'Pine Cabin', code: 'CAB1', typeId: 'cabin', typeName: 'Rustic Cabin' },
  { id: 'r7', name: 'Oak Cabin', code: 'CAB2', typeId: 'cabin', typeName: 'Rustic Cabin' },
];

// Mock blocks data
const initialBlocks: Block[] = [
  {
    id: 'b1',
    type: 'maintenance',
    scope: 'resource',
    resourceId: 'r1',
    resourceTypeId: null,
    startAt: '2025-01-10',
    endAt: '2025-01-12',
    reasonCode: 'plumbing',
    notes: 'Water line repair near Site A1',
    isSystemGenerated: false,
    createdBy: 'Admin User',
    createdAt: '2024-12-20T10:00:00Z',
  },
  {
    id: 'b2',
    type: 'closure',
    scope: 'resource_type',
    resourceId: null,
    resourceTypeId: 'cabin',
    startAt: '2025-01-15',
    endAt: '2025-01-17',
    reasonCode: 'weather',
    notes: 'Winter storm warning - all cabins closed',
    isSystemGenerated: false,
    createdBy: 'Admin User',
    createdAt: '2024-12-25T14:30:00Z',
  },
  {
    id: 'b3',
    type: 'private_hold',
    scope: 'resource',
    resourceId: 'r4',
    resourceTypeId: null,
    startAt: '2025-01-20',
    endAt: '2025-01-25',
    reasonCode: 'owner_use',
    notes: 'Owner family reservation',
    isSystemGenerated: false,
    createdBy: 'Admin User',
    createdAt: '2024-12-28T09:15:00Z',
  },
  {
    id: 'b4',
    type: 'maintenance',
    scope: 'org',
    resourceId: null,
    resourceTypeId: null,
    startAt: '2025-02-01',
    endAt: '2025-02-02',
    reasonCode: 'annual_inspection',
    notes: 'Annual facility inspection - all bookings blocked',
    isSystemGenerated: false,
    createdBy: 'Admin User',
    createdAt: '2024-12-30T16:00:00Z',
  },
];

interface Block {
  id: string;
  type: string;
  scope: 'resource' | 'resource_type' | 'org';
  resourceId: string | null;
  resourceTypeId: string | null;
  startAt: string;
  endAt: string;
  reasonCode: string;
  notes: string;
  isSystemGenerated: boolean;
  createdBy: string;
  createdAt: string;
}

// Get block type info
function getBlockType(typeId: string): BlockTypeInfo {
  const found = blockTypes.find(t => t.id === typeId);
  return found ?? blockTypes[0]!;
}

// Get resource info
function getResource(resourceId: string | null) {
  if (!resourceId) return null;
  return resources.find(r => r.id === resourceId) || null;
}

// Get resource type info
function getResourceType(typeId: string | null) {
  if (!typeId) return null;
  return resourceTypes.find(t => t.id === typeId) || null;
}

// Format date for display
function formatDate(dateStr: string): string {
  const date = new Date(dateStr + 'T00:00:00');
  return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
}

// Get scope display
function getScopeDisplay(block: Block): { icon: React.ReactNode; text: string; color: string } {
  if (block.scope === 'resource' && block.resourceId) {
    const resource = getResource(block.resourceId);
    const resourceType = resource ? resourceTypes.find(t => t.id === resource.typeId) : null;
    return {
      icon: <MapPin className="h-4 w-4" />,
      text: resource?.name || 'Unknown Resource',
      color: resourceType?.color || '#888',
    };
  } else if (block.scope === 'resource_type' && block.resourceTypeId) {
    const resType = getResourceType(block.resourceTypeId);
    const IconComponent = resourceTypes.find(t => t.id === block.resourceTypeId)?.icon || Building;
    return {
      icon: <IconComponent className="h-4 w-4" />,
      text: `All ${resType?.name || 'Unknown Type'}`,
      color: resType?.color || '#888',
    };
  } else {
    return {
      icon: <Building className="h-4 w-4" />,
      text: 'Organization-wide',
      color: '#06251c',
    };
  }
}

export default function BlocksPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [blocks, setBlocks] = useState<Block[]>(initialBlocks);
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('');
  const [scopeFilter, setScopeFilter] = useState<string>('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingBlock, setEditingBlock] = useState<Block | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null);

  // Open modal when action=new is in URL
  useEffect(() => {
    if (searchParams.get('action') === 'new') {
      setShowCreateModal(true);
      // Clean up URL
      router.replace('/admin/blocks', { scroll: false });
    }
  }, [searchParams, router]);

  // Filter blocks
  const filteredBlocks = blocks.filter((block) => {
    const matchesSearch =
      searchQuery === '' ||
      block.notes.toLowerCase().includes(searchQuery.toLowerCase()) ||
      block.reasonCode.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = typeFilter === '' || block.type === typeFilter;
    const matchesScope = scopeFilter === '' || block.scope === scopeFilter;
    return matchesSearch && matchesType && matchesScope;
  });

  // Sort blocks by start date
  const sortedBlocks = [...filteredBlocks].sort((a, b) =>
    new Date(a.startAt).getTime() - new Date(b.startAt).getTime()
  );

  // Handle create block
  const handleCreateBlock = (newBlock: Omit<Block, 'id' | 'createdAt' | 'createdBy' | 'isSystemGenerated'>) => {
    const block: Block = {
      ...newBlock,
      id: `b${Date.now()}`,
      isSystemGenerated: false,
      createdBy: 'Admin User',
      createdAt: new Date().toISOString(),
    };
    setBlocks([...blocks, block]);
    setShowCreateModal(false);
  };

  // Handle edit block
  const handleEditBlock = (updatedBlock: Block | Omit<Block, 'id' | 'createdAt' | 'createdBy' | 'isSystemGenerated'>) => {
    // When editing, updatedBlock will have an id
    if ('id' in updatedBlock) {
      setBlocks(blocks.map((b) => (b.id === updatedBlock.id ? updatedBlock : b)));
    }
    setShowEditModal(false);
    setEditingBlock(null);
  };

  // Handle delete block
  const handleDeleteBlock = (blockId: string) => {
    setBlocks(blocks.filter((b) => b.id !== blockId));
    setShowDeleteConfirm(null);
  };

  // Open edit modal
  const openEditModal = (block: Block) => {
    setEditingBlock(block);
    setShowEditModal(true);
  };

  // Check if block is active (current or future)
  const isBlockActive = (block: Block) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const endDate = new Date(block.endAt + 'T00:00:00');
    return endDate >= today;
  };

  // Count active blocks
  const activeBlocksCount = blocks.filter(isBlockActive).length;

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-serif text-2xl font-bold text-gray-900 sm:text-3xl">Blocks</h1>
          <p className="mt-1 text-gray-600">
            Manage maintenance periods, closures, and holds that prevent bookings
          </p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="inline-flex items-center gap-2 rounded-lg bg-[#06251c] px-4 py-2 font-medium text-white shadow-sm hover:bg-[#0a3d2e] transition-colors"
        >
          <Plus className="h-5 w-5" />
          New Block
        </button>
      </div>

      {/* Summary Cards */}
      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-xl border border-gray-200 bg-white p-4">
          <div className="text-2xl font-bold text-gray-900">{blocks.length}</div>
          <div className="text-sm text-gray-500">Total Blocks</div>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-4">
          <div className="text-2xl font-bold text-amber-600">{activeBlocksCount}</div>
          <div className="text-sm text-gray-500">Active/Upcoming</div>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-4">
          <div className="text-2xl font-bold text-gray-900">
            {blocks.filter(b => b.type === 'maintenance').length}
          </div>
          <div className="text-sm text-gray-500">Maintenance</div>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-4">
          <div className="text-2xl font-bold text-gray-900">
            {blocks.filter(b => b.scope === 'org').length}
          </div>
          <div className="text-sm text-gray-500">Org-wide</div>
        </div>
      </div>

      {/* Filters */}
      <div className="mt-6 flex flex-col gap-4 sm:flex-row">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search by reason or notes..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-lg border border-gray-300 pl-10 pr-4 py-2 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
          />
        </div>

        {/* Type Filter */}
        <div className="relative">
          <Filter className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="appearance-none rounded-lg border border-gray-300 bg-white pl-10 pr-8 py-2 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
          >
            <option value="">All Types</option>
            {blockTypes.map((type) => (
              <option key={type.id} value={type.id}>
                {type.name}
              </option>
            ))}
          </select>
        </div>

        {/* Scope Filter */}
        <select
          value={scopeFilter}
          onChange={(e) => setScopeFilter(e.target.value)}
          className="rounded-lg border border-gray-300 bg-white px-4 py-2 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
        >
          <option value="">All Scopes</option>
          <option value="resource">Specific Resource</option>
          <option value="resource_type">Resource Type</option>
          <option value="org">Organization-wide</option>
        </select>
      </div>

      {/* Blocks List */}
      <div className="mt-6 space-y-4">
        {sortedBlocks.length === 0 ? (
          <div className="rounded-xl border border-gray-200 bg-white p-12 text-center">
            <AlertTriangle className="mx-auto h-12 w-12 text-gray-300" />
            <h3 className="mt-4 text-lg font-medium text-gray-900">No blocks found</h3>
            <p className="mt-2 text-gray-500">
              {searchQuery || typeFilter || scopeFilter
                ? 'No blocks match your filters. Try adjusting your search.'
                : 'Create your first block to manage maintenance periods and closures.'}
            </p>
            {!searchQuery && !typeFilter && !scopeFilter && (
              <button
                onClick={() => setShowCreateModal(true)}
                className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#06251c] px-4 py-2 text-sm font-medium text-white hover:bg-[#0a3d2e] transition-colors"
              >
                <Plus className="h-4 w-4" />
                Create Block
              </button>
            )}
          </div>
        ) : (
          sortedBlocks.map((block) => {
            const blockType = getBlockType(block.type);
            const IconComponent = blockType.icon;
            const scope = getScopeDisplay(block);
            const isPast = !isBlockActive(block);

            return (
              <div
                key={block.id}
                className={`rounded-xl border bg-white overflow-hidden ${
                  isPast ? 'border-gray-200 opacity-60' : 'border-gray-200'
                }`}
              >
                <div className="flex items-stretch">
                  {/* Color Bar */}
                  <div
                    className="w-2 flex-shrink-0"
                    style={{ backgroundColor: blockType.color }}
                  />

                  {/* Content */}
                  <div className="flex-1 p-4">
                    <div className="flex items-start justify-between gap-4">
                      {/* Left: Block Info */}
                      <div className="flex items-start gap-4">
                        {/* Icon */}
                        <div
                          className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-lg"
                          style={{ backgroundColor: `${blockType.color}15` }}
                        >
                          <IconComponent
                            className="h-6 w-6"
                            style={{ color: blockType.color }}
                          />
                        </div>

                        {/* Details */}
                        <div>
                          <div className="flex items-center gap-2">
                            <span
                              className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium"
                              style={{
                                backgroundColor: `${blockType.color}15`,
                                color: blockType.color,
                              }}
                            >
                              {blockType.name}
                            </span>
                            {isPast && (
                              <span className="text-xs text-gray-400">Past</span>
                            )}
                          </div>

                          {/* Scope */}
                          <div
                            className="mt-1 flex items-center gap-1.5 text-sm font-medium"
                            style={{ color: scope.color }}
                          >
                            {scope.icon}
                            {scope.text}
                          </div>

                          {/* Notes */}
                          {block.notes && (
                            <p className="mt-1 text-sm text-gray-600 line-clamp-2">
                              {block.notes}
                            </p>
                          )}

                          {/* Reason Code */}
                          <div className="mt-2 text-xs text-gray-500">
                            Reason: <span className="capitalize">{block.reasonCode.replace(/_/g, ' ')}</span>
                          </div>
                        </div>
                      </div>

                      {/* Right: Dates and Actions */}
                      <div className="flex flex-col items-end gap-2">
                        {/* Dates */}
                        <div className="text-right">
                          <div className="flex items-center gap-1 text-sm text-gray-900">
                            <Calendar className="h-4 w-4 text-gray-400" />
                            <span className="font-medium">
                              {formatDate(block.startAt)}
                            </span>
                          </div>
                          <div className="text-sm text-gray-500">
                            to {formatDate(block.endAt)}
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => openEditModal(block)}
                            className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors"
                            title="Edit block"
                          >
                            <Edit className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => setShowDeleteConfirm(block.id)}
                            className="rounded-lg p-2 text-gray-400 hover:bg-red-50 hover:text-red-600 transition-colors"
                            title="Delete block"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Summary */}
      {sortedBlocks.length > 0 && (
        <div className="mt-4 text-sm text-gray-500">
          Showing {sortedBlocks.length} of {blocks.length} blocks
        </div>
      )}

      {/* Create Modal */}
      {showCreateModal && (
        <BlockFormModal
          onClose={() => setShowCreateModal(false)}
          onSave={handleCreateBlock}
        />
      )}

      {/* Edit Modal */}
      {showEditModal && editingBlock && (
        <BlockFormModal
          block={editingBlock}
          onClose={() => {
            setShowEditModal(false);
            setEditingBlock(null);
          }}
          onSave={handleEditBlock}
        />
      )}

      {/* Delete Confirmation */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white rounded-xl shadow-xl mx-4 w-full" style={{ maxWidth: '24rem' }}>
            <div className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="rounded-full bg-red-100 p-2">
                  <Trash2 className="h-6 w-6 text-red-600" />
                </div>
                <h3 className="font-semibold text-lg text-gray-900">Delete Block?</h3>
              </div>

              <p className="text-gray-600 mb-6">
                This block will be permanently deleted. Any resources affected by this block
                will immediately become available for bookings during the blocked period.
              </p>

              <div className="flex gap-3">
                <button
                  onClick={() => setShowDeleteConfirm(null)}
                  className="flex-1 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleDeleteBlock(showDeleteConfirm)}
                  className="flex-1 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 transition-colors"
                >
                  Delete Block
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Block Form Modal Component
function BlockFormModal({
  block,
  onClose,
  onSave,
}: {
  block?: Block;
  onClose: () => void;
  onSave: (block: Block | Omit<Block, 'id' | 'createdAt' | 'createdBy' | 'isSystemGenerated'>) => void;
}) {
  const isEdit = !!block;

  // Calculate default dates (today and tomorrow)
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const formatDateValue = (d: Date): string => d.toISOString().split('T')[0] ?? '';

  const defaultStartAt: string = formatDateValue(today);
  const defaultEndAt: string = formatDateValue(tomorrow);

  const [formData, setFormData] = useState<{
    type: string;
    scope: 'resource' | 'resource_type' | 'org';
    resourceId: string | null;
    resourceTypeId: string | null;
    startAt: string;
    endAt: string;
    reasonCode: string;
    notes: string;
  }>(() => ({
    type: block ? block.type : 'maintenance',
    scope: block ? block.scope : 'resource',
    resourceId: block ? block.resourceId : (resources[0]?.id ?? null),
    resourceTypeId: block ? block.resourceTypeId : null,
    startAt: block ? block.startAt : defaultStartAt,
    endAt: block ? block.endAt : defaultEndAt,
    reasonCode: block ? block.reasonCode : '',
    notes: block ? block.notes : '',
  }));

  const [errors, setErrors] = useState<Record<string, string>>({});

  // Update scope and clear related fields
  const handleScopeChange = (newScope: 'resource' | 'resource_type' | 'org') => {
    setFormData({
      ...formData,
      scope: newScope,
      resourceId: newScope === 'resource' ? (resources[0]?.id || null) : null,
      resourceTypeId: newScope === 'resource_type' ? (resourceTypes[0]?.id || null) : null,
    });
  };

  // Validate form
  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.type) newErrors.type = 'Block type is required';
    if (formData.scope === 'resource' && !formData.resourceId) {
      newErrors.resourceId = 'Please select a resource';
    }
    if (formData.scope === 'resource_type' && !formData.resourceTypeId) {
      newErrors.resourceTypeId = 'Please select a resource type';
    }
    if (!formData.startAt) newErrors.startAt = 'Start date is required';
    if (!formData.endAt) newErrors.endAt = 'End date is required';
    if (formData.startAt && formData.endAt && formData.startAt > formData.endAt) {
      newErrors.endAt = 'End date must be after start date';
    }
    if (!formData.reasonCode.trim()) newErrors.reasonCode = 'Reason is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle submit
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    if (isEdit && block) {
      onSave({
        ...block,
        ...formData,
      });
    } else {
      onSave(formData);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div
        className="bg-white rounded-xl shadow-xl mx-4 w-full overflow-hidden"
        style={{ maxWidth: '32rem' }}
      >
        <form onSubmit={handleSubmit}>
          {/* Header */}
          <div className="border-b border-gray-200 px-6 py-4">
            <h2 className="font-semibold text-lg text-gray-900">
              {isEdit ? 'Edit Block' : 'New Block'}
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Create a block to prevent bookings during maintenance, closures, or holds
            </p>
          </div>

          {/* Form Fields */}
          <div className="px-6 py-4 space-y-4 max-h-[60vh] overflow-y-auto">
            {/* Block Type */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Block Type <span className="text-red-500">*</span>
              </label>
              <div className="grid grid-cols-2 gap-2">
                {blockTypes.map((type) => {
                  const IconComponent = type.icon;
                  return (
                    <button
                      key={type.id}
                      type="button"
                      onClick={() => setFormData({ ...formData, type: type.id })}
                      className={`flex items-center gap-2 rounded-lg border p-3 text-left transition-colors ${
                        formData.type === type.id
                          ? 'border-[#06251c] bg-[#06251c]/5 ring-1 ring-[#06251c]'
                          : 'border-gray-200 hover:bg-gray-50'
                      }`}
                    >
                      <IconComponent
                        className="h-5 w-5 flex-shrink-0"
                        style={{ color: type.color }}
                      />
                      <div>
                        <div className="font-medium text-sm text-gray-900">{type.name}</div>
                        <div className="text-xs text-gray-500">{type.description}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
              {errors.type && <p className="mt-1 text-sm text-red-600">{errors.type}</p>}
            </div>

            {/* Scope */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Scope <span className="text-red-500">*</span>
              </label>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => handleScopeChange('resource')}
                  className={`flex-1 rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${
                    formData.scope === 'resource'
                      ? 'border-[#06251c] bg-[#06251c] text-white'
                      : 'border-gray-200 text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  Specific Resource
                </button>
                <button
                  type="button"
                  onClick={() => handleScopeChange('resource_type')}
                  className={`flex-1 rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${
                    formData.scope === 'resource_type'
                      ? 'border-[#06251c] bg-[#06251c] text-white'
                      : 'border-gray-200 text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  Resource Type
                </button>
                <button
                  type="button"
                  onClick={() => handleScopeChange('org')}
                  className={`flex-1 rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${
                    formData.scope === 'org'
                      ? 'border-[#06251c] bg-[#06251c] text-white'
                      : 'border-gray-200 text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  Org-wide
                </button>
              </div>
            </div>

            {/* Resource Selection (if scope is resource) */}
            {formData.scope === 'resource' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Select Resource <span className="text-red-500">*</span>
                </label>
                <select
                  value={formData.resourceId || ''}
                  onChange={(e) => setFormData({ ...formData, resourceId: e.target.value || null })}
                  className={`w-full rounded-lg border px-3 py-2 focus:outline-none focus:ring-1 ${
                    errors.resourceId
                      ? 'border-red-300 focus:border-red-500 focus:ring-red-500'
                      : 'border-gray-300 focus:border-[#06251c] focus:ring-[#06251c]'
                  }`}
                >
                  <option value="">Select a resource...</option>
                  {resources.map((resource) => (
                    <option key={resource.id} value={resource.id}>
                      {resource.name} ({resource.typeName})
                    </option>
                  ))}
                </select>
                {errors.resourceId && <p className="mt-1 text-sm text-red-600">{errors.resourceId}</p>}
              </div>
            )}

            {/* Resource Type Selection (if scope is resource_type) */}
            {formData.scope === 'resource_type' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Select Resource Type <span className="text-red-500">*</span>
                </label>
                <select
                  value={formData.resourceTypeId || ''}
                  onChange={(e) => setFormData({ ...formData, resourceTypeId: e.target.value || null })}
                  className={`w-full rounded-lg border px-3 py-2 focus:outline-none focus:ring-1 ${
                    errors.resourceTypeId
                      ? 'border-red-300 focus:border-red-500 focus:ring-red-500'
                      : 'border-gray-300 focus:border-[#06251c] focus:ring-[#06251c]'
                  }`}
                >
                  <option value="">Select a type...</option>
                  {resourceTypes.map((type) => (
                    <option key={type.id} value={type.id}>
                      {type.name}
                    </option>
                  ))}
                </select>
                {errors.resourceTypeId && (
                  <p className="mt-1 text-sm text-red-600">{errors.resourceTypeId}</p>
                )}
              </div>
            )}

            {/* Org-wide Notice */}
            {formData.scope === 'org' && (
              <div className="rounded-lg bg-amber-50 border border-amber-200 p-3">
                <div className="flex items-start gap-2">
                  <AlertTriangle className="h-5 w-5 text-amber-600 flex-shrink-0 mt-0.5" />
                  <div className="text-sm text-amber-800">
                    <p className="font-medium">Organization-wide block</p>
                    <p className="mt-1">
                      This will prevent bookings on ALL resources in your organization during the
                      specified dates.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Date Range */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Start Date <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  value={formData.startAt}
                  onChange={(e) => setFormData({ ...formData, startAt: e.target.value })}
                  className={`w-full rounded-lg border px-3 py-2 focus:outline-none focus:ring-1 ${
                    errors.startAt
                      ? 'border-red-300 focus:border-red-500 focus:ring-red-500'
                      : 'border-gray-300 focus:border-[#06251c] focus:ring-[#06251c]'
                  }`}
                />
                {errors.startAt && <p className="mt-1 text-sm text-red-600">{errors.startAt}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  End Date <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  value={formData.endAt}
                  min={formData.startAt}
                  onChange={(e) => setFormData({ ...formData, endAt: e.target.value })}
                  className={`w-full rounded-lg border px-3 py-2 focus:outline-none focus:ring-1 ${
                    errors.endAt
                      ? 'border-red-300 focus:border-red-500 focus:ring-red-500'
                      : 'border-gray-300 focus:border-[#06251c] focus:ring-[#06251c]'
                  }`}
                />
                {errors.endAt && <p className="mt-1 text-sm text-red-600">{errors.endAt}</p>}
              </div>
            </div>

            {/* Reason Code */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Reason <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.reasonCode}
                onChange={(e) => setFormData({ ...formData, reasonCode: e.target.value })}
                placeholder="e.g., plumbing_repair, storm_damage, owner_use"
                className={`w-full rounded-lg border px-3 py-2 focus:outline-none focus:ring-1 ${
                  errors.reasonCode
                    ? 'border-red-300 focus:border-red-500 focus:ring-red-500'
                    : 'border-gray-300 focus:border-[#06251c] focus:ring-[#06251c]'
                }`}
              />
              {errors.reasonCode && <p className="mt-1 text-sm text-red-600">{errors.reasonCode}</p>}
              <p className="mt-1 text-xs text-gray-500">
                Short code to categorize this block
              </p>
            </div>

            {/* Notes */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Notes
              </label>
              <textarea
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                placeholder="Additional details about this block..."
                rows={3}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
              />
            </div>
          </div>

          {/* Footer */}
          <div className="border-t border-gray-200 px-6 py-4 flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 rounded-lg bg-[#06251c] px-4 py-2 text-sm font-medium text-white hover:bg-[#0a3d2e] transition-colors"
            >
              {isEdit ? 'Save Changes' : 'Create Block'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
