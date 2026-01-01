'use client';

import { useState } from 'react';
import {
  Plus,
  Search,
  Filter,
  Edit,
  Trash2,
  MapPin,
  Users,
  DollarSign,
  CheckCircle,
  XCircle,
  Tent,
  Truck,
  Home,
} from 'lucide-react';

// Mock resource types
const resourceTypes = [
  { id: 'tent', name: 'Tent Campsite', icon: 'tent', color: '#22c55e' },
  { id: 'rv', name: 'RV Site', icon: 'rv', color: '#3b82f6' },
  { id: 'cabin', name: 'Rustic Cabin', icon: 'cabin', color: '#f59e0b' },
];

// Mock resources data
const initialResources = [
  {
    id: 'r1',
    name: 'Site A1 - Lakefront',
    code: 'A1',
    typeId: 'tent',
    typeName: 'Tent Campsite',
    capacity: 6,
    basePrice: 35,
    attributes: { location: 'lakefront', shade: 'partial', firepit: true },
    isActive: true,
    sortOrder: 1,
  },
  {
    id: 'r2',
    name: 'Site A2 - Forest',
    code: 'A2',
    typeId: 'tent',
    typeName: 'Tent Campsite',
    capacity: 4,
    basePrice: 30,
    attributes: { location: 'forest', shade: 'full', firepit: true },
    isActive: true,
    sortOrder: 2,
  },
  {
    id: 'r3',
    name: 'Site A3 - Meadow',
    code: 'A3',
    typeId: 'tent',
    typeName: 'Tent Campsite',
    capacity: 6,
    basePrice: 32,
    attributes: { location: 'meadow', shade: 'none', firepit: true },
    isActive: false,
    sortOrder: 3,
  },
  {
    id: 'r4',
    name: 'RV-01 Pull-Through',
    code: 'RV01',
    typeId: 'rv',
    typeName: 'RV Site',
    capacity: 8,
    basePrice: 55,
    attributes: { hookups: '50amp', length: 45, pullThrough: true },
    isActive: true,
    sortOrder: 4,
  },
  {
    id: 'r5',
    name: 'RV-02 Back-In',
    code: 'RV02',
    typeId: 'rv',
    typeName: 'RV Site',
    capacity: 6,
    basePrice: 50,
    attributes: { hookups: '30amp', length: 35, pullThrough: false },
    isActive: true,
    sortOrder: 5,
  },
  {
    id: 'r6',
    name: 'RV-05 Full Hookup',
    code: 'RV05',
    typeId: 'rv',
    typeName: 'RV Site',
    capacity: 8,
    basePrice: 60,
    attributes: { hookups: '50amp', length: 50, pullThrough: true, sewer: true },
    isActive: true,
    sortOrder: 6,
  },
  {
    id: 'r7',
    name: 'Pine Cabin',
    code: 'CAB1',
    typeId: 'cabin',
    typeName: 'Rustic Cabin',
    capacity: 4,
    basePrice: 120,
    attributes: { beds: 2, bathroom: true, kitchen: false },
    isActive: true,
    sortOrder: 7,
  },
  {
    id: 'r8',
    name: 'Oak Cabin',
    code: 'CAB2',
    typeId: 'cabin',
    typeName: 'Rustic Cabin',
    capacity: 6,
    basePrice: 150,
    attributes: { beds: 3, bathroom: true, kitchen: true },
    isActive: true,
    sortOrder: 8,
  },
];

// Resource type icon component
function ResourceTypeIcon({ type, className = 'h-5 w-5' }: { type: string; className?: string }) {
  switch (type) {
    case 'tent':
      return <Tent className={className} />;
    case 'rv':
      return <Truck className={className} />;
    case 'cabin':
      return <Home className={className} />;
    default:
      return <MapPin className={className} />;
  }
}

interface Resource {
  id: string;
  name: string;
  code: string;
  typeId: string;
  typeName: string;
  capacity: number;
  basePrice: number;
  attributes: Record<string, unknown>;
  isActive: boolean;
  sortOrder: number;
}

export default function ResourcesPage() {
  const [resources, setResources] = useState<Resource[]>(initialResources);
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingResource, setEditingResource] = useState<Resource | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null);

  // Filter resources
  const filteredResources = resources.filter((resource) => {
    const matchesSearch =
      searchQuery === '' ||
      resource.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      resource.code.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = typeFilter === '' || resource.typeId === typeFilter;
    const matchesStatus =
      statusFilter === '' ||
      (statusFilter === 'active' && resource.isActive) ||
      (statusFilter === 'inactive' && !resource.isActive);
    return matchesSearch && matchesType && matchesStatus;
  });

  // Handle create resource
  const handleCreateResource = (newResource: Omit<Resource, 'id' | 'sortOrder'>) => {
    const resource: Resource = {
      ...newResource,
      id: `r${Date.now()}`,
      sortOrder: resources.length + 1,
    };
    setResources([...resources, resource]);
    setShowCreateModal(false);
  };

  // Handle edit resource
  const handleEditResource = (updatedResource: Resource | Omit<Resource, 'id' | 'sortOrder'>) => {
    if ('id' in updatedResource) {
      setResources(resources.map((r) => (r.id === updatedResource.id ? updatedResource : r)));
    }
    setShowEditModal(false);
    setEditingResource(null);
  };

  // Handle delete/deactivate resource
  const handleDeleteResource = (resourceId: string) => {
    setResources(resources.map((r) => (r.id === resourceId ? { ...r, isActive: false } : r)));
    setShowDeleteConfirm(null);
  };

  // Handle reactivate resource
  const handleReactivateResource = (resourceId: string) => {
    setResources(resources.map((r) => (r.id === resourceId ? { ...r, isActive: true } : r)));
  };

  // Open edit modal
  const openEditModal = (resource: Resource) => {
    setEditingResource(resource);
    setShowEditModal(true);
  };

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-serif text-2xl font-bold text-gray-900 sm:text-3xl">Resources</h1>
          <p className="mt-1 text-gray-600">
            Manage your bookable resources - campsites, RV sites, cabins, and more
          </p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="inline-flex items-center gap-2 rounded-lg bg-[#06251c] px-4 py-2 font-medium text-white shadow-sm hover:bg-[#0a3d2e] transition-colors"
        >
          <Plus className="h-5 w-5" />
          New Resource
        </button>
      </div>

      {/* Filters */}
      <div className="mt-6 flex flex-col gap-4 sm:flex-row">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search by name or code..."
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
            {resourceTypes.map((type) => (
              <option key={type.id} value={type.id}>
                {type.name}
              </option>
            ))}
          </select>
        </div>

        {/* Status Filter */}
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border border-gray-300 bg-white px-4 py-2 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
        >
          <option value="">All Status</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>

      {/* Resources Table */}
      <div className="mt-6 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                Resource
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                Type
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                Capacity
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                Base Price
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                Status
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 bg-white">
            {filteredResources.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-6 py-12 text-center text-gray-500">
                  {searchQuery || typeFilter || statusFilter
                    ? 'No resources match your filters'
                    : 'No resources found. Create your first resource to get started.'}
                </td>
              </tr>
            ) : (
              filteredResources.map((resource) => {
                const resourceType = resourceTypes.find((t) => t.id === resource.typeId);
                return (
                  <tr key={resource.id} className={!resource.isActive ? 'bg-gray-50 opacity-60' : ''}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        <div
                          className="flex h-10 w-10 items-center justify-center rounded-lg"
                          style={{ backgroundColor: `${resourceType?.color || '#888'}20` }}
                        >
                          <ResourceTypeIcon
                            type={resource.typeId}
                            className="h-5 w-5"
                          />
                        </div>
                        <div>
                          <div className="font-medium text-gray-900">{resource.name}</div>
                          <div className="text-sm text-gray-500">Code: {resource.code}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium"
                        style={{
                          backgroundColor: `${resourceType?.color || '#888'}15`,
                          color: resourceType?.color || '#888',
                        }}
                      >
                        <ResourceTypeIcon type={resource.typeId} className="h-3.5 w-3.5" />
                        {resource.typeName}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-1 text-gray-900">
                        <Users className="h-4 w-4 text-gray-400" />
                        {resource.capacity}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-1 text-gray-900">
                        <DollarSign className="h-4 w-4 text-gray-400" />
                        {resource.basePrice.toFixed(2)}/night
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {resource.isActive ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2.5 py-1 text-xs font-medium text-green-800">
                          <CheckCircle className="h-3.5 w-3.5" />
                          Active
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-600">
                          <XCircle className="h-3.5 w-3.5" />
                          Inactive
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => openEditModal(resource)}
                          className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors"
                          title="Edit resource"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        {resource.isActive ? (
                          <button
                            onClick={() => setShowDeleteConfirm(resource.id)}
                            className="rounded-lg p-2 text-gray-400 hover:bg-red-50 hover:text-red-600 transition-colors"
                            title="Deactivate resource"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        ) : (
                          <button
                            onClick={() => handleReactivateResource(resource.id)}
                            className="rounded-lg p-2 text-gray-400 hover:bg-green-50 hover:text-green-600 transition-colors"
                            title="Reactivate resource"
                          >
                            <CheckCircle className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Summary */}
      <div className="mt-4 text-sm text-gray-500">
        Showing {filteredResources.length} of {resources.length} resources
        {filteredResources.filter((r) => r.isActive).length < filteredResources.length && (
          <span>
            {' '}
            ({filteredResources.filter((r) => r.isActive).length} active,{' '}
            {filteredResources.filter((r) => !r.isActive).length} inactive)
          </span>
        )}
      </div>

      {/* Create Modal */}
      {showCreateModal && (
        <ResourceFormModal
          onClose={() => setShowCreateModal(false)}
          onSave={handleCreateResource}
          resourceTypes={resourceTypes}
        />
      )}

      {/* Edit Modal */}
      {showEditModal && editingResource && (
        <ResourceFormModal
          resource={editingResource}
          onClose={() => {
            setShowEditModal(false);
            setEditingResource(null);
          }}
          onSave={handleEditResource}
          resourceTypes={resourceTypes}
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
                <h3 className="font-semibold text-lg text-gray-900">Deactivate Resource?</h3>
              </div>

              <p className="text-gray-600 mb-6">
                This resource will be marked as inactive and will no longer be available for new
                bookings. Existing bookings will not be affected. You can reactivate it later.
              </p>

              <div className="flex gap-3">
                <button
                  onClick={() => setShowDeleteConfirm(null)}
                  className="flex-1 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleDeleteResource(showDeleteConfirm)}
                  className="flex-1 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 transition-colors"
                >
                  Deactivate
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Resource Form Modal Component
function ResourceFormModal({
  resource,
  onClose,
  onSave,
  resourceTypes,
}: {
  resource?: Resource;
  onClose: () => void;
  onSave: (resource: Resource | Omit<Resource, 'id' | 'sortOrder'>) => void;
  resourceTypes: { id: string; name: string; icon: string; color: string }[];
}) {
  const isEdit = !!resource;

  const [formData, setFormData] = useState({
    name: resource?.name || '',
    code: resource?.code || '',
    typeId: resource?.typeId || resourceTypes[0]?.id || '',
    typeName: resource?.typeName || resourceTypes[0]?.name || '',
    capacity: resource?.capacity || 4,
    basePrice: resource?.basePrice || 50,
    attributes: resource?.attributes || {},
    isActive: resource?.isActive ?? true,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  // Update typeName when typeId changes
  const handleTypeChange = (typeId: string) => {
    const type = resourceTypes.find((t) => t.id === typeId);
    setFormData({
      ...formData,
      typeId,
      typeName: type?.name || '',
    });
  };

  // Validate form
  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.name.trim()) newErrors.name = 'Name is required';
    if (!formData.code.trim()) newErrors.code = 'Code is required';
    if (!formData.typeId) newErrors.typeId = 'Resource type is required';
    if (formData.capacity < 1) newErrors.capacity = 'Capacity must be at least 1';
    if (formData.basePrice < 0) newErrors.basePrice = 'Price cannot be negative';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle submit
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    if (isEdit && resource) {
      onSave({
        ...resource,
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
              {isEdit ? 'Edit Resource' : 'New Resource'}
            </h2>
          </div>

          {/* Form Fields */}
          <div className="px-6 py-4 space-y-4 max-h-[60vh] overflow-y-auto">
            {/* Resource Type */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Resource Type <span className="text-red-500">*</span>
              </label>
              <select
                value={formData.typeId}
                onChange={(e) => handleTypeChange(e.target.value)}
                className={`w-full rounded-lg border px-3 py-2 focus:outline-none focus:ring-1 ${
                  errors.typeId
                    ? 'border-red-300 focus:border-red-500 focus:ring-red-500'
                    : 'border-gray-300 focus:border-[#06251c] focus:ring-[#06251c]'
                }`}
              >
                {resourceTypes.map((type) => (
                  <option key={type.id} value={type.id}>
                    {type.name}
                  </option>
                ))}
              </select>
              {errors.typeId && <p className="mt-1 text-sm text-red-600">{errors.typeId}</p>}
            </div>

            {/* Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g., Site A1 - Lakefront"
                className={`w-full rounded-lg border px-3 py-2 focus:outline-none focus:ring-1 ${
                  errors.name
                    ? 'border-red-300 focus:border-red-500 focus:ring-red-500'
                    : 'border-gray-300 focus:border-[#06251c] focus:ring-[#06251c]'
                }`}
              />
              {errors.name && <p className="mt-1 text-sm text-red-600">{errors.name}</p>}
            </div>

            {/* Code */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Code <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.code}
                onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                placeholder="e.g., A1"
                className={`w-full rounded-lg border px-3 py-2 font-mono uppercase focus:outline-none focus:ring-1 ${
                  errors.code
                    ? 'border-red-300 focus:border-red-500 focus:ring-red-500'
                    : 'border-gray-300 focus:border-[#06251c] focus:ring-[#06251c]'
                }`}
              />
              {errors.code && <p className="mt-1 text-sm text-red-600">{errors.code}</p>}
              <p className="mt-1 text-xs text-gray-500">
                Short unique identifier for this resource
              </p>
            </div>

            {/* Capacity and Price */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Capacity <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Users className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                  <input
                    type="number"
                    min="1"
                    value={formData.capacity}
                    onChange={(e) =>
                      setFormData({ ...formData, capacity: parseInt(e.target.value) || 1 })
                    }
                    className={`w-full rounded-lg border pl-9 pr-3 py-2 focus:outline-none focus:ring-1 ${
                      errors.capacity
                        ? 'border-red-300 focus:border-red-500 focus:ring-red-500'
                        : 'border-gray-300 focus:border-[#06251c] focus:ring-[#06251c]'
                    }`}
                  />
                </div>
                {errors.capacity && <p className="mt-1 text-sm text-red-600">{errors.capacity}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Base Price <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={formData.basePrice}
                    onChange={(e) =>
                      setFormData({ ...formData, basePrice: parseFloat(e.target.value) || 0 })
                    }
                    className={`w-full rounded-lg border pl-9 pr-3 py-2 focus:outline-none focus:ring-1 ${
                      errors.basePrice
                        ? 'border-red-300 focus:border-red-500 focus:ring-red-500'
                        : 'border-gray-300 focus:border-[#06251c] focus:ring-[#06251c]'
                    }`}
                  />
                </div>
                {errors.basePrice && (
                  <p className="mt-1 text-sm text-red-600">{errors.basePrice}</p>
                )}
                <p className="mt-1 text-xs text-gray-500">Per night</p>
              </div>
            </div>

            {/* Active Status (edit only) */}
            {isEdit && (
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  id="isActive"
                  checked={formData.isActive}
                  onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                  className="h-4 w-4 rounded border-gray-300 text-[#06251c] focus:ring-[#06251c]"
                />
                <label htmlFor="isActive" className="text-sm text-gray-700">
                  Active (available for booking)
                </label>
              </div>
            )}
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
              {isEdit ? 'Save Changes' : 'Create Resource'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
